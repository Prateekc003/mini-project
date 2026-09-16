import React from 'react';
import { Cpu, Layers, ShieldCheck, Sparkles, HelpCircle, CheckCircle2, Zap, ArrowRight } from 'lucide-react';

export const AboutAIModel: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F8FAFC] p-6 overflow-y-auto text-slate-900 font-sans space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-3 border-b border-slate-200 pb-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg border border-blue-200">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Explainable AI Architecture & Methodology</h1>
            <p className="text-xs text-slate-500">
              SIH 26162 Problem Statement | Hybrid Rule-Based Decision Tree + Spatial Persistence Engine
            </p>
          </div>
        </div>

        {/* High-Level Concept */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Explainable AI (XAI) Pipeline</span>
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            In national disaster emergency operations, incident commanders require transparent, explainable decision factors rather than black-box probabilities. Our architecture pairs hard satellite telemetry physics (FRP, brightness temperature) with OpenStreetMap (OSM) land-use features and spatial-temporal persistence clustering.
          </p>
        </div>

        {/* 4-Stage Classification Pipeline */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">4-Stage Solution Architecture Flow</h3>

          <div className="grid md:grid-cols-2 gap-4 text-xs">
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs">
              <div className="font-bold text-blue-600 mb-1">1. NASA FIRMS Telemetry Ingestion</div>
              <p className="text-slate-600 leading-relaxed">
                Fetches raw MODIS (Terra/Aqua) and VIIRS (SNPP/NOAA-20) satellite passes. Filters solar reflections and extracts Fire Radiative Power (FRP MW) and brightness temperature.
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs">
              <div className="font-bold text-cyan-600 mb-1">2. OSM Geospatial Buffer Context</div>
              <p className="text-slate-600 leading-relaxed">
                Queries OpenStreetMap Overpass API within 500m to 3.0km radii to discover industrial factories, refineries, blast furnaces, power plants, landfills, and residential boundaries.
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs">
              <div className="font-bold text-amber-600 mb-1">3. Spatial-Temporal Persistence Engine</div>
              <p className="text-slate-600 leading-relaxed">
                Clustered over historical satellite archive. Repeated thermal passes near identical coordinates flag controlled persistent heat sources (refinery flares or blast furnaces).
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs">
              <div className="font-bold text-red-600 mb-1">4. Multi-Factor Risk Assessment (0–100)</div>
              <p className="text-slate-600 leading-relaxed">
                Computes composite risk score using weighted contributions from FRP intensity, infrastructure proximity, distance to vulnerable zones, and historical hotspot patterns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
