'use client';

import React, { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { GeocodedLocation, Hotspot } from '../../types';

interface MapLibreMapInnerProps {
  hotspots: Hotspot[];
  selectedHotspotId?: string;
  onSelectHotspot: (hotspot: Hotspot) => void;
  mapCenter?: [number, number]; // [lat, lng] from props
  zoomLevel?: number;
  selectedCityLocation?: GeocodedLocation | null;
  radiusKm?: number;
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

export const MapLibreMapInner: React.FC<MapLibreMapInnerProps> = ({
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
  mapCenter = [20.5937, 78.9629],
  zoomLevel = 4.8,
  selectedCityLocation,
  radiusKm = 25,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const cityMarkerRef = useRef<maplibregl.Marker | null>(null);

  // Render City/Location Marker & Fly To Location
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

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
  }, [selectedCityLocation]);

  // 1. Initialize MapLibre GL JS Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Convert [lat, lng] prop to MapLibre [lng, lat] format
    const initialLng = mapCenter[1];
    const initialLat = mapCenter[0];

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: RELIABLE_MAPLIBRE_STYLE, // Reliable MapLibre Style Specification
      center: [initialLng, initialLat],
      zoom: zoomLevel,
      attributionControl: false,
    });

    // Ensure map resizes to fit container after initialization
    map.on('load', () => {
      map.resize();
    });

    // Add Navigation Controls (Zoom in/out, pitch)
    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');

    mapRef.current = map;

    // Trigger resize after mounting to handle dynamic flexbox layouts
    const timer = setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.resize();
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 2. Camera movement on selected hotspot change
  useEffect(() => {
    if (!mapRef.current) return;
    const lng = mapCenter[1];
    const lat = mapCenter[0];

    mapRef.current.flyTo({
      center: [lng, lat],
      zoom: selectedHotspotId ? 11 : zoomLevel,
      duration: 1200,
      essential: true,
    });
  }, [mapCenter, selectedHotspotId, zoomLevel]);

  // 3. Render Custom Markers & Popups with Demo Data Labels
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear previous markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    hotspots.forEach(hotspot => {
      const lat = hotspot.latitude || hotspot.firms.latitude;
      const lng = hotspot.longitude || hotspot.firms.longitude;

      // Section 8 & 11: Validate coordinates
      if (isNaN(lat) || isNaN(lng) || lat < 6.0 || lat > 36.0 || lng < 68.0 || lng > 98.0) {
        console.warn("Skipping FIRMS record with invalid coordinates", { id: hotspot.id, lat, lng });
        return;
      }

      const { status, classification, risk, firms } = hotspot;

      // Determine marker pin colors strictly per PPT specs:
      // RED = Critical / Industrial Fire
      // ORANGE = High Risk / Warning
      // BLUE/CYAN = Thermal Hotspot / Gas Flare
      // GREEN = Verified Safe / Normal
      let color = '#0891B2'; // Blue/Cyan default
      if (status === 'active_fire' || classification === 'Industrial Fire' || risk.riskLevel === 'Critical') {
        color = '#DC2626'; // RED
      } else if (status === 'high_risk_anomaly' || risk.riskLevel === 'High') {
        color = '#F59E0B'; // ORANGE
      } else if (status === 'verified_safe' || classification === 'False Positive') {
        color = '#16A34A'; // GREEN
      }

      const isCritical = risk.riskLevel === 'Critical';

      // Create Custom Element Marker
      const el = document.createElement('div');
      el.className = 'custom-maplibre-marker';
      el.style.width = '28px';
      el.style.height = '28px';
      el.style.cursor = 'pointer';

      el.innerHTML = `
        <div style="position: relative; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">
          ${isCritical ? `<div style="
            position: absolute;
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: rgba(220, 38, 38, 0.3);
            animation: pulse-ring-light 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          "></div>` : ''}
          <div style="
            width: 22px;
            height: 22px;
            border-radius: 50%;
            background: #FFFFFF;
            border: 2.5px solid ${color};
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.25);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="width: 8px; height: 8px; border-radius: 50%; background: ${color};"></div>
          </div>
        </div>
      `;

      // Popup with exact details per user requirements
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

      const popup = new maplibregl.Popup({ offset: 16, closeButton: false }).setHTML(popupHtml);

      // GeoJSON Point format: [longitude, latitude]
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(map);

      // Section 10: Selection Debug Logging & Complete Hotspot State Retention
      el.addEventListener('click', () => {
        console.log("SELECTED NASA HOTSPOT", {
          id: hotspot.id,
          latitude: lat,
          longitude: lng,
          geometry: { type: 'Point', coordinates: [lng, lat] },
          properties: hotspot.firms,
          hotspot,
        });
        onSelectHotspot(hotspot);
      });

      markersRef.current.push(marker);
    });
  }, [hotspots, onSelectHotspot]);

  return (
    <div className="w-full h-full min-h-[420px] relative bg-slate-100 overflow-hidden">
      <div ref={mapContainerRef} className="w-full h-full min-h-[420px] absolute inset-0" />
    </div>
  );
};

export default MapLibreMapInner;
