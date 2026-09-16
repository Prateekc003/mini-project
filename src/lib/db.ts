import { Pool } from 'pg';

let pool: Pool | null = null;
let isDbConnected = false;

/**
 * Validates geographic coordinate range.
 * For India: Latitude 6.0 to 36.0, Longitude 68.0 to 98.0
 */
export function isValidIndiaCoordinate(latitude: number, longitude: number): boolean {
  if (isNaN(latitude) || isNaN(longitude)) return false;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return false;
  // India Bounding Box Filter
  if (latitude < 6.0 || latitude > 36.0 || longitude < 68.0 || longitude > 98.0) return false;
  return true;
}

// Initialize PostgreSQL Pool if DATABASE_URL is provided
export function getDbPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return null;
  }

  if (!pool) {
    try {
      pool = new Pool({
        connectionString,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      });

      pool.on('error', (err) => {
        console.warn('Unexpected PostgreSQL pool error:', err);
        isDbConnected = false;
      });
    } catch (e) {
      console.warn('Failed to initialize PostgreSQL pool:', e);
      pool = null;
    }
  }

  return pool;
}

// In-Memory Fallback Cache for offline / local-demo mode
const memoryCache: Array<{
  id: string;
  latitude: number;
  longitude: number;
  acqDate: string;
  acqTime: string;
  satellite: string;
  instrument: string;
  confidence: number | string;
  frp: number;
  brightTi4: number;
  brightTi5: number;
  scan: number;
  track: number;
  daynight: string;
  source: string;
  createdAt: string;
}> = [];

export interface DBViirsRecord {
  id?: string;
  latitude: number;
  longitude: number;
  acq_date: string;
  acq_time: string;
  satellite: string;
  instrument?: string;
  confidence: number | string;
  frp: number;
  bright_ti4?: number;
  bright_ti5?: number;
  scan?: number;
  track?: number;
  daynight?: string;
  version?: string;
  source: string;
}

/**
 * Initializes PostGIS tables on the connected database.
 */
export async function initPostGISTables(): Promise<boolean> {
  const p = getDbPool();
  if (!p) return false;

  try {
    const client = await p.connect();
    try {
      await client.query('CREATE EXTENSION IF NOT EXISTS postgis;');
      await client.query(`
        CREATE TABLE IF NOT EXISTS viirs_hotspots (
          id BIGSERIAL PRIMARY KEY,
          latitude DOUBLE PRECISION NOT NULL,
          longitude DOUBLE PRECISION NOT NULL,
          acq_date DATE NOT NULL,
          acq_time VARCHAR(10),
          satellite VARCHAR(50),
          instrument VARCHAR(50),
          confidence VARCHAR(20),
          frp DOUBLE PRECISION,
          bright_ti4 DOUBLE PRECISION,
          bright_ti5 DOUBLE PRECISION,
          scan DOUBLE PRECISION,
          track DOUBLE PRECISION,
          daynight VARCHAR(10),
          version VARCHAR(50),
          source VARCHAR(50) NOT NULL,
          location GEOGRAPHY(POINT, 4326) NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW(),
          CONSTRAINT unique_viirs_hotspot UNIQUE (latitude, longitude, acq_date, acq_time, satellite, source)
        );
      `);
      await client.query(`
        CREATE INDEX IF NOT EXISTS viirs_hotspots_location_idx ON viirs_hotspots USING GIST (location);
      `);
      isDbConnected = true;
      return true;
    } finally {
      client.release();
    }
  } catch (err) {
    console.warn('PostGIS database initialization error (using fallback cache):', err);
    isDbConnected = false;
    return false;
  }
}

/**
 * Saves ingested FIRMS hotspots to PostgreSQL/PostGIS or fallback memory cache.
 */
