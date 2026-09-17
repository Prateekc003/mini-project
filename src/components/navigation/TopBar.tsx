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
    <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0 text-slate-900 z-20 shadow-2xs">
      {/* Left Title & Description */}
      <div className="flex items-center space-x-3">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-extrabold text-base tracking-tight text-slate-900">{pageTitle}</h1>
            <span className="bg-blue-50 border border-blue-200 text-blue-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              SIH 26162
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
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
        <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-lg font-semibold text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <span>● NASA FIRMS Live</span>
          <span className="text-[10px] text-emerald-600 font-mono hidden xl:inline">
            ({mounted ? lastUpdated || 'Synced' : 'Synced'})
          </span>
        </div>

        {/* Sync FIRMS Trigger */}
        <button
          onClick={onRefreshFIRMS}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 transition text-xs font-semibold shadow-2xs"
          title="Sync NASA FIRMS Live Telemetry"
        >
          <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
          <span>Sync FIRMS</span>
        </button>

        {/* Real-time Clock (SSR-Safe Hydration Guaranteed) */}
        <div className="hidden lg:flex items-center space-x-1.5 text-slate-500 border-l border-slate-200 pl-3">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono text-slate-700 font-bold">
            {mounted ? timeStr : '--:--:-- IST'}
          </span>
        </div>

        {/* Alert Bell Trigger */}
        <button
          onClick={onOpenAlerts}
          className="relative p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition shadow-2xs"
          title="View Active Smart Alerts"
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
