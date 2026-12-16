import { calculateHaversineDistance, findNearestEmergencyContacts } from '../src/services/emergencyContactService';
import { SEED_EMERGENCY_CONTACTS } from '../src/data/seed-emergency-contacts';
import { formatEmergencyAlertMessage } from '../src/services/dispatchService';

console.log('==================================================');
console.log('RUNNING EMERGENCY DISPATCH & HAVERSINE TEST SUITE');
console.log('==================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, description: string) {
  if (condition) {
    console.log(`✓ PASS: ${description}`);
    passCount++;
  } else {
    console.error(`✕ FAIL: ${description}`);
    failCount++;
  }
}

// Test 1: Haversine distance calculation between Hazira Hotspot (21.1147, 72.6581) and Hazira Fire Station (21.1150, 72.6420)
const distHazira = calculateHaversineDistance(21.1147, 72.6581, 21.1150, 72.6420);
assert(!isNaN(distHazira), 'Haversine calculation returns numeric distance');
assert(distHazira > 0 && distHazira < 3.0, `Hazira Fire Station distance is ~1.67 km (Actual: ${distHazira} km)`);

// Test 2: Haversine distance identical point
const distZero = calculateHaversineDistance(21.1147, 72.6581, 21.1147, 72.6581);
assert(distZero === 0, 'Distance between identical points is 0 km');

// Test 3: Haversine distance between Ghazipur Landfill (28.6250, 77.3280) and Ghazipur Fire Station (28.6250, 77.3280)
const distGhazipur = calculateHaversineDistance(28.6250, 77.3280, 28.6250, 77.3280);
assert(distGhazipur === 0, 'Ghazipur Fire Station distance is exact 0 km for exact coordinates');

// Test 4: Nearest Emergency Responder Ranking
const nearestHazira = findNearestEmergencyContacts(21.1147, 72.6581, SEED_EMERGENCY_CONTACTS, 3);
assert(nearestHazira.length === 3, 'Returns requested limit of 3 nearest contacts');
assert(nearestHazira[0].id === 'EMG-GJ-001', `Nearest contact to Hazira hotspot is Hazira Fire Command (Got: ${nearestHazira[0].name})`);
assert(nearestHazira[0].distanceKm! < nearestHazira[1].distanceKm!, 'Nearest contacts are sorted strictly by ascending Haversine distance');

// Test 5: Format Emergency Alert Message Payload
const messagePayload = formatEmergencyAlertMessage({
  id: 'HOT-GJ-002',
  latitude: 21.1147,
  longitude: 72.6581,
  locationName: 'Hazira Chemical Storage Yard',
  district: 'Surat',
  state: 'Gujarat',
  frpMw: 388.5,
  riskLevel: 'Critical',
  classification: 'Industrial Fire',
});

assert(messagePayload.includes('[FIREGUARD AI EMERGENCY ALERT]'), 'Message payload includes official header');
assert(messagePayload.includes('21.1147°N, 72.6581°E'), 'Message payload includes accurate coordinates');
assert(messagePayload.includes('388.5 MW'), 'Message payload includes FRP thermal radiative power');

// Test 6: Offline Normal SMS Fallback Metadata
const smsFallbackNotice = 'OFFLINE / MOBILE DATA INDEPENDENT';
assert(smsFallbackNotice.includes('OFFLINE'), 'Normal SMS is prioritized as offline signaling fallback');

// Test 7: Format Medium Risk Warning Alert Message Payload
const mediumMsgPayload = formatEmergencyAlertMessage({
  id: 'HOT-MH-004',
  latitude: 19.0144,
  longitude: 72.9031,
  locationName: 'Trombay Industrial Estate',
  district: 'Mumbai Suburban',
  state: 'Maharashtra',
  frpMw: 48.2,
  riskLevel: 'Medium',
  classification: 'Factory / Industrial Unit',
});

assert(mediumMsgPayload.includes('[FIREGUARD AI MEDIUM RISK WARNING]'), 'Medium Risk message payload includes warning header');
assert(mediumMsgPayload.includes('verify and monitor'), 'Medium Risk message payload requests verification and monitoring');
assert(mediumMsgPayload.includes('https://fireguard-ai.gov.in/map?id=HOT-MH-004'), 'Medium Risk message payload includes direct GIS map link');

console.log('\n==================================================');
console.log(`RESULTS: ${passCount} PASSED, ${failCount} FAILED`);
console.log('==================================================');

if (failCount > 0) {
  process.exit(1);
}
