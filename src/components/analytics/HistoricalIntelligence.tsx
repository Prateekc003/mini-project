import React, { useState } from 'react';
import { Hotspot } from '../../types';
import {
  History,
  Calendar,
  Filter,
  TrendingUp,
  Flame,
  ShieldAlert,
  BarChart2,
  Download
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';

interface HistoricalIntelligenceProps {
  hotspots: Hotspot[];
}

export const HistoricalIntelligence: React.FC<HistoricalIntelligenceProps> = ({ hotspots }) => {
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedSatellite, setSelectedSatellite] = useState<string>('All');

  const states = Array.from(new Set(hotspots.map(h => h.state))).sort();
  const satellites = Array.from(new Set(hotspots.map(h => h.firms.satellite))).sort();

  const filtered = hotspots.filter(h => {
    if (selectedState !== 'All' && h.state !== selectedState) return false;
    if (selectedSatellite !== 'All' && h.firms.satellite !== selectedSatellite) return false;
    return true;
  });

  const historicalChartData = [
    { month: 'Jan 2026', totalDetections: 42, industrialFires: 3 },
    { month: 'Feb 2026', totalDetections: 58, industrialFires: 5 },
    { month: 'Mar 2026', totalDetections: 89, industrialFires: 12 },
    { month: 'Apr 2026', totalDetections: 134, industrialFires: 18 },
    { month: 'May 2026', totalDetections: 178, industrialFires: 24 },
    { month: 'Jun 2026', totalDetections: 112, industrialFires: 14 },
    { month: 'Jul 2026', totalDetections: 64, industrialFires: 6 },
    { month: 'Aug 2026', totalDetections: 78, industrialFires: 8 },
    { month: 'Sep 2026', totalDetections: 95, industrialFires: 11 },
  ];

  return (
    <div className="flex-1 bg-[#F8FAFC] overflow-y-auto p-6 space-y-6 font-sans">
      {/* Title & Filter Bar */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Historical Fire Intelligence & Recurrence Analysis
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            NASA FIRMS multi-month satellite archive baseline vs persistent thermal recurrence
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-3 text-xs">
          <select
            value={selectedState}
            onChange={e => setSelectedState(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 font-semibold outline-none"
          >
            <option value="All">All States</option>
            {states.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={selectedSatellite}
            onChange={e => setSelectedSatellite(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 font-semibold outline-none"
          >
            <option value="All">All Satellites</option>
            {satellites.map(sat => (
              <option key={sat} value={sat}>
                {sat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs">
          <span className="text-xs text-slate-500 font-medium">Historical Total Detections</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">850</div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">2026 Archive Stream</span>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs">
          <span className="text-xs text-slate-500 font-medium">Persistent Flares</span>
          <div className="text-2xl font-extrabold text-blue-600 mt-1 font-mono">142</div>
          <span className="text-[11px] text-blue-600 font-semibold mt-0.5 block">Routine Refinery/Kiln Flares</span>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs">
          <span className="text-xs text-slate-500 font-medium">Unscheduled Anomalies</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1 font-mono">68</div>
          <span className="text-[11px] text-amber-600 font-semibold mt-0.5 block">Requires Industrial Verification</span>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs">
          <span className="text-xs text-slate-500 font-medium">Critical Emergency Fires</span>
          <div className="text-2xl font-extrabold text-red-600 mt-1 font-mono">24</div>
          <span className="text-[11px] text-red-500 font-semibold mt-0.5 block">NDMA Emergency Incidents</span>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span>NASA FIRMS Hotspot Timeline & Trend (2026)</span>
          </h3>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={historicalChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '8px' }}
              />
              <Bar dataKey="totalDetections" name="Total Satellite Hotspots" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="industrialFires" name="Industrial Fire Events" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
