import React, { useState } from 'react';
import { Hotspot, RiskLevel } from '../../types';
import { InteractiveMap } from '../map/InteractiveMap';
import { HotspotDetailsPanel } from './HotspotDetailsPanel';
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
  BarChart2
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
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
  onSearchChange,
}) => {
  // Filter States
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedRisk, setSelectedRisk] = useState<RiskLevel | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<Hotspot['status'] | 'All'>('All');
  const [selectedClassification, setSelectedClassification] = useState<string>('All');
  const [minFRP, setMinFRP] = useState<number>(0);
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(true);

  // Dynamic KPI Metrics calculations per PPT Section 5
  const totalThermalHotspots = hotspots.length;
  const totalIndustrialFires = hotspots.filter(h => h.classification === 'Industrial Fire' || h.status === 'active_fire').length;
  const totalHighRiskEvents = hotspots.filter(h => h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High').length;
  const totalActiveAlerts = hotspots.filter(h => h.risk.riskLevel === 'Critical').length;

  // Active Hotspot for detailed display (defaults to selected or first hotspot)
  const activeInspectionHotspot = selectedHotspot || hotspots[0];

  // States list extraction
  const allStates = Array.from(new Set(hotspots.map(h => h.state))).sort();
  const allClassifications = Array.from(new Set(hotspots.map(h => h.classification))).sort();

  // Filtering logic
  const filteredHotspots = hotspots.filter(h => {
    if (selectedState !== 'All' && h.state !== selectedState) return false;
    if (selectedRisk !== 'All' && h.risk.riskLevel !== selectedRisk) return false;
    if (selectedStatus !== 'All' && h.status !== selectedStatus) return false;
    if (selectedClassification !== 'All' && h.classification !== selectedClassification) return false;
    if (h.firms.frp < minFRP) return false;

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

  // Calculate dynamic map center if a hotspot is selected
  const mapCenter: [number, number] = activeInspectionHotspot
    ? [activeInspectionHotspot.firms.latitude, activeInspectionHotspot.firms.longitude]
    : [20.5937, 78.9629];
  const zoomLevel = selectedHotspot ? 11 : 5;

  // PPT Section 10: Thermal Activity History Chart Data
  const historyChartData = [
    { day: 'Mon', baseline: 12, anomaly: 14 },
    { day: 'Tue', baseline: 14, anomaly: 16 },
    { day: 'Wed', baseline: 13, anomaly: 15 },
    { day: 'Thu', baseline: 12, anomaly: 28 }, // Spike
    { day: 'Fri', baseline: 15, anomaly: 18 },
    { day: 'Sat', baseline: 14, anomaly: 16 },
    { day: 'Sun', baseline: 13, anomaly: 15 },
  ];

  // PPT Section 8: AI Fire Classifications Probability Map
  const pptClassificationProbabilities = [
    { name: 'Industrial Fire', pct: activeInspectionHotspot?.classification === 'Industrial Fire' ? 92 : 12, isPredicted: activeInspectionHotspot?.classification === 'Industrial Fire' },
    { name: 'Forest / Wildfire', pct: activeInspectionHotspot?.classification === 'Forest / Vegetation Fire' ? 88 : 8, isPredicted: activeInspectionHotspot?.classification === 'Forest / Vegetation Fire' },
    { name: 'Agricultural / Crop Burn', pct: activeInspectionHotspot?.classification === 'Agricultural Burning' ? 85 : 5, isPredicted: activeInspectionHotspot?.classification === 'Agricultural Burning' },
    { name: 'Gas Flare', pct: activeInspectionHotspot?.classification === 'Industrial Flare / Refinery Activity' ? 94 : 15, isPredicted: activeInspectionHotspot?.classification === 'Industrial Flare / Refinery Activity' },
    { name: 'Other Anomaly', pct: activeInspectionHotspot?.classification === 'Power Plant / Thermal Facility' || activeInspectionHotspot?.classification === 'Brick Kiln / Furnace' ? 90 : 6, isPredicted: false },
  ];

  return (
    <div className="flex-1 relative bg-[#F8FAFC] flex flex-col overflow-y-auto font-sans p-5 space-y-5">
      {/* PPT Section 5: 4 Clean KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0">
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium block">Thermal Hotspots</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">{totalThermalHotspots}</div>
            <span className="text-[11px] text-slate-400 mt-0.5 block">From NASA FIRMS Telemetry</span>
          </div>
          <div className="p-3 bg-cyan-50 text-cyan-600 rounded-lg border border-cyan-100">
            <Radio className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium block">Industrial Fires</span>
            <div className="text-2xl font-extrabold text-red-600 mt-1 font-mono">{totalIndustrialFires}</div>
            <span className="text-[11px] text-red-500 font-semibold mt-0.5 block">Critical events requiring response</span>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-lg border border-red-100">
            <Flame className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium block">High Risk Events</span>
            <div className="text-2xl font-extrabold text-amber-600 mt-1 font-mono">{totalHighRiskEvents}</div>
            <span className="text-[11px] text-amber-600 font-semibold mt-0.5 block">Risk score &ge; 60</span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg border border-amber-100">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium block">Active Alerts</span>
            <div className="text-2xl font-extrabold text-blue-600 mt-1 font-mono">{totalActiveAlerts}</div>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Multi-channel dispatches sent</span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: GIS Map + Filters */}
        <div className="lg:col-span-8 space-y-5">
          {/* PPT Section 6: MAIN GIS MONITORING AREA */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                  LIVE THERMAL HOTSPOT MONITORING
                </h2>
                <p className="text-xs text-slate-500">
                  NASA FIRMS + OpenStreetMap + GIS Context
                </p>
              </div>

              {/* Map Legend per PPT Section 6 */}
              <div className="flex items-center space-x-3 text-[11px] font-medium text-slate-600 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200">
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
                  <span>Industrial Fire</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  <span>Warning</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-600 inline-block" />
                  <span>Thermal Hotspot</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                  <span>Normal</span>
                </div>
              </div>
            </div>

            {/* Map Canvas Container */}
            <div className="h-[420px] rounded-lg overflow-hidden border border-slate-200 relative">
              <InteractiveMap
                hotspots={filteredHotspots}
                selectedHotspotId={activeInspectionHotspot?.id}
                onSelectHotspot={onSelectHotspot}
                mapCenter={mapCenter}
                zoomLevel={zoomLevel}
              />
            </div>
          </div>

          {/* PPT Section 10 & 11: Thermal Activity History & Smart Alerts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* PPT Section 10: THERMAL ACTIVITY HISTORY */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span>THERMAL ACTIVITY HISTORY</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  FIRMS historical baseline vs unusual hotspot spikes
                </p>
              </div>

              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="day" stroke="#94A3B8" fontSize={10} />
                    <YAxis stroke="#94A3B8" fontSize={10} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '6px', fontSize: '11px' }}
                    />
                    <Line type="monotone" dataKey="baseline" name="Baseline Flare" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" />
                    <Line type="monotone" dataKey="anomaly" name="Hotspot Spike" stroke="#DC2626" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* PPT Section 11: SMART ALERTS */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
              <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  <span>SMART ALERTS</span>
                </h3>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Active Feed</span>
              </div>

              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {hotspots.filter(h => h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High').slice(0, 3).map(h => (
                  <div
                    key={h.id}
                    onClick={() => onSelectHotspot(h)}
                    className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition cursor-pointer text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-red-600 text-[10px] uppercase bg-red-50 border border-red-200 px-1.5 py-0.2 rounded">
                        {h.risk.riskLevel} RISK
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Detected 4 min ago</span>
                    </div>
                    <div className="font-semibold text-slate-900 text-xs truncate">{h.classification} at {h.locationName}</div>
                    <div className="text-[11px] text-slate-500 flex justify-between">
                      <span>Near {h.nearestFacility?.name || 'facility'}</span>
                      <span className="font-bold text-slate-700">Risk Score: {h.risk.overallScore}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Selected Hotspot Details, AI Classification, AI Risk Assessment, Facilities */}
        <div className="lg:col-span-4 space-y-5">
          {/* PPT Section 7: HOTSPOT DETAILS */}
          {activeInspectionHotspot && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
              <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-blue-600">{activeInspectionHotspot.id}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    activeInspectionHotspot.status === 'active_fire'
                      ? 'bg-red-100 text-red-700 border border-red-200'
                      : 'bg-amber-100 text-amber-700 border border-amber-200'
                  }`}
                >
                  {activeInspectionHotspot.status.replace('_', ' ')}
                </span>
              </div>

              <h3 className="font-bold text-sm text-slate-900 leading-snug">
                {activeInspectionHotspot.locationName}
              </h3>

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Location:</span>
                  <div className="font-semibold text-slate-800">{activeInspectionHotspot.district}, {activeInspectionHotspot.state}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Latitude / Longitude:</span>
                  <div className="font-mono text-slate-800">{activeInspectionHotspot.firms.latitude}, {activeInspectionHotspot.firms.longitude}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Heat Intensity (FRP):</span>
                  <div className="font-mono font-bold text-red-600">{activeInspectionHotspot.firms.frp} MW</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Detection Time:</span>
                  <div className="font-medium text-slate-800">{activeInspectionHotspot.firms.acqTime}</div>
                </div>
              </div>
            </div>
          )}

          {/* PPT Section 8: AI-BASED FIRE CLASSIFICATION */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                AI-BASED FIRE CLASSIFICATION
              </h3>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                {activeInspectionHotspot?.aiBreakdown.confidencePct}% Conf
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {pptClassificationProbabilities.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className={item.isPredicted ? 'font-bold text-blue-600' : 'text-slate-600'}>
                      {item.name} {item.isPredicted && '✓'}
                    </span>
                    <span className="font-mono text-slate-700">{item.pct}%</span>
                  </div>
                  <div className="bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.isPredicted ? 'bg-blue-600' : 'bg-slate-300'}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PPT Section 9: AI RISK ASSESSMENT */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                AI RISK ASSESSMENT
              </h3>
              <span className="text-xs font-black text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                RISK SCORE: {activeInspectionHotspot?.risk.overallScore} / 100 ({activeInspectionHotspot?.risk.riskLevel.toUpperCase()} RISK)
              </span>
            </div>

            {/* Progress Bar Contributing Factors per PPT */}
            <div className="space-y-2.5 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-700">
                  <span>Heat Intensity (FRP)</span>
                  <span className="font-mono">90%</span>
                </div>
                <div className="bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-red-600 h-full rounded-full" style={{ width: '90%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-700">
                  <span>Infrastructure Proximity</span>
                  <span className="font-mono">80%</span>
                </div>
                <div className="bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: '80%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-700">
                  <span>Distance to Vulnerable Zone</span>
                  <span className="font-mono">85%</span>
                </div>
                <div className="bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: '85%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-medium text-slate-700">
                  <span>Historical Hotspot Pattern</span>
                  <span className="font-mono">70%</span>
                </div>
                <div className="bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: '70%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* PPT Section 12: NEARBY INFRASTRUCTURE CONTEXT */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                <Building2 className="w-4 h-4 text-cyan-600" />
                <span>NEARBY INFRASTRUCTURE CONTEXT</span>
              </h3>
            </div>

            <div className="space-y-2 text-xs">
              {activeInspectionHotspot?.osm.map(facility => (
                <div key={facility.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div>
                    <div className="font-bold text-slate-900">{facility.name}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">{facility.category}</div>
                  </div>
                  <div className="font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {facility.distanceKm} km away
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Inspection Drawer */}
      <HotspotDetailsPanel
        hotspot={selectedHotspot}
        onClose={onCloseDetails}
        onUpdateStatus={onUpdateStatus}
        onCreateIncident={onCreateIncident}
        currentUser={currentUser}
      />
    </div>
  );
};
