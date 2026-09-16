import { FIRMSTelemetry, PersistenceMetrics } from '../types';

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function evaluateHotspotPersistence(
  currentFirms: FIRMSTelemetry,
  historicalReadings: FIRMSTelemetry[],
  radiusKm = 0.5
): PersistenceMetrics {
  const matchingReadings = historicalReadings.filter(
    h => calculateDistanceKm(currentFirms.latitude, currentFirms.longitude, h.latitude, h.longitude) <= radiusKm
  );

  const recurrenceCount = matchingReadings.length + 1; // including current
  const dates = matchingReadings.map(m => m.acqDate).concat([currentFirms.acqDate]).sort();

  const firstSeenDate = dates[0] || currentFirms.acqDate;
  const lastSeenDate = dates[dates.length - 1] || currentFirms.acqDate;

  const isPersistent = recurrenceCount >= 5;

  let pattern: PersistenceMetrics['pattern'] = 'Single Event';
  if (recurrenceCount === 1) {
    pattern = 'Sudden Spike';
  } else if (recurrenceCount >= 20) {
    pattern = 'Daily Continuous';
  } else if (recurrenceCount >= 5) {
    pattern = 'Intermittent Shift';
  } else if (recurrenceCount >= 2) {
    pattern = 'Seasonal Flare';
  }

  return {
    isPersistent,
    recurrenceCount,
    firstSeenDate,
    lastSeenDate,
    pattern,
  };
}
