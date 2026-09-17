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
  },
  customText?: string
): string {
  if (customText && customText.trim().length > 0) {
    return customText;
  }

  return (
    `[FIREGUARD AI EMERGENCY ALERT]\n` +
    `CRITICAL THERMAL ANOMALY DETECTED\n` +
    `Region: ${hotspot.locationName}, ${hotspot.district}, ${hotspot.state}\n` +
    `Coordinates: ${hotspot.latitude.toFixed(4)}°N, ${hotspot.longitude.toFixed(4)}°E\n` +
    `Classification: ${hotspot.classification}\n` +
    `Thermal Radiative Power (FRP): ${hotspot.frpMw} MW\n` +
    `Severity: ${hotspot.riskLevel.toUpperCase()}\n` +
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
