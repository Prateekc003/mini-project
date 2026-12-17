import React, { useMemo, useState } from 'react';
import { GeocodedLocation, Hotspot } from '../../types';
import { InteractiveMap } from '../map/InteractiveMap';
import { HotspotDetailsPanel } from './HotspotDetailsPanel';
import { CityLocationPanel } from './CityLocationPanel';
import { findHotspotsNearLocation } from '../../services/geocodingService';
import {
  Flame,
  AlertTriangle,
  Layers,
  MapPin,
  Clock,
  Copy,
  Check,
  Thermometer,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

interface IntelligenceDashboardProps {
  hotspots: Hotspot[];
  onSelectHotspot: (hotspot: Hotspot) => void;
  selectedHotspot: Hotspot | null;
  onCloseDetails: () => void;
  onUpdateStatus: (id: string, newStatus: Hotspot['status']) => void;
  onCreateIncident: (hotspot: Hotspot) => void;
  currentUser: any;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenDispatch?: (hotspotId: string) => void;
  contactsList?: any[];
  selectedCityLocation?: GeocodedLocation | null;
  radiusKm?: number;
  onSelectRadius?: (radiusKm: number) => void;
  onCloseCityLocation?: () => void;
  isLoading?: boolean;
}

const DISTRICT_COORDINATES: Record<string, [number, number]> = {
  ramanagara: [12.7150, 77.2814],
  bengaluru: [12.9716, 77.5946],
  jamnagar: [22.4707, 70.0577],
  surat: [21.1702, 72.8311],
  thane: [19.2183, 72.9781],
  mumbai: [19.0760, 72.8777],
  delhi: [28.6139, 77.2090],
  hazira: [21.1147, 72.6581],
  vapi: [20.375, 72.905],
  peenya: [13.0315, 77.5182],
  angul: [20.8402, 85.1523],
};

const SHORT_CLASS_LABELS: Record<string, string> = {
  'Industrial Flare / Refinery Activity': 'Industrial Flare',
  'Power Plant / Thermal Facility': 'Power Plant',
  'Brick Kiln / Furnace': 'Brick Kiln',
  'Mining / Quarry Activity': 'Mining Activity',
  'Agricultural Burning': 'Ag Burn',
  'Forest / Vegetation Fire': 'Wildfire',
  'Unknown Thermal Source': 'Unknown Source',
};

const CLASSIFICATION_COLORS = ['#EF4444', '#F59E0B', '#EAB308', '#22C55E'];

function getRiskBadgeClasses(riskLevel: Hotspot['risk']['riskLevel']) {
  if (riskLevel === 'Critical' || riskLevel === 'High') {
    return 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30';
  }
  if (riskLevel === 'Medium') {
    return 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30';
  }
  return 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30';
}

export const IntelligenceDashboard: React.FC<IntelligenceDashboardProps> = ({
  hotspots,
  onSelectHotspot,
  selectedHotspot,
  onCloseDetails,
  onUpdateStatus,
  onCreateIncident,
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
  const [focusedHotspotId, setFocusedHotspotId] = useState<string | null>(null);
  const [copiedCoords, setCopiedCoords] = useState(false);

  const citySearchResult = selectedCityLocation
    ? findHotspotsNearLocation(selectedCityLocation, hotspots, radiusKm)
    : null;

  const totalThermalHotspots = hotspots.length;
  const totalHighRiskEvents = hotspots.filter(
    h => h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High'
  ).length;
  const totalFacilities = hotspots.reduce((acc, h) => acc + h.osm.length, 0);

  const filteredHotspots = useMemo(() => {
    if (searchQuery.trim() === '') return hotspots;
    const q = searchQuery.toLowerCase();
    return hotspots.filter(h => {
      const matchName = h.locationName.toLowerCase().includes(q);
      const matchDistrict = h.district.toLowerCase().includes(q);
      const matchState = h.state.toLowerCase().includes(q);
      const matchId = h.id.toLowerCase().includes(q);
      const matchFacility = h.nearestFacility?.name.toLowerCase().includes(q);
      return matchName || matchDistrict || matchState || matchId || matchFacility;
    });
  }, [hotspots, searchQuery]);

  const activeIncidentHotspot = useMemo(() => {
    if (selectedHotspot) return selectedHotspot;
    if (focusedHotspotId) {
      const found = hotspots.find(h => h.id === focusedHotspotId);
      if (found) return found;
    }
    return filteredHotspots[0] || hotspots[0] || null;
  }, [selectedHotspot, focusedHotspotId, hotspots, filteredHotspots]);

  let mapCenter: [number, number] = [20.5937, 78.9629];
  let zoomLevel = 4.8;

  if (selectedHotspot) {
    mapCenter = [
      selectedHotspot.latitude || selectedHotspot.firms.latitude,
      selectedHotspot.longitude || selectedHotspot.firms.longitude,
    ];
    zoomLevel = 10;
  } else if (focusedHotspotId && activeIncidentHotspot) {
    mapCenter = [
      activeIncidentHotspot.latitude || activeIncidentHotspot.firms.latitude,
      activeIncidentHotspot.longitude || activeIncidentHotspot.firms.longitude,
    ];
    zoomLevel = 10;
  } else if (selectedCityLocation) {
    mapCenter = [selectedCityLocation.latitude, selectedCityLocation.longitude];
    zoomLevel = 10;
  } else if (searchQuery.trim() !== '') {
    const qLower = searchQuery.toLowerCase().trim();
    const matchedDistrict = Object.keys(DISTRICT_COORDINATES).find(d => qLower.includes(d));
    if (matchedDistrict) {
      mapCenter = DISTRICT_COORDINATES[matchedDistrict];
      zoomLevel = 10;
    } else if (qLower.includes(',')) {
      const parts = qLower.split(',').map(p => parseFloat(p.trim()));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        mapCenter = [parts[0], parts[1]];
        zoomLevel = 10;
      }
    } else if (filteredHotspots.length > 0) {
      const firstHit = filteredHotspots[0];
      mapCenter = [
        firstHit.latitude || firstHit.firms.latitude,
        firstHit.longitude || firstHit.firms.longitude,
      ];
      zoomLevel = 9;
    }
  }

  const classificationChartData = useMemo(() => {
    const source = filteredHotspots.length > 0 ? filteredHotspots : hotspots;
    if (source.length === 0) return [];

    const counts: Record<string, number> = {};
    source.forEach(h => {
      counts[h.classification] = (counts[h.classification] || 0) + 1;
    });

    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const topEntries = sorted.slice(0, 3);
    const remainingCount = sorted.slice(3).reduce((acc, [, count]) => acc + count, 0);

    const grouped =
      remainingCount > 0
        ? [...topEntries, ['Other', remainingCount] as [string, number]]
        : topEntries;

    const total = source.length;
    let runningPct = 0;

    return grouped.map(([rawName, count], idx) => {
      const isLast = idx === grouped.length - 1;
      const pct = isLast ? Math.max(0, 100 - runningPct) : Math.round((count / total) * 100);
      runningPct += pct;
      return {
        name: SHORT_CLASS_LABELS[rawName] || rawName,
        fullName: rawName,
        count,
        value: pct,
        color: CLASSIFICATION_COLORS[idx % CLASSIFICATION_COLORS.length],
      };
    });
  }, [filteredHotspots, hotspots]);

  const topClassificationPct = classificationChartData[0]?.value ?? 0;

  const activeLat = activeIncidentHotspot
    ? activeIncidentHotspot.latitude || activeIncidentHotspot.firms.latitude
    : 20.5937;
  const activeLng = activeIncidentHotspot
    ? activeIncidentHotspot.longitude || activeIncidentHotspot.firms.longitude
    : 78.9629;

  const handleCopyCoords = () => {
    const text = `${activeLat.toFixed(4)}, ${activeLng.toFixed(4)}`;
    navigator.clipboard.writeText(text);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  return (
    <div className="flex-1 relative bg-[#101114] flex flex-col overflow-y-auto font-sans p-5 sm:p-6 gap-5">
      {/* Main Focus Grid: Large Map (Left) + Recent Incident & Fire Classification (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Map */}
        <div className="lg:col-span-7 xl:col-span-8 bg-[#191B20] border border-[#292C32] rounded-xl overflow-hidden h-[420px] sm:h-[480px] lg:h-[510px] relative">
          <InteractiveMap
            hotspots={filteredHotspots}
            selectedHotspotId={activeIncidentHotspot?.id}
            onSelectHotspot={h => setFocusedHotspotId(h.id)}
            mapCenter={mapCenter}
            zoomLevel={zoomLevel}
            selectedCityLocation={selectedCityLocation}
            radiusKm={radiusKm}
            isLoading={isLoading}
          />
        </div>

        {/* Right Side Column */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
          {/* Recent Incident Card */}
          <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-5 flex flex-col justify-between gap-4">
            <h2 className="text-lg font-semibold text-[#F5F5F5]">Recent Incident</h2>

            {activeIncidentHotspot ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#2B171A] text-[#EF4444] flex items-center justify-center shrink-0">
                      <Flame className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#F5F5F5] truncate">
                        {activeIncidentHotspot.classification}
                      </h3>
                      <p className="text-xs text-[#9CA3AF] truncate mt-0.5">
                        {activeIncidentHotspot.locationName}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-md border shrink-0 ${getRiskBadgeClasses(
                      activeIncidentHotspot.risk.riskLevel
                    )}`}
                  >
                    {activeIncidentHotspot.risk.riskLevel}
                  </span>
                </div>

                <div className="border-t border-[#292C32] pt-3.5 grid grid-cols-3 gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>Coords</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="font-mono text-[#F5F5F5] truncate tabular-nums">
                        {activeLat.toFixed(2)}°, {activeLng.toFixed(2)}°
                      </span>
                      <button
                        onClick={handleCopyCoords}
                        className="text-[#9CA3AF] hover:text-[#F5F5F5] transition shrink-0"
                        title={`Copy ${activeLat.toFixed(4)}, ${activeLng.toFixed(4)}`}
                        aria-label="Copy coordinates"
                      >
                        {copiedCoords ? (
                          <Check className="w-3 h-3 text-[#22C55E]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                      <Thermometer className="w-3 h-3 shrink-0" />
                      <span>FRP</span>
                    </div>
                    <div className="font-mono font-medium text-[#F5F5F5] mt-1 tabular-nums">
                      {activeIncidentHotspot.firms.frp} MW
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>Detected</span>
                    </div>
                    <div className="font-mono text-[#F5F5F5] mt-1 truncate tabular-nums">
                      {activeIncidentHotspot.firms.acqTime}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onSelectHotspot(activeIncidentHotspot)}
                  className="w-full bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium py-2.5 px-4 rounded-lg transition"
                >
                  View Details
                </button>
              </>
            ) : (
              <p className="text-xs text-[#9CA3AF] py-4">No active hotspots detected.</p>
            )}
          </div>

          {/* Fire Classification Card */}
          <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-5 flex-1 flex flex-col justify-between gap-4">
            <h2 className="text-lg font-semibold text-[#F5F5F5]">Fire Classification</h2>

            {classificationChartData.length > 0 ? (
              <div className="flex items-center justify-between gap-5 my-auto">
                <div className="w-32 h-32 relative shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={classificationChartData}
                        innerRadius={38}
                        outerRadius={56}
                        dataKey="value"
                        paddingAngle={2}
                        stroke="none"
                      >
                        {classificationChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: any, name: any) => [`${value}%`, name]}
                        contentStyle={{
                          backgroundColor: '#191B20',
                          borderColor: '#292C32',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#F5F5F5',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="text-xl font-bold text-[#F5F5F5] tabular-nums">
                      {topClassificationPct}%
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-2.5 text-xs min-w-0">
                  {classificationChartData.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-[#F5F5F5] truncate" title={item.fullName}>
                          {item.name}
                        </span>
                      </div>
                      <span className="font-medium text-[#9CA3AF] tabular-nums shrink-0">
                        {item.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#9CA3AF]">No classification data available.</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Four Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 shrink-0">
        <div className="bg-[#191B20] border border-[#292C32] px-5 py-4 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#2B171A] text-[#EF4444] flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#9CA3AF]">Active Hotspots</div>
            <div className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-0.5 tabular-nums">
              {totalThermalHotspots}
            </div>
          </div>
        </div>

        <div className="bg-[#191B20] border border-[#292C32] px-5 py-4 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#23262E] text-[#D1D5DB] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#9CA3AF]">Industrial Facilities</div>
            <div className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-0.5 tabular-nums">
              {totalFacilities}
            </div>
          </div>
        </div>

        <div className="bg-[#191B20] border border-[#292C32] px-5 py-4 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#2B2114] text-[#F59E0B] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#9CA3AF]">High Risk Events</div>
            <div className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-0.5 tabular-nums">
              {totalHighRiskEvents}
            </div>
          </div>
        </div>

        <div className="bg-[#191B20] border border-[#292C32] px-5 py-4 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#16291E] text-[#22C55E] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#9CA3AF]">Monitored Area</div>
            <div className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-0.5 tabular-nums">
              2,500 km²
            </div>
          </div>
        </div>
      </div>

      {/* City & District Radius Search Drawer */}
      {selectedCityLocation && (
        <CityLocationPanel
          searchResult={citySearchResult}
          onClose={onCloseCityLocation || (() => {})}
          onSelectRadius={onSelectRadius || (() => {})}
          onSelectHotspot={onSelectHotspot}
          onOpenDispatch={onOpenDispatch}
        />
      )}

      {/* Detailed Incident / Hotspot Dossier Drawer */}
      <HotspotDetailsPanel
        hotspot={selectedHotspot}
        onClose={onCloseDetails}
        onUpdateStatus={onUpdateStatus}
        onCreateIncident={onCreateIncident}
        currentUser={currentUser}
        onOpenDispatch={onOpenDispatch}
        contactsList={contactsList}
      />
    </div>
  );
};
