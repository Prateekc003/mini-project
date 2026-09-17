import { geocodeIndiaLocation, findHotspotsNearLocation } from '../src/services/geocodingService';
import { ALL_INITIAL_HOTSPOTS } from '../src/data/seed-hotspots';
import { GeocodedLocation } from '../src/types';

async function runCitySearchTests() {
  console.log('====================================================');
  console.log('CITY SEARCH & HAVERSINE HOTSPOT RADIUS TEST SUITE');
  console.log('====================================================\n');

  // Test 1: Geocode Davangere (Zero Hotspots Case)
  console.log('[TEST 1] Geocoding city with 0 active hotspots: "Davangere"');
  const davangereResults = await geocodeIndiaLocation('Davangere');
  console.log(`Found ${davangereResults.length} geocoding result(s) for Davangere.`);
  
  if (davangereResults.length === 0) {
    console.error('FAILED: Davangere not found in geocoding database or Nominatim API!');
    process.exit(1);
  }

  const davangere = davangereResults[0];
  console.log(`✓ Geocoded: ${davangere.displayName} [${davangere.latitude}, ${davangere.longitude}]`);

  // Test 2: Calculate radius search around Davangere (25 km default)
  console.log('\n[TEST 2] Checking FIRMS hotspots within 25 km radius of Davangere...');
  const davangereSearch = findHotspotsNearLocation(davangere, ALL_INITIAL_HOTSPOTS, 25);
  
  console.log(`  - Location Name: ${davangereSearch.location.name}`);
  console.log(`  - State: ${davangereSearch.location.state}`);
  console.log(`  - Radius: ${davangereSearch.radiusKm} km`);
  console.log(`  - Hotspots Found: ${davangereSearch.nearbyHotspots.length}`);
  console.log(`  - Has Hotspots Flag: ${davangereSearch.hasHotspots}`);

  if (davangereSearch.hasHotspots || davangereSearch.nearbyHotspots.length > 0) {
    console.error('FAILED: Expected 0 hotspots for Davangere, but found some!');
    process.exit(1);
  } else {
    console.log('✓ PASS: Zero-hotspots case verified cleanly for Davangere ("NO HOTSPOT DETECTED").');
  }

  // Test 3: Geocode Surat (Hotspots Found Case)
  console.log('\n[TEST 3] Geocoding city with active FIRMS hotspots: "Surat"');
  const suratResults = await geocodeIndiaLocation('Surat');
  if (suratResults.length === 0) {
    console.error('FAILED: Surat not found!');
    process.exit(1);
  }

  const surat = suratResults[0];
  console.log(`✓ Geocoded: ${surat.displayName} [${surat.latitude}, ${surat.longitude}]`);

  // Test 4: Radius search around Surat (50 km radius)
  console.log('\n[TEST 4] Checking FIRMS hotspots within 50 km radius of Surat...');
  const suratSearch = findHotspotsNearLocation(surat, ALL_INITIAL_HOTSPOTS, 50);

  console.log(`  - Location Name: ${suratSearch.location.name}`);
  console.log(`  - Radius: ${suratSearch.radiusKm} km`);
  console.log(`  - Hotspots Found: ${suratSearch.nearbyHotspots.length}`);
  console.log(`  - Has Hotspots Flag: ${suratSearch.hasHotspots}`);

  if (!suratSearch.hasHotspots || suratSearch.nearbyHotspots.length === 0) {
    console.error('FAILED: Expected hotspots near Surat/Hazira, but found 0!');
    process.exit(1);
  } else {
    console.log('✓ PASS: Hotspots found near Surat and sorted by distance:');
    suratSearch.nearbyHotspots.forEach((h, i) => {
      console.log(`    ${i + 1}. ${h.locationName} (${h.classification}) - ${h.distanceKm} km away`);
    });
  }

  // Test 5: Verify distance sorting order
  let isSorted = true;
  for (let i = 0; i < suratSearch.nearbyHotspots.length - 1; i++) {
    if (suratSearch.nearbyHotspots[i].distanceKm > suratSearch.nearbyHotspots[i + 1].distanceKm) {
      isSorted = false;
      break;
    }
  }

  if (!isSorted) {
    console.error('FAILED: Hotspots are not properly sorted by distance!');
    process.exit(1);
  } else {
    console.log('✓ PASS: Haversine distance ascending sorting verified.');
  }

  console.log('\n====================================================');
  console.log('ALL CITY SEARCH & HAVERSINE RADIUS TESTS PASSED! SUCCESS!');
  console.log('====================================================');
}

runCitySearchTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
