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
    <div className="flex-1 bg-[#101114] overflow-y-auto p-5 sm:p-6 space-y-5 font-sans text-[#F5F5F5]">
      {/* Header Banner */}
      <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <Building2 className="w-5 h-5 text-[#A52832]" />
            <h2 className="text-lg font-semibold text-[#F5F5F5]">
              Industrial Facilities Catalog
            </h2>
          </div>
          <p className="text-xs text-[#9CA3AF] mt-1">
            OpenStreetMap infrastructure co-located within VIIRS satellite thermal detection zones
          </p>
        </div>

        {/* Search & Filter Inputs */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={facilitySearch}
              onChange={e => setFacilitySearch(e.target.value)}
              placeholder="Search facility name, district..."
              className="w-full bg-[#101114] border border-[#292C32] focus:border-[#A52832] rounded-lg pl-8 pr-3 py-2 text-xs text-[#F5F5F5] placeholder-[#9CA3AF] outline-none transition"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="bg-[#101114] border border-[#292C32] focus:border-[#A52832] rounded-lg px-3 py-2 text-xs text-[#F5F5F5] font-medium outline-none"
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item, idx) => {
          const lat = item.hotspot.latitude || item.hotspot.firms.latitude;
          const lng = item.hotspot.longitude || item.hotspot.firms.longitude;

          return (
            <div
              key={`${item.facility.id}-${idx}`}
              className="bg-[#191B20] border border-[#292C32] rounded-xl p-5 space-y-3.5 hover:border-[#3D424B] transition"
            >
              <div className="flex items-center justify-between border-b border-[#292C32] pb-2.5">
                <span className="text-[11px] font-medium text-[#F5F5F5] uppercase bg-[#101114] border border-[#292C32] px-2 py-0.5 rounded">
                  {item.facility.category}
                </span>
                <span className="font-mono text-[11px] text-[#9CA3AF]">
                  {item.facility.distanceKm} km to Hotspot
                </span>
              </div>

              <div>
                <h3 className="font-semibold text-sm text-[#F5F5F5] leading-snug">{item.facility.name}</h3>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  {item.district}, {item.state}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#101114] p-3 rounded-lg border border-[#292C32]">
                <div>
                  <span className="text-[10px] text-[#9CA3AF] block">Coordinates</span>
                  <span className="font-mono font-medium text-[#F5F5F5]">
                    {lat.toFixed(4)}, {lng.toFixed(4)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#9CA3AF] block">Nearest Hotspot</span>
                  <span className="font-mono font-medium text-[#F5F5F5]">{item.hotspot.id}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center space-x-1.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full inline-block ${
                      item.hotspot.risk.riskLevel === 'Critical' || item.hotspot.risk.riskLevel === 'High'
                        ? 'bg-[#EF4444]'
                        : item.hotspot.risk.riskLevel === 'Medium'
                        ? 'bg-[#F59E0B]'
                        : 'bg-[#22C55E]'
                    }`}
                  />
                  <span className="text-xs font-medium text-[#9CA3AF]">
                    {item.hotspot.risk.riskLevel} ({item.hotspot.risk.overallScore}/100)
                  </span>
                </div>

                <button
                  onClick={() => onSelectHotspot(item.hotspot)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium rounded-lg transition"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
