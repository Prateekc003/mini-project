'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { GeocodedLocation, Hotspot } from '../../types';
import { Loader2 } from 'lucide-react';

interface MapLibreMapInnerProps {
  hotspots: Hotspot[];
  selectedHotspotId?: string;
  onSelectHotspot: (hotspot: Hotspot) => void;
  mapCenter?: [number, number]; // [lat, lng] from props
  zoomLevel?: number;
  selectedCityLocation?: GeocodedLocation | null;
  radiusKm?: number;
  isLoading?: boolean;
}

// MapLibre Style Specification for 100% reliable tile rendering (No API key required)
const RELIABLE_MAPLIBRE_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    'osm-tiles': {
      type: 'raster',
      tiles: [
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
      ],
      tileSize: 256,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  },
  layers: [
    {
      id: 'osm-tiles-layer',
      type: 'raster',
      source: 'osm-tiles',
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

/**
 * Validate coordinates and safely convert to numeric [lat, lng]
 */
function extractValidCoordinates(hotspot: Hotspot): { lat: number; lng: number } | null {
  try {
    const rawLat = hotspot.latitude ?? hotspot.firms?.latitude;
    const rawLng = hotspot.longitude ?? hotspot.firms?.longitude;

    if (rawLat === undefined || rawLat === null || rawLng === undefined || rawLng === null) {
      console.error('[FireGuard AI Map Error] Missing coordinates for hotspot:', hotspot.id, hotspot);
      return null;
    }

    const lat = typeof rawLat === 'number' ? rawLat : parseFloat(String(rawLat));
    const lng = typeof rawLng === 'number' ? rawLng : parseFloat(String(rawLng));

    if (isNaN(lat) || isNaN(lng) || !isFinite(lat) || !isFinite(lng)) {
      console.error('[FireGuard AI Map Error] Non-numeric coordinates for hotspot:', { id: hotspot.id, rawLat, rawLng, lat, lng });
      return null;
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      console.error('[FireGuard AI Map Error] Out-of-bounds geographic coordinates for hotspot:', { id: hotspot.id, lat, lng });
      return null;
    }

    return { lat, lng };
  } catch (err) {
    console.error('[FireGuard AI Map Error] Exception while parsing coordinates for hotspot:', hotspot.id, err);
    return null;
  }
}

/**
 * Map hotspot category strictly to PPT color palette:
 * RED = High Risk (Critical / High / Active Fire / Industrial Fire)
 * AMBER = Medium Risk (Medium / Warning / High Risk Anomaly)
 * CYAN = Thermal Flare (Gas Flare / Kiln / Refinery / Thermal anomaly)
 * GREEN = Safe (Low / Verified Safe / False Positive)
 */
function getCategoryStyle(hotspot: Hotspot): { color: string; label: string; isHighRisk: boolean } {
  const { status, classification, risk } = hotspot;
  const riskLevel = risk?.riskLevel;

  if (riskLevel === 'Critical' || riskLevel === 'High' || status === 'active_fire' || classification === 'Industrial Fire') {
    return { color: '#DC2626', label: 'High Risk Fire', isHighRisk: true };
  }
  if (riskLevel === 'Medium' || status === 'high_risk_anomaly') {
    return { color: '#F59E0B', label: 'Medium Risk Warning', isHighRisk: false };
  }
  if (riskLevel === 'Low' || status === 'verified_safe' || classification === 'False Positive') {
    return { color: '#10B981', label: 'Verified Safe', isHighRisk: false };
  }
  return { color: '#06B6D4', label: 'Thermal Flare Source', isHighRisk: false };
}

export const MapLibreMapInner: React.FC<MapLibreMapInnerProps> = ({
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
  mapCenter = [20.5937, 78.9629],
  zoomLevel = 4.8,
  selectedCityLocation,
  radiusKm = 25,
  isLoading = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const cityMarkerRef = useRef<maplibregl.Marker | null>(null);

  const [isMapReady, setIsMapReady] = useState<boolean>(false);
  const [renderedCount, setRenderedCount] = useState<number>(0);

  // 1. Initialize MapLibre GL JS Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initialLng = mapCenter[1];
    const initialLat = mapCenter[0];

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: RELIABLE_MAPLIBRE_STYLE,
      center: [initialLng, initialLat],
      zoom: zoomLevel,
      attributionControl: false,
    });

    map.on('load', () => {
      map.resize();
      setIsMapReady(true);
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');

    mapRef.current = map;

    const timer = setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.resize();
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      setIsMapReady(false);
    };
  }, []);

  // 2. Render City/Location Marker & Fly To Location
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    if (cityMarkerRef.current) {
      cityMarkerRef.current.remove();
      cityMarkerRef.current = null;
    }

    if (selectedCityLocation) {
      const { latitude, longitude, displayName } = selectedCityLocation;

      const el = document.createElement('div');
      el.className = 'custom-city-location-marker';
      el.style.width = '32px';
      el.style.height = '32px';
      el.style.cursor = 'pointer';
      el.style.zIndex = '900';

      el.innerHTML = `
        <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
          <div style="
            position: absolute;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: rgba(37, 99, 235, 0.25);
            animation: pulse-ring-light 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          "></div>
          <div style="
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: #2563EB;
            border: 2.5px solid #FFFFFF;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #FFFFFF;
            font-size: 11px;
            font-weight: bold;
          ">📍</div>
        </div>
      `;

      const popupHtml = `
        <div style="font-family: ui-sans-serif, system-ui, sans-serif; padding: 8px 12px; background: #1E293B; color: #FFFFFF; border-radius: 6px; font-size: 11px; font-weight: 600;">
          🏙️ ${displayName}
        </div>
      `;

      const popup = new maplibregl.Popup({ offset: 16, closeButton: false }).setHTML(popupHtml);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([longitude, latitude])
        .setPopup(popup)
        .addTo(map);

      cityMarkerRef.current = marker;

      map.flyTo({
        center: [longitude, latitude],
        zoom: 10,
        duration: 1200,
        essential: true,
      });
    }
  }, [selectedCityLocation, isMapReady]);

  // 3. Camera movement on selected hotspot / center prop change
  useEffect(() => {
    if (!mapRef.current || !isMapReady) return;
    const lng = mapCenter[1];
    const lat = mapCenter[0];

    mapRef.current.flyTo({
      center: [lng, lat],
      zoom: selectedHotspotId ? 11 : zoomLevel,
      duration: 1200,
      essential: true,
    });
  }, [mapCenter, selectedHotspotId, zoomLevel, isMapReady]);

  // 4. Render Custom NASA FIRMS Markers & Popups (Strict lifecycle & clean removal)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    // Cleanly remove previous markers
    markersRef.current.forEach(m => {
      try {
        m.remove();
      } catch (err) {
        console.warn('[FireGuard AI Map Warning] Failed to remove marker:', err);
      }
    });
    markersRef.current = [];

    let count = 0;

    hotspots.forEach(hotspot => {
      const coords = extractValidCoordinates(hotspot);
      if (!coords) return; // Error logged inside extractValidCoordinates

      const { lat, lng } = coords;
      const { color, isHighRisk } = getCategoryStyle(hotspot);
      const isSelected = hotspot.id === selectedHotspotId;

      const { status, classification, risk, firms } = hotspot;

      const el = document.createElement('div');
      el.className = 'custom-maplibre-marker';
      el.style.width = isSelected ? '34px' : '28px';
      el.style.height = isSelected ? '34px' : '28px';
      el.style.cursor = 'pointer';
      el.style.zIndex = isSelected ? '1000' : '50';
      el.style.pointerEvents = 'auto';

      el.innerHTML = `
        <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
          ${(isHighRisk || isSelected) ? `<div style="
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background: ${isSelected ? 'rgba(37, 99, 235, 0.4)' : 'rgba(220, 38, 38, 0.35)'};
            animation: pulse-ring-light 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          "></div>` : ''}
          <div style="
            width: ${isSelected ? '26px' : '22px'};
            height: ${isSelected ? '26px' : '22px'};
            border-radius: 50%;
            background: #FFFFFF;
            border: ${isSelected ? '3px' : '2.5px'} solid ${isSelected ? '#2563EB' : color};
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.35);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="width: ${isSelected ? '10px' : '8px'}; height: ${isSelected ? '10px' : '8px'}; border-radius: 50%; background: ${isSelected ? '#2563EB' : color};"></div>
          </div>
        </div>
      `;

      const popupHtml = `
        <div style="font-family: ui-sans-serif, system-ui, sans-serif; padding: 10px; background: #FFFFFF; border-radius: 8px; color: #0F172A; min-width: 230px; box-shadow: 0 10px 25px rgba(0,0,0,0.15);">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; margin-bottom: 8px;">
            <span style="font-family: monospace; font-weight: bold; font-size: 11px; color: #2563EB;">${hotspot.id}</span>
            <span style="font-size: 9px; font-weight: bold; padding: 2px 6px; background: #F1F5F9; border: 1px solid #CBD5E1; color: #475569; border-radius: 4px; text-transform: uppercase;">
              NASA VIIRS ACTIVE
            </span>
          </div>

          <div style="font-weight: bold; font-size: 12px; color: #0F172A; margin-bottom: 4px;">
            ${hotspot.locationName}
          </div>

          <div style="font-size: 11px; color: #475569; line-height: 1.5;">
            <div>• <strong>AI Category:</strong> ${classification}</div>
            <div>• <strong>Fire Intensity (FRP):</strong> <span style="font-family: monospace; font-weight: bold; color: #DC2626;">${firms.frp} MW</span></div>
            <div>• <strong>NASA Coordinates:</strong> <span style="font-family: monospace; font-weight: bold;">${lat.toFixed(6)}, ${lng.toFixed(6)}</span></div>
            <div>• <strong>Nearest Facility:</strong> ${hotspot.nearestFacility?.name || 'Industrial Facility'} (${hotspot.nearestFacility?.distanceKm || 0.8} km)</div>
            <div>• <strong>Risk Score:</strong> <span style="font-weight: bold; color: ${color};">${risk.riskLevel} (${risk.overallScore}/100)</span></div>
          </div>
        </div>
      `;

      try {
        const popup = new maplibregl.Popup({ offset: 16, closeButton: false }).setHTML(popupHtml);

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([lng, lat]) // MapLibre expects [lng, lat] order
          .setPopup(popup)
          .addTo(map);

        el.addEventListener('click', () => {
          console.log('[FireGuard AI Map Log] Selected NASA Hotspot Marker:', {
            id: hotspot.id,
            lat,
            lng,
            hotspot,
          });
          onSelectHotspot(hotspot);
        });

        markersRef.current.push(marker);
        count++;
      } catch (renderErr) {
        console.error('[FireGuard AI Map Error] Failed to render marker for hotspot:', hotspot.id, renderErr);
      }
    });

    setRenderedCount(count);
  }, [hotspots, selectedHotspotId, onSelectHotspot, isMapReady]);

  return (
    <div className="w-full h-full min-h-[420px] relative bg-slate-100 overflow-hidden">
      <div ref={mapContainerRef} className="w-full h-full min-h-[420px] absolute inset-0" />

      {/* Loading State Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-slate-200 space-y-3 pointer-events-auto">
          <Loader2 className="w-7 h-7 text-blue-500 animate-spin" />
          <span className="text-xs font-semibold tracking-wide text-slate-100">Fetching Live NASA FIRMS Telemetry...</span>
        </div>
      )}

      {/* No Hotspots Found Overlay */}
      {!isLoading && isMapReady && renderedCount === 0 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#0F172A]/90 border border-[#1E293B] px-4 py-2 rounded-xl text-slate-300 text-xs font-semibold z-20 flex items-center space-x-2 shadow-lg">
          <span>⚠️ No hotspots found matching active filters.</span>
        </div>
      )}
    </div>
  );
};

export default MapLibreMapInner;
