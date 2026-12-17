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
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-[#111216] border-l border-[#292C32] shadow-2xl flex flex-col text-[#F5F5F5] overflow-hidden font-sans">
      {/* Header */}
      <div className="p-4 border-b border-[#292C32] bg-[#191B20] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-[#2B171A] border border-[#A52832]/40 text-[#EF4444] rounded-lg">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-semibold text-base text-[#F5F5F5]">{location.name}</h2>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#101114] border border-[#292C32] text-[#9CA3AF] font-medium uppercase">
                {location.type}
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF]">
              {location.state}, India {location.district ? `(${location.district})` : ''}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#23262E] transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
        {/* City Coordinates & Telemetry Box */}
        <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between text-[#9CA3AF] text-[11px]">
            <span>City Center Geocode</span>
            <span className="font-mono font-semibold text-[#F5F5F5]">
              {location.latitude.toFixed(4)}° N, {location.longitude.toFixed(4)}° E
            </span>
          </div>

          {/* Configurable Radius Selector */}
          <div className="pt-2.5 border-t border-[#292C32] flex items-center justify-between">
            <span className="font-medium text-[#9CA3AF] text-[11px]">
              Search Radius:
            </span>
            <div className="flex items-center space-x-1.5 bg-[#101114] p-1 rounded-lg border border-[#292C32]">
              {[10, 25, 50, 100].map(r => (
                <button
                  key={r}
                  onClick={() => onSelectRadius(r)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium transition ${
                    radiusKm === r
                      ? 'bg-[#A52832] text-[#F5F5F5]'
                      : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                  }`}
                >
                  {r} km
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ZERO HOTSPOT RESULT DISPLAY */}
        {!hasHotspots ? (
          <div className="bg-[#191B20] border border-[#22C55E]/35 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <ShieldCheck className="w-6 h-6 text-[#22C55E] shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-[#F5F5F5]">
                    No Hotspot Detected
                  </h3>
                  <p className="text-[11px] text-[#22C55E]">
                    NASA FIRMS Thermal Telemetry Verified
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-[#16291E] text-[#22C55E] border border-[#22C55E]/30 text-[11px] font-medium rounded-md">
                0 Anomalies
              </span>
            </div>

            <div className="bg-[#101114] p-3.5 rounded-lg border border-[#292C32] space-y-2 text-xs">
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
            <div className="flex items-center justify-between bg-[#2B171A] border border-[#EF4444]/35 p-3.5 rounded-xl">
              <div className="flex items-center space-x-2.5">
                <Flame className="w-5 h-5 text-[#EF4444]" />
                <div>
                  <h3 className="font-semibold text-xs text-[#F5F5F5]">
                    {nearbyHotspots.length} Hotspots Detected Within {radiusKm} km
                  </h3>
                  <p className="text-[11px] text-[#9CA3AF]">Ranked by distance from city center</p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {nearbyHotspots.map(h => (
                <div
                  key={h.id}
                  className="bg-[#191B20] border border-[#292C32] rounded-xl p-3.5 hover:border-[#3D424B] transition space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-[#F5F5F5] text-xs">{h.locationName}</span>
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded uppercase ${
                            h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High'
                              ? 'bg-[#EF4444]/15 text-[#EF4444]'
                              : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                          }`}
                        >
                          {h.risk.riskLevel}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#9CA3AF]">{h.classification}</p>
                    </div>

                    <span className="px-2 py-0.5 rounded bg-[#101114] border border-[#292C32] text-[#F5F5F5] font-mono text-xs shrink-0">
                      {h.distanceKm} km
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-[#292C32] font-mono text-[#9CA3AF]">
                    <span>FRP: <strong className="text-[#EF4444]">{h.firms.frp} MW</strong></span>
                    <span>Coords: {h.latitude.toFixed(4)}°, {h.longitude.toFixed(4)}°</span>
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <button
                      onClick={() => onSelectHotspot(h)}
                      className="flex-1 py-2 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium transition"
                    >
                      View Details &amp; Map
                    </button>
                    {onOpenDispatch && (
                      <button
                        onClick={() => onOpenDispatch(h.id)}
                        className="px-3 py-2 rounded-lg bg-[#101114] hover:bg-[#23262E] border border-[#292C32] text-[#F5F5F5] text-xs font-medium transition flex items-center space-x-1"
                      >
                        <Send className="w-3 h-3 text-[#EF4444]" />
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
