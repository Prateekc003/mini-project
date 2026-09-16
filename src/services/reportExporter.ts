import { Hotspot, Incident } from '../types';

export function exportHotspotsCSV(hotspots: Hotspot[]) {
  const headers = [
    'Hotspot ID',
    'FIRMS ID',
    'State',
    'District',
    'Location Name',
    'Latitude',
    'Longitude',
    'Satellite',
    'Confidence (%)',
    'FRP (MW)',
    'AI Classification',
    'Risk Level',
    'Risk Score',
    'Status',
    'Persistent',
    'Recurrence Count',
    'Nearest OSM Facility',
    'Distance (km)',
    'Acquisition Date'
  ];

  const rows = hotspots.map(h => [
    h.id,
    h.firms.id,
    `"${h.state}"`,
    `"${h.district}"`,
    `"${h.locationName}"`,
    h.firms.latitude,
    h.firms.longitude,
    h.firms.satellite,
    h.firms.confidence,
    h.firms.frp,
    `"${h.classification}"`,
    h.risk.riskLevel,
    h.risk.overallScore,
    h.status,
    h.persistence.isPersistent ? 'YES' : 'NO',
    h.persistence.recurrenceCount,
    `"${h.nearestFacility?.name || 'N/A'}"`,
    h.nearestFacility?.distanceKm || 'N/A',
    h.firms.acqDate
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `SIH_Industrial_Fire_Hotspots_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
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
    'Created At',
    'Updated At'
  ];

  const rows = incidents.map(i => [
    i.id,
    i.hotspotId,
    `"${i.title}"`,
    `"${i.state}"`,
    `"${i.district}"`,
    i.priority,
    i.status,
    `"${i.assignedOfficerName || 'Unassigned'}"`,
    i.createdAt,
    i.updatedAt
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `SIH_Incidents_Log_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadPDFSummaryReport(hotspot: Hotspot) {
  // Generate structured downloadable HTML/PDF report trigger
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>SIH Industrial Thermal Incident Report - ${hotspot.id}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1E293B; padding: 40px; background: #fff; }
        .header { border-bottom: 3px solid #0F172A; padding-bottom: 15px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
        .logo { font-size: 22px; font-weight: bold; color: #0F172A; }
        .badge { background: #EF4444; color: white; padding: 4px 12px; border-radius: 4px; font-size: 14px; font-weight: bold; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px; }
        .card { border: 1fr solid #E2E8F0; background: #F8FAFC; padding: 18px; border-radius: 8px; }
        .card h3 { margin-top: 0; color: #0F172A; font-size: 16px; border-bottom: 1px solid #CBD5E1; padding-bottom: 8px; }
        .label { font-weight: 600; color: #475569; }
        .value { color: #0F172A; }
        .factors { background: #FEF2F2; border-left: 4px solid #EF4444; padding: 15px; margin: 20px 0; }
        .footer { margin-top: 50px; border-top: 1px solid #E2E8F0; padding-top: 15px; font-size: 12px; color: #64748B; text-align: center; }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="logo">FIRE SENTINEL INDIA | SIH 2026</div>
          <div style="font-size: 13px; color: #64748B;">National Thermal Anomaly & Industrial Fire Detection System</div>
        </div>
        <div class="badge">${hotspot.risk.riskLevel.toUpperCase()} RISK (${hotspot.risk.overallScore}/100)</div>
      </div>

      <h2>Incident Inspection Summary: ${hotspot.id}</h2>
      <p><strong>Location:</strong> ${hotspot.locationName}, ${hotspot.district}, ${hotspot.state} (Lat: ${hotspot.firms.latitude}, Lng: ${hotspot.firms.longitude})</p>

      <div class="grid">
        <div class="card">
          <h3>NASA FIRMS Telemetry</h3>
          <p><span class="label">Satellite:</span> <span class="value">${hotspot.firms.satellite}</span></p>
          <p><span class="label">Fire Radiative Power (FRP):</span> <span class="value">${hotspot.firms.frp} MW</span></p>
          <p><span class="label">Brightness Temp:</span> <span class="value">${hotspot.firms.brightness} K</span></p>
          <p><span class="label">Confidence Score:</span> <span class="value">${hotspot.firms.confidence}%</span></p>
          <p><span class="label">Acquisition Time:</span> <span class="value">${hotspot.firms.acqDate} ${hotspot.firms.acqTime}</span></p>
        </div>

        <div class="card">
          <h3>Explainable AI Classification</h3>
          <p><span class="label">AI Category:</span> <span class="value"><strong>${hotspot.classification}</strong></span></p>
          <p><span class="label">Classification Confidence:</span> <span class="value">${hotspot.aiBreakdown.confidencePct}%</span></p>
          <p><span class="label">Persistence Pattern:</span> <span class="value">${hotspot.persistence.pattern} (${hotspot.persistence.recurrenceCount} passes)</span></p>
          <p><span class="label">Nearest Facility:</span> <span class="value">${hotspot.nearestFacility?.name || 'Unmapped'} (${hotspot.nearestFacility?.distanceKm} km)</span></p>
        </div>
      </div>

      <div class="factors">
        <h3 style="margin-top:0; color:#991B1B;">Why This Classification & Risk Score?</h3>
        <ul>
          ${hotspot.aiBreakdown.whyFactors.map(f => `<li><strong>${f.factor}</strong> (${f.weightPct}% weight): ${f.description}</li>`).join('')}
        </ul>
        <p><strong>Risk Explanation:</strong> ${hotspot.risk.explanationLines.join(' ')}</p>
      </div>

      <div class="card" style="margin-bottom: 25px;">
        <h3>Analyst Verification & Actions</h3>
        <p><span class="label">Status:</span> <span class="value">${hotspot.status}</span></p>
        <p><span class="label">Analyst Notes:</span> <span class="value">${hotspot.analystNotes || 'No notes added yet.'}</span></p>
      </div>

      <div class="footer">
        Generated on ${new Date().toLocaleString('en-IN')} | SIH Project ID: AI-Based Detection & Classification of Industrial Fires | Authorized Use Only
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
