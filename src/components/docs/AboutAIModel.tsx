import React from 'react';
import { Cpu, Sparkles } from 'lucide-react';

export const AboutAIModel: React.FC = () => {
  return (
    <div className="flex-1 bg-[#101114] p-5 sm:p-6 overflow-y-auto text-[#F5F5F5] font-sans space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center space-x-3 border-b border-[#292C32] pb-4">
          <div className="p-2.5 bg-[#191B20] text-[#A52832] rounded-lg border border-[#292C32]">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#F5F5F5]">Explainable AI Architecture &amp; Methodology</h1>
            <p className="text-xs text-[#9CA3AF]">
              Hybrid Rule-Based Decision Tree + Spatial Persistence Engine
            </p>
          </div>
        </div>

        <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-3">
          <h2 className="text-sm font-semibold text-[#F5F5F5] flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#A52832]" />
            <span>Explainable AI (XAI) Pipeline</span>
          </h2>
          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            In industrial fire operations, responders require transparent decision factors rather than black-box scores. Our architecture pairs satellite telemetry physics (FRP, brightness temperature) with OpenStreetMap (OSM) land-use context and spatial-temporal persistence clustering.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wide">4-Stage Pipeline</h3>

          <div className="grid md:grid-cols-2 gap-4 text-xs">
            <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
              <div className="font-semibold text-[#F5F5F5] mb-1">1. NASA FIRMS Telemetry Ingestion</div>
              <p className="text-[#9CA3AF] leading-relaxed">
                Fetches MODIS and VIIRS satellite passes, extracting Fire Radiative Power (FRP MW), brightness temperature, and confidence.
              </p>
            </div>

            <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
              <div className="font-semibold text-[#F5F5F5] mb-1">2. OSM Geospatial Buffer Context</div>
              <p className="text-[#9CA3AF] leading-relaxed">
                Queries OpenStreetMap Overpass API within 500m to 3.0km radii to identify refineries, factories, power plants, landfills, and residential zones.
              </p>
            </div>

            <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
              <div className="font-semibold text-[#F59E0B] mb-1">3. Spatial-Temporal Persistence Engine</div>
              <p className="text-[#9CA3AF] leading-relaxed">
                Repeated thermal passes near identical coordinates identify controlled persistent sources such as refinery flares or furnaces.
              </p>
            </div>

            <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl">
              <div className="font-semibold text-[#EF4444] mb-1">4. Multi-Factor Risk Assessment (0–100)</div>
              <p className="text-[#9CA3AF] leading-relaxed">
                Computes composite risk scores using weighted contributions from FRP intensity, facility proximity, population exposure, and persistence.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
