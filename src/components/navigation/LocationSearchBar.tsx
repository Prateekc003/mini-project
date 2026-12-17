import React, { useState, useEffect, useRef } from 'react';
import { GeocodedLocation } from '../../types';
import { geocodeIndiaLocation } from '../../services/geocodingService';
import { Search, MapPin, X, Loader2 } from 'lucide-react';

interface LocationSearchBarProps {
  onSelectLocation: (location: GeocodedLocation) => void;
  onClear?: () => void;
  placeholder?: string;
  className?: string;
}

export const LocationSearchBar: React.FC<LocationSearchBarProps> = ({
  onSelectLocation,
  onClear,
  placeholder = 'Search city or district...',
  className = '',
}) => {
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<GeocodedLocation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut Cmd+K / Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const locs = await geocodeIndiaLocation(query);
        setResults(locs);
        setIsOpen(true);
      } catch (err) {
        console.warn('Geocoding search failed:', err);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (loc: GeocodedLocation) => {
    onSelectLocation(loc);
    setQuery(loc.name);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    if (onClear) onClear();
  };

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => {
            const val = e.target.value;
            setQuery(val);
            if (!val.trim() && onClear) onClear();
          }}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full bg-[#191B20] border border-[#292C32] focus:border-[#A52832] rounded-lg pl-8 pr-11 py-2 text-xs text-[#F5F5F5] placeholder-[#9CA3AF] outline-none transition"
        />
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 text-[#A52832] animate-spin absolute right-3" />
        ) : query ? (
          <button
            onClick={handleClear}
            className="p-1 text-[#9CA3AF] hover:text-[#F5F5F5] absolute right-2"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-[#9CA3AF] bg-[#101114] border border-[#292C32] rounded absolute right-2 pointer-events-none">
            ⌘K
          </kbd>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#191B20] border border-[#292C32] rounded-xl z-50 overflow-hidden text-xs max-h-72 overflow-y-auto shadow-lg">
          <div className="bg-[#111216] px-3 py-2 border-b border-[#292C32] flex items-center justify-between text-[11px] font-medium text-[#9CA3AF]">
            <span>Location Results ({results.length})</span>
            <span>OpenStreetMap Nominatim</span>
          </div>

          <div className="divide-y divide-[#292C32]">
            {results.map(loc => (
              <div
                key={loc.id}
                onClick={() => handleSelect(loc)}
                className="p-2.5 hover:bg-[#22252C] cursor-pointer transition flex items-center justify-between"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <MapPin className="w-4 h-4 text-[#A52832] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#F5F5F5] text-xs truncate">{loc.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#101114] text-[#9CA3AF] uppercase border border-[#292C32]">
                        {loc.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9CA3AF] truncate max-w-sm">
                      {loc.state}, India {loc.district ? `(${loc.district})` : ''}
                    </p>
                  </div>
                </div>

                <span className="font-mono text-[10px] text-[#9CA3AF] shrink-0 ml-2">
                  {loc.latitude.toFixed(4)}°, {loc.longitude.toFixed(4)}°
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
