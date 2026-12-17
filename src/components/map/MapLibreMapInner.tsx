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
  mapCenter?: [number, number];
  zoomLevel?: number;
  selectedCityLocation?: GeocodedLocation | null;
  radiusKm?: number;
  isLoading?: boolean;
}

const RELIABLE_MAPLIBRE_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    'osm-tiles': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm-tiles-layer',
      type: 'raster',
      source: 'osm-tiles',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

function extractValidCoordinates(hotspot: Hotspot): { lat: number; lng: number } | null {
  try {
    const rawLat = hotspot.latitude ?? hotspot.firms?.latitude;
    const rawLng = hotspot.longitude ?? hotspot.firms?.longitude;

    if (rawLat === undefined || rawLat === null || rawLng === undefined || rawLng === null) {
      return null;
    }

    const lat = typeof rawLat === 'number' ? rawLat : parseFloat(String(rawLat));
    const lng = typeof rawLng === 'number' ? rawLng : parseFloat(String(rawLng));

    if (isNaN(lat) || isNaN(lng) || !isFinite(lat) || !isFinite(lng)) {
      return null;
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return null;
    }

    return { lat, lng };
  } catch {
    return null;
  }
}

function getRiskStyle(hotspot: Hotspot): { color: string; label: string } {
  const { status, risk } = hotspot;
  const riskLevel = risk?.riskLevel;

  if (riskLevel === 'Critical' || riskLevel === 'High' || status === 'active_fire') {
    return { color: '#EF4444', label: 'High Risk' };
  }
  if (riskLevel === 'Low' || status === 'verified_safe') {
    return { color: '#22C55E', label: 'Safe' };
  }
  return { color: '#F59E0B', label: 'Medium Risk' };
}

