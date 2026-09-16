-- Fire Sentinel India: PostgreSQL + PostGIS Initialization Script

-- 1. Enable PostGIS Extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Create viirs_hotspots Table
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

-- 3. Create Spatial GIST Index on Geography Location Column
CREATE INDEX IF NOT EXISTS viirs_hotspots_location_idx ON viirs_hotspots USING GIST (location);

-- 4. Create Indexes for High-Performance Queries
CREATE INDEX IF NOT EXISTS viirs_hotspots_acq_date_idx ON viirs_hotspots (acq_date DESC);
CREATE INDEX IF NOT EXISTS viirs_hotspots_frp_idx ON viirs_hotspots (frp DESC);
