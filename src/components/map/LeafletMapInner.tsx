'use client';

import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Hotspot } from '../../types';
import { Flame, Activity } from 'lucide-react';

interface LeafletMapInnerProps {
  hotspots: Hotspot[];
  selectedHotspotId?: string;
  onSelectHotspot: (hotspot: Hotspot) => void;
  mapCenter?: [number, number];
  zoomLevel?: number;
  isLoading?: boolean;
}

// Marker colors strictly defined per PPT section 6:
// RED = Critical / Industrial Fire
// ORANGE = Warning
// BLUE/CYAN = Thermal Hotspot / Gas Flare
// GREEN = Normal / Verified Safe
function createCustomMarkerIcon(hotspot: Hotspot) {
  const { status, classification, risk } = hotspot;
  
  let color = '#0891B2'; // Blue/Cyan default
  let bgGlow = 'rgba(8, 145, 178, 0.2)';
  let iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`;

  if (status === 'active_fire' || classification === 'Industrial Fire' || risk.riskLevel === 'Critical') {
    color = '#DC2626'; // RED = Critical / Industrial Fire
    bgGlow = 'rgba(220, 38, 38, 0.3)';
  } else if (status === 'high_risk_anomaly' || risk.riskLevel === 'High') {
    color = '#F59E0B'; // ORANGE = Warning
    bgGlow = 'rgba(245, 158, 11, 0.3)';
  } else if (status === 'verified_safe' || classification === 'False Positive') {
    color = '#16A34A'; // GREEN = Normal / Verified Safe
    bgGlow = 'rgba(22, 163, 74, 0.2)';
  } else {
    color = '#0891B2'; // BLUE/CYAN = Thermal Hotspot
  }

  const isCritical = risk.riskLevel === 'Critical';

  const svgHtml = `
    <div style="position: relative; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">
      ${isCritical ? `<div style="
        position: absolute;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: ${bgGlow};
        animation: pulse-ring-light 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
      "></div>` : ''}
      <div style="
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: #FFFFFF;
        border: 2px solid ${color};
        box-shadow: 0 4px 10px rgba(15, 23, 42, 0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        color: ${color};
      ">
        ${iconSvg}
      </div>
    </div>
  `;

  return L.divIcon({
    html: svgHtml,
    className: 'custom-gis-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

function MapViewUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.2 });
  }, [center, zoom, map]);
  return null;
}

export const LeafletMapInner: React.FC<LeafletMapInnerProps> = ({
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
  mapCenter = [20.5937, 78.9629],
  zoomLevel = 5,
}) => {
  const activeCenter: [number, number] = mapCenter;

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={activeCenter}
        zoom={zoomLevel}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%', background: '#F8FAFC' }}
        attributionControl={false}
      >
        <MapViewUpdater center={activeCenter} zoom={zoomLevel} />

        {/* Standard OpenStreetMap Raster Tile Layer (No API Key Required) */}
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {hotspots.map(h => {
          const isSelected = h.id === selectedHotspotId;
          const icon = createCustomMarkerIcon(h);

          return (
            <React.Fragment key={h.id}>
              {h.risk.riskLevel === 'Critical' && (
                <CircleMarker
                  center={[h.firms.latitude, h.firms.longitude]}
                  radius={20}
                  pathOptions={{
                    color: '#DC2626',
                    fillColor: '#DC2626',
                    fillOpacity: 0.1,
                    weight: 1.5,
                    dashArray: '4, 4',
                  }}
                />
              )}

              <Marker
                position={[h.firms.latitude, h.firms.longitude]}
                icon={icon}
                eventHandlers={{
                  click: () => onSelectHotspot(h),
                }}
              >
                <Popup className="custom-gis-popup">
                  <div className="p-3 bg-white rounded-lg text-slate-900 min-w-[240px]">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2">
                      <span className="font-mono font-bold text-xs text-blue-600">{h.id}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          h.risk.riskLevel === 'Critical'
                            ? 'bg-red-100 text-red-700 border border-red-200'
                            : h.risk.riskLevel === 'High'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {h.risk.riskLevel} Risk ({h.risk.overallScore}/100)
                      </span>
                    </div>

                    <h4 className="font-bold text-xs text-slate-900 mb-1 leading-snug">
                      {h.locationName}
                    </h4>

                    <div className="text-[11px] text-slate-600 space-y-1 mb-3">
                      <p>• <strong>Location:</strong> {h.district}, {h.state}</p>
                      <p>• <strong>Category:</strong> {h.classification}</p>
                      <p>• <strong>FRP:</strong> {h.firms.frp} MW</p>
                      <p>• <strong>Facility:</strong> {h.nearestFacility?.name || 'Unmapped'} ({h.nearestFacility?.distanceKm} km)</p>
                    </div>

                    <button
                      onClick={() => onSelectHotspot(h)}
                      className="w-full flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-1.5 rounded transition shadow-xs"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Inspect Details</span>
                    </button>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default LeafletMapInner;
