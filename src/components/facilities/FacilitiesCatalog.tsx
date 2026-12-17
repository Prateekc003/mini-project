import React, { useMemo, useState } from 'react';
import { Hotspot, OSMFeature, RiskLevel } from '../../types';
import { Building2, Search } from 'lucide-react';

interface FacilitiesCatalogProps {
  hotspots: Hotspot[];
  onSelectHotspot: (hotspot: Hotspot) => void;
}

function getRiskIndicator(riskLevel: RiskLevel): { dotClass: string; textClass: string } {
  if (riskLevel === 'Critical') {
    return { dotClass: 'bg-[#EF4444]', textClass: 'text-[#EF4444]' };
  }
  if (riskLevel === 'High') {
    return { dotClass: 'bg-[#F97316]', textClass: 'text-[#F97316]' };
  }
  if (riskLevel === 'Medium') {
    return { dotClass: 'bg-[#EAB308]', textClass: 'text-[#EAB308]' };
  }
  return { dotClass: 'bg-[#22C55E]', textClass: 'text-[#22C55E]' };
}

function formatFacilityType(category: OSMFeature['category']): string {
  return category.replace(/_/g, ' ');
}

export const FacilitiesCatalog: React.FC<FacilitiesCatalogProps> = ({
  hotspots,
  onSelectHotspot,
}) => {
  const [facilitySearch, setFacilitySearch] = useState<string>('');

  const allFacilitiesWithHotspot = useMemo(() => {
    const list: Array<{
      facility: OSMFeature;
      hotspot: Hotspot;
      state: string;
      district: string;
    }> = [];

    hotspots.forEach(h => {
      h.osm.forEach(f => {
        list.push({
          facility: f,
          hotspot: h,
          state: h.state,
          district: h.district,
        });
      });
    });

    return list;
  }, [hotspots]);

  const filtered = useMemo(() => {
    const q = facilitySearch.trim().toLowerCase();
    if (!q) return allFacilitiesWithHotspot;

    return allFacilitiesWithHotspot.filter(item => {
      return (
        item.facility.name.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.state.toLowerCase().includes(q)
      );
    });
  }, [allFacilitiesWithHotspot, facilitySearch]);

  return (
    <div className="flex-1 bg-[#101114] overflow-y-auto p-5 sm:p-6 space-y-5 font-sans text-[#F5F5F5]">
      {/* Page Header & Search Bar */}
      <div className="bg-[#191B20] border border-[#292C32] px-5 py-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Building2 className="w-5 h-5 text-[#A52832] shrink-0" />
          <h2 className="text-base font-semibold text-[#F5F5F5]">Industrial Facilities</h2>
          <span className="text-xs text-[#9CA3AF] tabular-nums">
            ({filtered.length})
          </span>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={facilitySearch}
            onChange={e => setFacilitySearch(e.target.value)}
            placeholder="Search by facility name or location..."
            className="w-full bg-[#101114] border border-[#292C32] focus:border-[#A52832] rounded-lg pl-8 pr-3 py-2 text-xs text-[#F5F5F5] placeholder-[#9CA3AF] outline-none transition"
          />
        </div>
      </div>

      {/* Responsive Facilities Grid */}
      {filtered.length === 0 ? (
        <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-8 text-center text-xs text-[#9CA3AF]">
          No facilities match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {filtered.map((item, idx) => {
            const riskStyle = getRiskIndicator(item.hotspot.risk.riskLevel);

            return (
              <div
                key={`${item.facility.id}-${item.hotspot.id}-${idx}`}
                className="bg-[#191B20] border border-[#292C32] rounded-xl p-4 flex flex-col justify-between gap-4 hover:border-[#3D424B] transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm text-[#F5F5F5] leading-snug">
                        {item.facility.name}
                      </h3>
                      <p className="text-xs text-[#9CA3AF] mt-1">
                        {item.district}, {item.state}
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[#9CA3AF] bg-[#101114] border border-[#292C32] px-2 py-0.5 rounded capitalize shrink-0">
                      {formatFacilityType(item.facility.category)}
                    </span>
                  </div>

                  <div className="text-xs text-[#9CA3AF]">
                    Nearest Hotspot:{' '}
                    <span className="font-mono font-medium text-[#F5F5F5]">
                      {item.hotspot.id}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#292C32]">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${riskStyle.dotClass}`} />
                    <span className={`text-xs font-medium ${riskStyle.textClass}`}>
                      {item.hotspot.risk.riskLevel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectHotspot(item.hotspot)}
                    className="px-3 py-1.5 bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium rounded-lg transition shrink-0"
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
