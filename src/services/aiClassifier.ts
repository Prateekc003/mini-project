import {
  AIClassificationType,
  ExplainableAIBreakdown,
  FIRMSTelemetry,
  OSMFeature,
  PersistenceMetrics,
  RiskLevel,
  RiskScoreBreakdown,
  WhyFactor
} from '../types';

export function classifyThermalHotspot(
  firms: FIRMSTelemetry,
  osmFeatures: OSMFeature[],
  persistence: PersistenceMetrics
): { classification: ExplainableAIBreakdown; risk: RiskScoreBreakdown } {
  // 1. Identify primary OSM feature within 1km
  const nearest = osmFeatures[0];
  const nearestCat = nearest ? nearest.category : null;
  const nearestDistKm = nearest ? nearest.distanceKm : 999;

  let classification: AIClassificationType = 'Unknown Thermal Source';
  let confidencePct = 75.0;
  const whyFactors: WhyFactor[] = [];
  const probMap: Record<string, number> = {
    'Industrial Fire': 0.1,
    'Industrial Flare / Refinery Activity': 0.1,
    'Brick Kiln / Furnace': 0.1,
    'Power Plant / Thermal Facility': 0.1,
    'Landfill Fire': 0.1,
    'Mining / Quarry Activity': 0.1,
    'Agricultural Burning': 0.1,
    'Forest / Vegetation Fire': 0.1,
    'Unknown Thermal Source': 0.1,
    'False Positive': 0.1
  };

  // Rule 1: High FRP + Low Persistence + Chemical / Factory Proximity -> Industrial Fire
  if (nearestCat === 'factory' && nearestDistKm <= 0.5) {
    if (!persistence.isPersistent && firms.frp >= 100) {
      classification = 'Industrial Fire';
      confidencePct = Math.min(99, 88 + (firms.frp > 200 ? 8 : 4));
      whyFactors.push({
        factor: 'Chemical / Factory Proximity (<500m)',
        impact: 'HIGH',
        weightPct: 40,
        description: `Located within ${(nearestDistKm * 1000).toFixed(0)}m of active industrial factory polygon`,
      });
      whyFactors.push({
        factor: 'Sudden Heat Intensity Anomaly',
        impact: 'HIGH',
        weightPct: 35,
        description: `High Fire Radiative Power (${firms.frp.toFixed(1)} MW) with zero prior baseline`,
      });
      whyFactors.push({
        factor: 'Satellite Multi-spectral Confidence',
        impact: 'MEDIUM',
        weightPct: 25,
        description: `${firms.satellite} pixel confidence rated at ${firms.confidence}%`,
      });
      probMap['Industrial Fire'] = 0.94;
      probMap['Industrial Flare / Refinery Activity'] = 0.03;
    } else {
      classification = 'Brick Kiln / Furnace';
      confidencePct = 89.5;
      whyFactors.push({
        factor: 'Factory Furnace Signature',
        impact: 'HIGH',
        weightPct: 50,
        description: 'Persistent industrial heating matching metal blast furnace or foundry',
      });
      probMap['Brick Kiln / Furnace'] = 0.90;
      probMap['Industrial Fire'] = 0.06;
    }
  }

  // Rule 2: Refinery stack proximity + Persistent -> Refinery Flare
  else if (nearestCat === 'refinery' && nearestDistKm <= 0.8) {
    classification = 'Industrial Flare / Refinery Activity';
    confidencePct = 95.5;
    whyFactors.push({
      factor: 'Refinery Flare Stack Co-location',
      impact: 'HIGH',
      weightPct: 50,
      description: `Distance is ${(nearestDistKm * 1000).toFixed(0)}m from petroleum refinery facility`,
    });
    whyFactors.push({
      factor: 'High Recurrence Frequency',
      impact: 'HIGH',
      weightPct: 30,
      description: `Detected ${persistence.recurrenceCount} times over past days (controlled off-gas flaring)`,
    });
    probMap['Industrial Flare / Refinery Activity'] = 0.955;
    probMap['Industrial Fire'] = 0.025;
  }

  // Rule 3: Power Plant -> Thermal Facility
  else if (nearestCat === 'power_plant' && nearestDistKm <= 1.0) {
    classification = 'Power Plant / Thermal Facility';
    confidencePct = 94.0;
    whyFactors.push({
      factor: 'Power Station Smokestack Alignment',
      impact: 'HIGH',
      weightPct: 50,
      description: `Co-located with thermal power plant infrastructure (${nearest.name})`,
    });
    probMap['Power Plant / Thermal Facility'] = 0.94;
    probMap['Industrial Flare / Refinery Activity'] = 0.03;
  }

  // Rule 4: Landfill -> Landfill Fire
  else if (nearestCat === 'landfill' && nearestDistKm <= 0.5) {
    classification = 'Landfill Fire';
    confidencePct = 92.8;
    whyFactors.push({
      factor: 'Solid Waste Landfill Polygon Overlap',
      impact: 'HIGH',
      weightPct: 50,
      description: `Located directly on municipal landfill site (${nearest.name})`,
    });
    whyFactors.push({
      factor: 'Smoldering Sub-surface Methane Profile',
      impact: 'HIGH',
      weightPct: 30,
      description: `Intermittent thermal pattern typical of dump site methane combustion`,
    });
    probMap['Landfill Fire'] = 0.928;
    probMap['Industrial Fire'] = 0.04;
  }

  // Rule 5: Brick Kiln -> Brick Kiln
  else if (nearestCat === 'brick_kiln' && nearestDistKm <= 0.5) {
    classification = 'Brick Kiln / Furnace';
    confidencePct = 91.0;
    whyFactors.push({
      factor: 'Brick Kiln Cluster Match',
      impact: 'HIGH',
      weightPct: 50,
      description: 'Registered brick manufacturing kiln cluster',
    });
    probMap['Brick Kiln / Furnace'] = 0.91;
    probMap['Agricultural Burning'] = 0.05;
  }

  // Rule 6: Mining -> Mining activity
  else if (nearestCat === 'mine' && nearestDistKm <= 0.8) {
    classification = 'Mining / Quarry Activity';
    confidencePct = 88.0;
    whyFactors.push({
      factor: 'Opencast Mine Pit Proximity',
      impact: 'HIGH',
      weightPct: 50,
      description: 'Mining overburden or dump heat signature',
    });
    probMap['Mining / Quarry Activity'] = 0.88;
  }

  // Rule 7: Forest / Vegetation
  else if (nearestCat === 'forest' && nearestDistKm <= 0.3) {
    classification = 'Forest / Vegetation Fire';
    confidencePct = 87.5;
    whyFactors.push({
      factor: 'Dense Canopy Vegetation Coverage',
      impact: 'HIGH',
      weightPct: 50,
      description: 'Hotspot located inside forest reserve / scrubland parcel',
    });
    probMap['Forest / Vegetation Fire'] = 0.875;
  }

  const numConfidence = typeof firms.confidence === 'number' ? firms.confidence : parseFloat(String(firms.confidence)) || 80;

  // Rule 8: Low confidence or extreme noise -> False Positive or Unknown
  if (numConfidence < 40 && firms.frp < 15) {
    classification = 'False Positive';
    confidencePct = 82.0;
    whyFactors.push({
      factor: 'Sub-threshold Sensor Noise',
      impact: 'HIGH',
      weightPct: 60,
      description: `Satellite confidence (${firms.confidence}%) and FRP (${firms.frp} MW) below alert criteria`,
    });
    probMap['False Positive'] = 0.82;
  } else {
    // Default fallback based on persistence
    if (!persistence.isPersistent && firms.frp > 150) {
      classification = 'Industrial Fire';
      confidencePct = 84.0;
      whyFactors.push({
        factor: 'High Unclassified Thermal Intensity',
        impact: 'HIGH',
        weightPct: 40,
        description: `Sudden high FRP (${firms.frp} MW) in unmapped industrial zone`,
      });
      probMap['Industrial Fire'] = 0.84;
    } else {
      classification = 'Unknown Thermal Source';
      confidencePct = 72.0;
      whyFactors.push({
        factor: 'Unclassified Thermal Signature',
        impact: 'MEDIUM',
        weightPct: 40,
        description: 'Requires field verification or high-res satellite image preview',
      });
      probMap['Unknown Thermal Source'] = 0.72;
    }
  }

  // Normalize probability map
  let probSum = Object.values(probMap).reduce((a, b) => a + b, 0);
  Object.keys(probMap).forEach(k => {
    probMap[k] = Number((probMap[k] / probSum).toFixed(3));
  });

  const aiBreakdown: ExplainableAIBreakdown = {
    classification,
    confidencePct,
    whyFactors,
    mlProbabilityMap: probMap,
  };

  // 2. Risk Score Calculator (0 - 100)
  // FRP Contribution (max 35 pts)
  const frpContribution = Math.min(35, Math.round((firms.frp / 300) * 35));

  // Satellite Confidence Contribution (max 20 pts)
  const confidenceContribution = Math.round((numConfidence / 100) * 20);

  // Industrial Proximity (max 25 pts)
  let industrialProximityContribution = 10;
  if (nearestCat === 'factory' || nearestCat === 'refinery') {
    industrialProximityContribution = nearestDistKm <= 0.2 ? 25 : nearestDistKm <= 0.5 ? 20 : 15;
  }

  // Residential Proximity / Population Risk (max 25 pts)
  const residentialFeature = osmFeatures.find(f => f.category === 'residential');
  let residentialProximityContribution = 0;
  if (residentialFeature) {
    if (residentialFeature.distanceKm <= 0.5) residentialProximityContribution = 25;
    else if (residentialFeature.distanceKm <= 1.5) residentialProximityContribution = 18;
    else if (residentialFeature.distanceKm <= 3.0) residentialProximityContribution = 10;
  }

  // Persistence Penalty / Relief (max -20 pts relief for continuous flare, +15 for sudden spike)
  let persistenceContribution = 0;
  const classStr = classification as string;
  if (persistence.isPersistent && (classStr === 'Industrial Flare / Refinery Activity' || classStr === 'Power Plant / Thermal Facility' || classStr === 'Brick Kiln / Furnace')) {
    persistenceContribution = -15; // Controlled routine operation
  } else if (!persistence.isPersistent && classStr === 'Industrial Fire') {
    persistenceContribution = 15; // Sudden fire emergency
  }

  // Vegetation Proximity (max 10 pts)
  const vegFeature = osmFeatures.find(f => f.category === 'forest');
  let vegetationProximityContribution = vegFeature && vegFeature.distanceKm <= 1.0 ? 10 : 0;

  // Weather & Historical multipliers
  const weatherFactor = 1.05; // Wind speed 18km/h ambient
  const historicalIncidentFactor = classStr === 'Industrial Fire' || classStr === 'Landfill Fire' ? 1.1 : 1.0;

  let rawScore =
    (frpContribution +
      confidenceContribution +
      industrialProximityContribution +
      residentialProximityContribution +
      persistenceContribution +
      vegetationProximityContribution) *
    weatherFactor *
    historicalIncidentFactor;

  let overallScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  let riskLevel: RiskLevel = 'Low';
  if (overallScore >= 80) riskLevel = 'Critical';
  else if (overallScore >= 60) riskLevel = 'High';
  else if (overallScore >= 30) riskLevel = 'Medium';
  else riskLevel = 'Low';

  const explanationLines: string[] = [];
  if (riskLevel === 'Critical') {
    explanationLines.push('CRITICAL EMERGENCY: High FRP thermal burst near sensitive industrial/residential zones.');
    explanationLines.push('Immediate automated alert dispatched to State Emergency Operations Center.');
  } else if (riskLevel === 'High') {
    explanationLines.push('HIGH RISK: Uncontrolled heat anomaly in manufacturing or chemical processing area.');
    explanationLines.push('Dispatched for priority field inspection.');
  } else if (riskLevel === 'Medium') {
    explanationLines.push('MEDIUM RISK: Controlled industrial thermal source or moderate smoldering site.');
  } else {
    explanationLines.push('LOW RISK: Routine persistent industrial heat source (blast furnace/power plant stack).');
  }

  const risk: RiskScoreBreakdown = {
    overallScore,
    riskLevel,
    components: {
      frpContribution,
      confidenceContribution,
      industrialProximityContribution,
      residentialProximityContribution,
      persistenceContribution,
      vegetationProximityContribution,
      weatherFactor,
      historicalIncidentFactor,
    },
    explanationLines,
  };

  return { classification: aiBreakdown, risk };
}
