import React, { useState } from 'react';
import { GeocodedLocation, Hotspot, RiskLevel } from '../../types';
import { InteractiveMap } from '../map/InteractiveMap';
import { HotspotDetailsPanel } from './HotspotDetailsPanel';
import { CityLocationPanel } from './CityLocationPanel';
import { findHotspotsNearLocation } from '../../services/geocodingService';
import {
  Flame,
  ShieldAlert,
  MapPin,
  Search,
  Activity,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  Radio,
  Building2,
  AlertCircle,
  TrendingUp,
  Clock,
  CheckCircle2,
  Zap,
  BarChart2,
  Layers,
  PieChart as PieIcon,
  Copy,
  Check,
  Navigation
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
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

export const IntelligenceDashboard: React.FC<IntelligenceDashboardProps> = ({
  hotspots,
  onSelectHotspot,
  selectedHotspot,
  onCloseDetails,
  onUpdateStatus,
  onCreateIncident,
  currentUser,
  searchQuery,
  onSearchChange,
  onOpenDispatch,
  contactsList,
  selectedCityLocation,
  radiusKm = 25,
  onSelectRadius,
  onCloseCityLocation,
  isLoading = false,
}) => {
  // Layer Panel State
  const [layers, setLayers] = useState({
    firmsHotspots: true,
    industrialFacilities: true,
    districtBoundaries: true,
    stateBoundaries: true,
    roads: false,
    satelliteImagery: true,
  });

  const [copiedCoords, setCopiedCoords] = useState(false);

  // Calculate city search result via Haversine radius matching
  const citySearchResult = selectedCityLocation
    ? findHotspotsNearLocation(selectedCityLocation, hotspots, radiusKm)
    : null;

  // Dynamic KPI Metrics calculations
  const totalThermalHotspots = hotspots.length;
  const totalHighRiskEvents = hotspots.filter(h => h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High').length;
  const totalFacilities = hotspots.reduce((acc, h) => acc + h.osm.length, 0);

  // Active Hotspot for detailed display
  const activeInspectionHotspot = selectedHotspot || hotspots[0];

  // Filtering logic
  const filteredHotspots = hotspots.filter(h => {
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = h.locationName.toLowerCase().includes(q);
      const matchDistrict = h.district.toLowerCase().includes(q);
      const matchState = h.state.toLowerCase().includes(q);
      const matchId = h.id.toLowerCase().includes(q);
      const matchFacility = h.nearestFacility?.name.toLowerCase().includes(q);
      if (!matchName && !matchDistrict && !matchState && !matchId && !matchFacility) {
        return false;
      }
    }
    return true;
  });

  // Dynamic map center logic (supports Selected City, District Zooming & Coordinate Search)
  let mapCenter: [number, number] = [20.5937, 78.9629];
  let zoomLevel = 5;

  if (selectedHotspot) {
    const lat = selectedHotspot.latitude || selectedHotspot.firms.latitude;
    const lng = selectedHotspot.longitude || selectedHotspot.firms.longitude;
    mapCenter = [lat, lng];
    zoomLevel = 11;
  } else if (selectedCityLocation) {
    mapCenter = [selectedCityLocation.latitude, selectedCityLocation.longitude];
    zoomLevel = 10;
  } else if (searchQuery.trim() !== '') {
    const qLower = searchQuery.toLowerCase().trim();
    // Check district coordinates match
    const matchedDistrict = Object.keys(DISTRICT_COORDINATES).find(d => qLower.includes(d));
    if (matchedDistrict) {
      mapCenter = DISTRICT_COORDINATES[matchedDistrict];
      zoomLevel = 10;
    } else if (qLower.includes(',')) {
      // Check coordinate search like "12.9716, 77.5946"
      const parts = qLower.split(',').map(p => parseFloat(p.trim()));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        mapCenter = [parts[0], parts[1]];
        zoomLevel = 11;
      }
    } else if (filteredHotspots.length > 0) {
      const firstHit = filteredHotspots[0];
      mapCenter = [firstHit.latitude || firstHit.firms.latitude, firstHit.longitude || firstHit.firms.longitude];
      zoomLevel = 9;
    }
  }

  // AI Classification Donut Data
  const aiDonutData = [
    { name: 'Industrial Fire', value: 92, color: '#DC2626' },
    { name: 'Gas Flare', value: 4, color: '#F59E0B' },
    { name: 'Ag Burn', value: 2, color: '#10B981' },
    { name: 'Wildfire', value: 2, color: '#3B82F6' },
  ];

  // Thermal Activity History Chart Data
  const historyChartData = [
    { day: 'Mon', baseline: 12, anomaly: 14 },
    { day: 'Tue', baseline: 14, anomaly: 16 },
    { day: 'Wed', baseline: 13, anomaly: 15 },
    { day: 'Thu', baseline: 12, anomaly: 28 },
    { day: 'Fri', baseline: 15, anomaly: 18 },
    { day: 'Sat', baseline: 14, anomaly: 16 },
    { day: 'Sun', baseline: 13, anomaly: 15 },
  ];

  const activeLat = activeInspectionHotspot ? activeInspectionHotspot.latitude || activeInspectionHotspot.firms.latitude : 20.5937;
  const activeLng = activeInspectionHotspot ? activeInspectionHotspot.longitude || activeInspectionHotspot.firms.longitude : 78.9629;

  const handleCopyCoords = () => {
    const text = `${activeLat.toFixed(6)}, ${activeLng.toFixed(6)}`;
    navigator.clipboard.writeText(text);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  return (
    <div className="flex-1 relative bg-[#0B0F17] flex flex-col overflow-y-auto font-sans p-5 space-y-5">
      {/* 5 TOP KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 shrink-0">
        <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Active Hotspots</span>
            <div className="text-2xl font-extrabold text-slate-100 mt-1 font-mono">{totalThermalHotspots}</div>
            <span className="text-[11px] text-emerald-400 font-semibold mt-0.5 block">+12% vs previous 24h</span>
          </div>
          <div className="p-3 bg-blue-950/60 text-blue-400 rounded-lg border border-blue-500/30">
            <Radio className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">High Risk Events</span>
            <div className="text-2xl font-extrabold text-red-500 mt-1 font-mono">{totalHighRiskEvents}</div>
            <span className="text-[11px] text-red-400 font-semibold mt-0.5 block">Critical Risk Score &ge; 60</span>
          </div>
          <div className="p-3 bg-red-950/60 text-red-400 rounded-lg border border-red-500/30">
            <Flame className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Industrial Facilities</span>
            <div className="text-2xl font-extrabold text-slate-100 mt-1 font-mono">{totalFacilities || 18}</div>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Monitored Facilities</span>
          </div>
          <div className="p-3 bg-cyan-950/60 text-cyan-400 rounded-lg border border-cyan-500/30">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Monitored Area</span>
            <div className="text-2xl font-extrabold text-slate-100 mt-1 font-mono">2,500 km²</div>
            <span className="text-[11px] text-slate-400 mt-0.5 block">India Coverage</span>
          </div>
          <div className="p-3 bg-amber-950/60 text-amber-400 rounded-lg border border-amber-500/30">
            <Navigation className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">AI Classified</span>
            <div className="text-2xl font-extrabold text-blue-400 mt-1 font-mono">92%</div>
            <span className="text-[11px] text-blue-400 font-semibold mt-0.5 block">Avg Model Conf</span>
          </div>
          <div className="p-3 bg-emerald-950/60 text-emerald-400 rounded-lg border border-emerald-500/30">
            <Zap className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* MAIN COMMAND CENTER WORKSPACE GRID (SECTION 19 LAYOUT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: VISUALLY DOMINANT GIS MAP */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
              <div>
                <h2 className="text-sm font-extrabold text-white uppercase tracking-wide">
                  LIVE GIS MONITORING COMMAND CENTER
                </h2>
                <p className="text-xs text-slate-400">
                  NASA FIRMS VIIRS Telemetry + OpenStreetMap Infrastructure Context
                </p>
              </div>

              {/* Map Legend */}
              <div className="flex items-center space-x-3 text-[11px] font-medium text-slate-300 bg-[#0F172A] px-3 py-1.5 rounded-md border border-[#1E293B]">
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
                  <span>High Risk Fire</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  <span>Medium Risk</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-600 inline-block" />
                  <span>Thermal Flare</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                  <span>Safe</span>
                </div>
              </div>
            </div>

            {/* DOMINANT GIS MAP CANVAS CONTAINER */}
            <div className="h-[460px] rounded-lg overflow-hidden border border-[#1E293B] relative shadow-inner">
              <InteractiveMap
                hotspots={filteredHotspots}
                selectedHotspotId={activeInspectionHotspot?.id}
                onSelectHotspot={onSelectHotspot}
                mapCenter={mapCenter}
                zoomLevel={zoomLevel}
                selectedCityLocation={selectedCityLocation}
                radiusKm={radiusKm}
                isLoading={isLoading}
              />
            </div>
          </div>

          {/* RECENT INCIDENTS FEED + THERMAL HISTORY */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* RECENT INCIDENTS FEED (Click -> Focuses Map) */}
            <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-4 shadow-xl space-y-3">
              <div className="border-b border-[#1E293B] pb-2 flex items-center justify-between">
                <h3 className="text-xs font-bold text-white uppercase tracking-wide flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-red-500" />
                  <span>RECENT INCIDENTS</span>
                </h3>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Click to Focus Map</span>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {hotspots.slice(0, 4).map(h => {
                  const hLat = h.latitude || h.firms.latitude;
                  const hLng = h.longitude || h.firms.longitude;

                  return (
                    <div
                      key={h.id}
                      onClick={() => onSelectHotspot(h)}
                      className="p-3 rounded-lg border border-[#1E293B] bg-[#0F172A] hover:bg-[#1E293B]/70 hover:border-blue-500/50 transition cursor-pointer text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-bold text-[10px] uppercase px-1.5 py-0.2 rounded border ${
                            h.risk.riskLevel === 'Critical'
                              ? 'bg-red-950/80 text-red-400 border-red-500/40'
                              : 'bg-amber-950/80 text-amber-400 border-amber-500/40'
                          }`}
                        >
                          {h.risk.riskLevel} RISK
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">{h.firms.acqTime}</span>
                      </div>
                      <div className="font-bold text-slate-100 text-xs truncate">{h.classification} at {h.locationName}</div>
                      <div className="text-[11px] text-slate-400 font-mono flex items-center justify-between pt-0.5">
                        <span>📍 {hLat.toFixed(4)}, {hLng.toFixed(4)}</span>
                        <span className="font-bold text-slate-200">FRP: {h.firms.frp} MW</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* THERMAL ACTIVITY HISTORY CHART */}
            <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-4 shadow-xl space-y-3">
              <div className="border-b border-[#1E293B] pb-2">
                <h3 className="text-xs font-bold text-white uppercase tracking-wide flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-blue-400" />
                  <span>THERMAL ACTIVITY HISTORY</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Baseline vs unusual satellite hotspot spikes
                </p>
              </div>

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="day" stroke="#64748B" fontSize={10} />
                    <YAxis stroke="#64748B" fontSize={10} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '6px', fontSize: '11px', color: '#F8FAFC' }}
                    />
                    <Line type="monotone" dataKey="baseline" name="Baseline Flare" stroke="#64748B" strokeWidth={1.5} strokeDasharray="4 4" />
                    <Line type="monotone" dataKey="anomaly" name="Hotspot Spike" stroke="#EF4444" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: SELECTED INCIDENT PANEL + AI CLASSIFICATION + LAYERS */}
        <div className="lg:col-span-4 space-y-5">
          {/* SELECTED INCIDENT PANEL (Section 9 & 13) */}
          {activeInspectionHotspot && (
            <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-4 shadow-xl space-y-3">
              <div className="border-b border-[#1E293B] pb-2 flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">SELECTED INCIDENT</span>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                    activeInspectionHotspot.risk.riskLevel === 'Critical'
                      ? 'bg-red-600 text-white'
                      : 'bg-amber-500 text-black'
                  }`}
                >
                  [{activeInspectionHotspot.risk.riskLevel} RISK]
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-white leading-snug">
                  {activeInspectionHotspot.classification}
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">{activeInspectionHotspot.locationName}</p>
              </div>

              {/* Exact NASA Coordinates & Copy Button (Section 5 & 13) */}
              <div className="bg-[#0F172A] p-3 rounded-lg border border-[#1E293B] space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">📍 NASA Coordinates</span>
                  <button
                    onClick={handleCopyCoords}
                    className="flex items-center space-x-1 px-2 py-0.5 bg-[#111827] border border-[#1E293B] hover:bg-[#1E293B] text-[10px] font-semibold text-slate-200 rounded transition"
                  >
                    {copiedCoords ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-slate-300" />}
                    <span>{copiedCoords ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="font-mono font-bold text-xs text-slate-100">
                  {activeLat.toFixed(6)}° N, {activeLng.toFixed(6)}° E
                </div>
                <div className="font-mono text-[11px] text-slate-400">
                  {activeLat.toFixed(6)}, {activeLng.toFixed(6)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-[#0F172A] p-3 rounded-lg border border-[#1E293B]">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">Heat Intensity:</span>
                  <span className="font-mono font-bold text-red-400">{activeInspectionHotspot.firms.frp} MW</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">Risk Score:</span>
                  <span className="font-mono font-bold text-slate-100">{activeInspectionHotspot.risk.overallScore} / 100</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">Satellite / Sensor:</span>
                  <span className="font-semibold text-slate-200">{activeInspectionHotspot.firms.satellite}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">Detection Time:</span>
                  <span className="font-medium text-slate-200">{activeInspectionHotspot.firms.acqTime}</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectHotspot(activeInspectionHotspot)}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-xs transition shadow-md"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>View Full Details & Dossier</span>
              </button>
            </div>
          )}

          {/* AI FIRE CLASSIFICATION PANEL (SECTION 10: DONUT CHART) */}
          <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-4 shadow-xl space-y-3">
            <div className="border-b border-[#1E293B] pb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wide flex items-center space-x-2">
                <PieIcon className="w-4 h-4 text-blue-400" />
                <span>AI FIRE CLASSIFICATION</span>
              </h3>
              <span className="text-xs font-bold text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-500/40">
                92% Conf
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="w-28 h-28">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={aiDonutData} innerRadius={22} outerRadius={40} dataKey="value" paddingAngle={3}>
                      {aiDonutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 text-xs font-semibold text-slate-300 flex-1 pl-4">
                {aiDonutData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-slate-300 text-xs">{item.name}</span>
                    </div>
                    <span className="font-mono font-bold text-slate-100">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* MAP LAYERS CONTROL PANEL (SECTION 11) */}
          <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-4 shadow-xl space-y-3">
            <div className="border-b border-[#1E293B] pb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wide flex items-center space-x-2">
                <Layers className="w-4 h-4 text-blue-400" />
                <span>MAP LAYERS CONTROL</span>
              </h3>
            </div>

            <div className="space-y-2 text-xs font-medium text-slate-300">
              <label className="flex items-center justify-between p-2 bg-[#0F172A] rounded-lg cursor-pointer hover:bg-[#1E293B] border border-[#1E293B] transition">
                <span className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span>NASA FIRMS Hotspots</span>
                </span>
                <input
                  type="checkbox"
                  checked={layers.firmsHotspots}
                  onChange={e => setLayers({ ...layers, firmsHotspots: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-2 bg-[#0F172A] rounded-lg cursor-pointer hover:bg-[#1E293B] border border-[#1E293B] transition">
                <span className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-500" />
                  <span>Industrial Facilities</span>
                </span>
                <input
                  type="checkbox"
                  checked={layers.industrialFacilities}
                  onChange={e => setLayers({ ...layers, industrialFacilities: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-2 bg-[#0F172A] rounded-lg cursor-pointer hover:bg-[#1E293B] border border-[#1E293B] transition">
                <span className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span>District Boundaries</span>
                </span>
                <input
                  type="checkbox"
                  checked={layers.districtBoundaries}
                  onChange={e => setLayers({ ...layers, districtBoundaries: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-2 bg-[#0F172A] rounded-lg cursor-pointer hover:bg-[#1E293B] border border-[#1E293B] transition">
                <span className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Satellite Imagery</span>
                </span>
                <input
                  type="checkbox"
                  checked={layers.satelliteImagery}
                  onChange={e => setLayers({ ...layers, satelliteImagery: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
              </label>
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

      {/* Inspection Drawer */}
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
