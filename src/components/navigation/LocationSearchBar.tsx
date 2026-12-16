import React, { useState, useEffect, useRef } from 'react';
import { GeocodedLocation } from '../../types';
import { geocodeIndiaLocation } from '../../services/geocodingService';
import { Search, MapPin, Building, X, Loader2, Navigation } from 'lucide-react';

interface LocationSearchBarProps {
  onSelectLocation: (location: GeocodedLocation) => void;
  placeholder?: string;
  className?: string;
}

export const LocationSearchBar: React.FC<LocationSearchBarProps> = ({
  onSelectLocation,
  placeholder = 'Search ANY Indian city, district, town (e.g. Davangere, Mysuru, Surat)...',
  className = '',
}) => {
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<GeocodedLocation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounced Geocoding Search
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

  // Close dropdown on outside click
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
  };

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full bg-[#111827] border border-[#1E293B] focus:border-blue-500 focus:bg-[#1E293B] rounded-xl pl-8 pr-8 py-1.5 text-xs text-slate-100 placeholder-slate-400 outline-none transition shadow-inner font-medium"
        />
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 text-blue-400 animate-spin absolute right-2.5" />
        ) : query ? (
          <button
            onClick={handleClear}
            className="p-1 text-slate-400 hover:text-slate-200 absolute right-2"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : null}
      </div>

      {/* Autocomplete Results Dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-[#0F172A] border border-[#1E293B] rounded-xl shadow-2xl z-50 overflow-hidden text-xs max-h-72 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[#111827] px-3 py-1.5 border-b border-[#1E293B] flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            <span>India Location Results ({results.length})</span>
            <span className="text-blue-400 font-normal">Geocoded via Nominatim</span>
          </div>

          <div className="divide-y divide-[#1E293B]">
            {results.map(loc => (
              <div
                key={loc.id}
                onClick={() => handleSelect(loc)}
                className="p-2.5 hover:bg-blue-600/20 cursor-pointer transition flex items-center justify-between group"
              >
                <div className="flex items-start space-x-2.5">
                  <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-100 text-xs">{loc.name}</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#1E293B] text-slate-300 font-semibold uppercase border border-slate-700">
                        {loc.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate max-w-sm">
                      {loc.state}, India {loc.district ? `(${loc.district})` : ''}
                    </p>
                  </div>
                </div>

                <span className="font-mono text-[10px] text-slate-400 shrink-0">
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
