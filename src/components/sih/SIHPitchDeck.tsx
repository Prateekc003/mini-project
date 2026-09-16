import React from 'react';
import { Presentation, Award, Flame, Zap, ShieldAlert, Cpu, Globe, Rocket, ArrowRight } from 'lucide-react';

export const SIHPitchDeck: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F8FAFC] p-6 overflow-y-auto text-slate-900 font-sans space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-3 border-b border-slate-200 pb-4">
          <div className="p-3 bg-blue-600 text-white rounded-xl shadow-xs">
            <Presentation className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900">Smart India Hackathon 2026 Solution Dossier</h1>
              <span className="bg-blue-50 border border-blue-200 text-blue-700 text-xs px-2.5 py-0.5 rounded font-bold uppercase">
                Problem Statement 26162
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Theme: Disaster Management | Team: IntelNova | AI-Based Detection & Classification of Industrial Fires
            </p>
          </div>
        </div>

        {/* Problem Statement Box */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold border-b border-slate-100 pb-2">
            <span>Problem Statement Code: 26162</span>
            <span>Category: Disaster Management / AI & GIS</span>
          </div>

          <h2 className="text-base font-bold text-slate-900">Executive Solution Summary</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Conventional satellite thermal alerts trigger frequent false alarms due to controlled industrial operations like gas flares, blast furnaces, and power plant chimneys. Team IntelNova's platform integrates NASA FIRMS telemetry (MODIS/VIIRS) with OpenStreetMap spatial features and spatial-temporal persistence analysis to accurately classify thermal events into Industrial Fires, Wildfires, Agricultural Crop Burns, and Gas Flares while scoring composite disaster risk from 0 to 100.
          </p>
        </div>

        {/* Core Solution Flow Diagram */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 shadow-2xs">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
            End-to-End Core Solution Flow (PPT Architecture)
          </h3>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 font-mono text-xs text-slate-800 space-y-2.5">
            <div className="flex items-center space-x-2 text-blue-700 font-semibold">
              <span>[1. NASA FIRMS TELEMETRY]</span>
              <span>&rarr;</span>
              <span>MODIS (Aqua/Terra) & VIIRS (NPP/NOAA-20) FRP & Brightness Temperature</span>
            </div>
            <div className="flex items-center space-x-2 text-cyan-700 font-semibold pl-4">
              <span>&darr;</span>
            </div>
            <div className="flex items-center space-x-2 text-cyan-700 font-semibold">
              <span>[2. GIS + OSM CONTEXT]</span>
              <span>&rarr;</span>
              <span>OpenStreetMap Overpass API Proximity Search (Refineries, Factories, Landfills)</span>
            </div>
            <div className="flex items-center space-x-2 text-amber-700 font-semibold pl-4">
              <span>&darr;</span>
            </div>
            <div className="flex items-center space-x-2 text-amber-700 font-semibold">
              <span>[3. AI CLASSIFICATION]</span>
              <span>&rarr;</span>
              <span>Categorizes Industrial Fire, Wildfire, Agricultural Burn, Gas Flare, Other Anomaly</span>
            </div>
            <div className="flex items-center space-x-2 text-red-700 font-semibold pl-4">
              <span>&darr;</span>
            </div>
            <div className="flex items-center space-x-2 text-red-700 font-semibold">
              <span>[4. HISTORICAL & RISK ASSESSMENT]</span>
              <span>&rarr;</span>
              <span>0-100 Score (Heat Intensity + Distance + Infrastructure + Historical Pattern)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
