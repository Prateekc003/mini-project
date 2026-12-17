import React, { useEffect, useState } from 'react';
import { RefreshCw, Menu } from 'lucide-react';
import { GeocodedLocation } from '../../types';
import { LocationSearchBar } from './LocationSearchBar';

interface TopBarProps {
  onRefreshFIRMS: () => void;
  lastUpdated: string;
  onSearchChange: (q: string) => void;
  onSelectLocation?: (location: GeocodedLocation) => void;
  onOpenMobileMenu?: () => void;
  isLoading?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  onRefreshFIRMS,
  lastUpdated,
  onSearchChange,
  onSelectLocation,
  onOpenMobileMenu,
  isLoading = false,
}) => {
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="bg-[#101114] border-b border-[#292C32] px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shrink-0 text-[#F5F5F5] z-20">
      {/* Left: Mobile Menu + Title */}
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-lg text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#191B20] border border-[#292C32] transition"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="font-semibold text-xl sm:text-2xl tracking-tight text-[#F5F5F5] truncate">
            Fire Intelligence Command Center
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-0.5 truncate">
            Real-time industrial fire monitoring
          </p>
        </div>
      </div>

      {/* Right: City Search + Divider + NASA FIRMS Live + Timestamp + Refresh */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
        <div className="flex-1 md:w-64 lg:w-72">
          <LocationSearchBar
            placeholder="Search city or district..."
            onClear={() => onSearchChange('')}
            onSelectLocation={loc => {
              onSearchChange(loc.name);
              if (onSelectLocation) onSelectLocation(loc);
            }}
          />
        </div>

        <div className="hidden lg:block h-5 w-px bg-[#292C32]" />

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-2 bg-[#14261C] border border-[#22C55E]/30 px-3 py-1.5 rounded-full text-xs">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] shrink-0" />
            <span className="text-[#22C55E] font-medium whitespace-nowrap">NASA FIRMS Live</span>
          </div>

          <span className="text-xs text-[#9CA3AF] hidden sm:inline whitespace-nowrap tabular-nums">
            {mounted && lastUpdated ? lastUpdated : '--:--:-- IST'}
          </span>

          <button
            onClick={onRefreshFIRMS}
            disabled={isLoading}
            className="p-2 rounded-lg bg-[#191B20] hover:bg-[#22252C] border border-[#292C32] text-[#9CA3AF] hover:text-[#F5F5F5] transition disabled:opacity-50"
            title="Refresh NASA FIRMS telemetry"
            aria-label="Refresh NASA FIRMS telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#A52832]' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  );
};