export const MapLibreMapInner: React.FC<MapLibreMapInnerProps> = ({
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
  mapCenter = [20.5937, 78.9629],
  zoomLevel = 4.8,
  selectedCityLocation,
  isLoading = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const cityMarkerRef = useRef<maplibregl.Marker | null>(null);

  const [isMapReady, setIsMapReady] = useState<boolean>(false);
  const [renderedCount, setRenderedCount] = useState<number>(0);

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

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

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

  useEffect(() => {
    const container = mapContainerRef.current;
    const map = mapRef.current;
    if (!container || !map) return;

    const observer = new ResizeObserver(() => {
      map.resize();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [isMapReady]);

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
      el.style.width = '22px';
      el.style.height = '22px';
      el.style.cursor = 'pointer';
      el.style.zIndex = '900';

      el.innerHTML = `
        <div style="
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #A52832;
          border: 2.5px solid #F5F5F5;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
        "></div>
      `;

      const popupHtml = `
        <div style="font-family: ui-sans-serif, system-ui, sans-serif; padding: 6px 10px; background: #191B20; color: #F5F5F5; border-radius: 6px; font-size: 11px; font-weight: 500;">
          ${displayName}
        </div>
      `;

      const popup = new maplibregl.Popup({ offset: 12, closeButton: false }).setHTML(popupHtml);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([longitude, latitude])
        .setPopup(popup)
        .addTo(map);

      cityMarkerRef.current = marker;

      map.flyTo({
        center: [longitude, latitude],
        zoom: 10,
        duration: 900,
        essential: true,
      });
    }
  }, [selectedCityLocation, isMapReady]);

  useEffect(() => {
    if (!mapRef.current || !isMapReady) return;
    const lng = mapCenter[1];
    const lat = mapCenter[0];

    mapRef.current.flyTo({
      center: [lng, lat],
      zoom: selectedHotspotId ? 10 : zoomLevel,
      duration: 900,
      essential: true,
    });
  }, [mapCenter, selectedHotspotId, zoomLevel, isMapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    markersRef.current.forEach(m => {
      try {
        m.remove();
      } catch {
        // ignore cleanup
      }
    });
    markersRef.current = [];

    let count = 0;

    hotspots.forEach(hotspot => {
      const coords = extractValidCoordinates(hotspot);
      if (!coords) return;

      const { lat, lng } = coords;
      const { color, label } = getRiskStyle(hotspot);
      const isSelected = hotspot.id === selectedHotspotId;
      const { classification, risk, firms } = hotspot;

      const el = document.createElement('div');
      el.className = 'custom-maplibre-marker';
      el.style.width = isSelected ? '32px' : '24px';
      el.style.height = isSelected ? '32px' : '24px';
      el.style.cursor = 'pointer';
      el.style.zIndex = isSelected ? '1000' : '50';
      el.style.pointerEvents = 'auto';

      const haloColor =
        color === '#EF4444'
          ? 'rgba(239, 68, 68, 0.25)'
          : color === '#F59E0B'
          ? 'rgba(245, 158, 11, 0.25)'
          : 'rgba(34, 197, 94, 0.22)';

      el.innerHTML = `
        <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
          <div style="
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background: ${isSelected ? 'rgba(165, 40, 50, 0.32)' : haloColor};
          "></div>
          <div style="
            width: ${isSelected ? '14px' : '10px'};
            height: ${isSelected ? '14px' : '10px'};
            border-radius: 50%;
            background: ${color};
            border: 2px solid ${isSelected ? '#A52832' : '#FFFFFF'};
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
          "></div>
        </div>
      `;

      const popupHtml = `
        <div style="font-family: ui-sans-serif, system-ui, sans-serif; padding: 10px 12px; background: #191B20; color: #F5F5F5; min-width: 210px;">
          <div style="font-weight: 600; font-size: 12px; color: #F5F5F5; margin-bottom: 3px;">
            ${classification}
          </div>
          <div style="font-size: 11px; color: #9CA3AF; margin-bottom: 6px;">
            ${hotspot.locationName}
          </div>
          <div style="font-size: 11px; color: #D1D5DB; line-height: 1.5;">
            <div>Risk: <span style="font-weight: 600; color: ${color};">${label} (${risk.riskLevel})</span></div>
            <div>FRP: <span style="font-family: monospace; font-weight: 600;">${firms.frp} MW</span></div>
            <div>Coords: <span style="font-family: monospace;">${lat.toFixed(4)}, ${lng.toFixed(4)}</span></div>
          </div>
        </div>
      `;

      try {
        const popup = new maplibregl.Popup({ offset: 14, closeButton: false }).setHTML(popupHtml);

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([lng, lat])
          .setPopup(popup)
          .addTo(map);

        el.addEventListener('click', () => {
          onSelectHotspot(hotspot);
        });

        markersRef.current.push(marker);
        count++;
      } catch (renderErr) {
        console.error('[FireGuard Map Error] Failed to render marker:', hotspot.id, renderErr);
      }
    });

    setRenderedCount(count);
  }, [hotspots, selectedHotspotId, onSelectHotspot, isMapReady]);

  return (
    <div className="w-full h-full min-h-[380px] relative bg-[#191B20] overflow-hidden">
      <div ref={mapContainerRef} className="w-full h-full min-h-[380px] absolute inset-0" />

      {isLoading && (
        <div className="absolute inset-0 bg-[#101114]/75 z-30 flex flex-col items-center justify-center text-[#F5F5F5] space-y-2 pointer-events-auto">
          <Loader2 className="w-6 h-6 text-[#A52832] animate-spin" />
          <span className="text-xs font-medium text-[#F5F5F5]">Loading NASA FIRMS data...</span>
        </div>
      )}

      {!isLoading && isMapReady && renderedCount === 0 && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#191B20]/95 border border-[#292C32] px-3 py-1.5 rounded-lg text-[#9CA3AF] text-xs font-medium z-20">
          No hotspots match current filters.
        </div>
      )}

      {/* Compact Risk Legend (Bottom-Left) */}
      <div className="absolute bottom-3 left-3 z-10 flex items-center gap-3.5 bg-[#191B20]/95 border border-[#292C32] px-3.5 py-2 rounded-lg text-xs text-[#F5F5F5]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] inline-block" />
          <span>High</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] inline-block" />
          <span>Medium</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] inline-block" />
          <span>Safe</span>
        </span>
      </div>

      {/* Preserved NASA FIRMS & OpenStreetMap Attribution (Bottom-Right) */}
      <div className="absolute bottom-3 right-3 z-10 bg-[#191B20]/90 border border-[#292C32] px-2.5 py-1 rounded-md text-[11px] text-[#9CA3AF]">
        <span>NASA FIRMS</span>
        <span className="mx-1.5 text-[#525763]">|</span>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#F5F5F5] hover:underline"
        >
          &copy; OpenStreetMap contributors
        </a>
      </div>
    </div>
  );
};

export default MapLibreMapInner;
