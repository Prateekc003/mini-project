import React, { useMemo, useState } from 'react';
import { GeocodedLocation, Hotspot, RiskLevel } from '../../types';
import { InteractiveMap } from '../map/InteractiveMap';
import { HotspotDetailsPanel } from './HotspotDetailsPanel';
import { CityLocationPanel } from './CityLocationPanel';
import { findHotspotsNearLocation } from '../../services/geocodingService';
import { Filter, MapPin, Flame, ExternalLink } from 'lucide-react';

interface LiveHotspotsViewProps {
  hotspots: Hotspot[];
  onSelectHotspot: (hotspot: Hotspot) => void;
  selectedHotspot: Hotspot | null;
  onCloseDetails: () => void;
  onUpdateStatus: (id: string, newStatus: Hotspot['status']) => void;
  onCreateIncident: (hotspot: Hotspot) => void;
  onSaveAnalystNote?: (id: string, note: string) => void;
  currentUser: any;
  searchQuery: string;
  onOpenDispatch?: (hotspotId: string) => void;
  contactsList?: any[];
  selectedCityLocation?: GeocodedLocation | null;
  radiusKm?: number;
  onSelectRadius?: (radiusKm: number) => void;
  onCloseCityLocation?: () => void;
  isLoading?: boolean;
}

function getRiskBadge(riskLevel: RiskLevel) {
  if (riskLevel === 'Critical') {
    return 'bg-red-500/15 text-red-400 border-red-500/30';
  }
  if (riskLevel === 'High') {
    return 'bg-orange-500/15 text-orange-400 border-orange-500/30';
  }
  if (riskLevel === 'Medium') {
    return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30';
  }
  return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
}

