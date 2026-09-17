export type UserRole = 'admin' | 'analyst' | 'field_officer';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  agency: string;
  assignedDistrict: string;
  avatar: string;
}

export type HotspotMarkerStatus = 'active_fire' | 'high_risk_anomaly' | 'persistent_source' | 'verified_safe' | 'under_review';

export type AIClassificationType =
  | 'Industrial Fire'
  | 'Industrial Flare / Refinery Activity'
  | 'Brick Kiln / Furnace'
  | 'Power Plant / Thermal Facility'
  | 'Landfill Fire'
  | 'Mining / Quarry Activity'
  | 'Agricultural Burning'
  | 'Forest / Vegetation Fire'
  | 'Unknown Thermal Source'
  | 'False Positive';

export type RiskLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface FIRMSTelemetry {
  id: string;
  latitude: number;
  longitude: number;
  brightness: number; // Kelvin
  scan: number;
  track: number;
  acqDate: string;
  acqTime: string;
  satellite: string;
  instrument?: string;
  confidence: number | string; // 0 - 100 or 'h' | 'n' | 'l'
  frp: number; // Fire Radiative Power in MW
  brightTi4?: number;
  brightTi5?: number;
  daynight: 'D' | 'N' | string;
  version?: string;
  source: string;
  dataType?: 'ACTIVE' | 'ARCHIVE' | 'SIMULATED';
}

export interface OSMFeature {
  id: string;
  name: string;
  category:
    | 'factory'
    | 'power_plant'
    | 'refinery'
    | 'brick_kiln'
    | 'landfill'
    | 'mine'
    | 'railway'
    | 'highway'
    | 'residential'
    | 'forest'
    | 'water_body';
  distanceKm: number;
  estimatedPopulation: number;
  tags: string[];
}

export interface PersistenceMetrics {
  isPersistent: boolean;
  recurrenceCount: number;
  firstSeenDate: string;
  lastSeenDate: string;
  pattern: 'Daily Continuous' | 'Intermittent Shift' | 'Seasonal Flare' | 'Sudden Spike' | 'Single Event';
}

export interface WhyFactor {
  factor: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  weightPct: number;
  description: string;
}

export interface ExplainableAIBreakdown {
  classification: AIClassificationType;
  confidencePct: number;
  whyFactors: WhyFactor[];
  mlProbabilityMap: Record<string, number>;
}

export interface RiskScoreBreakdown {
  overallScore: number; // 0 - 100
  riskLevel: RiskLevel;
  components: {
    frpContribution: number;
    confidenceContribution: number;
    industrialProximityContribution: number;
    residentialProximityContribution: number;
    persistenceContribution: number;
    vegetationProximityContribution: number;
    weatherFactor: number;
    historicalIncidentFactor: number;
  };
  explanationLines: string[];
}

