import React, { useState } from 'react';
import { Hotspot, OSMFeature } from '../../types';
import { Building2, Search, MapPin, ExternalLink, ShieldAlert, Activity } from 'lucide-react';

interface FacilitiesCatalogProps {
  hotspots: Hotspot[];
  onSelectHotspot: (hotspot: Hotspot) => void;
}

export const FacilitiesCatalog: React.FC<FacilitiesCatalogProps> = ({ hotspots, onSelectHotspot }) => {
  const [facilitySearch, setFacilitySearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Extract all unique facilities from hotspots
  const allFacilitiesWithHotspot: Array<{
    facility: OSMFeature;
    hotspot: Hotspot;
    state: string;
    district: string;
  }> = [];

  hotspots.forEach(h => {
    h.osm.forEach(f => {
      allFacilitiesWithHotspot.push({
        facility: f,
        hotspot: h,
        state: h.state,
        district: h.district,
      });
    });
  });

  const categories = Array.from(new Set(allFacilitiesWithHotspot.map(item => item.facility.category))).sort();

  const filtered = allFacilitiesWithHotspot.filter(item => {
    if (selectedCategory !== 'All' && item.facility.category !== selectedCategory) return false;
    if (facilitySearch.trim() !== '') {
      const q = facilitySearch.toLowerCase();
      const matchName = item.facility.name.toLowerCase().includes(q);
      const matchDistrict = item.district.toLowerCase().includes(q);
      const matchState = item.state.toLowerCase().includes(q);
      const matchCategory = item.facility.category.toLowerCase().includes(q);
      return matchName || matchDistrict || matchState || matchCategory;
    }
    return true;
  });

  return (
    <div className="flex-1 bg-[#0B0F17] overflow-y-auto p-6 space-y-6 font-sans text-slate-100">
      {/* Header Banner */}
      <div className="bg-[#111827] border border-[#1E293B] p-5 rounded-xl shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-extrabold text-white tracking-tight">
              Industrial Facilities Catalog
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-1">
            OpenStreetMap infrastructure co-located within VIIRS satellite thermal detection zones
          </p>
        </div>

        {/* Search & Filter Inputs */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={facilitySearch}
              onChange={e => setFacilitySearch(e.target.value)}
              placeholder="Search facility name, district..."
              className="w-full bg-[#0B0F17] border border-[#1E293B] focus:border-blue-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-400 outline-none transition"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="bg-[#0B0F17] border border-[#1E293B] rounded-lg px-3 py-1.5 text-xs text-slate-200 font-semibold outline-none"
          >
            <option value="All">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Facilities Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item, idx) => {
          const lat = item.hotspot.latitude || item.hotspot.firms.latitude;
          const lng = item.hotspot.longitude || item.hotspot.firms.longitude;

          return (
            <div
              key={`${item.facility.id}-${idx}`}
              className="bg-[#111827] border border-[#1E293B] rounded-xl p-4 shadow-2xs space-y-3 hover:border-blue-500/80 transition"
            >
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-2">
                <span className="text-[10px] font-bold text-blue-300 uppercase bg-blue-950/60 border border-blue-800/60 px-2 py-0.5 rounded">
                  {item.facility.category}
                </span>
                <span className="font-mono text-[10px] font-bold text-slate-400">
                  {item.facility.distanceKm} km to Hotspot
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-white leading-snug">{item.facility.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {item.district}, {item.state}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#0B0F17] p-2.5 rounded-lg border border-[#1E293B]">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">Coordinates:</span>
                  <span className="font-mono font-bold text-slate-200">
                    {lat.toFixed(4)}, {lng.toFixed(4)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">Nearest Hotspot:</span>
                  <span className="font-mono font-bold text-blue-400">{item.hotspot.id}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center space-x-1">
                  <span
                    className={`w-2.5 h-2.5 rounded-full inline-block ${
                      item.hotspot.risk.riskLevel === 'Critical'
                        ? 'bg-red-500'
                        : item.hotspot.risk.riskLevel === 'High'
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                  <span className="text-xs font-bold text-slate-300">
                    {item.hotspot.risk.riskLevel} Risk ({item.hotspot.risk.overallScore}/100)
                  </span>
                </div>

                <button
                  onClick={() => onSelectHotspot(item.hotspot)}
                  className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-md transition shadow-2xs"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Inspect on Map</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
