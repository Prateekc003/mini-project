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
    <div className="flex-1 bg-[#101114] overflow-y-auto p-5 sm:p-6 space-y-5 font-sans text-[#F5F5F5]">
      {/* Title & Filter Bar */}
      <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-[#A52832]" />
            <h2 className="text-lg font-semibold text-[#F5F5F5]">
              Historical Fire Intelligence &amp; Recurrence Analysis
            </h2>
          </div>
          <p className="text-xs text-[#9CA3AF] mt-1">
            NASA FIRMS multi-month satellite archive baseline vs persistent thermal recurrence
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-3 text-xs">
          <select
            value={selectedState}
            onChange={e => setSelectedState(e.target.value)}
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
            value={selectedSatellite}
            onChange={e => setSelectedSatellite(e.target.value)}
            className="bg-[#101114] border border-[#292C32] rounded-lg px-3 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#A52832]"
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
        <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
          <span className="text-xs text-[#9CA3AF]">Historical Total Detections</span>
          <div className="text-2xl font-bold text-[#F5F5F5] mt-1 font-mono">850</div>
          <span className="text-[11px] text-[#9CA3AF] mt-0.5 block">2026 Archive Stream</span>
        </div>

        <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
          <span className="text-xs text-[#9CA3AF]">Persistent Flares</span>
          <div className="text-2xl font-bold text-[#F5F5F5] mt-1 font-mono">142</div>
          <span className="text-[11px] text-[#9CA3AF] mt-0.5 block">Routine Refinery/Kiln Flares</span>
        </div>

        <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
          <span className="text-xs text-[#9CA3AF]">Unscheduled Anomalies</span>
          <div className="text-2xl font-bold text-[#F59E0B] mt-1 font-mono">68</div>
          <span className="text-[11px] text-[#9CA3AF] mt-0.5 block">Requires Industrial Verification</span>
        </div>

        <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
          <span className="text-xs text-[#9CA3AF]">Critical Emergency Fires</span>
          <div className="text-2xl font-bold text-[#EF4444] mt-1 font-mono">24</div>
          <span className="text-[11px] text-[#9CA3AF] mt-0.5 block">NDMA Emergency Incidents</span>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#292C32] pb-3">
          <h3 className="font-semibold text-sm text-[#F5F5F5] flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-[#A52832]" />
            <span>NASA FIRMS Hotspot Timeline &amp; Trend (2026)</span>
          </h3>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={historicalChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#292C32" />
              <XAxis dataKey="month" stroke="#9CA3AF" fontSize={11} />
              <YAxis stroke="#9CA3AF" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#191B20', borderColor: '#292C32', borderRadius: '8px', fontSize: '11px', color: '#F5F5F5' }}
              />
              <Bar dataKey="totalDetections" name="Total Satellite Hotspots" fill="#A52832" radius={[4, 4, 0, 0]} />
              <Bar dataKey="industrialFires" name="Industrial Fire Events" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
