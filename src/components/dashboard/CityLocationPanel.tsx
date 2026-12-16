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
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-[#0F172A] border-l border-[#1E293B] shadow-2xl flex flex-col text-slate-100 overflow-hidden font-sans animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-[#1E293B] bg-[#0D1322] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-950/60 border border-blue-800/60 text-blue-400 rounded-lg">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-bold text-base text-white">{location.name}</h2>
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-900/60 border border-blue-700/50 text-blue-300 font-bold uppercase">
                {location.type}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              {location.state}, India {location.district ? `(${location.district})` : ''}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-[#1E293B] transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
        {/* City Coordinates & Telemetry Box */}
        <div className="bg-[#111827] border border-[#1E293B] p-3.5 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-[11px]">
            <span>City Center Geocode</span>
            <span className="font-mono font-bold text-slate-100">
              {location.latitude.toFixed(4)}° N, {location.longitude.toFixed(4)}° E
            </span>
          </div>

          {/* Configurable Radius Selector */}
          <div className="pt-2 border-t border-[#1E293B] flex items-center justify-between">
            <span className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">
              FIRMS Hotspot Search Radius:
            </span>
            <div className="flex items-center space-x-1.5 bg-[#0B0F17] p-1 rounded-lg border border-[#1E293B]">
              {[10, 25, 50, 100].map(r => (
                <button
                  key={r}
                  onClick={() => onSelectRadius(r)}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold transition ${
                    radiusKm === r
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-400 hover:bg-[#1E293B]'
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
          <div className="bg-emerald-950/40 border-2 border-emerald-500/40 rounded-2xl p-5 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="text-sm font-extrabold text-emerald-200 uppercase tracking-wide">
                    NO HOTSPOT DETECTED
                  </h3>
                  <p className="text-[11px] text-emerald-400 font-medium">
                    NASA FIRMS Thermal Telemetry Verified
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded-full">
                0 ANOMALIES
              </span>
            </div>

            {/* Checklist */}
            <div className="bg-[#0B0F17] p-3.5 rounded-xl border border-emerald-900/50 space-y-2 text-xs">
              <div className="flex items-center space-x-2 text-slate-200 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Location found: <strong className="text-white">{location.displayName}</strong></span>
              </div>
              <div className="flex items-center space-x-2 text-slate-200 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>FIRMS satellite pass telemetry checked</span>
              </div>
              <div className="flex items-center space-x-2 text-slate-200 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>No active thermal hotspot within <strong className="text-white">{radiusKm} km</strong> of {location.name}</span>
              </div>
            </div>

            <p className="text-[11px] text-emerald-300 leading-relaxed font-medium">
              No NASA FIRMS active fire or high thermal radiative power anomaly was detected within {radiusKm} km of {location.name}.
            </p>

            <div className="flex items-center justify-between text-[11px] text-emerald-400 pt-1 border-t border-emerald-900/60 font-mono">
              <span>Last Checked:</span>
              <strong className="text-emerald-200">{lastCheckedTimestamp}</strong>
            </div>
          </div>
        ) : (
          /* HOTSPOTS FOUND DISPLAY */
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-red-950/40 border border-red-800/50 p-3 rounded-xl">
              <div className="flex items-center space-x-2">
                <Flame className="w-5 h-5 text-red-500 animate-pulse" />
                <div>
                  <h3 className="font-extrabold text-xs text-red-200 uppercase">
                    {nearbyHotspots.length} HOTSPOTS DETECTED WITHIN {radiusKm} KM
                  </h3>
                  <p className="text-[10px] text-red-400">Ranked by Haversine distance from city center</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {nearbyHotspots.map(h => (
                <div
                  key={h.id}
                  className="bg-[#111827] border border-[#1E293B] rounded-xl p-3.5 hover:border-blue-500/80 transition space-y-2 shadow-2xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-100 text-xs">{h.locationName}</span>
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
                      <p className="text-[11px] text-slate-400">{h.classification}</p>
                    </div>

                    <span className="px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800/60 text-blue-300 font-mono font-bold text-xs">
                      {h.distanceKm} km away
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#1E293B] font-mono text-slate-400">
                    <span>FRP: <strong className="text-red-400">{h.firms.frp} MW</strong></span>
                    <span>Coords: {h.latitude.toFixed(4)}°, {h.longitude.toFixed(4)}°</span>
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <button
                      onClick={() => onSelectHotspot(h)}
                      className="flex-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition"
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