export async function saveHotspotsToDB(records: DBViirsRecord[]): Promise<{ savedCount: number; isPostGIS: boolean }> {
  const p = getDbPool();
  let savedCount = 0;

  // Filter out invalid or out-of-bounds coordinates
  const validRecords = records.filter(r => {
    const isValid = isValidIndiaCoordinate(r.latitude, r.longitude);
    if (!isValid) {
      console.warn(`Skipping FIRMS record with invalid coordinates: lat=${r.latitude}, lng=${r.longitude}`);
    }
    return isValid;
  });

  if (p) {
    try {
      const client = await p.connect();
      try {
        await initPostGISTables();
        for (const r of validRecords) {
          const confStr = String(r.confidence || '80');
          // IMPORTANT: PostGIS MakePoint parameters are (longitude, latitude)
          const res = await client.query(
            `
            INSERT INTO viirs_hotspots (
              latitude, longitude, acq_date, acq_time, satellite, instrument,
              confidence, frp, bright_ti4, bright_ti5, scan, track, daynight,
              source, location
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
              ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography
            )
            ON CONFLICT (latitude, longitude, acq_date, acq_time, satellite, source)
            DO UPDATE SET
              frp = EXCLUDED.frp,
              confidence = EXCLUDED.confidence,
              updated_at = NOW()
            RETURNING id;
          `,
            [
              r.latitude,
              r.longitude,
              r.acq_date,
              r.acq_time || '12:00',
              r.satellite || 'VIIRS_NOAA21',
              r.instrument || 'VIIRS',
              confStr,
              r.frp || 0,
              r.bright_ti4 || 350,
              r.bright_ti5 || 300,
              r.scan || 1.0,
              r.track || 1.0,
              r.daynight || 'D',
              r.source,
            ]
          );
          if (res.rowCount) savedCount++;
        }
        return { savedCount, isPostGIS: true };
      } finally {
        client.release();
      }
    } catch (e) {
      console.warn('Failed to insert into PostgreSQL, caching in memory:', e);
    }
  }

  // Fallback memory cache insertion
  for (const r of validRecords) {
    const existingIdx = memoryCache.findIndex(
      m => m.latitude === r.latitude && m.longitude === r.longitude && m.acqDate === r.acq_date && m.source === r.source
    );
    const item = {
      id: `CACHE-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      latitude: r.latitude,
      longitude: r.longitude,
      acqDate: r.acq_date,
      acqTime: r.acq_time || '12:00 UTC',
      satellite: r.satellite,
      instrument: r.instrument || 'VIIRS',
      confidence: r.confidence,
      frp: r.frp,
      brightTi4: r.bright_ti4 || 350,
      brightTi5: r.bright_ti5 || 300,
      scan: r.scan || 1.0,
      track: r.track || 1.0,
      daynight: r.daynight || 'D',
      source: r.source,
      createdAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      memoryCache[existingIdx] = item;
    } else {
      memoryCache.push(item);
    }
    savedCount++;
  }

  return { savedCount, isPostGIS: false };
}

/**
 * Retrieves hotspots from PostgreSQL/PostGIS or fallback memory cache.
 */
export async function getHotspotsFromDB(): Promise<DBViirsRecord[]> {
  const p = getDbPool();
  if (p) {
    try {
      const client = await p.connect();
      try {
        const res = await client.query(`
          SELECT 
            id::text,
            latitude,
            longitude,
            acq_date::text as acq_date,
            acq_time,
            satellite,
            instrument,
            confidence,
            frp,
            bright_ti4,
            bright_ti5,
            scan,
            track,
            daynight,
            source
          FROM viirs_hotspots
          ORDER BY acq_date DESC, frp DESC
          LIMIT 200;
        `);
        return res.rows.filter(r => isValidIndiaCoordinate(r.latitude, r.longitude));
      } finally {
        client.release();
      }
    } catch (e) {
      console.warn('Failed to fetch from PostgreSQL, using memory cache:', e);
    }
  }

  return memoryCache
    .filter(m => isValidIndiaCoordinate(m.latitude, m.longitude))
    .map(m => ({
      id: m.id,
      latitude: m.latitude,
      longitude: m.longitude,
      acq_date: m.acqDate,
      acq_time: m.acqTime,
      satellite: m.satellite,
      instrument: m.instrument,
      confidence: m.confidence,
      frp: m.frp,
      bright_ti4: m.brightTi4,
      bright_ti5: m.brightTi5,
      scan: m.scan,
      track: m.track,
      daynight: m.daynight,
      source: m.source,
    }));
}
