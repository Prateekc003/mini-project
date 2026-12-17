import React, { useState } from 'react';
import { Hotspot } from '../../types';
import { HistoricalIntelligence } from './HistoricalIntelligence';
import { AboutAIModel } from '../docs/AboutAIModel';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  Legend
} from 'recharts';
import { BarChart3, TrendingUp, ShieldAlert, Cpu, Activity } from 'lucide-react';

interface AnalyticsHubProps {
  hotspots: Hotspot[];
}

const COLORS = ['#EF4444', '#F59E0B', '#22C55E', '#A52832', '#64748B', '#F97316'];

export const AnalyticsHub: React.FC<AnalyticsHubProps> = ({ hotspots }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'historical' | 'methodology'>('overview');

  const totalHotspots = hotspots.length;
  const criticalIncidents = hotspots.filter(h => h.risk.riskLevel === 'Critical').length;
  const industrialFires = hotspots.filter(h => h.classification === 'Industrial Fire').length;
  const persistentSources = hotspots.filter(h => h.persistence.isPersistent).length;
  const falsePositives = hotspots.filter(h => h.classification === 'False Positive' || h.status === 'verified_safe').length;
  const fpRate = totalHotspots > 0 ? ((falsePositives / totalHotspots) * 100).toFixed(1) : '0';

  const stateCounts: Record<string, number> = {};
  hotspots.forEach(h => {
    stateCounts[h.state] = (stateCounts[h.state] || 0) + 1;
  });
  const stateData = Object.entries(stateCounts)
    .map(([state, count]) => ({ state, count }))
    .sort((a, b) => b.count - a.count);

  const classCounts: Record<string, number> = {};
  hotspots.forEach(h => {
    classCounts[h.classification] = (classCounts[h.classification] || 0) + 1;
  });
  const classData = Object.entries(classCounts).map(([name, value]) => ({ name, value }));

  const riskCounts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  hotspots.forEach(h => {
    riskCounts[h.risk.riskLevel] += 1;
  });
  const riskData = [
    { name: 'Critical (80-100)', value: riskCounts.Critical, color: '#EF4444' },
    { name: 'High (60-79)', value: riskCounts.High, color: '#F97316' },
    { name: 'Medium (30-59)', value: riskCounts.Medium, color: '#F59E0B' },
    { name: 'Low (0-29)', value: riskCounts.Low, color: '#22C55E' },
  ];

  const trendData = [
    { day: 'Mon', fires: 3, persistent: 14, total: 17 },
    { day: 'Tue', fires: 5, persistent: 16, total: 21 },
    { day: 'Wed', fires: 2, persistent: 15, total: 17 },
    { day: 'Thu', fires: 4, persistent: 18, total: 22 },
    { day: 'Fri', fires: 7, persistent: 17, total: 24 },
    { day: 'Sat', fires: 6, persistent: 19, total: 25 },
    { day: 'Sun', fires: 4, persistent: 18, total: 22 },
  ];

  return (
    <div className="flex-1 bg-[#101114] p-5 sm:p-6 overflow-y-auto text-[#F5F5F5] font-sans space-y-5">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header & Sub-Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292C32] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#191B20] text-[#A52832] rounded-lg border border-[#292C32]">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[#F5F5F5]">Analytics &amp; Risk Intelligence</h1>
              <p className="text-xs text-[#9CA3AF]">
                Spatial distribution, historical trends, and AI risk classification methodology
              </p>
            </div>
          </div>

          <div className="flex items-center bg-[#191B20] border border-[#292C32] rounded-lg p-1 text-xs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeTab === 'overview'
                  ? 'bg-[#A52832] text-[#F5F5F5]'
                  : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('historical')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeTab === 'historical'
                  ? 'bg-[#A52832] text-[#F5F5F5]'
                  : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
              }`}
            >
              Historical Data
            </button>
            <button
              onClick={() => setActiveTab('methodology')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeTab === 'methodology'
                  ? 'bg-[#A52832] text-[#F5F5F5]'
                  : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
              }`}
            >
              AI Risk Analysis
            </button>
          </div>
        </div>

        {activeTab === 'historical' ? (
          <div className="-m-5 sm:-m-6">
            <HistoricalIntelligence hotspots={hotspots} />
          </div>
        ) : activeTab === 'methodology' ? (
          <div className="-m-5 sm:-m-6">
            <AboutAIModel />
          </div>
        ) : (
          <>
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
              <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
                <div className="text-[#9CA3AF] text-xs">Total Hotspots</div>
                <div className="text-xl font-bold font-mono text-[#F5F5F5] mt-1">{totalHotspots}</div>
                <div className="text-[11px] text-[#9CA3AF] mt-0.5">FIRMS Telemetry</div>
              </div>

              <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
                <div className="text-[#9CA3AF] text-xs">Critical Incidents</div>
                <div className="text-xl font-bold font-mono text-[#EF4444] mt-1">{criticalIncidents}</div>
                <div className="text-[11px] text-[#9CA3AF] mt-0.5">Risk Score &ge; 80</div>
              </div>

              <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
                <div className="text-[#9CA3AF] text-xs">Industrial Fires</div>
                <div className="text-xl font-bold font-mono text-[#F59E0B] mt-1">{industrialFires}</div>
                <div className="text-[11px] text-[#9CA3AF] mt-0.5">Active Emergencies</div>
              </div>

              <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
                <div className="text-[#9CA3AF] text-xs">Persistent Heat</div>
                <div className="text-xl font-bold font-mono text-[#F59E0B] mt-1">{persistentSources}</div>
                <div className="text-[11px] text-[#9CA3AF] mt-0.5">Flares &amp; Furnaces</div>
              </div>

              <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
                <div className="text-[#9CA3AF] text-xs">False Positive Rate</div>
                <div className="text-xl font-bold font-mono text-[#22C55E] mt-1">{fpRate}%</div>
                <div className="text-[11px] text-[#9CA3AF] mt-0.5">Suppressed via OSM</div>
              </div>

              <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
                <div className="text-[#9CA3AF] text-xs">Avg Response Time</div>
                <div className="text-xl font-bold font-mono text-[#F5F5F5] mt-1">14.2 min</div>
                <div className="text-[11px] text-[#9CA3AF] mt-0.5">Automated Dispatch</div>
              </div>
            </div>

            {/* Charts Grid Row 1 */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-3">
                <h3 className="text-sm font-semibold text-[#F5F5F5] flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-[#A52832]" />
                  <span>Thermal Hotspots by Indian State</span>
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stateData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <XAxis dataKey="state" stroke="#9CA3AF" fontSize={10} angle={-25} textAnchor="end" />
                      <YAxis stroke="#9CA3AF" fontSize={10} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#191B20', borderColor: '#292C32', borderRadius: '8px', fontSize: '11px', color: '#F5F5F5' }}
                      />
                      <Bar dataKey="count" fill="#A52832" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-3">
                <h3 className="text-sm font-semibold text-[#F5F5F5] flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-[#A52832]" />
                  <span>AI Classification Distribution</span>
                </h3>
                <div className="h-64 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={classData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                      >
                        {classData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#191B20', borderColor: '#292C32', borderRadius: '8px', fontSize: '11px', color: '#F5F5F5' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '10px', color: '#9CA3AF' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Charts Grid Row 2 */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-3">
                <h3 className="text-sm font-semibold text-[#F5F5F5] flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-[#A52832]" />
                  <span>Weekly Detections &amp; Flare Baseline Trend</span>
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#292C32" />
                      <XAxis dataKey="day" stroke="#9CA3AF" fontSize={10} />
                      <YAxis stroke="#9CA3AF" fontSize={10} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#191B20', borderColor: '#292C32', borderRadius: '8px', fontSize: '11px', color: '#F5F5F5' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Line type="monotone" dataKey="fires" name="Industrial Fires" stroke="#EF4444" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="persistent" name="Persistent Flares" stroke="#F59E0B" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-3">
                <h3 className="text-sm font-semibold text-[#F5F5F5] flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-[#EF4444]" />
                  <span>Risk Severity Distribution</span>
                </h3>
                <div className="h-64 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={riskData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        stroke="none"
                        label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                      >
                        {riskData.map((entry, index) => (
                          <Cell key={`risk-cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#191B20', borderColor: '#292C32', borderRadius: '8px', fontSize: '11px', color: '#F5F5F5' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
