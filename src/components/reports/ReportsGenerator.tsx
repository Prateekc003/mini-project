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
    <div className="flex-1 bg-[#101114] p-5 sm:p-6 overflow-y-auto text-[#F5F5F5] font-sans space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#292C32] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#191B20] text-[#A52832] rounded-lg border border-[#292C32]">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[#F5F5F5]">Reports &amp; Export Operations</h1>
              <p className="text-xs text-[#9CA3AF]">
                Generate downloadable CSV logs and printable dossiers for disaster authorities
              </p>
            </div>
          </div>
        </div>

        {/* Downloadable Report Templates */}
        <div className="grid md:grid-cols-2 gap-5">
          {/* CSV Hotspot Dataset Export */}
          <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2.5 mb-2">
                <FileSpreadsheet className="w-5 h-5 text-[#22C55E]" />
                <h3 className="text-sm font-semibold text-[#F5F5F5]">Thermal Hotspots Dataset (CSV)</h3>
              </div>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Exports complete FIRMS satellite dataset including FRP intensity, satellite sensor, OSM facility names, and risk scores.
              </p>
            </div>

            <button
              onClick={() => exportHotspotsCSV(filteredHotspots)}
              className="w-full flex items-center justify-center space-x-2 bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] font-medium py-2.5 rounded-lg text-xs transition"
            >
              <Download className="w-4 h-4" />
              <span>Download Hotspots CSV ({filteredHotspots.length} rows)</span>
            </button>
          </div>

          {/* Incidents Master Export */}
          <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2.5 mb-2">
                <FileText className="w-5 h-5 text-[#F5F5F5]" />
                <h3 className="text-sm font-semibold text-[#F5F5F5]">Incident Dispatches Log (CSV)</h3>
              </div>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Exports active disaster incident dispatches, assigned field officers, status updates, and notes.
              </p>
            </div>

            <button
              onClick={() => exportIncidentsCSV(incidents)}
              className="w-full flex items-center justify-center space-x-2 bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] font-medium py-2.5 rounded-lg text-xs transition"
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
