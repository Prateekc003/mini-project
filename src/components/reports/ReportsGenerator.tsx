import React, { useMemo, useState } from 'react';
import { AlertNotification, Hotspot, Incident } from '../../types';
import {
  exportHotspotsCSV,
  exportIncidentsCSV,
  exportFullIntelligenceJSON,
  downloadCompleteReportPDF,
  openPrintableExecutiveReport,
  downloadPDFSummaryReport,
} from '../../services/reportExporter';
import {
  FileSpreadsheet,
  Download,
  FileText,
  Printer,
  FileJson,
  Filter,
  Flame,
  AlertTriangle,
  Building2,
  ShieldAlert,
} from 'lucide-react';

interface ReportsGeneratorProps {
  hotspots: Hotspot[];
  incidents: Incident[];
  alerts?: AlertNotification[];
}

export const ReportsGenerator: React.FC<ReportsGeneratorProps> = ({
  hotspots,
  incidents,
  alerts = [],
}) => {
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedRisk, setSelectedRisk] = useState<string>('All');
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [previewTab, setPreviewTab] = useState<'summary' | 'hotspots' | 'incidents' | 'alerts'>('summary');

  const states = useMemo(
    () => Array.from(new Set(hotspots.map(h => h.state))).sort(),
    [hotspots]
  );

  const classifications = useMemo(
    () => Array.from(new Set(hotspots.map(h => h.classification))).sort(),
    [hotspots]
  );

  const filteredHotspots = useMemo(() => {
    return hotspots.filter(h => {
      if (selectedState !== 'All' && h.state !== selectedState) return false;
      if (selectedRisk !== 'All' && h.risk.riskLevel !== selectedRisk) return false;
      if (selectedClass !== 'All' && h.classification !== selectedClass) return false;
      return true;
    });
  }, [hotspots, selectedState, selectedRisk, selectedClass]);

  const filteredIncidents = useMemo(() => {
    return incidents.filter(inc => {
      if (selectedState !== 'All' && inc.state !== selectedState) return false;
      if (selectedRisk !== 'All' && inc.priority !== selectedRisk) return false;
      return true;
    });
  }, [incidents, selectedState, selectedRisk]);

  const filteredAlerts = useMemo(() => {
    const hotspotIds = new Set(filteredHotspots.map(h => h.id));
    if (selectedState === 'All' && selectedRisk === 'All' && selectedClass === 'All') {
      return alerts;
    }
    return alerts.filter(a => hotspotIds.has(a.hotspotId));
  }, [alerts, filteredHotspots, selectedState, selectedRisk, selectedClass]);

  const filterLabel = `${selectedState === 'All' ? 'All States' : selectedState} | ${
    selectedRisk === 'All' ? 'All Risk Levels' : `${selectedRisk} Risk`
  }${selectedClass !== 'All' ? ` | ${selectedClass}` : ''}`;

  // Report Aggregate Stats
  const totalFrp = useMemo(
    () => filteredHotspots.reduce((sum, h) => sum + (h.firms.frp || 0), 0),
    [filteredHotspots]
  );
  const highCriticalCount = useMemo(
    () => filteredHotspots.filter(h => h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High').length,
    [filteredHotspots]
  );
  const totalFacilities = useMemo(
    () => filteredHotspots.reduce((sum, h) => sum + h.osm.length, 0),
    [filteredHotspots]
  );

  const riskBreakdown = useMemo(() => {
    const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    filteredHotspots.forEach(h => {
      counts[h.risk.riskLevel] += 1;
    });
    return [
      { label: 'Critical', count: counts.Critical, color: '#EF4444' },
      { label: 'High', count: counts.High, color: '#F97316' },
      { label: 'Medium', count: counts.Medium, color: '#F59E0B' },
      { label: 'Low', count: counts.Low, color: '#22C55E' },
    ];
  }, [filteredHotspots]);

  const classificationSummary = useMemo(() => {
    const map: Record<string, { count: number; totalFrp: number }> = {};
    filteredHotspots.forEach(h => {
      if (!map[h.classification]) map[h.classification] = { count: 0, totalFrp: 0 };
      map[h.classification].count += 1;
      map[h.classification].totalFrp += h.firms.frp || 0;
    });
    return Object.entries(map)
      .map(([name, info]) => ({
        name,
        count: info.count,
        pct: filteredHotspots.length > 0 ? ((info.count / filteredHotspots.length) * 100).toFixed(1) : '0.0',
        avgFrp: (info.totalFrp / info.count).toFixed(1),
        totalFrp: info.totalFrp.toFixed(1),
      }))
      .sort((a, b) => b.count - a.count);
  }, [filteredHotspots]);

  const stateSummary = useMemo(() => {
    const map: Record<string, { count: number; highRisk: number; totalFrp: number }> = {};
    filteredHotspots.forEach(h => {
      if (!map[h.state]) map[h.state] = { count: 0, highRisk: 0, totalFrp: 0 };
      map[h.state].count += 1;
      if (h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High') {
        map[h.state].highRisk += 1;
      }
      map[h.state].totalFrp += h.firms.frp || 0;
    });
    return Object.entries(map)
      .map(([state, info]) => ({
        state,
        count: info.count,
        highRisk: info.highRisk,
        totalFrp: info.totalFrp.toFixed(1),
      }))
      .sort((a, b) => b.count - a.count);
  }, [filteredHotspots]);

  return (
    <div className="flex-1 bg-[#101114] p-5 sm:p-6 overflow-y-auto text-[#F5F5F5] font-sans space-y-5">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header & Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#292C32] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#191B20] text-[#A52832] rounded-lg border border-[#292C32]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F5]">
                Reports &amp; Intelligence Exports
              </h1>
              <p className="text-xs text-[#9CA3AF]">
                Complete operational reports covering thermal hotspots, AI classification, facilities, incidents, and alert dispatches
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-[#9CA3AF]">
              <Filter className="w-3.5 h-3.5" />
              <span>Scope:</span>
            </div>

            <select
              value={selectedState}
              onChange={e => setSelectedState(e.target.value)}
              className="bg-[#191B20] border border-[#292C32] focus:border-[#A52832] rounded-lg px-3 py-1.5 text-xs text-[#F5F5F5] outline-none"
            >
              <option value="All">All States</option>
              {states.map(s => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={selectedRisk}
              onChange={e => setSelectedRisk(e.target.value)}
              className="bg-[#191B20] border border-[#292C32] focus:border-[#A52832] rounded-lg px-3 py-1.5 text-xs text-[#F5F5F5] outline-none"
            >
              <option value="All">All Risk Levels</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className="bg-[#191B20] border border-[#292C32] focus:border-[#A52832] rounded-lg px-3 py-1.5 text-xs text-[#F5F5F5] outline-none"
            >
              <option value="All">All Classifications</option>
              {classifications.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Report Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#2B171A] text-[#EF4444] flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-[#9CA3AF]">Hotspots in Report</div>
              <div className="text-xl font-bold text-[#F5F5F5] tabular-nums">{filteredHotspots.length}</div>
            </div>
          </div>

          <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#2B2114] text-[#F59E0B] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-[#9CA3AF]">Critical / High Risk</div>
              <div className="text-xl font-bold text-[#F5F5F5] tabular-nums">{highCriticalCount}</div>
            </div>
          </div>

          <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#172330] text-[#38BDF8] flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-[#9CA3AF]">Mapped OSM Facilities</div>
              <div className="text-xl font-bold text-[#F5F5F5] tabular-nums">{totalFacilities}</div>
            </div>
          </div>

          <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#16291E] text-[#22C55E] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-[#9CA3AF]">Incidents &amp; Alerts</div>
              <div className="text-xl font-bold text-[#F5F5F5] tabular-nums">
                {filteredIncidents.length} / {filteredAlerts.length}
              </div>
            </div>
          </div>
        </div>

        {/* Export Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* 1. Complete Executive PDF Report */}
          <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <FileText className="w-4 h-4 text-[#EF4444]" />
                <h3 className="text-sm font-semibold text-[#F5F5F5]">Executive Report (PDF)</h3>
              </div>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Complete multi-page PDF including summary metrics, state &amp; AI breakdown, all hotspots, incidents, and alert dispatches.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  downloadCompleteReportPDF(filteredHotspots, filteredIncidents, filteredAlerts, filterLabel)
                }
                className="flex-1 flex items-center justify-center gap-1.5 bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] font-medium py-2 px-3 rounded-lg text-xs transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
              <button
                onClick={() =>
                  openPrintableExecutiveReport(filteredHotspots, filteredIncidents, filteredAlerts, filterLabel)
                }
                className="p-2 rounded-lg bg-[#101114] hover:bg-[#23262E] border border-[#292C32] text-[#F5F5F5] transition"
                title="Open Printable Dossier"
                aria-label="Open Printable Dossier"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2. Thermal Hotspots CSV */}
          <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <FileSpreadsheet className="w-4 h-4 text-[#22C55E]" />
                <h3 className="text-sm font-semibold text-[#F5F5F5]">Hotspots Dataset (CSV)</h3>
              </div>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                26-column FIRMS satellite export with coordinates, FRP (MW), brightness, AI breakdown, OSM facility, and analyst notes.
              </p>
            </div>

            <button
              onClick={() => exportHotspotsCSV(filteredHotspots)}
              className="w-full flex items-center justify-center gap-2 bg-[#101114] hover:bg-[#23262E] border border-[#292C32] text-[#F5F5F5] font-medium py-2 px-3 rounded-lg text-xs transition"
            >
              <Download className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>Export CSV ({filteredHotspots.length} rows)</span>
            </button>
          </div>

          {/* 3. Incidents CSV */}
          <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <FileSpreadsheet className="w-4 h-4 text-[#F59E0B]" />
                <h3 className="text-sm font-semibold text-[#F5F5F5]">Incidents Log (CSV)</h3>
              </div>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Exports incident tickets, priority levels, workflow lifecycle states, assigned officers, and latest inspection notes.
              </p>
            </div>

            <button
              onClick={() => exportIncidentsCSV(filteredIncidents)}
              className="w-full flex items-center justify-center gap-2 bg-[#101114] hover:bg-[#23262E] border border-[#292C32] text-[#F5F5F5] font-medium py-2 px-3 rounded-lg text-xs transition"
            >
              <Download className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Export CSV ({filteredIncidents.length} tickets)</span>
            </button>
          </div>

          {/* 4. Full Intelligence Archive JSON */}
          <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <FileJson className="w-4 h-4 text-[#38BDF8]" />
                <h3 className="text-sm font-semibold text-[#F5F5F5]">Full Archive (JSON)</h3>
              </div>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Complete machine-readable archive bundling filtered hotspots, OSM context, incidents, and alert dispatches.
              </p>
            </div>

            <button
              onClick={() =>
                exportFullIntelligenceJSON(filteredHotspots, filteredIncidents, filteredAlerts, {
                  state: selectedState,
                  riskLevel: selectedRisk,
                })
              }
              className="w-full flex items-center justify-center gap-2 bg-[#101114] hover:bg-[#23262E] border border-[#292C32] text-[#F5F5F5] font-medium py-2 px-3 rounded-lg text-xs transition"
            >
              <Download className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Export JSON Archive</span>
            </button>
          </div>
        </div>

        {/* Live Interactive Report Preview */}
        <div className="bg-[#191B20] border border-[#292C32] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#292C32] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#F5F5F5]">Report Contents Preview</h2>
              <p className="text-[11px] text-[#9CA3AF]">
                Combined Radiative Power: <span className="font-mono text-[#F5F5F5]">{totalFrp.toFixed(1)} MW</span> &bull; Scope: {filterLabel}
              </p>
            </div>

            <div className="flex items-center bg-[#101114] border border-[#292C32] rounded-lg p-1 text-xs">
              <button
                onClick={() => setPreviewTab('summary')}
                className={`px-3 py-1.5 rounded-md font-medium transition ${
                  previewTab === 'summary' ? 'bg-[#A52832] text-[#F5F5F5]' : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                }`}
              >
                Summary
              </button>
              <button
                onClick={() => setPreviewTab('hotspots')}
                className={`px-3 py-1.5 rounded-md font-medium transition ${
                  previewTab === 'hotspots' ? 'bg-[#A52832] text-[#F5F5F5]' : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                }`}
              >
                Hotspots ({filteredHotspots.length})
              </button>
              <button
                onClick={() => setPreviewTab('incidents')}
                className={`px-3 py-1.5 rounded-md font-medium transition ${
                  previewTab === 'incidents' ? 'bg-[#A52832] text-[#F5F5F5]' : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                }`}
              >
                Incidents ({filteredIncidents.length})
              </button>
              <button
                onClick={() => setPreviewTab('alerts')}
                className={`px-3 py-1.5 rounded-md font-medium transition ${
                  previewTab === 'alerts' ? 'bg-[#A52832] text-[#F5F5F5]' : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                }`}
              >
                Alerts ({filteredAlerts.length})
              </button>
            </div>
          </div>

          <div className="p-5">
            {previewTab === 'summary' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Risk Breakdown */}
                <div className="bg-[#101114] border border-[#292C32] rounded-xl p-4 space-y-3">
                  <h3 className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider">
                    Risk Level Breakdown
                  </h3>
                  <div className="space-y-2.5">
                    {riskBreakdown.map(item => {
                      const pct =
                        filteredHotspots.length > 0
                          ? Math.round((item.count / filteredHotspots.length) * 100)
                          : 0;
                      return (
                        <div key={item.label} className="space-y-1 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-[#F5F5F5] font-medium">{item.label}</span>
                            <span className="font-mono text-[#9CA3AF] tabular-nums">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 bg-[#191B20] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, backgroundColor: item.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Classification Breakdown */}
                <div className="bg-[#101114] border border-[#292C32] rounded-xl p-4 space-y-3">
                  <h3 className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider">
                    AI Classification &amp; FRP
                  </h3>
                  <div className="space-y-2 text-xs max-h-56 overflow-y-auto pr-1">
                    {classificationSummary.map(row => (
                      <div
                        key={row.name}
                        className="flex items-center justify-between py-1.5 border-b border-[#292C32] last:border-b-0 gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[#F5F5F5] font-medium truncate">{row.name}</div>
                          <div className="text-[11px] text-[#9CA3AF] font-mono">
                            Avg {row.avgFrp} MW &bull; Total {row.totalFrp} MW
                          </div>
                        </div>
                        <span className="font-mono text-[#F5F5F5] shrink-0 tabular-nums">
                          {row.count} ({row.pct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* State Breakdown */}
                <div className="bg-[#101114] border border-[#292C32] rounded-xl p-4 space-y-3">
                  <h3 className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider">
                    State-Wise Distribution
                  </h3>
                  <div className="space-y-2 text-xs max-h-56 overflow-y-auto pr-1">
                    {stateSummary.map(row => (
                      <div
                        key={row.state}
                        className="flex items-center justify-between py-1.5 border-b border-[#292C32] last:border-b-0"
                      >
                        <div>
                          <div className="text-[#F5F5F5] font-medium">{row.state}</div>
                          <div className="text-[11px] text-[#9CA3AF]">
                            {row.highRisk} high/critical &bull; {row.totalFrp} MW
                          </div>
                        </div>
                        <span className="font-mono text-[#F5F5F5] tabular-nums">{row.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {previewTab === 'hotspots' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#292C32] text-[#9CA3AF] text-[11px] uppercase tracking-wider">
                      <th className="py-2.5 pr-4 font-semibold">ID</th>
                      <th className="py-2.5 pr-4 font-semibold">Classification &amp; Location</th>
                      <th className="py-2.5 pr-4 font-semibold">Coordinates</th>
                      <th className="py-2.5 pr-4 font-semibold">FRP</th>
                      <th className="py-2.5 pr-4 font-semibold">Nearest Facility</th>
                      <th className="py-2.5 pr-4 font-semibold">Risk</th>
                      <th className="py-2.5 font-semibold text-right">Dossier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292C32]">
                    {filteredHotspots.map(h => {
                      const lat = (h.latitude || h.firms.latitude).toFixed(4);
                      const lng = (h.longitude || h.firms.longitude).toFixed(4);
                      return (
                        <tr key={h.id} className="hover:bg-[#101114]/60">
                          <td className="py-3 pr-4 font-mono text-[#F5F5F5] whitespace-nowrap">{h.id}</td>
                          <td className="py-3 pr-4">
                            <div className="font-medium text-[#F5F5F5]">{h.classification}</div>
                            <div className="text-[11px] text-[#9CA3AF]">
                              {h.locationName} ({h.district}, {h.state})
                            </div>
                          </td>
                          <td className="py-3 pr-4 font-mono text-[#9CA3AF] whitespace-nowrap tabular-nums">
                            {lat}, {lng}
                          </td>
                          <td className="py-3 pr-4 font-mono font-medium text-[#F5F5F5] whitespace-nowrap tabular-nums">
                            {h.firms.frp} MW
                          </td>
                          <td className="py-3 pr-4 text-[#9CA3AF]">
                            {h.nearestFacility ? `${h.nearestFacility.name} (${h.nearestFacility.distanceKm} km)` : 'Unmapped'}
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                                h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High'
                                  ? 'bg-[#EF4444]/15 text-[#EF4444]'
                                  : h.risk.riskLevel === 'Medium'
                                  ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                                  : 'bg-[#22C55E]/15 text-[#22C55E]'
                              }`}
                            >
                              {h.risk.riskLevel} ({h.risk.overallScore})
                            </span>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <button
                              onClick={() => downloadPDFSummaryReport(h)}
                              className="px-2.5 py-1 rounded bg-[#101114] hover:bg-[#23262E] border border-[#292C32] text-[#F5F5F5] text-[11px] font-medium transition"
                            >
                              PDF Dossier
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {previewTab === 'incidents' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#292C32] text-[#9CA3AF] text-[11px] uppercase tracking-wider">
                      <th className="py-2.5 pr-4 font-semibold">Ticket ID</th>
                      <th className="py-2.5 pr-4 font-semibold">Incident &amp; Hotspot</th>
                      <th className="py-2.5 pr-4 font-semibold">Location</th>
                      <th className="py-2.5 pr-4 font-semibold">Status</th>
                      <th className="py-2.5 pr-4 font-semibold">Assigned Officer</th>
                      <th className="py-2.5 font-semibold">Latest Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292C32]">
                    {filteredIncidents.map(inc => (
                      <tr key={inc.id} className="hover:bg-[#101114]/60">
                        <td className="py-3 pr-4 font-mono text-[#F5F5F5] whitespace-nowrap">{inc.id}</td>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-[#F5F5F5]">{inc.title}</div>
                          <div className="text-[11px] font-mono text-[#9CA3AF]">{inc.hotspotId}</div>
                        </td>
                        <td className="py-3 pr-4 text-[#9CA3AF] whitespace-nowrap">
                          {inc.district}, {inc.state}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-[#101114] border border-[#292C32] text-[#F5F5F5] text-[11px]">
                            {inc.status}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[#F5F5F5] whitespace-nowrap">
                          {inc.assignedOfficerName || 'Unassigned'}
                        </td>
                        <td className="py-3 text-[#9CA3AF] max-w-sm">
                          {inc.notes.length > 0 ? inc.notes[inc.notes.length - 1].text : 'No notes logged'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {previewTab === 'alerts' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#292C32] text-[#9CA3AF] text-[11px] uppercase tracking-wider">
                      <th className="py-2.5 pr-4 font-semibold">Alert ID</th>
                      <th className="py-2.5 pr-4 font-semibold">Severity</th>
                      <th className="py-2.5 pr-4 font-semibold">Alert Details</th>
                      <th className="py-2.5 font-semibold">Dispatches</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292C32]">
                    {filteredAlerts.map(alt => (
                      <tr key={alt.id} className="hover:bg-[#101114]/60">
                        <td className="py-3 pr-4 font-mono text-[#F5F5F5] whitespace-nowrap">
                          {alt.id}
                          <div className="text-[11px] text-[#9CA3AF]">{alt.hotspotId}</div>
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                              alt.severity === 'Critical' || alt.severity === 'High'
                                ? 'bg-[#EF4444]/15 text-[#EF4444]'
                                : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                            }`}
                          >
                            {alt.severity}
                          </span>
                        </td>
                        <td className="py-3 pr-4 max-w-lg">
                          <div className="font-medium text-[#F5F5F5]">{alt.title}</div>
                          <div className="text-[11px] text-[#9CA3AF] mt-0.5">{alt.message}</div>
                        </td>
                        <td className="py-3 text-[11px] text-[#9CA3AF]">
                          {alt.dispatches.map((d, i) => (
                            <div key={i}>
                              {d.channel}: {d.recipient} ({d.status})
                            </div>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