export interface Hotspot {
  id: string;
  latitude: number;
  longitude: number;
  firms: FIRMSTelemetry;
  state: string;
  district: string;
  locationName: string;
  industrialEstate?: string;
  osm: OSMFeature[];
  nearestFacility?: OSMFeature;
  classification: AIClassificationType;
  aiBreakdown: ExplainableAIBreakdown;
  persistence: PersistenceMetrics;
  risk: RiskScoreBreakdown;
  status: HotspotMarkerStatus;
  incidentId?: string;
  satelliteImagePlaceholderUrl?: string;
  analystNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IncidentNote {
  id: string;
  author: string;
  role: UserRole;
  text: string;
  timestamp: string;
}

export interface IncidentEvidence {
  id: string;
  type: 'image' | 'doc' | 'satellite';
  title: string;
  url: string;
  uploadedAt: string;
}

export interface Incident {
  id: string;
  hotspotId: string;
  title: string;
  state: string;
  district: string;
  status: 'New' | 'Assigned' | 'Investigating' | 'Verified' | 'Resolved' | 'False Positive';
  priority: RiskLevel;
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  createdAt: string;
  updatedAt: string;
  notes: IncidentNote[];
  evidence: IncidentEvidence[];
}

export type ContactType = 'fire_station' | 'control_room' | 'disaster_authority' | 'responder_unit' | 'other';
export type ContactAvailability = 'Available' | 'On Duty' | 'Busy' | 'Offline';
export type ContactPriority = 'Primary' | 'Secondary' | 'Standard';

export interface EmergencyContact {
  id: string;
  name: string;
  organization: string;
  contactType: ContactType;
  phone: string;
  whatsapp: string;
  email: string;
  latitude: number;
  longitude: number;
  district: string;
  state: string;
  availability: ContactAvailability;
  priority: ContactPriority;
  isActive: boolean;
  estimatedResponseTimeMin?: number;
  distanceKm?: number;
}

export type DispatchChannel = 'SMS' | 'WhatsApp' | 'Email';
export type DispatchStatus = 'SENT' | 'QUEUED' | 'PENDING' | 'FAILED' | 'NOT_CONFIGURED';

export interface DispatchRecord {
  id: string;
  alertId?: string;
  hotspotId?: string;
  incidentId?: string;
  recipientId: string;
  recipientName: string;
  recipientOrg: string;
  channel: DispatchChannel;
  destination: string;
  status: DispatchStatus;
  message: string;
  sentAt: string;
  isDemoMode: boolean;
  errorMessage?: string;
}

export interface AlertNotification {
  id: string;
  hotspotId: string;
  severity: RiskLevel;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  dispatches: {
    channel: 'Email' | 'SMS' | 'WhatsApp';
    recipient: string;
    sentAt: string;
    status: 'Delivered' | 'Pending' | 'SENT' | 'QUEUED' | 'FAILED' | 'NOT_CONFIGURED';
  }[];
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface SystemSettings {
  firmsApiKey: string;
  osmRadiusKm: number;
  persistenceMinDays: number;
  riskWeights: {
    frpWeight: number;
    confidenceWeight: number;
    industrialProximityWeight: number;
    residentialProximityWeight: number;
    persistenceWeight: number;
    vegetationWeight: number;
  };
  notificationChannels: {
    email: boolean;
    sms: boolean;
    whatsapp: boolean;
  };
  telecomConfig?: {
    smsProvider: string;
    smsApiKey: string;
    smsFromNumber: string;
    whatsappProvider: string;
    whatsappApiKey: string;
    whatsappPhoneNumberId: string;
    emailSmtpHost: string;
    emailFrom: string;
  };
  autoDispatchSettings?: AutoDispatchSettings;
}

export interface AutoDispatchSettings {
  autoDispatchEnabled: boolean;
  operatingMode: 'DEMO' | 'LIVE';
  minRiskLevel: RiskLevel;
  minConfidencePct: number;
  maxRadiusKm: number;
  cooldownMinutes: number;
  retryAttempts: number;
  notifySecondaryUnit: boolean;
}

export interface AutoDispatchTimelineStep {
  stepIndex: number;
  title: string;
  timestamp: string;
  status: 'completed' | 'active' | 'pending' | 'failed';
  detail: string;
}

export interface AutoDispatchRecord {
  id: string;
  hotspotId: string;
  incidentId?: string;
  latitude: number;
  longitude: number;
  locationName: string;
  district: string;
  state: string;
  frpMw: number;
  riskScore: number;
  riskLevel: RiskLevel;
  confidencePct: number;
  primaryStation: EmergencyContact;
  secondaryStation?: EmergencyContact | null;
  distanceKm: number;
  secondaryDistanceKm?: number;
  isRerouted: boolean;
  rerouteReason?: string;
  maskedPhone: string;
  smsMessage: string;
  smsStatus: DispatchStatus;
  sentAt: string;
  timeline: AutoDispatchTimelineStep[];
  isDemoMode: boolean;
  retryCount: number;
  errorMessage?: string;
}

export interface GeocodedLocation {
  id: string;
  displayName: string;
  name: string;
  city: string;
  district: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  type: string;
  boundingbox?: [number, number, number, number];
}

export interface HotspotWithDistance extends Hotspot {
  distanceKm: number;
}

export interface CitySearchRadiusResult {
  location: GeocodedLocation;
  radiusKm: number;
  nearbyHotspots: HotspotWithDistance[];
  hasHotspots: boolean;
  lastCheckedTimestamp: string;
}
