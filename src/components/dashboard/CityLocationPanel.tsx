import React from 'react';
import { CitySearchRadiusResult, GeocodedLocation, Hotspot } from '../../types';
import {
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Flame,
  Radio,
  Clock,
  X,
  Navigation,
  ChevronRight,
  Send,
  AlertTriangle
} from 'lucide-react';

interface CityLocationPanelProps {
  searchResult: CitySearchRadiusResult | null;
  onClose: () => void;
  onSelectRadius: (radiusKm: number) => void;
  onSelectHotspot: (hotspot: Hotspot) => void;
  onOpenDispatch?: (hotspotId: string) => void;
}

export const CityLocationPanel: React.FC<CityLocationPanelProps> = ({
  searchResult,
  onClose,
  onSelectRadius,
  onSelectHotspot,
  onOpenDispatch,
}) => {
  if (!searchResult) return null;

  const { location, radiusKm, nearbyHotspots, hasHotspots, lastCheckedTimestamp } = searchResult;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white border-l border-slate-200 shadow-2xl flex flex-col text-slate-900 overflow-hidden font-sans animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 border border-blue-200 text-blue-600 rounded-lg">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-bold text-base text-slate-900">{location.name}</h2>
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-bold uppercase">
                {location.type}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {location.state}, India {location.district ? `(${location.district})` : ''}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
        {/* City Coordinates & Telemetry Box */}
        <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-[11px]">
            <span>City Center Geocode</span>
            <span className="font-mono font-bold text-slate-900">
              {location.latitude.toFixed(4)}° N, {location.longitude.toFixed(4)}° E
            </span>
          </div>

          {/* Configurable Radius Selector */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
            <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
              FIRMS Hotspot Search Radius:
            </span>
            <div className="flex items-center space-x-1.5 bg-white p-1 rounded-lg border border-slate-200">
              {[10, 25, 50, 100].map(r => (
                <button
                  key={r}
                  onClick={() => onSelectRadius(r)}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold transition ${
                    radiusKm === r
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {r} km {r === 25 ? '(Default)' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ZERO HOTSPOT RESULT DISPLAY */}
        {!hasHotspots ? (
          <div className="bg-emerald-50/70 border-2 border-emerald-500/40 rounded-2xl p-5 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-extrabold text-emerald-950 uppercase tracking-wide">
                    NO HOTSPOT DETECTED
                  </h3>
                  <p className="text-[11px] text-emerald-800 font-medium">
                    NASA FIRMS Thermal Telemetry Verified
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded-full">
                0 ANOMALIES
              </span>
            </div>

            {/* Checklist */}
            <div className="bg-white p-3.5 rounded-xl border border-emerald-200/80 space-y-2 text-xs">
              <div className="flex items-center space-x-2 text-slate-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Location found: <strong>{location.displayName}</strong></span>
              </div>
              <div className="flex items-center space-x-2 text-slate-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>FIRMS satellite pass telemetry checked</span>
              </div>
              <div className="flex items-center space-x-2 text-slate-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>No active thermal hotspot within <strong>{radiusKm} km</strong> of {location.name}</span>
              </div>
            </div>

            <p className="text-[11px] text-emerald-900 leading-relaxed font-medium">
              No NASA FIRMS active fire or high thermal radiative power anomaly was detected within {radiusKm} km of {location.name}.
            </p>

            <div className="flex items-center justify-between text-[11px] text-emerald-800 pt-1 border-t border-emerald-200/60 font-mono">
              <span>Last Checked:</span>
              <strong className="text-emerald-950">{lastCheckedTimestamp}</strong>
            </div>
          </div>
        ) : (
          /* HOTSPOTS FOUND DISPLAY */
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-red-50 border border-red-200 p-3 rounded-xl">
              <div className="flex items-center space-x-2">
                <Flame className="w-5 h-5 text-red-600 animate-pulse" />
                <div>
                  <h3 className="font-extrabold text-xs text-red-900 uppercase">
                    {nearbyHotspots.length} HOTSPOTS DETECTED WITHIN {radiusKm} KM
                  </h3>
                  <p className="text-[10px] text-red-700">Ranked by Haversine distance from city center</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {nearbyHotspots.map(h => (
                <div
                  key={h.id}
                  className="bg-white border border-slate-200 rounded-xl p-3.5 hover:border-blue-500 transition space-y-2 shadow-2xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-xs">{h.locationName}</span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                            h.risk.riskLevel === 'Critical'
                              ? 'bg-red-600 text-white'
                              : 'bg-amber-500 text-black'
                          }`}
                        >
                          {h.risk.riskLevel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">{h.classification}</p>
                    </div>

                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono font-bold text-xs">
                      {h.distanceKm} km away
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 font-mono text-slate-600">
                    <span>FRP: <strong className="text-red-600">{h.firms.frp} MW</strong></span>
                    <span>Coords: {h.latitude.toFixed(4)}°, {h.longitude.toFixed(4)}°</span>
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <button
                      onClick={() => onSelectHotspot(h)}
                      className="flex-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
                    >
                      View Details & Map
                    </button>
                    {onOpenDispatch && (
                      <button
                        onClick={() => onOpenDispatch(h.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center space-x-1"
                      >
                        <Send className="w-3 h-3" />
                        <span>Dispatch</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
