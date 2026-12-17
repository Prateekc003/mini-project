import { jsPDF } from 'jspdf';
import { AlertNotification, Hotspot, Incident } from '../types';

function escapeCSVField(value: string | number | boolean | undefined | null): string {
  if (value === undefined || value === null) return '""';
  const str = String(value).replace(/"/g, '""');
  return `"${str}"`;
}

function triggerFileDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(text: string | number | undefined | null): string {
  if (text === undefined || text === null) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function exportHotspotsCSV(hotspots: Hotspot[]) {
  const headers = [
    'Hotspot ID',
    'FIRMS ID',
    'State',
    'District',
    'Location Name',
    'Industrial Estate',
    'Latitude',
    'Longitude',
    'Satellite',
    'Brightness (K)',
    'Confidence (%)',
    'FRP (MW)',
    'AI Classification',
    'AI Confidence (%)',
    'Risk Level',
    'Risk Score',
    'Status',
    'Persistent',
    'Recurrence Count',
    'Persistence Pattern',
    'Nearest OSM Facility',
    'Facility Category',
    'Facility Distance (km)',
    'Acquisition Date',
    'Acquisition Time',
    'Analyst Notes',
  ];

  const rows = hotspots.map(h => [
    escapeCSVField(h.id),
    escapeCSVField(h.firms.id),
    escapeCSVField(h.state),
    escapeCSVField(h.district),
    escapeCSVField(h.locationName),
    escapeCSVField(h.industrialEstate || 'N/A'),
    h.latitude || h.firms.latitude,
    h.longitude || h.firms.longitude,
    escapeCSVField(h.firms.satellite),
    h.firms.brightness,
    escapeCSVField(h.firms.confidence),
    h.firms.frp,
    escapeCSVField(h.classification),
    h.aiBreakdown.confidencePct,
    escapeCSVField(h.risk.riskLevel),
    h.risk.overallScore,
    escapeCSVField(h.status),
    h.persistence.isPersistent ? 'YES' : 'NO',
    h.persistence.recurrenceCount,
    escapeCSVField(h.persistence.pattern),
    escapeCSVField(h.nearestFacility?.name || 'N/A'),
    escapeCSVField(h.nearestFacility?.category || 'N/A'),
    h.nearestFacility?.distanceKm ?? 'N/A',
    escapeCSVField(h.firms.acqDate),
    escapeCSVField(h.firms.acqTime),
    escapeCSVField(h.analystNotes || ''),
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const dateTag = new Date().toISOString().split('T')[0];
  triggerFileDownload(csvContent, `FireGuard_Thermal_Hotspots_${dateTag}.csv`, 'text/csv;charset=utf-8;');
}

export function exportIncidentsCSV(incidents: Incident[]) {
  const headers = [
    'Incident ID',
    'Hotspot ID',
    'Title',
    'State',
    'District',
    'Priority',
    'Status',
    'Assigned Officer',
    'Notes Count',
    'Latest Inspection Note',
    'Created At',
    'Updated At',
  ];

  const rows = incidents.map(i => {
    const latestNote = i.notes.length > 0 ? i.notes[i.notes.length - 1].text : '';
    return [
      escapeCSVField(i.id),
      escapeCSVField(i.hotspotId),
      escapeCSVField(i.title),
      escapeCSVField(i.state),
      escapeCSVField(i.district),
      escapeCSVField(i.priority),
      escapeCSVField(i.status),
      escapeCSVField(i.assignedOfficerName || 'Unassigned'),
      i.notes.length,
      escapeCSVField(latestNote),
      escapeCSVField(i.createdAt),
      escapeCSVField(i.updatedAt),
    ];
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const dateTag = new Date().toISOString().split('T')[0];
  triggerFileDownload(csvContent, `FireGuard_Incidents_Log_${dateTag}.csv`, 'text/csv;charset=utf-8;');
}

export function exportFullIntelligenceJSON(
  hotspots: Hotspot[],
  incidents: Incident[],
  alerts: AlertNotification[] = [],
  filterSummary?: { state: string; riskLevel: string }
) {
  const payload = {
    reportTitle: 'FireGuard Industrial Fire Intelligence Archive',
    generatedAt: new Date().toISOString(),
    filters: filterSummary || { state: 'All', riskLevel: 'All' },
    summary: {
      totalHotspots: hotspots.length,
      criticalCount: hotspots.filter(h => h.risk.riskLevel === 'Critical').length,
      highRiskCount: hotspots.filter(h => h.risk.riskLevel === 'High').length,
      mediumRiskCount: hotspots.filter(h => h.risk.riskLevel === 'Medium').length,
      lowRiskCount: hotspots.filter(h => h.risk.riskLevel === 'Low').length,
      totalFrpMw: Number(hotspots.reduce((sum, h) => sum + (h.firms.frp || 0), 0).toFixed(2)),
      totalFacilities: hotspots.reduce((sum, h) => sum + h.osm.length, 0),
      totalIncidents: incidents.length,
      totalAlerts: alerts.length,
    },
    hotspots,
    incidents,
    alerts,
  };

  const dateTag = new Date().toISOString().split('T')[0];
  triggerFileDownload(
    JSON.stringify(payload, null, 2),
    `FireGuard_Intelligence_Archive_${dateTag}.json`,
    'application/json;charset=utf-8;'
  );
}

/**
 * Direct PDF download of the complete FireGuard Intelligence Report using jsPDF.
 * Includes executive summary, risk & classification breakdown, hotspots table,
 * incident tickets with notes, and alert dispatches.
 */
export function downloadCompleteReportPDF(
  hotspots: Hotspot[],
  incidents: Incident[],
  alerts: AlertNotification[] = [],
  filterLabel = 'All States | All Risk Levels'
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  const addSectionHeading = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(17, 24, 39);
    doc.text(title, margin, y);
    y += 2;
    doc.setDrawColor(165, 40, 50);
    doc.setLineWidth(0.5);
    doc.line(margin, y, margin + contentWidth, y);
    y += 6;
  };

  // Header Banner
  doc.setFillColor(16, 17, 20);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setFillColor(165, 40, 50);
  doc.rect(0, 26, pageWidth, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(245, 245, 245);
  doc.text('FIREGUARD — INDUSTRIAL FIRE INTELLIGENCE REPORT', margin, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(180, 185, 195);
  doc.text(`Scope: ${filterLabel}`, margin, 18.5);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`, margin, 23);

  y = 36;

  // 1. Executive Summary
  addSectionHeading('1. EXECUTIVE SUMMARY');
  const criticalCount = hotspots.filter(h => h.risk.riskLevel === 'Critical').length;
  const highCount = hotspots.filter(h => h.risk.riskLevel === 'High').length;
  const mediumCount = hotspots.filter(h => h.risk.riskLevel === 'Medium').length;
  const lowCount = hotspots.filter(h => h.risk.riskLevel === 'Low').length;
  const totalFrp = hotspots.reduce((sum, h) => sum + (h.firms.frp || 0), 0).toFixed(1);
  const totalFacilities = hotspots.reduce((sum, h) => sum + h.osm.length, 0);

  const kpis = [
    ['Active Hotspots', String(hotspots.length)],
    ['Critical / High Risk', `${criticalCount + highCount} (${criticalCount} Crit, ${highCount} High)`],
    ['Medium / Low Risk', `${mediumCount} Med / ${lowCount} Low`],
    ['Combined Thermal FRP', `${totalFrp} MW`],
    ['OSM Facilities Mapped', String(totalFacilities)],
    ['Incident Tickets / Alerts', `${incidents.length} Incidents / ${alerts.length} Alerts`],
  ];

  const boxW = (contentWidth - 6) / 3;
  kpis.forEach(([label, val], idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const bx = margin + col * (boxW + 3);
    const by = y + row * 15;
    doc.setFillColor(246, 247, 249);
    doc.setDrawColor(220, 224, 230);
    doc.setLineWidth(0.2);
    doc.roundedRect(bx, by, boxW, 12.5, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 110, 125);
    doc.text(label, bx + 3, by + 4.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(17, 24, 39);
    doc.text(val, bx + 3, by + 10);
  });
  y += 34;

  // 2. Classification & State Breakdown
  addSectionHeading('2. AI CLASSIFICATION & STATE DISTRIBUTION');
  const classCounts: Record<string, { count: number; frp: number }> = {};
  const stateCounts: Record<string, number> = {};
  hotspots.forEach(h => {
    if (!classCounts[h.classification]) classCounts[h.classification] = { count: 0, frp: 0 };
    classCounts[h.classification].count += 1;
    classCounts[h.classification].frp += h.firms.frp || 0;
    stateCounts[h.state] = (stateCounts[h.state] || 0) + 1;
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(55, 65, 81);
  doc.text('AI Classification Breakdown:', margin, y);
  y += 4.5;

  Object.entries(classCounts)
    .sort((a, b) => b[1].count - a[1].count)
    .forEach(([cls, info]) => {
      ensureSpace(6);
      const pct = hotspots.length > 0 ? ((info.count / hotspots.length) * 100).toFixed(1) : '0';
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(31, 41, 55);
      doc.text(`• ${cls}`, margin + 2, y);
      doc.text(`${info.count} (${pct}%) — ${info.frp.toFixed(1)} MW total FRP`, margin + 88, y);
      y += 4.5;
    });

  y += 3;
  ensureSpace(10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(55, 65, 81);
  doc.text('State-Wise Distribution:', margin, y);
  y += 4.5;
  const stateLine = Object.entries(stateCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([st, c]) => `${st} (${c})`)
    .join(', ');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const splitStates = doc.splitTextToSize(stateLine || 'No hotspots in current filter.', contentWidth - 2);
  doc.text(splitStates, margin + 2, y);
  y += splitStates.length * 4.2 + 5;

  // 3. Detailed Thermal Hotspots Register
  addSectionHeading(`3. THERMAL HOTSPOTS REGISTER (${hotspots.length} RECORDS)`);
  hotspots.forEach((h, idx) => {
    ensureSpace(18);
    const lat = (h.latitude || h.firms.latitude).toFixed(4);
    const lng = (h.longitude || h.firms.longitude).toFixed(4);

    doc.setFillColor(idx % 2 === 0 ? 250 : 255, idx % 2 === 0 ? 251 : 255, idx % 2 === 0 ? 252 : 255);
    doc.setDrawColor(229, 231, 235);
    doc.roundedRect(margin, y - 3.5, contentWidth, 15, 1, 1, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 24, 39);
    doc.text(`${h.id} — ${h.classification}`, margin + 2.5, y);

    doc.setTextColor(h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High' ? 185 : 55, 28, 28);
    doc.text(`${h.risk.riskLevel.toUpperCase()} (${h.risk.overallScore}/100)`, pageWidth - margin - 2.5, y, {
      align: 'right',
    });

    y += 4.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(75, 85, 99);
    doc.text(
      `Location: ${h.locationName}, ${h.district}, ${h.state}  |  Coords: ${lat}°N, ${lng}°E`,
      margin + 2.5,
      y
    );

    y += 4;
    doc.text(
      `FRP: ${h.firms.frp} MW  |  Sensor: ${h.firms.satellite} (${h.firms.confidence}%)  |  Time: ${h.firms.acqDate} ${h.firms.acqTime}  |  Facility: ${h.nearestFacility?.name || 'N/A'} (${h.nearestFacility?.distanceKm ?? '-'} km)`,
      margin + 2.5,
      y
    );

    y += 7;
  });

  // 4. Incident Tickets & Field Notes
  addSectionHeading(`4. INCIDENT TICKETS & FIELD OPERATIONS (${incidents.length})`);
  if (incidents.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('No incident tickets recorded.', margin, y);
    y += 6;
  } else {
    incidents.forEach(inc => {
      ensureSpace(18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(17, 24, 39);
      doc.text(`${inc.id} [${inc.status.toUpperCase()} | ${inc.priority}] — ${inc.title}`, margin, y);
      y += 4.2;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(75, 85, 99);
      doc.text(
        `Hotspot: ${inc.hotspotId}  |  Location: ${inc.district}, ${inc.state}  |  Officer: ${inc.assignedOfficerName || 'Unassigned'}  |  Updated: ${inc.updatedAt}`,
        margin + 2,
        y
      );
      y += 4;

      if (inc.notes.length > 0) {
        const latest = inc.notes[inc.notes.length - 1];
        const noteLines = doc.splitTextToSize(`Latest Note (${latest.author}): ${latest.text}`, contentWidth - 4);
        ensureSpace(noteLines.length * 4 + 2);
        doc.setTextColor(55, 65, 81);
        doc.text(noteLines, margin + 2, y);
        y += noteLines.length * 3.8 + 2;
      } else {
        y += 2;
      }
    });
  }

  // 5. Alerts & Dispatch Summary
  addSectionHeading(`5. ALERT OPERATIONS & DISPATCH LOG (${alerts.length})`);
  if (alerts.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('No active alert dispatches logged.', margin, y);
  } else {
    alerts.forEach(alt => {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(17, 24, 39);
      doc.text(`[${alt.severity.toUpperCase()}] ${alt.title} (${alt.hotspotId})`, margin, y);
      y += 4;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(75, 85, 99);
      const msgLines = doc.splitTextToSize(alt.message, contentWidth - 2);
      ensureSpace(msgLines.length * 3.8 + 6);
      doc.text(msgLines, margin + 2, y);
      y += msgLines.length * 3.8 + 1;

      const dispatchLine = alt.dispatches.map(d => `${d.channel}: ${d.recipient} (${d.status})`).join(' | ');
      if (dispatchLine) {
        doc.text(`Channels: ${dispatchLine}`, margin + 2, y);
        y += 5;
      }
    });
  }

  // Footer page numbering
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 125, 135);
    doc.text(
      `FireGuard Industrial Fire Intelligence  •  NASA FIRMS + OpenStreetMap  •  Page ${p} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  const dateTag = new Date().toISOString().split('T')[0];
  doc.save(`FireGuard_Intelligence_Report_${dateTag}.pdf`);
}

/**
 * Opens a professionally formatted printable/PDF dossier containing the full filtered dataset,
 * executive statistics, incidents, and alert dispatches.
 */
export function openPrintableExecutiveReport(
  hotspots: Hotspot[],
  incidents: Incident[],
  alerts: AlertNotification[] = [],
  filterLabel = 'All States | All Risk Levels'
) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    // Fallback to direct jsPDF download if browser blocks popup
    downloadCompleteReportPDF(hotspots, incidents, alerts, filterLabel);
    return;
  }

  const criticalCount = hotspots.filter(h => h.risk.riskLevel === 'Critical').length;
  const highCount = hotspots.filter(h => h.risk.riskLevel === 'High').length;
  const totalFrp = hotspots.reduce((sum, h) => sum + (h.firms.frp || 0), 0).toFixed(1);
  const totalFacilities = hotspots.reduce((sum, h) => sum + h.osm.length, 0);

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>FireGuard Intelligence Report</title>
      <style>
        @page { margin: 16mm; size: A4; }
        * { box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          line-height: 1.5;
          color: #111827;
          margin: 0;
          padding: 32px;
          background: #FFFFFF;
          -webkit-font-smoothing: antialiased;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          border-bottom: 2px solid #A52832;
          padding-bottom: 16px;
          margin-bottom: 24px;
        }
        .brand { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: #101114; }
        .subtitle { font-size: 12px; color: #4B5563; margin-top: 2px; }
        .meta { text-align: right; font-size: 11px; color: #6B7280; }
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 26px;
        }
        .kpi {
          border: 1px solid #E5E7EB;
          background: #F9FAFB;
          border-radius: 8px;
          padding: 12px 14px;
        }
        .kpi-label { font-size: 11px; color: #6B7280; font-weight: 500; }
        .kpi-val { font-size: 20px; font-weight: 700; color: #111827; margin-top: 4px; font-variant-numeric: tabular-nums; }
        h2 {
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #111827;
          border-bottom: 1px solid #E5E7EB;
          padding-bottom: 6px;
          margin: 24px 0 12px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          margin-bottom: 20px;
        }
        th {
          background: #101114;
          color: #F5F5F5;
          text-align: left;
          padding: 8px 10px;
          font-weight: 600;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        td {
          padding: 8px 10px;
          border-bottom: 1px solid #E5E7EB;
          vertical-align: top;
        }
        tr:nth-child(even) td { background: #F9FAFB; }
        .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
        .pill {
          display: inline-block;
          padding: 2px 7px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 600;
        }
        .pill-crit { background: #FEE2E2; color: #B91C1C; }
        .pill-med { background: #FEF3C7; color: #B45309; }
        .pill-low { background: #DCFCE7; color: #15803D; }
        .footer {
          margin-top: 32px;
          padding-top: 12px;
          border-top: 1px solid #E5E7EB;
          font-size: 10px;
          color: #6B7280;
          text-align: center;
        }
        @media print {
          body { padding: 0; }
          tr { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand">FireGuard — Industrial Fire Intelligence Report</div>
          <div class="subtitle">NASA FIRMS Satellite Telemetry &bull; OpenStreetMap Spatial Context &bull; Explainable AI</div>
        </div>
        <div class="meta">
          <div><strong>Scope:</strong> ${escapeHtml(filterLabel)}</div>
          <div><strong>Generated:</strong> ${escapeHtml(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }))} IST</div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi">
          <div class="kpi-label">Active Hotspots</div>
          <div class="kpi-val">${hotspots.length}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Critical / High Risk</div>
          <div class="kpi-val" style="color:#B91C1C;">${criticalCount + highCount}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Combined Radiative Power</div>
          <div class="kpi-val">${totalFrp} MW</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Facilities / Incidents</div>
          <div class="kpi-val">${totalFacilities} / ${incidents.length}</div>
        </div>
      </div>

      <h2>Thermal Hotspots Register (${hotspots.length})</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Classification &amp; Location</th>
            <th>Coordinates</th>
            <th>FRP (MW)</th>
            <th>Nearest OSM Facility</th>
            <th>Risk</th>
            <th>Sensor / Time</th>
          </tr>
        </thead>
        <tbody>
          ${hotspots
            .map(h => {
              const lat = (h.latitude || h.firms.latitude).toFixed(4);
              const lng = (h.longitude || h.firms.longitude).toFixed(4);
              const pillClass =
                h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High'
                  ? 'pill-crit'
                  : h.risk.riskLevel === 'Medium'
                  ? 'pill-med'
                  : 'pill-low';
              return `
                <tr>
                  <td class="mono"><strong>${escapeHtml(h.id)}</strong></td>
                  <td>
                    <strong>${escapeHtml(h.classification)}</strong><br/>
                    <span>${escapeHtml(h.locationName)}</span><br/>
                    <span style="color:#6B7280;">${escapeHtml(h.district)}, ${escapeHtml(h.state)}</span>
                  </td>
                  <td class="mono">${lat}° N<br/>${lng}° E</td>
                  <td class="mono"><strong>${escapeHtml(h.firms.frp)} MW</strong></td>
                  <td>
                    ${escapeHtml(h.nearestFacility?.name || 'Unmapped')}<br/>
                    <span style="color:#6B7280;">${escapeHtml(h.nearestFacility?.distanceKm ?? '-')} km</span>
                  </td>
                  <td><span class="pill ${pillClass}">${escapeHtml(h.risk.riskLevel)} (${escapeHtml(h.risk.overallScore)})</span></td>
                  <td>${escapeHtml(h.firms.satellite)}<br/><span class="mono" style="color:#6B7280;">${escapeHtml(h.firms.acqDate)} ${escapeHtml(h.firms.acqTime)}</span></td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>

      <h2>Incident Dispatches &amp; Field Operations (${incidents.length})</h2>
      <table>
        <thead>
          <tr>
            <th>Ticket ID</th>
            <th>Title &amp; Hotspot</th>
            <th>Location</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Assigned Officer</th>
            <th>Latest Note</th>
          </tr>
        </thead>
        <tbody>
          ${incidents
            .map(i => {
              const latestNote = i.notes.length > 0 ? i.notes[i.notes.length - 1].text : 'No notes logged';
              return `
                <tr>
                  <td class="mono"><strong>${escapeHtml(i.id)}</strong></td>
                  <td><strong>${escapeHtml(i.title)}</strong><br/><span class="mono" style="color:#6B7280;">${escapeHtml(i.hotspotId)}</span></td>
                  <td>${escapeHtml(i.district)}, ${escapeHtml(i.state)}</td>
                  <td>${escapeHtml(i.priority)}</td>
                  <td><strong>${escapeHtml(i.status)}</strong></td>
                  <td>${escapeHtml(i.assignedOfficerName || 'Unassigned')}</td>
                  <td>${escapeHtml(latestNote)}</td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>

      <h2>Alert Operations &amp; Dispatches (${alerts.length})</h2>
      <table>
        <thead>
          <tr>
            <th>Alert ID</th>
            <th>Severity</th>
            <th>Alert Summary</th>
            <th>Channels Dispatched</th>
          </tr>
        </thead>
        <tbody>
          ${alerts
            .map(a => `
              <tr>
                <td class="mono"><strong>${escapeHtml(a.id)}</strong><br/><span style="color:#6B7280;">${escapeHtml(a.hotspotId)}</span></td>
                <td><strong>${escapeHtml(a.severity)}</strong></td>
                <td><strong>${escapeHtml(a.title)}</strong><br/><span>${escapeHtml(a.message)}</span></td>
                <td>${a.dispatches.map(d => `${escapeHtml(d.channel)}: ${escapeHtml(d.recipient)}`).join('<br/>')}</td>
              </tr>
            `)
            .join('')}
        </tbody>
      </table>

      <div class="footer">
        FireGuard Industrial Fire Intelligence &bull; NASA FIRMS + OpenStreetMap Overpass GIS &bull; Authorized Operations Report
      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}

export function downloadPDFSummaryReport(hotspot: Hotspot) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    downloadCompleteReportPDF([hotspot], [], [], `${hotspot.id} — Single Hotspot Dossier`);
    return;
  }

  const lat = (hotspot.latitude || hotspot.firms.latitude).toFixed(6);
  const lng = (hotspot.longitude || hotspot.firms.longitude).toFixed(6);

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>FireGuard Hotspot Dossier — ${escapeHtml(hotspot.id)}</title>
      <style>
        @page { margin: 16mm; size: A4; }
        * { box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          line-height: 1.55;
          color: #111827;
          padding: 36px;
          margin: 0;
          background: #FFFFFF;
          -webkit-font-smoothing: antialiased;
        }
        .header {
          border-bottom: 2px solid #A52832;
          padding-bottom: 14px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .logo { font-size: 20px; font-weight: 700; color: #101114; letter-spacing: -0.02em; }
        .sub { font-size: 12px; color: #6B7280; margin-top: 2px; }
        .badge {
          background: #A52832;
          color: #FFFFFF;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 700;
        }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
        .card {
          border: 1px solid #E5E7EB;
          background: #F9FAFB;
          padding: 16px;
          border-radius: 8px;
        }
        .card h3 {
          margin: 0 0 10px;
          color: #111827;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          border-bottom: 1px solid #E5E7EB;
          padding-bottom: 6px;
        }
        .row { font-size: 12px; margin: 5px 0; display: flex; justify-content: space-between; gap: 8px; }
        .label { font-weight: 500; color: #6B7280; }
        .value { color: #111827; font-weight: 600; text-align: right; }
        .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
        .factors {
          background: #FEF2F2;
          border-left: 4px solid #A52832;
          padding: 14px 16px;
          border-radius: 6px;
          margin-bottom: 20px;
          font-size: 12px;
        }
        table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
        th, td { text-align: left; padding: 7px 10px; border-bottom: 1px solid #E5E7EB; }
        th { background: #F3F4F6; color: #374151; font-size: 11px; text-transform: uppercase; }
        .footer {
          margin-top: 32px;
          border-top: 1px solid #E5E7EB;
          padding-top: 12px;
          font-size: 11px;
          color: #6B7280;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="logo">FireGuard — Industrial Thermal Incident Dossier</div>
          <div class="sub">NASA FIRMS Telemetry &bull; OpenStreetMap Context &bull; Explainable AI Assessment</div>
        </div>
        <div class="badge">${escapeHtml(hotspot.risk.riskLevel.toUpperCase())} RISK (${escapeHtml(hotspot.risk.overallScore)}/100)</div>
      </div>

      <h2 style="font-size:16px; margin:0 0 6px;">${escapeHtml(hotspot.id)}: ${escapeHtml(hotspot.classification)}</h2>
      <p style="font-size:12px; color:#4B5563; margin:0 0 20px;">
        <strong>Location:</strong> ${escapeHtml(hotspot.locationName)}, ${escapeHtml(hotspot.district)}, ${escapeHtml(hotspot.state)}
        &nbsp;&bull;&nbsp; <span class="mono">${lat}° N, ${lng}° E</span>
      </p>

      <div class="grid">
        <div class="card">
          <h3>NASA FIRMS Telemetry</h3>
          <div class="row"><span class="label">Satellite / Sensor</span><span class="value">${escapeHtml(hotspot.firms.satellite)}</span></div>
          <div class="row"><span class="label">Fire Radiative Power</span><span class="value mono">${escapeHtml(hotspot.firms.frp)} MW</span></div>
          <div class="row"><span class="label">Brightness Temp</span><span class="value mono">${escapeHtml(hotspot.firms.brightness)} K</span></div>
          <div class="row"><span class="label">Satellite Confidence</span><span class="value mono">${escapeHtml(hotspot.firms.confidence)}%</span></div>
          <div class="row"><span class="label">Acquisition Time</span><span class="value mono">${escapeHtml(hotspot.firms.acqDate)} ${escapeHtml(hotspot.firms.acqTime)}</span></div>
        </div>

        <div class="card">
          <h3>AI Classification &amp; Persistence</h3>
          <div class="row"><span class="label">AI Category</span><span class="value">${escapeHtml(hotspot.classification)}</span></div>
          <div class="row"><span class="label">Model Confidence</span><span class="value mono">${escapeHtml(hotspot.aiBreakdown.confidencePct)}%</span></div>
          <div class="row"><span class="label">Persistence Pattern</span><span class="value">${escapeHtml(hotspot.persistence.pattern)} (${escapeHtml(hotspot.persistence.recurrenceCount)} passes)</span></div>
          <div class="row"><span class="label">First / Last Seen</span><span class="value mono">${escapeHtml(hotspot.persistence.firstSeenDate)} &rarr; ${escapeHtml(hotspot.persistence.lastSeenDate)}</span></div>
          <div class="row"><span class="label">Current Status</span><span class="value">${escapeHtml(hotspot.status.replace('_', ' '))}</span></div>
        </div>
      </div>

      <div class="factors">
        <h3 style="margin:0 0 8px; color:#991B1B; font-size:13px;">Explainable AI Factors &amp; Risk Breakdown</h3>
        <ul style="margin:0 0 10px; padding-left:18px;">
          ${hotspot.aiBreakdown.whyFactors
            .map(f => `<li><strong>${escapeHtml(f.factor)}</strong> (${escapeHtml(f.weightPct)}% weight): ${escapeHtml(f.description)}</li>`)
            .join('')}
        </ul>
        <p style="margin:0;"><strong>Risk Explanation:</strong> ${escapeHtml(hotspot.risk.explanationLines.join(' '))}</p>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <h3>Nearby OpenStreetMap Infrastructure (${hotspot.osm.length} Mapped)</h3>
        ${
          hotspot.osm.length > 0
            ? `<table>
                <thead><tr><th>Facility Name</th><th>Category</th><th>Distance</th><th>Est. Exposed Pop.</th></tr></thead>
                <tbody>
                  ${hotspot.osm
                    .map(
                      f => `<tr>
                        <td><strong>${escapeHtml(f.name)}</strong></td>
                        <td>${escapeHtml(f.category)}</td>
                        <td class="mono">${escapeHtml(f.distanceKm)} km</td>
                        <td class="mono">${escapeHtml(f.estimatedPopulation ?? 'N/A')}</td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>`
            : `<p style="font-size:12px; color:#6B7280; margin:0;">No OSM facilities mapped inside search radius.</p>`
        }
      </div>

      <div class="card">
        <h3>Analyst Notes &amp; Verification</h3>
        <p style="font-size:12px; margin:0;">${escapeHtml(hotspot.analystNotes || 'No analyst inspection notes recorded.')}</p>
      </div>

      <div class="footer">
        Generated on ${escapeHtml(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }))} IST &bull; FireGuard Industrial Fire Intelligence
      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
