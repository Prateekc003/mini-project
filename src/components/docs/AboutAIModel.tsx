import React from 'react';
import { Cpu, Layers, ShieldCheck, Sparkles, HelpCircle, CheckCircle2, Zap, ArrowRight } from 'lucide-react';

export const AboutAIModel: React.FC = () => {
  return (
    <div className="flex-1 bg-[#0B0F17] p-6 overflow-y-auto text-slate-100 font-sans space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-3 border-b border-[#1E293B] pb-4">
          <div className="p-3 bg-blue-950/60 text-blue-400 rounded-lg border border-blue-800/60">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Explainable AI Architecture & Methodology</h1>
            <p className="text-xs text-slate-400">
              SIH 26162 Problem Statement | Hybrid Rule-Based Decision Tree + Spatial Persistence Engine
            </p>
          </div>
        </div>

        {/* High-Level Concept */}
        <div className="bg-[#111827] border border-[#1E293B] p-5 rounded-xl space-y-3 shadow-2xs">
          <h2 className="text-sm font-bold text-white flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>Explainable AI (XAI) Pipeline</span>
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            In national disaster emergency operations, incident commanders require transparent, explainable decision factors rather than black-box probabilities. Our architecture pairs hard satellite telemetry physics (FRP, brightness temperature) with OpenStreetMap (OSM) land-use features and spatial-temporal persistence clustering.
          </p>
        </div>

        {/* 4-Stage Classification Pipeline */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wide">4-Stage Solution Architecture Flow</h3>

          <div className="grid md:grid-cols-2 gap-4 text-xs">
            <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl shadow-2xs">
              <div className="font-bold text-blue-400 mb-1">1. NASA FIRMS Telemetry Ingestion</div>
              <p className="text-slate-400 leading-relaxed">
                Fetches raw MODIS (Terra/Aqua) and VIIRS (SNPP/NOAA-20) satellite passes. Filters solar reflections and extracts Fire Radiative Power (FRP MW) and brightness temperature.
              </p>
            </div>

            <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl shadow-2xs">
              <div className="font-bold text-cyan-400 mb-1">2. OSM Geospatial Buffer Context</div>
              <p className="text-slate-400 leading-relaxed">
                Queries OpenStreetMap Overpass API within 500m to 3.0km radii to discover industrial factories, refineries, blast furnaces, power plants, landfills, and residential boundaries.
              </p>
            </div>

            <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl shadow-2xs">
              <div className="font-bold text-amber-400 mb-1">3. Spatial-Temporal Persistence Engine</div>
              <p className="text-slate-400 leading-relaxed">
                Clustered over historical satellite archive. Repeated thermal passes near identical coordinates flag controlled persistent heat sources (refinery flares or blast furnaces).
              </p>
            </div>

            <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl shadow-2xs">
              <div className="font-bold text-red-400 mb-1">4. Multi-Factor Risk Assessment (0–100)</div>
              <p className="text-slate-400 leading-relaxed">
                Computes composite risk score using weighted contributions from FRP intensity, infrastructure proximity, distance to vulnerable zones, and historical hotspot patterns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
