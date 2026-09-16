import React from 'react';
import { Hotspot } from '../../types';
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
import { BarChart3, TrendingUp, Flame, ShieldAlert, Cpu, Activity, Clock, Radio } from 'lucide-react';

interface AnalyticsHubProps {
  hotspots: Hotspot[];
}

const COLORS = ['#EF4444', '#F97316', '#F59E0B', '#06B6D4', '#10B981', '#6366F1', '#8B5CF6', '#EC4899'];

export const AnalyticsHub: React.FC<AnalyticsHubProps> = ({ hotspots }) => {
  // 1. Calculate KPI Metrics
  const totalHotspots = hotspots.length;
  const criticalIncidents = hotspots.filter(h => h.risk.riskLevel === 'Critical').length;
  const industrialFires = hotspots.filter(h => h.classification === 'Industrial Fire').length;
  const persistentSources = hotspots.filter(h => h.persistence.isPersistent).length;
  const falsePositives = hotspots.filter(h => h.classification === 'False Positive' || h.status === 'verified_safe').length;
  const fpRate = totalHotspots > 0 ? ((falsePositives / totalHotspots) * 100).toFixed(1) : '0';

  // 2. Aggregate Hotspots by State
  const stateCounts: Record<string, number> = {};
  hotspots.forEach(h => {
    stateCounts[h.state] = (stateCounts[h.state] || 0) + 1;
  });
  const stateData = Object.entries(stateCounts)
    .map(([state, count]) => ({ state, count }))
    .sort((a, b) => b.count - a.count);

  // 3. Aggregate Classification Distribution
  const classCounts: Record<string, number> = {};
  hotspots.forEach(h => {
    classCounts[h.classification] = (classCounts[h.classification] || 0) + 1;
  });
  const classData = Object.entries(classCounts).map(([name, value]) => ({ name, value }));

  // 4. Aggregate Risk Distribution
  const riskCounts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  hotspots.forEach(h => {
    riskCounts[h.risk.riskLevel] += 1;
  });
  const riskData = [
    { name: 'Critical (80-100)', value: riskCounts.Critical, color: '#EF4444' },
    { name: 'High (60-79)', value: riskCounts.High, color: '#F97316' },
    { name: 'Medium (30-59)', value: riskCounts.Medium, color: '#F59E0B' },
    { name: 'Low (0-29)', value: riskCounts.Low, color: '#06B6D4' },
  ];

  // 5. Weekly Trend Data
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
    <div className="flex-1 bg-[#070B14] p-6 overflow-y-auto text-slate-100 font-sans space-y-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-lg border border-cyan-500/20">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">National Analytics & Satellite Intelligence</h1>
              <p className="text-xs text-slate-400">
                Spatial distribution, thermal intensity trends, and AI classification performance metrics
              </p>
            </div>
          </div>
        </div>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="bg-[#111726] border border-slate-800/80 p-3.5 rounded-lg">
            <div className="text-slate-400 text-xs font-medium">Total Hotspots</div>
            <div className="text-xl font-bold font-mono text-white mt-1">{totalHotspots}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">FIRMS Satellite Telemetry</div>
          </div>

          <div className="bg-[#111726] border border-slate-800/80 p-3.5 rounded-lg">
            <div className="text-slate-400 text-xs font-medium">Critical Incidents</div>
            <div className="text-xl font-bold font-mono text-red-400 mt-1">{criticalIncidents}</div>
            <div className="text-[10px] text-red-400 font-semibold mt-0.5">Risk Score &ge; 80</div>
          </div>

          <div className="bg-[#111726] border border-slate-800/80 p-3.5 rounded-lg">
            <div className="text-slate-400 text-xs font-medium">Industrial Fires</div>
            <div className="text-xl font-bold font-mono text-orange-400 mt-1">{industrialFires}</div>
            <div className="text-[10px] text-orange-400 font-semibold mt-0.5">Active Emergencies</div>
          </div>

          <div className="bg-[#111726] border border-slate-800/80 p-3.5 rounded-lg">
            <div className="text-slate-400 text-xs font-medium">Persistent Heat</div>
            <div className="text-xl font-bold font-mono text-amber-400 mt-1">{persistentSources}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Flares & Furnaces</div>
          </div>

          <div className="bg-[#111726] border border-slate-800/80 p-3.5 rounded-lg">
            <div className="text-slate-400 text-xs font-medium">False Positive Rate</div>
            <div className="text-xl font-bold font-mono text-emerald-400 mt-1">{fpRate}%</div>
            <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">Suppressed via OSM</div>
          </div>

          <div className="bg-[#111726] border border-slate-800/80 p-3.5 rounded-lg">
            <div className="text-slate-400 text-xs font-medium">Avg Response Time</div>
            <div className="text-xl font-bold font-mono text-cyan-400 mt-1">14.2 min</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Automated Dispatch</div>
          </div>
        </div>

        {/* Charts Grid Row 1 */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* State-wise Hotspot Bar Chart */}
          <div className="bg-[#111726] border border-slate-800/80 p-5 rounded-xl space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Thermal Hotspots by Indian State</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stateData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="state" stroke="#64748B" fontSize={10} angle={-25} textAnchor="end" />
                  <YAxis stroke="#64748B" fontSize={10} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Bar dataKey="count" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Classification Donut Chart */}
          <div className="bg-[#111726] border border-slate-800/80 p-5 rounded-xl space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-purple-400" />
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
                  >
                    {classData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px', color: '#94A3B8' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Charts Grid Row 2 */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Weekly Detection Trend */}
          <div className="bg-[#111726] border border-slate-800/80 p-5 rounded-xl space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center space-x-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Weekly Detections & Flare Baseline Trend</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="day" stroke="#64748B" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                  <Line type="monotone" dataKey="fires" name="Industrial Fires" stroke="#EF4444" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="persistent" name="Persistent Flares" stroke="#F59E0B" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Risk Severity Distribution */}
          <div className="bg-[#111726] border border-slate-800/80 p-5 rounded-xl space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-red-400" />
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
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {riskData.map((entry, index) => (
                      <Cell key={`risk-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
