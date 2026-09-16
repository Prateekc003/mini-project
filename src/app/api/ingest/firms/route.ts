import { NextRequest, NextResponse } from 'next/server';
import { saveHotspotsToDB, DBViirsRecord } from '../../../../lib/db';
import { enrichHotspotWithOSM } from '../../../../services/osmService';
import { classifyThermalHotspot } from '../../../../services/aiClassifier';
import { FIRMSTelemetry, PersistenceMetrics } from '../../../../types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return handleIngestion(request);
}

export async function POST(request: NextRequest) {
  return handleIngestion(request);
}

async function handleIngestion(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  // Optional Cron Secret Authorization Check
  const cronSecretEnv = process.env.CRON_SECRET;
  if (cronSecretEnv && cronSecretEnv.trim() !== '') {
    const authHeader = request.headers.get('authorization');
    const secretQuery = searchParams.get('secret');
    if (secretQuery !== cronSecretEnv && authHeader !== `Bearer ${cronSecretEnv}`) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid CRON_SECRET token' },
        { status: 401 }
      );
    }
  }

  // NASA FIRMS Configuration from Environment Variables
  const mapKey = process.env.NASA_FIRMS_MAP_KEY || searchParams.get('map_key');
  const source = process.env.NASA_FIRMS_SOURCE || searchParams.get('source') || 'VIIRS_NOAA21_NRT';
  const bbox = process.env.NASA_FIRMS_BBOX || searchParams.get('bbox') || '68,6,98,36';
  const dayRange = process.env.NASA_FIRMS_DAY_RANGE || searchParams.get('day_range') || '1';

  const timestamp = new Date().toISOString();

  if (!mapKey || mapKey.trim() === '' || mapKey === 'MOCK_KEY') {
    // Return structured notice if MAP_KEY is not configured
    const simulatedRecords = getSimulatedViirsRecords(source);
    const dbResult = await saveHotspotsToDB(simulatedRecords);

    return NextResponse.json({
      success: true,
      status: 'DEMO_SIMULATED_INGESTION',
      message: 'NASA_FIRMS_MAP_KEY not set in environment. Saved simulated VIIRS detections to DB/Cache.',
      recordsProcessed: simulatedRecords.length,
      savedToDbCount: dbResult.savedCount,
      isPostGIS: dbResult.isPostGIS,
      source,
      bbox,
      dayRange,
      timestamp,
    });
  }

  try {
    // NASA FIRMS Area API Endpoint:
    // https://firms.modaps.eosdis.nasa.gov/api/area/csv/[MAP_KEY]/[SOURCE]/[AREA_COORDINATES]/[DAY_RANGE]
    const firmsUrl = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${mapKey}/${source}/${bbox}/${dayRange}`;

    const response = await fetch(firmsUrl, {
      headers: {
        'User-Agent': 'FireSentinelIndia/1.0',
      },
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      throw new Error(`FIRMS API responded with status ${response.status}`);
    }

    const csvText = await response.text();
    const parsedRecords = parseFIRMSAreaCSV(csvText, source);

    if (parsedRecords.length === 0) {
      return NextResponse.json({
        success: true,
        status: 'NO_HOTSPOTS_FOUND',
        message: 'NASA FIRMS API returned 0 detections for specified bounding box and day range.',
        recordsProcessed: 0,
        source,
        bbox,
        timestamp,
      });
    }

    // Save records to PostgreSQL + PostGIS / Fallback Cache
    const dbResult = await saveHotspotsToDB(parsedRecords);

    return NextResponse.json({
      success: true,
      status: 'LIVE_NASA_FIRMS_INGESTED',
      message: `Successfully ingested ${parsedRecords.length} VIIRS hotspot detections into PostgreSQL/PostGIS pipeline.`,
      recordsProcessed: parsedRecords.length,
      savedToDbCount: dbResult.savedCount,
      isPostGIS: dbResult.isPostGIS,
      source,
      bbox,
      dayRange,
      timestamp,
    });
  } catch (error: any) {
    console.error('NASA FIRMS Ingestion Error:', error);
    // Fallback to simulated ingestion so application service never breaks
    const simulatedRecords = getSimulatedViirsRecords(source);
    const dbResult = await saveHotspotsToDB(simulatedRecords);

    return NextResponse.json(
      {
        success: false,
        status: 'FALLBACK_SIMULATED_INGESTION',
        error: error?.message || 'Failed to fetch from NASA FIRMS API',
        message: 'Fell back to cached/simulated thermal detections.',
        recordsProcessed: simulatedRecords.length,
        savedToDbCount: dbResult.savedCount,
        isPostGIS: dbResult.isPostGIS,
        timestamp,
      },
      { status: 200 } // Return 200 with fallback data for system resilience
    );
  }
}

function parseFIRMSAreaCSV(csvText: string, source: string): DBViirsRecord[] {
  const lines = csvText.trim().split('\n');
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const latIdx = headers.indexOf('latitude');
  const lonIdx = headers.indexOf('longitude');
  const brightIdx = headers.indexOf('bright_ti4');
  const bright5Idx = headers.indexOf('bright_ti5');
  const frpIdx = headers.indexOf('frp');
  const dateIdx = headers.indexOf('acq_date');
  const timeIdx = headers.indexOf('acq_time');
  const confIdx = headers.indexOf('confidence');
  const satIdx = headers.indexOf('satellite');
  const instrumentIdx = headers.indexOf('instrument');
  const scanIdx = headers.indexOf('scan');
  const trackIdx = headers.indexOf('track');
  const daynightIdx = headers.indexOf('daynight');
  const versionIdx = headers.indexOf('version');

  const records: DBViirsRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim());
    if (cols.length < 5) continue;

    const lat = parseFloat(cols[latIdx]);
    const lon = parseFloat(cols[lonIdx]);

    if (isNaN(lat) || isNaN(lon)) continue;

    records.push({
      latitude: lat,
      longitude: lon,
      acq_date: dateIdx !== -1 ? cols[dateIdx] : new Date().toISOString().split('T')[0],
      acq_time: timeIdx !== -1 ? `${cols[timeIdx].padStart(4, '0')}` : '1200',
      satellite: satIdx !== -1 ? cols[satIdx] : source,
      instrument: instrumentIdx !== -1 ? cols[instrumentIdx] : 'VIIRS',
      confidence: confIdx !== -1 ? cols[confIdx] : 'n',
      frp: frpIdx !== -1 ? parseFloat(cols[frpIdx]) || 0 : 25,
      bright_ti4: brightIdx !== -1 ? parseFloat(cols[brightIdx]) || 350 : 350,
      bright_ti5: bright5Idx !== -1 ? parseFloat(cols[bright5Idx]) || 300 : 300,
      scan: scanIdx !== -1 ? parseFloat(cols[scanIdx]) || 1.0 : 1.0,
      track: trackIdx !== -1 ? parseFloat(cols[trackIdx]) || 1.0 : 1.0,
      daynight: daynightIdx !== -1 ? cols[daynightIdx] : 'D',
      version: versionIdx !== -1 ? cols[versionIdx] : '2.0',
      source,
    });
  }

  return records;
}

function getSimulatedViirsRecords(source: string): DBViirsRecord[] {
  const today = new Date().toISOString().split('T')[0];
  return [
    {
      latitude: 22.3582,
      longitude: 69.8456,
      acq_date: today,
      acq_time: '0642',
      satellite: 'VIIRS_NOAA21',
      instrument: 'VIIRS',
      confidence: 'h',
      frp: 185.4,
      bright_ti4: 395.2,
      bright_ti5: 310.5,
      scan: 1.1,
      track: 1.0,
      daynight: 'D',
      source,
    },
    {
      latitude: 21.1147,
      longitude: 72.6581,
      acq_date: today,
      acq_time: '0715',
      satellite: 'VIIRS_NOAA20',
      instrument: 'VIIRS',
      confidence: 'h',
      frp: 388.5,
      bright_ti4: 442.1,
      bright_ti5: 325.0,
      scan: 1.4,
      track: 1.2,
      daynight: 'D',
      source,
    },
    {
      latitude: 28.6258,
      longitude: 77.3292,
      acq_date: today,
      acq_time: '0530',
      satellite: 'VIIRS_SNPP',
      instrument: 'VIIRS',
      confidence: 'n',
      frp: 95.4,
      bright_ti4: 362.8,
      bright_ti5: 302.1,
      scan: 1.0,
      track: 1.0,
      daynight: 'D',
      source,
    },
    {
      latitude: 19.0622,
      longitude: 73.1145,
      acq_date: today,
      acq_time: '0650',
      satellite: 'VIIRS_NOAA21',
      instrument: 'VIIRS',
      confidence: 'h',
      frp: 210.0,
      bright_ti4: 398.2,
      bright_ti5: 312.4,
      scan: 1.2,
      track: 1.1,
      daynight: 'D',
      source,
    },
    {
      latitude: 20.8402,
      longitude: 85.1523,
      acq_date: today,
      acq_time: '0415',
      satellite: 'VIIRS_NOAA20',
      instrument: 'VIIRS',
      confidence: 'h',
      frp: 275.3,
      bright_ti4: 410.6,
      bright_ti5: 318.0,
      scan: 1.0,
      track: 1.0,
      daynight: 'D',
      source,
    },
  ];
}
