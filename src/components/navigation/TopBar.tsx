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
  Flame,
  MapPin
} from 'lucide-react';

import { GeocodedLocation } from '../../types';
import { LocationSearchBar } from './LocationSearchBar';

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
  unreadMediumCount?: number;
  onOpenAlerts: () => void;
  onSelectLocation?: (location: GeocodedLocation) => void;
  pageTitle?: string;
  pageSubtitle?: string;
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
  unreadMediumCount = 0,
  onOpenAlerts,
  onSelectLocation,
  pageTitle = 'India Fire Intelligence Command Center',
  pageSubtitle = 'Satellite + AI + GIS Real-Time Disaster & Hotspot Monitoring',
}) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour12: true,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) + ' IST'
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-[#0F172A] border-b border-[#1E293B] px-6 py-3 flex items-center justify-between shrink-0 text-slate-100 z-20 shadow-md">
      {/* Left Title & Description */}
      <div className="flex items-center space-x-3">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-extrabold text-base tracking-tight text-white">{pageTitle}</h1>
            <span className="bg-blue-950/80 border border-blue-500/40 text-blue-400 text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
              SIH 26162
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            {pageSubtitle}
          </p>
        </div>
      </div>

      {/* Center/Right: District & City Nominatim Geocoding Search & Controls */}
      <div className="flex items-center space-x-3 text-xs">
        {/* Nominatim Geocoding Location Search Bar */}
        <div className="w-88 hidden md:block">
          <LocationSearchBar
            onSelectLocation={loc => {
              onSearchChange(loc.name);
              if (onSelectLocation) onSelectLocation(loc);
            }}
          />
        </div>

        {/* Live NASA Status Pill */}
        <div className="flex items-center space-x-2 bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 px-3 py-1.5 rounded-xl font-semibold text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>● NASA FIRMS Live</span>
          <span className="text-[10px] text-emerald-400 font-mono hidden xl:inline">
            ({mounted ? lastUpdated || 'Synced' : 'Synced'})
          </span>
        </div>

        {/* Sync FIRMS Trigger */}
        <button
          onClick={onRefreshFIRMS}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#111827] hover:bg-[#1E293B] border border-[#1E293B] text-slate-200 transition text-xs font-semibold shadow-sm"
          title="Sync NASA FIRMS Live Telemetry"
        >
          <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
          <span>Sync FIRMS</span>
        </button>

        {/* Real-time Clock (SSR-Safe Hydration Guaranteed) */}
        <div className="hidden lg:flex items-center space-x-1.5 text-slate-400 border-l border-[#1E293B] pl-3">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono text-slate-200 font-bold">
            {mounted ? timeStr : '--:--:-- IST'}
          </span>
        </div>

        {/* Alert Bell Trigger */}
        <button
          onClick={onOpenAlerts}
          className="relative p-2 rounded-xl bg-[#111827] border border-[#1E293B] hover:bg-[#1E293B] text-slate-300 transition shadow-sm flex items-center space-x-1"
          title="View Active Smart Alerts"
        >
          <Bell className="w-4 h-4 text-slate-300" />
          {(unreadAlertsCount > 0 || unreadMediumCount > 0) && (
            <div className="flex items-center space-x-1 ml-0.5">
              {unreadAlertsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-tight shadow-sm" title={`${unreadAlertsCount} High/Critical alerts`}>
                  {unreadAlertsCount}
                </span>
              )}
              {unreadMediumCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-black text-[10px] font-bold flex items-center justify-center leading-tight shadow-sm" title={`${unreadMediumCount} Medium risk warnings`}>
                  {unreadMediumCount}
                </span>
              )}
            </div>
          )}
        </button>
      </div>
    </header>
  );
};
