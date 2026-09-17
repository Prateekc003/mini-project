import { EmergencyContact } from '../types';
import { SEED_EMERGENCY_CONTACTS } from '../data/seed-emergency-contacts';

/**
 * Calculates the great-circle distance between two points on the Earth's surface
 * using the Haversine formula.
 * @returns Distance in kilometers (rounded to 2 decimal places).
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) {
    return 999.9;
  }

  const R = 6371.0088; // Earth's mean radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Number(distance.toFixed(2));
}

/**
 * Ranks and returns nearest active emergency response contacts to incident coordinates.
 */
export function findNearestEmergencyContacts(
  latitude: number,
  longitude: number,
  contactsList: EmergencyContact[] = SEED_EMERGENCY_CONTACTS,
  limit: number = 5
): EmergencyContact[] {
  const activeContacts = contactsList.filter(c => c.isActive);

  const contactsWithDistance = activeContacts.map(c => {
    const dist = calculateHaversineDistance(latitude, longitude, c.latitude, c.longitude);
    return {
      ...c,
      distanceKm: dist,
    };
  });

  // Sort primarily by distance in km, secondarily by priority ('Primary' > 'Secondary' > 'Standard')
  contactsWithDistance.sort((a, b) => {
    if (a.distanceKm !== b.distanceKm) {
      return a.distanceKm - b.distanceKm;
    }
    const priorityScore = (p: EmergencyContact['priority']) =>
      p === 'Primary' ? 3 : p === 'Secondary' ? 2 : 1;
    return priorityScore(b.priority) - priorityScore(a.priority);
  });

  return contactsWithDistance.slice(0, limit);
}

/**
 * Returns the single nearest Emergency Response Unit for quick dashboard displays.
 */
export function getNearestEmergencyUnit(
  latitude: number,
  longitude: number,
  contactsList: EmergencyContact[] = SEED_EMERGENCY_CONTACTS
): EmergencyContact | null {
  const ranked = findNearestEmergencyContacts(latitude, longitude, contactsList, 1);
  return ranked.length > 0 ? ranked[0] : null;
}

/**
 * Masks sensitive phone numbers for UI display (e.g. +91 98251 01101 -> +91 ******1101).
 */
export function maskPhoneNumber(phone: string): string {
  if (!phone || phone.length < 8) return '+91 ******0000';
  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length >= 10) {
    const last4 = digitsOnly.slice(-4);
    const countryCode = phone.startsWith('+') ? phone.split(' ')[0] : '+91';
    return `${countryCode} ******${last4}`;
  }
  return phone.slice(0, 4) + '******' + phone.slice(-2);
}

/**
 * Validates if a fire station is eligible for automated SMS dispatch.
 * Checks: Active status, Available/On Duty availability, valid phone, valid coordinates.
 */
export function isStationEligible(contact: EmergencyContact): boolean {
  if (!contact.isActive) return false;
  if (contact.availability === 'Offline' || contact.availability === 'Busy') return false;
  if (!contact.phone || contact.phone.trim().length < 7) return false;
  if (isNaN(contact.latitude) || isNaN(contact.longitude)) return false;
  return true;
}

export interface NearestEligibleStationResult {
  primaryStation: EmergencyContact | null;
  secondaryStation: EmergencyContact | null;
  isRerouted: boolean;
  rerouteReason?: string;
}

/**
 * Automatically finds the nearest eligible fire station using Haversine formula.
 * Detects if the absolute closest station is OFFLINE/BUSY and automatically failovers to the next nearest eligible unit.
 */
export function findNearestEligibleStation(
  latitude: number,
  longitude: number,
  contactsList: EmergencyContact[] = SEED_EMERGENCY_CONTACTS,
  maxRadiusKm: number = 50.0
): NearestEligibleStationResult {
  // Rank all active contacts by distance
  const allRanked = contactsList.map(c => ({
    ...c,
    distanceKm: calculateHaversineDistance(latitude, longitude, c.latitude, c.longitude),
  })).sort((a, b) => a.distanceKm - b.distanceKm);

  // Filter only eligible stations within maxRadiusKm
  const eligibleRanked = allRanked.filter(c => isStationEligible(c) && c.distanceKm <= maxRadiusKm);

  if (eligibleRanked.length === 0) {
    return {
      primaryStation: null,
      secondaryStation: null,
      isRerouted: false,
      rerouteReason: 'No eligible emergency fire station found within max radius.',
    };
  }

  const absoluteClosest = allRanked[0];
  const primaryStation = eligibleRanked[0];
  const secondaryStation = eligibleRanked.length > 1 ? eligibleRanked[1] : null;

  let isRerouted = false;
  let rerouteReason: string | undefined = undefined;

  // Check if primary station was skipped due to offline / busy status
  if (absoluteClosest.id !== primaryStation.id) {
    isRerouted = true;
    rerouteReason = `Primary unit "${absoluteClosest.name}" (${absoluteClosest.distanceKm} km) is currently ${absoluteClosest.availability.toUpperCase()}. Automatically rerouted to next nearest eligible unit "${primaryStation.name}" (${primaryStation.distanceKm} km).`;
  }

  return {
    primaryStation,
    secondaryStation,
    isRerouted,
    rerouteReason,
  };
}
