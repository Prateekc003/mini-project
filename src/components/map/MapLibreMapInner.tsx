'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { GeocodedLocation, Hotspot } from '../../types';
import { Loader2, Radio, Layers, Mountain, Plus, Minus, Crosshair } from 'lucide-react';

interface MapLibreMapInnerProps {
  hotspots: Hotspot[];
  selectedHotspotId?: string;
  onSelectHotspot: (hotspot: Hotspot) => void;
  mapCenter?: [number, number];
  zoomLevel?: number;
  selectedCityLocation?: GeocodedLocation | null;
  radiusKm?: number;
  isLoading?: boolean;
  onResetView?: () => void;
}

const HYBRID_MAPLIBRE_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    'satellite-tiles': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: 'Esri World Imagery',
    },
    'satellite-labels': {
      type: 'raster',
      tiles: [
        'https://basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}.png',
      ],
      tileSize: 256,
    },
    'terrain-tiles': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'satellite-layer',
      type: 'raster',
      source: 'satellite-tiles',
      minzoom: 0,
      maxzoom: 19,
      layout: { visibility: 'visible' },
    },
    {
      id: 'satellite-labels-layer',
      type: 'raster',
      source: 'satellite-labels',
      minzoom: 0,
      maxzoom: 19,
      layout: { visibility: 'visible' },
    },
    {
      id: 'terrain-layer',
      type: 'raster',
      source: 'terrain-tiles',
      minzoom: 0,
      maxzoom: 19,
      layout: { visibility: 'none' },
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

function getRiskStyle(hotspot: Hotspot): { color: string; label: string; isHigh: boolean } {
  const { status, risk } = hotspot;
  const riskLevel = risk?.riskLevel;

  if (riskLevel === 'Critical' || riskLevel === 'High' || status === 'active_fire') {
    return { color: '#EF4444', label: 'High Risk', isHigh: true };
  }
  if (riskLevel === 'Low' || status === 'verified_safe') {
    return { color: '#22C55E', label: 'Safe', isHigh: false };
  }
  return { color: '#F59E0B', label: 'Medium Risk', isHigh: false };
}

export const MapLibreMapInner: React.FC<MapLibreMapInnerProps> = ({
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
  mapCenter = [20.5937, 78.9629],
  zoomLevel = 4.8,
  selectedCityLocation,
  isLoading = false,
  onResetView,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const cityMarkerRef = useRef<maplibregl.Marker | null>(null);

  const [isMapReady, setIsMapReady] = useState<boolean>(false);
  const [renderedCount, setRenderedCount] = useState<number>(0);
  const [mapMode, setMapMode] = useState<'satellite' | 'terrain'>('satellite');

  // 1. Initialize MapLibre GL JS Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initialLng = mapCenter[1];
    const initialLat = mapCenter[0];

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: HYBRID_MAPLIBRE_STYLE,
      center: [initialLng, initialLat],
      zoom: zoomLevel,
      attributionControl: false,
    });

    map.on('load', () => {
      map.resize();
      setIsMapReady(true);
    });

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

  // 2. Toggle Satellite vs Terrain layer visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    try {
      const satVis = mapMode === 'satellite' ? 'visible' : 'none';
      const terVis = mapMode === 'terrain' ? 'visible' : 'none';
      if (map.getLayer('satellite-layer')) map.setLayoutProperty('satellite-layer', 'visibility', satVis);
      if (map.getLayer('satellite-labels-layer')) map.setLayoutProperty('satellite-labels-layer', 'visibility', satVis);
      if (map.getLayer('terrain-layer')) map.setLayoutProperty('terrain-layer', 'visibility', terVis);
    } catch (err) {
      console.warn('[FireGuard Map] Failed toggling map layer:', err);
    }
  }, [mapMode, isMapReady]);

  // 3. Resize observer for responsive container changes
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

  // 4. City/Location Marker & Fly To Location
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
      el.style.width = '24px';
      el.style.height = '24px';
      el.style.cursor = 'pointer';
      el.style.zIndex = '900';

      el.innerHTML = `
        <div style="position: relative; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 24px; height: 24px; border-radius: 50%; background: rgba(165, 40, 50, 0.35);"></div>
          <div style="
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: #A52832;
            border: 2px solid #F5F5F5;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
          "></div>
        </div>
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

  // 5. Camera movement on selected hotspot / center prop change
  useEffect(() => {
    if (!mapRef.current || !isMapReady) return;
    const lng = mapCenter[1];
    const lat = mapCenter[0];

    mapRef.current.flyTo({
      center: [lng, lat],
      zoom: selectedHotspotId ? 9.5 : zoomLevel,
      duration: 900,
      essential: true,
    });
  }, [mapCenter, selectedHotspotId, zoomLevel, isMapReady]);

  // 6. Render Hotspot Markers & Popups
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
      const { color, label, isHigh } = getRiskStyle(hotspot);
      const isSelected = hotspot.id === selectedHotspotId;
      const { classification, risk, firms } = hotspot;

      const el = document.createElement('div');
      el.className = 'custom-maplibre-marker';
      const outerSize = isSelected ? 42 : isHigh ? 34 : 26;
      el.style.width = `${outerSize}px`;
      el.style.height = `${outerSize}px`;
      el.style.cursor = 'pointer';
      el.style.zIndex = isSelected ? '1000' : isHigh ? '100' : '50';
      el.style.pointerEvents = 'auto';

      const outerHalo =
        color === '#EF4444'
          ? 'rgba(239, 68, 68, 0.22)'
          : color === '#F59E0B'
          ? 'rgba(245, 158, 11, 0.20)'
          : 'rgba(34, 197, 94, 0.20)';

      const midHalo =
        color === '#EF4444'
          ? 'rgba(239, 68, 68, 0.42)'
          : color === '#F59E0B'
          ? 'rgba(245, 158, 11, 0.36)'
          : 'rgba(34, 197, 94, 0.36)';

      el.innerHTML = `
        <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
          <div style="
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background: ${outerHalo};
          "></div>
          <div style="
            position: absolute;
            width: 62%;
            height: 62%;
            border-radius: 50%;
            background: ${midHalo};
          "></div>
          <div style="
            width: ${isSelected ? '14px' : isHigh ? '11px' : '9px'};
            height: ${isSelected ? '14px' : isHigh ? '11px' : '9px'};
            border-radius: 50%;
            background: ${color};
            border: ${isSelected ? '2px solid #F5F5F5' : '1.5px solid rgba(255,255,255,0.85)'};
            box-shadow: 0 0 8px ${color};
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

  const handleZoomIn = () => {
    mapRef.current?.zoomIn({ duration: 250 });
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut({ duration: 250 });
  };

  const handleRecenter = () => {
    if (onResetView) onResetView();
    mapRef.current?.flyTo({
      center: [78.9629, 20.5937],
      zoom: 4.8,
      duration: 700,
    });
  };

  return (
    <div className="w-full h-full min-h-[380px] relative bg-[#101114] overflow-hidden">
      <div ref={mapContainerRef} className="w-full h-full min-h-[380px] absolute inset-0" />

      {/* Top-Left Live Monitoring Pill */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-[#111216]/90 border border-[#292C32] px-3 py-1.5 rounded-lg text-xs font-medium text-[#F5F5F5]">
        <Radio className="w-3.5 h-3.5 text-[#EF4444]" />
        <span>Live Monitoring</span>
      </div>

      {/* Top-Right Satellite / Terrain Switcher */}
      <div className="absolute top-3 right-3 z-10 flex items-center bg-[#111216]/90 border border-[#292C32] p-0.5 rounded-lg text-xs">
        <button
          type="button"
          onClick={() => setMapMode('satellite')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition ${
            mapMode === 'satellite'
              ? 'bg-[#A52832] text-[#F5F5F5]'
              : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
          }`}
        >
          <Layers className="w-3 h-3" />
          <span>Satellite</span>
        </button>
        <button
          type="button"
          onClick={() => setMapMode('terrain')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition ${
            mapMode === 'terrain'
              ? 'bg-[#A52832] text-[#F5F5F5]'
              : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
          }`}
        >
          <Mountain className="w-3 h-3" />
          <span>Terrain</span>
        </button>
      </div>

      {/* Left Floating Zoom & Recenter Controls */}
      <div className="absolute top-14 left-3 z-10 flex flex-col gap-1.5">
        <div className="flex flex-col bg-[#111216]/90 border border-[#292C32] rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-2 text-[#F5F5F5] hover:bg-[#191B20] border-b border-[#292C32] transition"
            title="Zoom in"
            aria-label="Zoom in"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-2 text-[#F5F5F5] hover:bg-[#191B20] transition"
            title="Zoom out"
            aria-label="Zoom out"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          className="p-2 bg-[#111216]/90 hover:bg-[#191B20] border border-[#292C32] rounded-lg text-[#F5F5F5] transition"
          title="Recenter India view"
          aria-label="Recenter India view"
        >
          <Crosshair className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-[#101114]/75 z-30 flex flex-col items-center justify-center text-[#F5F5F5] space-y-2 pointer-events-auto">
          <Loader2 className="w-6 h-6 text-[#A52832] animate-spin" />
          <span className="text-xs font-medium text-[#F5F5F5]">Loading NASA FIRMS data...</span>
        </div>
      )}

      {/* No Hotspots Found Overlay */}
      {!isLoading && isMapReady && renderedCount === 0 && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-[#191B20]/95 border border-[#292C32] px-3 py-1.5 rounded-lg text-[#9CA3AF] text-xs font-medium z-20">
          No hotspots match current filters.
        </div>
      )}

      {/* Bottom-Left Compact Risk Legend */}
      <div className="absolute bottom-3 left-3 z-10 flex items-center gap-3.5 bg-[#111216]/90 border border-[#292C32] px-3.5 py-1.5 rounded-lg text-xs text-[#F5F5F5]">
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

      {/* Bottom-Right NASA FIRMS & OpenStreetMap Attribution */}
      <div className="absolute bottom-3 right-3 z-10 bg-[#111216]/90 border border-[#292C32] px-2.5 py-1 rounded-md text-[11px] text-[#9CA3AF]">
        <span>NASA FIRMS</span>
        <span className="mx-1.5 text-[#525763]">|</span>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#F5F5F5] hover:underline"
        >
          OpenStreetMap
        </a>
      </div>
    </div>
  );
};

export default MapLibreMapInner;
