import { calculateHaversineDistance, findNearestEligibleStation, maskPhoneNumber } from '../src/services/emergencyContactService';
import { SEED_EMERGENCY_CONTACTS } from '../src/data/seed-emergency-contacts';
import { executeAutoDispatchForHotspot, generateAutoSmsMessage, isDuplicateAutoDispatch, DEFAULT_AUTO_DISPATCH_SETTINGS } from '../src/services/autoDispatchEngine';
import { ALL_INITIAL_HOTSPOTS } from '../src/data/seed-hotspots';
import { EmergencyContact, Hotspot } from '../src/types';

async function main() {
  console.log('================================================================');
  console.log('RUNNING FULL AUTOMATIC FIRE STATION SELECTION & AUTO-DISPATCH TESTS');
  console.log('================================================================\n');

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

  // Hazira Hotspot
  const haziraHotspot = ALL_INITIAL_HOTSPOTS.find(h => h.id === 'HOT-GJ-002') || ALL_INITIAL_HOTSPOTS[0];

  // Test 1: Automatic Nearest Station Selection (Zero Operator Intervention)
  const selection1 = findNearestEligibleStation(haziraHotspot.latitude, haziraHotspot.longitude, SEED_EMERGENCY_CONTACTS, 50);
  assert(selection1.primaryStation !== null, 'Found eligible primary fire station for Hazira hotspot');
  assert(selection1.primaryStation?.id === 'EMG-GJ-001', `Auto-selected nearest station is Hazira GIDC Emergency Fire Command (Got: ${selection1.primaryStation?.name})`);
  assert(!selection1.isRerouted, 'Primary station is AVAILABLE — no rerouting needed');
  assert(selection1.primaryStation?.distanceKm! < 2.0, `Primary station distance is ~1.67 km (Actual: ${selection1.primaryStation?.distanceKm} km)`);

  // Test 2: Secondary Response Unit Identification
  assert(selection1.secondaryStation !== null, 'Found secondary response unit on standby');
  assert(selection1.secondaryStation?.id === 'EMG-GJ-002', `Secondary unit is Surat DEOC (Got: ${selection1.secondaryStation?.name})`);

  // Test 3: Offline Rerouting & Failover Protection
  // Mark Hazira Fire Station (EMG-GJ-001) as OFFLINE
  const contactsWithOffline: EmergencyContact[] = SEED_EMERGENCY_CONTACTS.map(c =>
    c.id === 'EMG-GJ-001' ? { ...c, availability: 'Offline' as const } : c
  );

  const selection2 = findNearestEligibleStation(haziraHotspot.latitude, haziraHotspot.longitude, contactsWithOffline, 50);
  assert(selection2.isRerouted, 'Automatic reroute flag triggered when closest station is OFFLINE');
  assert(selection2.primaryStation?.id === 'EMG-GJ-002', `Rerouted to next nearest eligible unit Surat DEOC (Got: ${selection2.primaryStation?.name})`);
  assert(selection2.rerouteReason !== undefined && selection2.rerouteReason.includes('OFFLINE'), 'Captured clear fallback rationale explaining reroute');

  // Test 4: Privacy Phone Masking
  const rawPhone = '+91 261 286 1101';
  const masked = maskPhoneNumber(rawPhone);
  assert(masked.includes('******'), `Phone number is masked in UI (Got: ${masked})`);
  assert(masked.endsWith('1101'), 'Masked phone retains last 4 digits for admin verification');

  // Test 5: Automatic Emergency SMS Payload Generation
  const smsPayload = generateAutoSmsMessage(haziraHotspot, selection1.primaryStation!, selection1.primaryStation?.distanceKm!);
  assert(smsPayload.startsWith('FIREGUARD AI ALERT:'), 'SMS payload has official alert header');
  assert(smsPayload.includes('IST'), 'SMS payload includes IST detection timestamp');
  assert(smsPayload.includes(selection1.primaryStation!.name), 'SMS payload includes auto-selected fire station name');

  // Test 6: Duplicate Incident & Cooldown Protection
  const mockPreviousRecords: any[] = [
    {
      id: 'AUTO-DSP-101',
      hotspotId: 'HOT-GJ-002',
      sentAt: new Date().toISOString(),
    },
  ];

  const dupResult = isDuplicateAutoDispatch('HOT-GJ-002', mockPreviousRecords, 60);
  assert(dupResult.isDuplicate, 'Duplicate auto-dispatch is blocked within cooldown window');

  // Test 7: Medium Risk Auto-Dispatch SMS Payload Generation
  const trombayHotspot: Hotspot = {
    id: 'HOT-MH-004',
    latitude: 19.0144,
    longitude: 72.9031,
    state: 'Maharashtra',
    district: 'Mumbai Suburban',
    locationName: 'Trombay Industrial Estate',
    industrialEstate: 'Trombay Chemical Zone',
    classification: 'Industrial Fire',
    status: 'active_fire',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    firms: {
      id: 'FIRMS-2026-0916-004',
      latitude: 19.0144,
      longitude: 72.9031,
      brightness: 320.5,
      scan: 1.0,
      track: 1.0,
      acqDate: '2026-09-16',
      acqTime: '08:05 UTC',
      satellite: 'VIIRS (NPP)',
      confidence: 88,
      frp: 48.2,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    osm: [],
    nearestFacility: {
      id: 'osm-mh-4',
      name: 'Trombay Fertilizer Complex',
      category: 'factory',
      distanceKm: 0.45,
      estimatedPopulation: 1200,
      tags: ['fertilizer', 'industrial'],
    },
    persistence: {
      isPersistent: false,
      recurrenceCount: 1,
      firstSeenDate: '2026-09-16',
      lastSeenDate: '2026-09-16',
      pattern: 'Single Event',
    },
    aiBreakdown: {
      classification: 'Industrial Fire',
      confidencePct: 88.5,
      whyFactors: [],
      mlProbabilityMap: {},
    },
    risk: {
      overallScore: 58.5,
      riskLevel: 'Medium',
      components: {
        frpContribution: 20,
        confidenceContribution: 15,
        industrialProximityContribution: 15,
        residentialProximityContribution: 5,
        persistenceContribution: 0,
        vegetationProximityContribution: 0,
        weatherFactor: 1,
        historicalIncidentFactor: 1,
      },
      explanationLines: ['Medium thermal signature near industrial facility.'],
    },
  };

  const trombaySelection = findNearestEligibleStation(trombayHotspot.latitude, trombayHotspot.longitude, SEED_EMERGENCY_CONTACTS, 50);
  const mediumSmsPayload = generateAutoSmsMessage(trombayHotspot, trombaySelection.primaryStation!, trombaySelection.primaryStation?.distanceKm!);
  assert(mediumSmsPayload.startsWith('FIREGUARD AI WARNING:'), 'Medium Risk SMS payload has warning header');
  assert(mediumSmsPayload.includes('Please verify and monitor'), 'Medium Risk SMS requests verification and monitoring');
  assert(mediumSmsPayload.includes('https://fireguard-ai.gov.in/map?id='), 'Medium Risk SMS includes map URL');

  // Test 8: End-to-End Medium Risk Auto-Dispatch Execution
  const mediumDispatchResult = await executeAutoDispatchForHotspot(
    trombayHotspot,
    SEED_EMERGENCY_CONTACTS,
    DEFAULT_AUTO_DISPATCH_SETTINGS,
    []
  );
  assert(mediumDispatchResult.success, 'Medium Risk auto-dispatch executes successfully');
  assert(mediumDispatchResult.record?.riskLevel === 'Medium', 'Auto-dispatch record accurately tagged as Medium Risk');
  assert(Boolean(mediumDispatchResult.record?.smsMessage.includes('WARNING')), 'Auto-dispatch record contains Warning SMS message');

  console.log('\n================================================================');
  console.log(`RESULTS: ${passCount} PASSED, ${failCount} FAILED`);
  console.log('================================================================');

  if (failCount > 0) {
    process.exit(1);
  }
}

main();
