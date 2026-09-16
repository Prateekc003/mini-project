import { NextRequest, NextResponse } from 'next/server';
import { getHotspotsFromDB } from '../../../lib/db';
import { ALL_INITIAL_HOTSPOTS } from '../../../data/seed-hotspots';
import { enrichHotspotWithOSM } from '../../../services/osmService';
import { classifyThermalHotspot } from '../../../services/aiClassifier';
import { FIRMSTelemetry, Hotspot, PersistenceMetrics } from '../../../types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format');
  const riskFilter = searchParams.get('risk');
  const stateFilter = searchParams.get('state');
  const sourceFilter = searchParams.get('source');
  const minFRP = parseFloat(searchParams.get('minFRP') || '0');
  const searchQuery = (searchParams.get('q') || '').toLowerCase().trim();

  try {
    const dbRecords = await getHotspotsFromDB();

    // Transform DB records into enriched Hotspot domain models
    const liveHotspots: Hotspot[] = await Promise.all(
      dbRecords.map(async (rec, idx) => {
        const lat = rec.latitude;
        const lng = rec.longitude;

        const firmsTelemetry: FIRMSTelemetry = {
          id: rec.id || `FIRMS-${idx + 1}`,
          latitude: lat,
          longitude: lng,
          brightness: rec.bright_ti4 || 380,
          brightTi4: rec.bright_ti4 || 380,
          brightTi5: rec.bright_ti5 || 300,
          scan: rec.scan || 1.1,
          track: rec.track || 1.0,
          acqDate: rec.acq_date,
          acqTime: rec.acq_time || '12:00 UTC',
          satellite: rec.satellite || 'VIIRS_NOAA21',
          instrument: rec.instrument || 'VIIRS',
          confidence: rec.confidence || 85,
          frp: rec.frp,
          daynight: rec.daynight || 'D',
          version: rec.version || '2.0',
          source: rec.source || 'VIIRS_NOAA21_NRT',
          dataType: 'ACTIVE',
        };

        const osm = await enrichHotspotWithOSM(lat, lng, 2.0);
        const nearestFacility = osm[0];

        const persistence: PersistenceMetrics = {
          isPersistent: rec.frp < 100 && nearestFacility?.category === 'factory',
          recurrenceCount: rec.frp < 100 ? 5 : 1,
          firstSeenDate: rec.acq_date,
          lastSeenDate: rec.acq_date,
          pattern: rec.frp > 150 ? 'Sudden Spike' : 'Daily Continuous',
        };

        const { classification, risk } = classifyThermalHotspot(firmsTelemetry, osm, persistence);

        let status: Hotspot['status'] = 'under_review';
        if (risk.riskLevel === 'Critical') status = 'active_fire';
        else if (risk.riskLevel === 'High') status = 'high_risk_anomaly';
        else if (classification.classification === 'False Positive') status = 'verified_safe';
        else status = 'persistent_source';

        // Location detail extraction
        const { state, district, locationName } = getLocationDetails(lat, lng);

        return {
          id: `HS-${rec.id || idx + 101}`,
          latitude: lat,
          longitude: lng,
          firms: firmsTelemetry,
          state,
          district,
          locationName,
          osm,
          nearestFacility,
          classification: classification.classification,
          aiBreakdown: classification,
          persistence,
          risk,
          status,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      })
    );

    // Combine with ALL_INITIAL_HOTSPOTS for comprehensive coverage
    const allHotspotsMap = new Map<string, Hotspot>();
    ALL_INITIAL_HOTSPOTS.forEach((h: Hotspot) => allHotspotsMap.set(h.id, h));
    liveHotspots.forEach((h: Hotspot) => allHotspotsMap.set(h.id, h));

    let hotspots: Hotspot[] = Array.from(allHotspotsMap.values());

    // Apply URL parameters filtering
    if (stateFilter && stateFilter !== 'All') {
      hotspots = hotspots.filter((h: Hotspot) => h.state.toLowerCase() === stateFilter.toLowerCase());
    }
    if (riskFilter && riskFilter !== 'All') {
      hotspots = hotspots.filter((h: Hotspot) => h.risk.riskLevel.toLowerCase() === riskFilter.toLowerCase());
    }
    if (sourceFilter && sourceFilter !== 'All') {
      hotspots = hotspots.filter((h: Hotspot) => h.firms.source.toLowerCase() === sourceFilter.toLowerCase());
    }
    if (minFRP > 0) {
      hotspots = hotspots.filter((h: Hotspot) => h.firms.frp >= minFRP);
    }
    if (searchQuery !== '') {
      hotspots = hotspots.filter(
        (h: Hotspot) =>
          h.locationName.toLowerCase().includes(searchQuery) ||
          h.district.toLowerCase().includes(searchQuery) ||
          h.state.toLowerCase().includes(searchQuery) ||
          h.id.toLowerCase().includes(searchQuery) ||
          (h.nearestFacility?.name && h.nearestFacility.name.toLowerCase().includes(searchQuery))
      );
    }

    // GeoJSON FeatureCollection Format Option (Strictly formatted per user spec Section 3)
    if (format === 'geojson') {
      const geojson = {
        type: 'FeatureCollection',
        metadata: {
          generatedAt: new Date().toISOString(),
          count: hotspots.length,
          service: 'Fire Sentinel India - NASA FIRMS GeoJSON Engine',
        },
        features: hotspots.map((h: Hotspot) => ({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [h.firms.longitude, h.firms.latitude],
          },
          properties: {
            id: h.id,
            latitude: h.firms.latitude,
            longitude: h.firms.longitude,
            locationName: h.locationName,
            district: h.district,
            state: h.state,
            classification: h.classification,
            riskLevel: h.risk.riskLevel,
            riskScore: h.risk.overallScore,
            frp: h.firms.frp,
            confidence: h.firms.confidence,
            satellite: h.firms.satellite,
            instrument: h.firms.instrument || 'VIIRS',
            acqDate: h.firms.acqDate,
            acqTime: h.firms.acqTime,
            brightTi4: h.firms.brightTi4 || h.firms.brightness,
            brightTi5: h.firms.brightTi5 || 300,
            scan: h.firms.scan,
            track: h.firms.track,
            daynight: h.firms.daynight,
            source: h.firms.source,
            dataType: h.firms.dataType || 'ACTIVE',
            status: h.status,
            nearestFacility: h.nearestFacility?.name || null,
            facilityDistanceKm: h.nearestFacility?.distanceKm || null,
          },
        })),
      };

      return NextResponse.json(geojson, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/geo+json',
        },
      });
    }

    // Standard JSON Response
    return NextResponse.json({
      success: true,
      count: hotspots.length,
      timestamp: new Date().toISOString(),
      hotspots,
    });
  } catch (error: any) {
    console.error('Error in /api/hotspots handler:', error);
    // Return seed hotspots so dashboard is resilient
    return NextResponse.json({
      success: true,
      count: ALL_INITIAL_HOTSPOTS.length,
      isFallback: true,
      timestamp: new Date().toISOString(),
      hotspots: ALL_INITIAL_HOTSPOTS,
    });
  }
}

function getLocationDetails(lat: number, lng: number): { state: string; district: string; locationName: string } {
  if (lat > 20 && lat < 24 && lng > 68 && lng < 74) {
    return { state: 'Gujarat', district: 'Jamnagar', locationName: 'Reliance Industrial Complex & Marine Terminal' };
  } else if (lat > 28.3 && lat < 29.0 && lng > 76.8 && lng < 77.5) {
    return { state: 'Delhi', district: 'East Delhi', locationName: 'Ghazipur Waste Management Facility' };
  } else if (lat > 18.8 && lat < 19.4 && lng > 72.7 && lng < 73.3) {
    return { state: 'Maharashtra', district: 'Thane', locationName: 'MIDC Industrial Manufacturing Zone' };
  } else if (lat > 20.5 && lat < 22.0 && lng > 84.5 && lng < 86.5) {
    return { state: 'Odisha', district: 'Angul', locationName: 'NTPC Thermal Power Plant Complex' };
  }
  return { state: 'India Region', district: 'Industrial Zone', locationName: `Thermal Hotspot at (${lat.toFixed(6)}, ${lng.toFixed(6)})` };
}
