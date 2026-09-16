import React, { useEffect, useState } from 'react';
import {
  RefreshCw,
  Search,
  Radio,
  Clock,
  Bell,
  Activity,
  Satellite,
  ShieldCheck,
  Flame
} from 'lucide-react';

interface TopBarProps {
  isLiveMode: boolean;
  onToggleLiveMode: () => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  onRefreshFIRMS: () => void;
  lastUpdated: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  unreadAlertsCount: number;
  onOpenAlerts: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  isLiveMode,
  onToggleLiveMode,
  isSimulating,
  onToggleSimulation,
  onRefreshFIRMS,
  lastUpdated,
  searchQuery,
  onSearchChange,
  unreadAlertsCount,
  onOpenAlerts,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-IN', { hour12: false }) + ' IST');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0 text-slate-900 z-30 shadow-sm">
      {/* Left: Title / Logo Area per PPT Section 4 */}
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
          <Flame className="w-5 h-5 fill-white" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-extrabold text-base tracking-tight text-slate-900">FIRE SENTINEL INDIA</h1>
            <span className="bg-blue-50 border border-blue-200 text-blue-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              SIH 26162 | Team IntelNova
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            AI-Powered Industrial Fire Detection & Risk Assessment
          </p>
        </div>
      </div>

      {/* Right: Search, System Active Indicator & Telemetry Controls */}
      <div className="flex items-center space-x-3 text-xs">
        {/* Quick Search */}
        <div className="relative w-64 hidden md:block">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search facility, district, state..."
            className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 outline-none transition"
          />
        </div>

        {/* System Active Status Pill per PPT */}
        <div className="flex items-center space-x-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-md font-semibold text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <span>System Active</span>
        </div>

        {/* Telemetry Stream Trigger */}
        <button
          onClick={onToggleSimulation}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md border font-medium transition text-xs ${
            isSimulating
              ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
          title="Periodically injects live satellite thermal anomalies"
        >
          <Radio className={`w-3.5 h-3.5 ${isSimulating ? 'animate-pulse text-blue-600' : ''}`} />
          <span>Telemetry Stream</span>
        </button>

        {/* Manual Refresh FIRMS */}
        <button
          onClick={onRefreshFIRMS}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 transition text-xs font-medium"
          title="Manually sync NASA FIRMS"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
          <span>Sync FIRMS</span>
        </button>

        {/* Real-time Clock */}
        <div className="hidden lg:flex items-center space-x-1.5 text-slate-500 border-l border-slate-200 pl-3">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono text-slate-700 font-medium">{timeStr}</span>
        </div>

        {/* Alert Bell Trigger */}
        <button
          onClick={onOpenAlerts}
          className="relative p-2 rounded-md bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition"
          title="View Smart Alerts"
        >
          <Bell className="w-4 h-4 text-slate-600" />
          {unreadAlertsCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
              {unreadAlertsCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
