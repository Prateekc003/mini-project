import { FIRMSTelemetry } from '../types';

export interface FIRMSFetchResult {
  data: FIRMSTelemetry[];
  isMock: boolean;
  lastUpdated: string;
  sourceLabel: string;
}

export async function fetchFIRMSData(apiKey?: string, countryCode = 'IND'): Promise<FIRMSFetchResult> {
  const timestamp = new Date().toISOString();

  if (!apiKey || apiKey.trim() === '' || apiKey === 'MOCK_KEY') {
    // Fallback to simulated live FIRMS payload
    return {
      data: getMockFIRMSPayload(),
      isMock: true,
      lastUpdated: timestamp,
      sourceLabel: 'NASA FIRMS VIIRS/MODIS (Simulated Live Payload)',
    };
  }

  try {
    // NASA FIRMS API endpoint structure:
    // https://firms.modaps.eosdis.nasa.gov/api/country/csv/[MAP_KEY]/[SOURCE]/[COUNTRY]/[DAY_RANGE]
    const url = `https://firms.modaps.eosdis.nasa.gov/api/country/csv/${apiKey}/VIIRS_SNPP_NRT/${countryCode}/1`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`FIRMS API request failed with status ${response.status}`);
    }
    const csvText = await response.text();
    const parsed = parseFIRMSCSV(csvText);

    return {
      data: parsed.length > 0 ? parsed : getMockFIRMSPayload(),
      isMock: parsed.length === 0,
      lastUpdated: timestamp,
      sourceLabel: parsed.length > 0 ? 'NASA FIRMS Live API Stream' : 'NASA FIRMS VIIRS (Mock Fallback)',
    };
  } catch (error) {
    console.warn('NASA FIRMS API fetch failed, falling back to mock dataset:', error);
    return {
      data: getMockFIRMSPayload(),
      isMock: true,
      lastUpdated: timestamp,
      sourceLabel: 'NASA FIRMS VIIRS (Offline Mock Fallback)',
    };
  }
}

function parseFIRMSCSV(csvText: string): FIRMSTelemetry[] {
  const lines = csvText.trim().split('\n');
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const latIdx = headers.indexOf('latitude');
  const lonIdx = headers.indexOf('longitude');
  const brightIdx = headers.indexOf('bright_ti4');
  const frpIdx = headers.indexOf('frp');
  const dateIdx = headers.indexOf('acq_date');
  const timeIdx = headers.indexOf('acq_time');
  const confIdx = headers.indexOf('confidence');
  const satIdx = headers.indexOf('satellite');

  const results: FIRMSTelemetry[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim());
    if (cols.length < 5) continue;

    const lat = parseFloat(cols[latIdx]);
    const lon = parseFloat(cols[lonIdx]);
    const bright = brightIdx !== -1 ? parseFloat(cols[brightIdx]) : 350;
    const frp = frpIdx !== -1 ? parseFloat(cols[frpIdx]) : 50;
    const acqDate = dateIdx !== -1 ? cols[dateIdx] : new Date().toISOString().split('T')[0];
    const acqTime = timeIdx !== -1 ? `${cols[timeIdx].padStart(4, '0')} UTC` : '12:00 UTC';
    const confRaw = confIdx !== -1 ? cols[confIdx] : '85';
    let confidence = 85;
    if (confRaw === 'h' || confRaw === 'high') confidence = 95;
    else if (confRaw === 'n' || confRaw === 'nominal') confidence = 80;
    else if (confRaw === 'l' || confRaw === 'low') confidence = 45;
    else if (!isNaN(parseFloat(confRaw))) confidence = parseFloat(confRaw);

    if (!isNaN(lat) && !isNaN(lon)) {
      results.push({
        id: `FIRMS-LIVE-${i}`,
        latitude: lat,
        longitude: lon,
        brightness: bright,
        scan: 1.1,
        track: 1.0,
        acqDate,
        acqTime,
        satellite: satIdx !== -1 && cols[satIdx] === 'N' ? 'VIIRS (NPP)' : 'VIIRS (NOAA-20)',
        confidence,
        frp,
        daynight: 'D',
        source: 'NASA_FIRMS_VIIRS',
      });
    }
  }

  return results;
}

function getMockFIRMSPayload(): FIRMSTelemetry[] {
  return [
    {
      id: 'FIRMS-2026-0905-001',
      latitude: 22.3582,
      longitude: 69.8456,
      brightness: 385.4,
      scan: 1.1,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '06:42 UTC',
      satellite: 'VIIRS (NPP)',
      confidence: 94,
      frp: 142.8,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    {
      id: 'FIRMS-2026-0905-002',
      latitude: 21.1147,
      longitude: 72.6581,
      brightness: 442.1,
      scan: 1.4,
      track: 1.2,
      acqDate: '2026-09-05',
      acqTime: '07:15 UTC',
      satellite: 'VIIRS (NOAA-20)',
      confidence: 99,
      frp: 388.5,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    {
      id: 'FIRMS-2026-0905-003',
      latitude: 28.6258,
      longitude: 77.3292,
      brightness: 362.8,
      scan: 1.0,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '05:30 UTC',
      satellite: 'MODIS (Aqua)',
      confidence: 88,
      frp: 85.4,
      daynight: 'D',
      source: 'NASA_FIRMS_MODIS',
    },
    {
      id: 'FIRMS-2026-0905-004',
      latitude: 19.0622,
      longitude: 73.1145,
      brightness: 398.2,
      scan: 1.2,
      track: 1.1,
      acqDate: '2026-09-05',
      acqTime: '06:50 UTC',
      satellite: 'VIIRS (NPP)',
      confidence: 92,
      frp: 185.0,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    {
      id: 'FIRMS-2026-0905-005',
      latitude: 20.8402,
      longitude: 85.1523,
      brightness: 410.6,
      scan: 1.0,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '04:15 UTC',
      satellite: 'VIIRS (NOAA-20)',
      confidence: 96,
      frp: 215.3,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
  ];
}
