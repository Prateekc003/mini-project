import React, { useState } from 'react';
import { Hotspot, Incident } from '../../types';
import { exportHotspotsCSV, exportIncidentsCSV, downloadPDFSummaryReport } from '../../services/reportExporter';
import {
  FileSpreadsheet,
  Download,
  Calendar,
  FileText,
  CheckCircle2,
  Sparkles,
  Shield,
  TrendingDown,
  Clock,
  Award
} from 'lucide-react';

interface ReportsGeneratorProps {
  hotspots: Hotspot[];
  incidents: Incident[];
}

export const ReportsGenerator: React.FC<ReportsGeneratorProps> = ({
  hotspots,
  incidents,
}) => {
  const [selectedState, setSelectedState] = useState<string>('All');

  const filteredHotspots = hotspots.filter(
    h => selectedState === 'All' || h.state === selectedState
  );

  return (
    <div className="flex-1 bg-[#0B0F17] p-6 overflow-y-auto text-slate-100 font-sans space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1E293B] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Reports & Export Operations</h1>
              <p className="text-xs text-slate-400">
                Generate downloadable CSV logs and printable PDF dossiers for disaster authorities
              </p>
            </div>
          </div>
        </div>

        {/* Downloadable Report Templates */}
        <div className="grid md:grid-cols-2 gap-5">
          {/* CSV Hotspot Dataset Export */}
          <div className="bg-[#111827] border border-[#1E293B] p-5 rounded-xl space-y-3 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2.5 mb-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Thermal Hotspots Dataset (CSV)</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Exports complete FIRMS satellite dataset including FRP intensity, satellite sensor, OSM facility names, and risk scores.
              </p>
            </div>

            <button
              onClick={() => exportHotspotsCSV(filteredHotspots)}
              className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-md text-xs shadow-xs transition"
            >
              <Download className="w-4 h-4" />
              <span>Download Hotspots CSV ({filteredHotspots.length} rows)</span>
            </button>
          </div>

          {/* Incidents Master Export */}
          <div className="bg-[#111827] border border-[#1E293B] p-5 rounded-xl space-y-3 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2.5 mb-2">
                <FileText className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-bold text-white">Incident Dispatches Log (CSV)</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Exports active disaster incident dispatches, assigned field officers, status updates, and notes.
              </p>
            </div>

            <button
              onClick={() => exportIncidentsCSV(incidents)}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-md text-xs shadow-xs transition"
            >
              <Download className="w-4 h-4" />
              <span>Download Incidents CSV ({incidents.length} tickets)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
