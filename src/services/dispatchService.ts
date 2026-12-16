import { DispatchChannel, DispatchRecord, EmergencyContact, Hotspot } from '../types';

export interface DispatchPayload {
  hotspotId?: string;
  incidentId?: string;
  latitude: number;
  longitude: number;
  locationName: string;
  district: string;
  state: string;
  frpMw: number;
  riskLevel: string;
  classification: string;
  contactIds: string[];
  channels: DispatchChannel[];
  customMessage?: string;
}

export interface DispatchResponse {
  success: boolean;
  timestamp: string;
  dispatches: DispatchRecord[];
  isDemoMode: boolean;
  message: string;
}

/**
 * Formats standard official emergency dispatch text payload.
 */
export function formatEmergencyAlertMessage(
  hotspot: {
    id: string;
    latitude: number;
    longitude: number;
    locationName: string;
    district: string;
    state: string;
    frpMw: number;
    riskLevel: string;
    classification: string;
    firms?: { confidence?: number | string; acqDate?: string; acqTime?: string };
    aiBreakdown?: { confidencePct?: number };
    nearestFacility?: { name?: string; distanceKm?: number };
    persistence?: { pattern?: string; isPersistent?: boolean };
  },
  customText?: string
): string {
  if (customText && customText.trim().length > 0) {
    return customText;
  }

  const confidence = hotspot.aiBreakdown?.confidencePct || (typeof hotspot.firms?.confidence === 'number' ? hotspot.firms.confidence : 85);
  const facilityName = hotspot.nearestFacility?.name || hotspot.locationName;
  const facilityDist = hotspot.nearestFacility?.distanceKm !== undefined ? `${hotspot.nearestFacility.distanceKm} km` : 'Near zone';
  const persistenceStatus = hotspot.persistence?.pattern || (hotspot.persistence?.isPersistent ? 'Persistent Thermal Source' : 'Single Event Anomaly');
  const detectionTime = hotspot.firms?.acqDate && hotspot.firms?.acqTime ? `${hotspot.firms.acqDate} ${hotspot.firms.acqTime}` : 'Current Satellite Pass';
  const mapLink = `https://fireguard-ai.gov.in/map?id=${hotspot.id}`;

  if (hotspot.riskLevel === 'Medium') {
    return (
      `[FIREGUARD AI MEDIUM RISK WARNING]\n` +
      `Medium Risk Fire Activity Detected: A potential thermal hotspot has been identified near ${facilityName}.\n` +
      `Please verify and monitor the event.\n` +
      `Event ID: ${hotspot.id}\n` +
      `Coordinates: ${hotspot.latitude.toFixed(4)}°N, ${hotspot.longitude.toFixed(4)}°E\n` +
      `Detection Time: ${detectionTime}\n` +
      `Confidence Score: ${confidence}%\n` +
      `Heat Intensity (FRP): ${hotspot.frpMw} MW\n` +
      `Nearest Facility: ${facilityName} (${facilityDist})\n` +
      `Persistence Status: ${persistenceStatus}\n` +
      `Map Link: ${mapLink}\n` +
      `Action Required: Field verification and continuous satellite monitoring requested. Immediate emergency deployment not required unless escalated.`
    );
  }

  return (
    `[FIREGUARD AI EMERGENCY ALERT]\n` +
    `CRITICAL THERMAL ANOMALY DETECTED\n` +
    `Event ID: ${hotspot.id}\n` +
    `Region: ${hotspot.locationName}, ${hotspot.district}, ${hotspot.state}\n` +
    `Coordinates: ${hotspot.latitude.toFixed(4)}°N, ${hotspot.longitude.toFixed(4)}°E\n` +
    `Detection Time: ${detectionTime}\n` +
    `Confidence Score: ${confidence}%\n` +
    `Classification: ${hotspot.classification}\n` +
    `Thermal Radiative Power (FRP): ${hotspot.frpMw} MW\n` +
    `Severity: ${hotspot.riskLevel.toUpperCase()}\n` +
    `Nearest Facility: ${facilityName} (${facilityDist})\n` +
    `Persistence Status: ${persistenceStatus}\n` +
    `Map Link: ${mapLink}\n` +
    `Action Required: Immediate field response & fire tender dispatch required.`
  );
}

/**
 * Triggers multi-channel dispatch via the backend `/api/dispatch` endpoint.
 */
export async function sendEmergencyDispatch(payload: DispatchPayload): Promise<DispatchResponse> {
  try {
    const response = await fetch('/api/dispatch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Dispatch HTTP error! status: ${response.status}`);
    }

    const data: DispatchResponse = await response.json();
    return data;
  } catch (error: any) {
    console.warn('Dispatch API execution fallback:', error);
    return {
      success: false,
      timestamp: new Date().toISOString(),
      dispatches: [],
      isDemoMode: true,
      message: error?.message || 'Emergency dispatch failed to execute.',
    };
  }
}
