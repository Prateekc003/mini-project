'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { GeocodedLocation, Hotspot, RiskLevel } from '../../types';
import { Loader2, Radio, Layers, Mountain, Plus, Minus, Crosshair } from 'lucide-react';

export interface LeafletMapInnerProps {
  hotspots: Hotspot[];
  selectedHotspotId?: string;
  onSelectHotspot: (hotspot: Hotspot) => void;
  mapCenter?: [number, number];
  zoomLevel?: number;
  selectedCityLocation?: GeocodedLocation | null;
  radiusKm?: number;
  isLoading?: boolean;
  onResetView?: () => void;
  focusTrigger?: number;
}

const DEFAULT_CENTER: [number, number] = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const SATELLITE_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

function extractValidCoordinates(hotspot: Hotspot): { lat: number; lng: number } | null {
  try {
    const rawLat = hotspot.latitude ?? hotspot.firms?.latitude;
    const rawLng = hotspot.longitude ?? hotspot.firms?.longitude;

    if (rawLat === undefined || rawLat === null || rawLng === undefined || rawLng === null) {
      return null;
    }

    const lat = typeof rawLat === 'number' ? rawLat : parseFloat(String(rawLat));
    const lng = typeof rawLng === 'number' ? rawLng : parseFloat(String(rawLng));

    if (Number.isNaN(lat) || Number.isNaN(lng) || !Number.isFinite(lat) || !Number.isFinite(lng)) {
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

interface RiskVisualStyle {
  color: string;
  haloRgba: string;
  midRgba: string;
  badgeBg: string;
  badgeBorder: string;
  label: RiskLevel;
  isCritical: boolean;
}

function getRiskVisualStyle(riskLevel?: RiskLevel): RiskVisualStyle {
  if (riskLevel === 'Critical') {
    return {
      color: '#EF4444', // Red
      haloRgba: 'rgba(239, 68, 68, 0.28)',
      midRgba: 'rgba(239, 68, 68, 0.50)',
      badgeBg: 'rgba(239, 68, 68, 0.16)',
      badgeBorder: 'rgba(239, 68, 68, 0.45)',
      label: 'Critical',
      isCritical: true,
    };
  }

  if (riskLevel === 'High') {
    return {
      color: '#F97316', // Orange
      haloRgba: 'rgba(249, 115, 22, 0.26)',
      midRgba: 'rgba(249, 115, 22, 0.46)',
      badgeBg: 'rgba(249, 115, 22, 0.16)',
      badgeBorder: 'rgba(249, 115, 22, 0.45)',
      label: 'High',
      isCritical: false,
    };
  }

  if (riskLevel === 'Medium') {
    return {
      color: '#EAB308', // Yellow
      haloRgba: 'rgba(234, 179, 8, 0.26)',
      midRgba: 'rgba(234, 179, 8, 0.46)',
      badgeBg: 'rgba(234, 179, 8, 0.16)',
      badgeBorder: 'rgba(234, 179, 8, 0.45)',
      label: 'Medium',
      isCritical: false,
    };
  }

  return {
    color: '#22C55E', // Green
    haloRgba: 'rgba(34, 197, 94, 0.24)',
    midRgba: 'rgba(34, 197, 94, 0.42)',
    badgeBg: 'rgba(34, 197, 94, 0.16)',
    badgeBorder: 'rgba(34, 197, 94, 0.45)',
    label: 'Low',
    isCritical: false,
  };
}

const ICON_CACHE = new Map<string, L.DivIcon>();

function getHotspotDivIcon(riskLevel: RiskLevel | undefined, isSelected: boolean): L.DivIcon {
  const style = getRiskVisualStyle(riskLevel);
  const cacheKey = `${style.label}-${isSelected ? 'selected' : 'default'}`;
  const cached = ICON_CACHE.get(cacheKey);
  if (cached) return cached;

  const outerSize = isSelected ? 40 : style.isCritical ? 34 : 28;
  const dotSize = isSelected ? 15 : style.isCritical ? 12 : 10;

  const pulseClass = style.isCritical || isSelected ? 'fireguard-marker-pulse' : '';
  const html = `
    <div style="position: relative; width: ${outerSize}px; height: ${outerSize}px; display: flex; align-items: center; justify-content: center;">
      <div class="${pulseClass}" style="
        position: absolute;
        width: ${outerSize}px;
        height: ${outerSize}px;
        border-radius: 50%;
        background: ${style.haloRgba};
      "></div>
      <div style="
        position: absolute;
        width: ${Math.round(outerSize * 0.64)}px;
        height: ${Math.round(outerSize * 0.64)}px;
        border-radius: 50%;
        background: ${style.midRgba};
      "></div>
      <div style="
        position: relative;
        width: ${dotSize}px;
        height: ${dotSize}px;
        border-radius: 50%;
        background: ${style.color};
        border: ${isSelected ? '2.5px solid #FFFFFF' : '2px solid rgba(255, 255, 255, 0.92)'};
        box-shadow: 0 0 ${isSelected ? '12px' : '8px'} ${style.color}, 0 2px 4px rgba(0,0,0,0.45);
      "></div>
    </div>
  `;

  const icon = L.divIcon({
    html,
    className: 'fireguard-leaflet-marker',
    iconSize: [outerSize, outerSize],
    iconAnchor: [outerSize / 2, outerSize / 2],
    popupAnchor: [0, -(outerSize / 2) - 2],
  });

  ICON_CACHE.set(cacheKey, icon);
  return icon;
}

function createCityMarkerIcon(): L.DivIcon {
  const html = `
    <div style="position: relative; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center;">
      <div style="position: absolute; width: 26px; height: 26px; border-radius: 50%; background: rgba(165, 40, 50, 0.35);"></div>
      <div style="
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #A52832;
        border: 2px solid #F5F5F5;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.55);
      "></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'fireguard-city-marker',
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
  });
}

interface MapControllerProps {
  mapRef: React.MutableRefObject<L.Map | null>;
  center: [number, number];
  zoom: number;
  selectedHotspotId?: string;
  selectedCityLocation?: GeocodedLocation | null;
  focusTrigger?: number;
  markerRefs: React.MutableRefObject<Map<string, L.Marker>>;
}

const MapController: React.FC<MapControllerProps> = ({
  mapRef,
  center,
  zoom,
  selectedHotspotId,
  selectedCityLocation,
  focusTrigger,
  markerRefs,
}) => {
  const map = useMap();
  const isInitialMountRef = useRef(true);

  useEffect(() => {
    mapRef.current = map;
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 120);

    const container = map.getContainer();
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      if (mapRef.current === map) {
        mapRef.current = null;
      }
    };
  }, [map, mapRef]);

  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }

    const targetZoom = selectedHotspotId ? Math.max(zoom, 10) : zoom;
    const currentCenter = map.getCenter();
    const currentZoom = map.getZoom();
    const alreadyAtTarget =
      Math.abs(currentCenter.lat - center[0]) < 0.0005 &&
      Math.abs(currentCenter.lng - center[1]) < 0.0005 &&
      Math.abs(currentZoom - targetZoom) < 0.2;

    const openSelectedPopup = () => {
      if (!selectedHotspotId) return;
      const marker = markerRefs.current.get(selectedHotspotId);
      if (marker && !marker.isPopupOpen()) {
        marker.openPopup();
      }
    };

    if (alreadyAtTarget) {
      openSelectedPopup();
      return;
    }

    if (selectedHotspotId) {
      map.once('moveend', openSelectedPopup);
    }

    map.flyTo(center, targetZoom, { duration: 0.85 });

    return () => {
      map.off('moveend', openSelectedPopup);
    };
  }, [center, zoom, selectedHotspotId, focusTrigger, map, markerRefs]);

  useEffect(() => {
    if (selectedCityLocation) {
      map.flyTo([selectedCityLocation.latitude, selectedCityLocation.longitude], 10, {
        duration: 0.85,
      });
    }
  }, [selectedCityLocation, map]);

  return null;
};

export const LeafletMapInner: React.FC<LeafletMapInnerProps> = ({
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
  mapCenter = DEFAULT_CENTER,
  zoomLevel = DEFAULT_ZOOM,
  selectedCityLocation,
  radiusKm = 25,
  isLoading = false,
  onResetView,
  focusTrigger,
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const markerRefs = useRef<Map<string, L.Marker>>(new Map());

  const [mapMode, setMapMode] = useState<'satellite' | 'terrain'>('terrain');
  const [satelliteFallback, setSatelliteFallback] = useState<boolean>(false);

  const validHotspots = useMemo(() => {
    return hotspots
      .map(hotspot => {
        const coords = extractValidCoordinates(hotspot);
        if (!coords) return null;
        return { hotspot, coords };
      })
      .filter((item): item is { hotspot: Hotspot; coords: { lat: number; lng: number } } => item !== null);
  }, [hotspots]);

  const cityIcon = useMemo(() => createCityMarkerIcon(), []);

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const handleResetView = () => {
    mapRef.current?.closePopup();
    mapRef.current?.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.7 });
    if (onResetView) {
      onResetView();
    }
  };

  const activeTileUrl =
    mapMode === 'satellite' && !satelliteFallback ? SATELLITE_TILE_URL : OSM_TILE_URL;

  const activeAttribution =
    mapMode === 'satellite' && !satelliteFallback
      ? 'Esri World Imagery'
      : 'OpenStreetMap';

  return (
    <div className="w-full h-full min-h-[380px] relative z-0 isolate bg-[#101114] overflow-hidden">
      <MapContainer
        center={mapCenter}
        zoom={zoomLevel}
        scrollWheelZoom={true}
        zoomControl={false}
        attributionControl={false}
        className="w-full h-full z-0"
        style={{ width: '100%', height: '100%', background: '#101114' }}
      >
        <MapController
          mapRef={mapRef}
          center={mapCenter}
          zoom={zoomLevel}
          selectedHotspotId={selectedHotspotId}
          selectedCityLocation={selectedCityLocation}
          focusTrigger={focusTrigger}
          markerRefs={markerRefs}
        />

        <TileLayer
          key={`${mapMode}-${satelliteFallback ? 'osm-fallback' : 'primary'}`}
          url={activeTileUrl}
          maxZoom={18}
          eventHandlers={{
            tileerror: () => {
              if (mapMode === 'satellite' && !satelliteFallback) {
                setSatelliteFallback(true);
              }
            },
          }}
        />

        {selectedCityLocation && (
          <>
            <Circle
              center={[selectedCityLocation.latitude, selectedCityLocation.longitude]}
              radius={radiusKm * 1000}
              pathOptions={{
                color: '#A52832',
                fillColor: '#A52832',
                fillOpacity: 0.08,
                weight: 1.5,
                dashArray: '5, 5',
              }}
            />
            <Marker
              position={[selectedCityLocation.latitude, selectedCityLocation.longitude]}
              icon={cityIcon}
              zIndexOffset={900}
            >
              <Popup className="fireguard-leaflet-popup" autoPan={false}>
                <div className="px-3 py-2 bg-[#191B20] text-[#F5F5F5] text-xs font-medium rounded-lg">
                  {selectedCityLocation.displayName}
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {validHotspots.map(({ hotspot, coords }) => {
          const isSelected = hotspot.id === selectedHotspotId;
          const style = getRiskVisualStyle(hotspot.risk?.riskLevel);
          const icon = getHotspotDivIcon(hotspot.risk?.riskLevel, isSelected);

          return (
            <Marker
              key={hotspot.id}
              position={[coords.lat, coords.lng]}
              icon={icon}
              zIndexOffset={isSelected ? 1000 : style.isCritical ? 300 : 100}
              ref={instance => {
                if (instance) {
                  markerRefs.current.set(hotspot.id, instance);
                } else {
                  markerRefs.current.delete(hotspot.id);
                }
              }}
              eventHandlers={{
                click: () => {
                  onSelectHotspot(hotspot);
                },
              }}
            >
              <Popup className="fireguard-leaflet-popup" maxWidth={300} autoPan={false}>
                <div className="p-3.5 bg-[#191B20] text-[#F5F5F5] min-w-[235px] max-w-[280px] rounded-lg space-y-2">
                  <div className="flex items-start justify-between gap-2 border-b border-[#292C32] pb-2">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono text-[#9CA3AF] uppercase tracking-wider">
                        {hotspot.id}
                      </div>
                      <h4 className="font-semibold text-xs text-[#F5F5F5] leading-snug mt-0.5">
                        {hotspot.locationName}
                      </h4>
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded border shrink-0"
                      style={{
                        color: style.color,
                        backgroundColor: style.badgeBg,
                        borderColor: style.badgeBorder,
                      }}
                    >
                      {hotspot.risk.riskLevel}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px] text-[#D1D5DB]">
                    <div className="flex justify-between gap-3">
                      <span className="text-[#9CA3AF] shrink-0">Location &amp; District:</span>
                      <span className="text-[#F5F5F5] font-medium text-right">
                        {hotspot.district}, {hotspot.state}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#9CA3AF] shrink-0">Source Type:</span>
                      <span className="text-[#F5F5F5] font-medium text-right">
                        {hotspot.classification}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#9CA3AF] shrink-0">Coordinates:</span>
                      <span className="font-mono text-[#F5F5F5] text-right tabular-nums">
                        {coords.lat.toFixed(4)}° N, {coords.lng.toFixed(4)}° E
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#9CA3AF] shrink-0">Risk Level:</span>
                      <span className="font-semibold text-right" style={{ color: style.color }}>
                        {hotspot.risk.riskLevel} ({hotspot.risk.overallScore}/100)
                      </span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Top-Left Live Monitoring Pill */}
      <div className="absolute top-3 left-3 z-[400] flex items-center gap-2 bg-[#111216]/90 border border-[#292C32] px-3 py-1.5 rounded-lg text-xs font-medium text-[#F5F5F5] pointer-events-none">
        <Radio className="w-3.5 h-3.5 text-[#EF4444]" />
        <span>Live Monitoring</span>
      </div>

      {/* Top-Right Satellite / Terrain Switcher */}
      <div className="absolute top-3 right-3 z-[400] flex items-center bg-[#111216]/95 border border-[#292C32] p-0.5 rounded-lg text-xs shadow-md">
        <button
          type="button"
          aria-pressed={mapMode === 'satellite'}
          onClick={() => {
            setSatelliteFallback(false);
            setMapMode('satellite');
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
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
          aria-pressed={mapMode === 'terrain'}
          onClick={() => setMapMode('terrain')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
            mapMode === 'terrain'
              ? 'bg-[#A52832] text-[#F5F5F5]'
              : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
          }`}
        >
          <Mountain className="w-3 h-3" />
          <span>Terrain</span>
        </button>
      </div>

      {/* Left Floating Zoom & Reset Controls */}
      <div className="absolute top-14 left-3 z-[400] flex flex-col gap-1.5">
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
          onClick={handleResetView}
          className="p-2 bg-[#111216]/90 hover:bg-[#191B20] border border-[#292C32] rounded-lg text-[#F5F5F5] transition"
          title="Reset map view"
          aria-label="Reset map view"
        >
          <Crosshair className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-[#101114]/75 z-[500] flex flex-col items-center justify-center text-[#F5F5F5] space-y-2 pointer-events-auto">
          <Loader2 className="w-6 h-6 text-[#A52832] animate-spin" />
          <span className="text-xs font-medium text-[#F5F5F5]">Loading NASA FIRMS data...</span>
        </div>
      )}

      {/* No Hotspots Found Overlay */}
      {!isLoading && validHotspots.length === 0 && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-[#191B20]/95 border border-[#292C32] px-3 py-1.5 rounded-lg text-[#9CA3AF] text-xs font-medium z-[400]">
          No hotspots match current filters.
        </div>
      )}

      {/* Bottom-Left Risk Legend */}
      <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 bg-[#111216]/90 border border-[#292C32] px-3 py-1.5 rounded-lg text-xs text-[#F5F5F5]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] inline-block" />
          <span>Critical</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F97316] inline-block" />
          <span>High</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EAB308] inline-block" />
          <span>Medium</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] inline-block" />
          <span>Low</span>
        </span>
      </div>

      {/* Bottom-Right NASA FIRMS & Map Attribution */}
      <div className="absolute bottom-3 right-3 z-[400] bg-[#111216]/90 border border-[#292C32] px-2.5 py-1 rounded-md text-[11px] text-[#9CA3AF]">
        <span>NASA FIRMS</span>
        <span className="mx-1.5 text-[#525763]">|</span>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#F5F5F5] hover:underline"
        >
          {activeAttribution}
        </a>
      </div>
    </div>
  );
};

export default LeafletMapInner;
