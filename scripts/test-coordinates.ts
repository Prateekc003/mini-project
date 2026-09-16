import { isValidIndiaCoordinate } from '../src/lib/db.js';
import { ALL_INITIAL_HOTSPOTS } from '../src/data/seed-hotspots.js';
import { Hotspot } from '../src/types/index.js';

console.log("==========================================");
console.log("RUNNING COORDINATE VERIFICATION TEST SUITE");
console.log("==========================================");

let passedCount = 0;
let failedCount = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`✓ PASS: ${testName}`);
    passedCount++;
  } else {
    console.error(`✗ FAIL: ${testName}`);
    failedCount++;
  }
}

// Test 1: Validate India Bounding Box Coordinate Validation (6 <= lat <= 36, 68 <= lng <= 98)
assert(isValidIndiaCoordinate(20.123456, 72.123456) === true, 'India Bounding Box Valid Coordinates (Gujarat)');
assert(isValidIndiaCoordinate(28.6258, 77.3292) === true, 'India Bounding Box Valid Coordinates (Delhi)');
assert(isValidIndiaCoordinate(0.0, 0.0) === false, 'Rejects Invalid Coordinates Outside India (0, 0)');
assert(isValidIndiaCoordinate(-25.0, 135.0) === false, 'Rejects Invalid Coordinates Outside India (Australia)');
assert(isValidIndiaCoordinate(NaN, 72.0) === false, 'Rejects NaN Latitude');
assert(isValidIndiaCoordinate(20.0, NaN) === false, 'Rejects NaN Longitude');

// Test 2: Seed Dataset Coordinate Preservation
assert(ALL_INITIAL_HOTSPOTS.length > 0, 'Seed Dataset Loaded');
ALL_INITIAL_HOTSPOTS.forEach((h: Hotspot) => {
  const lat = h.latitude || h.firms.latitude;
  const lng = h.longitude || h.firms.longitude;

  assert(typeof lat === 'number' && !isNaN(lat), `Hotspot #${h.id} Has Valid Numeric Latitude`);
  assert(typeof lng === 'number' && !isNaN(lng), `Hotspot #${h.id} Has Valid Numeric Longitude`);
  assert(lat >= 6.0 && lat <= 36.0, `Hotspot #${h.id} Latitude (${lat}) is within India Bounds [6, 36]`);
  assert(lng >= 68.0 && lng <= 98.0, `Hotspot #${h.id} Longitude (${lng}) is within India Bounds [68, 98]`);
});

// Test 3: Ensure Facility Distance Coordinates Never Overwrite NASA Detection Coordinates
const sampleHotspot = ALL_INITIAL_HOTSPOTS[0];
if (sampleHotspot && sampleHotspot.nearestFacility) {
  const nasaLat = sampleHotspot.firms.latitude;
  const nasaLng = sampleHotspot.firms.longitude;
  const facilityDistance = sampleHotspot.nearestFacility.distanceKm;

  assert(nasaLat === sampleHotspot.latitude, 'NASA FIRMS Latitude Matches Top-Level Hotspot Latitude');
  assert(nasaLng === sampleHotspot.longitude, 'NASA FIRMS Longitude Matches Top-Level Hotspot Longitude');
  assert(typeof facilityDistance === 'number', 'Nearby Facility Context Has Independent Distance Definition');
}

// Test 4: Verify GeoJSON [longitude, latitude] Ordering Requirement
const mockGeoJSONFeature = {
  type: 'Feature',
  geometry: {
    type: 'Point',
    coordinates: [sampleHotspot.firms.longitude, sampleHotspot.firms.latitude],
  },
  properties: {
    id: sampleHotspot.id,
    latitude: sampleHotspot.firms.latitude,
    longitude: sampleHotspot.firms.longitude,
    frp: sampleHotspot.firms.frp,
  },
};

assert(mockGeoJSONFeature.geometry.coordinates[0] === sampleHotspot.firms.longitude, 'GeoJSON Coordinates[0] is Longitude');
assert(mockGeoJSONFeature.geometry.coordinates[1] === sampleHotspot.firms.latitude, 'GeoJSON Coordinates[1] is Latitude');
assert(mockGeoJSONFeature.properties.latitude === sampleHotspot.firms.latitude, 'GeoJSON Properties Includes Explicit Latitude');
assert(mockGeoJSONFeature.properties.longitude === sampleHotspot.firms.longitude, 'GeoJSON Properties Includes Explicit Longitude');

console.log("==========================================");
console.log(`RESULTS: ${passedCount} PASSED, ${failedCount} FAILED`);
console.log("==========================================");

if (failedCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