export const LiveHotspotsView: React.FC<LiveHotspotsViewProps> = ({
  hotspots,
  onSelectHotspot,
  selectedHotspot,
  onCloseDetails,
  onUpdateStatus,
  onCreateIncident,
  onSaveAnalystNote,
  currentUser,
  searchQuery,
  onOpenDispatch,
  contactsList,
  selectedCityLocation,
  radiusKm = 25,
  onSelectRadius,
  onCloseCityLocation,
  isLoading = false,
}) => {
  const [riskFilter, setRiskFilter] = useState<string>('All');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState<number>(0);

  const states = useMemo(
    () => Array.from(new Set(hotspots.map(h => h.state))).sort(),
    [hotspots]
  );

  const filteredHotspots = useMemo(() => {
    return hotspots.filter(h => {
      if (riskFilter !== 'All' && h.risk.riskLevel !== riskFilter) return false;
      if (stateFilter !== 'All' && h.state !== stateFilter) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const match =
          h.locationName.toLowerCase().includes(q) ||
          h.district.toLowerCase().includes(q) ||
          h.state.toLowerCase().includes(q) ||
          h.id.toLowerCase().includes(q) ||
          h.classification.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [hotspots, riskFilter, stateFilter, searchQuery]);

  const activeFocusedId = selectedHotspot?.id || focusedId || undefined;

  const activeHotspot =
    selectedHotspot ||
    hotspots.find(h => h.id === focusedId) ||
    null;

  const mapCenter: [number, number] = activeHotspot
    ? [
        activeHotspot.latitude || activeHotspot.firms.latitude,
        activeHotspot.longitude || activeHotspot.firms.longitude,
      ]
    : selectedCityLocation
    ? [selectedCityLocation.latitude, selectedCityLocation.longitude]
    : [20.5937, 78.9629];

  const zoomLevel = activeHotspot ? 10 : selectedCityLocation ? 10 : 5;

  const citySearchResult = selectedCityLocation
    ? findHotspotsNearLocation(selectedCityLocation, hotspots, radiusKm)
    : null;

  return (
    <div className="flex-1 bg-[#101114] overflow-y-auto p-5 sm:p-6 space-y-5 font-sans text-[#F5F5F5]">
      {/* Filter Toolbar */}
      <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Filter className="w-4 h-4 text-[#A52832]" />
          <h2 className="text-base font-semibold text-[#F5F5F5]">Live Hotspots Feed</h2>
          <span className="text-xs text-[#9CA3AF] tabular-nums">
            ({filteredHotspots.length} of {hotspots.length})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <select
            value={stateFilter}
            onChange={e => setStateFilter(e.target.value)}
            className="bg-[#101114] border border-[#292C32] rounded-lg px-3 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#A52832]"
          >
            <option value="All">All States</option>
            {states.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={riskFilter}
            onChange={e => setRiskFilter(e.target.value)}
            className="bg-[#101114] border border-[#292C32] rounded-lg px-3 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#A52832]"
          >
            <option value="All">All Risk Levels</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Split Workspace: Map + Hotspots List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#191B20] border border-[#292C32] rounded-xl overflow-hidden">
          <div className="h-[420px] lg:h-[540px] w-full relative">
            <InteractiveMap
              hotspots={filteredHotspots}
              selectedHotspotId={activeFocusedId}
              onSelectHotspot={h => {
                setFocusedId(h.id);
                setFocusTrigger(c => c + 1);
              }}
              mapCenter={mapCenter}
              zoomLevel={zoomLevel}
              selectedCityLocation={selectedCityLocation}
              radiusKm={radiusKm}
              isLoading={isLoading}
              onResetView={() => setFocusedId(null)}
              focusTrigger={focusTrigger}
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#191B20] border border-[#292C32] rounded-xl p-4 flex flex-col max-h-[542px]">
          <div className="text-sm font-semibold text-[#F5F5F5] pb-3 border-b border-[#292C32] mb-3 flex items-center justify-between">
            <span>Detected Thermal Sources</span>
            <span className="text-xs text-[#9CA3AF] font-normal">Select row to locate</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {filteredHotspots.length === 0 ? (
              <div className="text-xs text-[#9CA3AF] py-8 text-center">
                No hotspots match the selected filters.
              </div>
            ) : (
              filteredHotspots.map(h => {
                const lat = h.latitude || h.firms.latitude;
                const lng = h.longitude || h.firms.longitude;
                const isFocused = h.id === activeHotspot?.id;

                return (
                  <div
                    key={h.id}
                    onClick={() => {
                      setFocusedId(h.id);
                      setFocusTrigger(c => c + 1);
                    }}
                    className={`p-3.5 rounded-lg border cursor-pointer transition text-xs space-y-1.5 ${
                      isFocused
                        ? 'bg-[#101114] border-[#A52832]'
                        : 'bg-[#101114] border-[#292C32] hover:border-[#3D424B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Flame className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                        <span className="font-semibold text-[#F5F5F5] truncate">
                          {h.classification}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded border shrink-0 ${getRiskBadge(
                          h.risk.riskLevel
                        )}`}
                      >
                        {h.risk.riskLevel}
                      </span>
                    </div>

                    <div className="text-[#9CA3AF] truncate">
                      {h.locationName} ({h.district}, {h.state})
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] pt-1.5 border-t border-[#292C32]">
                      <span className="font-mono flex items-center gap-1 tabular-nums">
                        <MapPin className="w-3 h-3" />
                        {lat.toFixed(4)}, {lng.toFixed(4)}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[#F5F5F5] tabular-nums">
                          {h.firms.frp} MW
                        </span>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            onSelectHotspot(h);
                          }}
                          className="text-[#EF4444] hover:text-[#F5F5F5] font-medium inline-flex items-center gap-1"
                        >
                          <span>Details</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {selectedCityLocation && (
        <CityLocationPanel
          searchResult={citySearchResult}
          onClose={onCloseCityLocation || (() => {})}
          onSelectRadius={onSelectRadius || (() => {})}
          onSelectHotspot={onSelectHotspot}
          onOpenDispatch={onOpenDispatch}
        />
      )}

      <HotspotDetailsPanel
        hotspot={selectedHotspot}
        onClose={onCloseDetails}
        onUpdateStatus={onUpdateStatus}
        onCreateIncident={onCreateIncident}
        onSaveAnalystNote={onSaveAnalystNote}
        currentUser={currentUser}
        onOpenDispatch={onOpenDispatch}
        contactsList={contactsList}
      />
    </div>
  );
};
