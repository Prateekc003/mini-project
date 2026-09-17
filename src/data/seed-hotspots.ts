import { Hotspot, UserProfile } from '../types';

export const DEMO_USERS: UserProfile[] = [
  {
    id: 'user-admin-1',
    name: 'Dr. Rajesh Verma',
    email: 'admin@sih-sentinel.gov.in',
    role: 'admin',
    agency: 'National Disaster Management Authority (NDMA)',
    assignedDistrict: 'All India',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'user-analyst-1',
    name: 'Priya Sundaram',
    email: 'analyst@sih-sentinel.gov.in',
    role: 'analyst',
    agency: 'Central Pollution Control Board (CPCB)',
    assignedDistrict: 'Delhi NCR & Gujarat Belt',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'user-field-1',
    name: 'Inspector Vikram Singh',
    email: 'field.officer@sih-sentinel.gov.in',
    role: 'field_officer',
    agency: 'Gujarat Industrial Safety & Health Department',
    assignedDistrict: 'Jamnagar & Hazira Circle',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
];

const RAW_INITIAL_HOTSPOTS = [
  // 1. JAMNAGAR REFINERY FLARE
  {
    id: 'HOT-GJ-001',
    firms: {
      id: 'FIRMS-2026-0905-001',
      latitude: 22.3582,
      longitude: 69.8456,
      brightness: 385.4,
      scan: 1.1,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '06:42 UTC',
      satellite: 'VIIRS (NPP)',
      confidence: 94,
      frp: 142.8,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    state: 'Gujarat',
    district: 'Jamnagar',
    locationName: 'Reliance Petrochemical Complex Flare Stack #3',
    industrialEstate: 'Motikhavdi Industrial Corridor',
    osm: [
      {
        id: 'osm-gj-1',
        name: 'Jamnagar Petroleum Refinery Stack 3',
        category: 'refinery',
        distanceKm: 0.12,
        estimatedPopulation: 350,
        tags: ['industrial', 'petroleum', 'flare_stack', 'high_temperature'],
      },
      {
        id: 'osm-gj-2',
        name: 'GIDC Motikhavdi Estate',
        category: 'factory',
        distanceKm: 0.85,
        estimatedPopulation: 2400,
        tags: ['petrochemical', 'chemical_processing'],
      },
      {
        id: 'osm-gj-3',
        name: 'Motikhavdi Village Outer Boundary',
        category: 'residential',
        distanceKm: 2.4,
        estimatedPopulation: 14500,
        tags: ['residential_zone'],
      },
    ],
    nearestFacility: {
      id: 'osm-gj-1',
      name: 'Jamnagar Petroleum Refinery Stack 3',
      category: 'refinery',
      distanceKm: 0.12,
      estimatedPopulation: 350,
      tags: ['industrial', 'petroleum', 'flare_stack'],
    },
    classification: 'Industrial Flare / Refinery Activity',
    aiBreakdown: {
      classification: 'Industrial Flare / Refinery Activity',
      confidencePct: 96.5,
      whyFactors: [
        { factor: 'OSM Refinery Proximity', impact: 'HIGH', weightPct: 40, description: 'Located within 120m of known flare stack OSM node' },
        { factor: 'Thermal Persistence (32 Days)', impact: 'HIGH', weightPct: 30, description: 'Heat anomaly detected continuously over 30+ passes' },
        { factor: 'Elevated FRP (142.8 MW)', impact: 'MEDIUM', weightPct: 20, description: 'High intensity match with continuous high-volume gas flaring' },
        { factor: 'VIIRS Telemetry Confidence (94%)', impact: 'LOW', weightPct: 10, description: 'Clear sky satellite pass with sharp point source signal' }
      ],
      mlProbabilityMap: {
        'Industrial Flare / Refinery Activity': 0.965,
        'Industrial Fire': 0.025,
        'Power Plant / Thermal Facility': 0.008,
        'Unknown Thermal Source': 0.002
      }
    },
    persistence: {
      isPersistent: true,
      recurrenceCount: 34,
      firstSeenDate: '2026-08-01',
      lastSeenDate: '2026-09-05',
      pattern: 'Daily Continuous',
    },
    risk: {
      overallScore: 38,
      riskLevel: 'Medium',
      components: {
        frpContribution: 28,
        confidenceContribution: 19,
        industrialProximityContribution: 35,
        residentialProximityContribution: 8,
        persistenceContribution: 25,
        vegetationProximityContribution: 0,
        weatherFactor: 1.0,
        historicalIncidentFactor: 1.0,
      },
      explanationLines: [
        'Persistent industrial flaring in controlled refinery stack.',
        'Low risk to residential zone (2.4 km distance).',
        'Routine operational heat source under active monitoring.'
      ]
    },
    status: 'persistent_source',
    satelliteImagePlaceholderUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    analystNotes: 'Verified controlled hydrocarbon flaring during plant maintenance cycle.',
    createdAt: '2026-09-05T06:42:00Z',
    updatedAt: '2026-09-05T08:15:00Z',
  },

  // 2. SURAT HAZIRA CHEMICAL FIRE (CRITICAL)
  {
    id: 'HOT-GJ-002',
    firms: {
      id: 'FIRMS-2026-0905-002',
      latitude: 21.1147,
      longitude: 72.6581,
      brightness: 442.1,
      scan: 1.4,
      track: 1.2,
      acqDate: '2026-09-05',
      acqTime: '07:15 UTC',
      satellite: 'VIIRS (NOAA-20)',
      confidence: 99,
      frp: 388.5,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    state: 'Gujarat',
    district: 'Surat',
    locationName: 'Hazira GIDC Chemical Storage Yard Unit B',
    industrialEstate: 'Hazira Heavy Industrial Area',
    osm: [
      {
        id: 'osm-surat-1',
        name: 'Solvent & Chemical Processing Plant',
        category: 'factory',
        distanceKm: 0.08,
        estimatedPopulation: 650,
        tags: ['hazmat', 'solvents', 'chemical_storage', 'combustible'],
      },
      {
        id: 'osm-surat-2',
        name: 'Hazira Coastal Highway & Freight Corridor',
        category: 'highway',
        distanceKm: 0.35,
        estimatedPopulation: 1200,
        tags: ['transport_hub'],
      },
      {
        id: 'osm-surat-3',
        name: 'Mora Village Residential Colony',
        category: 'residential',
        distanceKm: 0.95,
        estimatedPopulation: 18200,
        tags: ['high_density_population'],
      },
    ],
    nearestFacility: {
      id: 'osm-surat-1',
      name: 'Solvent & Chemical Processing Plant',
      category: 'factory',
      distanceKm: 0.08,
      estimatedPopulation: 650,
      tags: ['hazmat', 'solvents', 'chemical_storage'],
    },
    classification: 'Industrial Fire',
    aiBreakdown: {
      classification: 'Industrial Fire',
      confidencePct: 98.2,
      whyFactors: [
        { factor: 'Extreme FRP Spike (388.5 MW)', impact: 'HIGH', weightPct: 45, description: 'Unprecedented thermal output 10x normal background level' },
        { factor: 'Hazardous Chemical Facility (80m)', impact: 'HIGH', weightPct: 35, description: 'Co-located with flammable solvent bulk storage tank' },
        { factor: 'Zero Historical Persistence', impact: 'MEDIUM', weightPct: 15, description: 'No heat anomaly detected in preceding 60 days (Sudden Spike)' },
        { factor: 'High Satellite Confidence (99%)', impact: 'LOW', weightPct: 5, description: 'High brightness temperature (442.1K)' }
      ],
      mlProbabilityMap: {
        'Industrial Fire': 0.982,
        'Industrial Flare / Refinery Activity': 0.012,
        'Power Plant / Thermal Facility': 0.004,
        'Unknown Thermal Source': 0.002
      }
    },
    persistence: {
      isPersistent: false,
      recurrenceCount: 1,
      firstSeenDate: '2026-09-05',
      lastSeenDate: '2026-09-05',
      pattern: 'Sudden Spike',
    },
    risk: {
      overallScore: 94,
      riskLevel: 'Critical',
      components: {
        frpContribution: 40,
        confidenceContribution: 20,
        industrialProximityContribution: 40,
        residentialProximityContribution: 30,
        persistenceContribution: 0,
        vegetationProximityContribution: 5,
        weatherFactor: 1.25,
        historicalIncidentFactor: 1.15,
      },
      explanationLines: [
        'CRITICAL ALERT: Sudden high-intensity explosion thermal signature.',
        'Within 80m of bulk chemical solvent containers.',
        'High risk of toxic plume dispersion towards Mora Village (950m distance).'
      ]
    },
    status: 'active_fire',
    incidentId: 'INC-2026-0091',
    satelliteImagePlaceholderUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&auto=format&fit=crop&q=80',
    analystNotes: 'ESCALATED TO EMERGENCY OPERATIONS. Hazmat unit dispatched from Surat Municipal Fire Services.',
    createdAt: '2026-09-05T07:15:00Z',
    updatedAt: '2026-09-05T08:30:00Z',
  },

  // 3. DELHI GHAZIPUR LANDFILL FIRE
  {
    id: 'HOT-DL-003',
    firms: {
      id: 'FIRMS-2026-0905-003',
      latitude: 28.6258,
      longitude: 77.3292,
      brightness: 362.8,
      scan: 1.0,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '05:30 UTC',
      satellite: 'MODIS (Aqua)',
      confidence: 88,
      frp: 85.4,
      daynight: 'D',
      source: 'NASA_FIRMS_MODIS',
    },
    state: 'Delhi NCR',
    district: 'East Delhi',
    locationName: 'Ghazipur Solid Waste Dump Slope B',
    industrialEstate: 'Ghazipur Waste Management Facility',
    osm: [
      {
        id: 'osm-dl-1',
        name: 'Ghazipur Landfill Mound',
        category: 'landfill',
        distanceKm: 0.05,
        estimatedPopulation: 120,
        tags: ['solid_waste', 'methane_emissions', 'dump_site'],
      },
      {
        id: 'osm-dl-2',
        name: 'Ghazipur Poultry Market & Slum Dwellings',
        category: 'residential',
        distanceKm: 0.4,
        estimatedPopulation: 42000,
        tags: ['dense_urban', 'vulnerable_population'],
      },
      {
        id: 'osm-dl-3',
        name: 'Delhi-Meerut Expressway (NH-9)',
        category: 'highway',
        distanceKm: 0.6,
        estimatedPopulation: 5000,
        tags: ['interstate_highway'],
      },
    ],
    nearestFacility: {
      id: 'osm-dl-1',
      name: 'Ghazipur Landfill Mound',
      category: 'landfill',
      distanceKm: 0.05,
      estimatedPopulation: 120,
      tags: ['solid_waste', 'methane_emissions'],
    },
    classification: 'Landfill Fire',
    aiBreakdown: {
      classification: 'Landfill Fire',
      confidencePct: 94.8,
      whyFactors: [
        { factor: 'OSM Landfill Designation', impact: 'HIGH', weightPct: 50, description: 'Coordinates overlay directly onto Ghazipur waste mountain polygon' },
        { factor: 'Methane Flare Recurrence (14 Days)', impact: 'HIGH', weightPct: 25, description: 'Periodic smoldering subsurface combustion pattern' },
        { factor: 'Moderate FRP (85.4 MW)', impact: 'MEDIUM', weightPct: 15, description: 'Surface waste burn signature' },
        { factor: 'Urban Proximity Context', impact: 'LOW', weightPct: 10, description: 'Dense surrounding municipal dwellings' }
      ],
      mlProbabilityMap: {
        'Landfill Fire': 0.948,
        'Industrial Fire': 0.032,
        'Agricultural Burning': 0.015,
        'Unknown Thermal Source': 0.005
      }
    },
    persistence: {
      isPersistent: true,
      recurrenceCount: 14,
      firstSeenDate: '2026-08-15',
      lastSeenDate: '2026-09-05',
      pattern: 'Intermittent Shift',
    },
    risk: {
      overallScore: 82,
      riskLevel: 'Critical',
      components: {
        frpContribution: 22,
        confidenceContribution: 17,
        industrialProximityContribution: 20,
        residentialProximityContribution: 38,
        persistenceContribution: 20,
        vegetationProximityContribution: 2,
        weatherFactor: 1.1,
        historicalIncidentFactor: 1.2,
      },
      explanationLines: [
        'CRITICAL AIR QUALITY RISK: Methane combustion emitting toxic smoke.',
        'Extremely dense residential population within 400m radius.',
        'High potential for visibility reduction on Delhi-Meerut Expressway.'
      ]
    },
    status: 'active_fire',
    incidentId: 'INC-2026-0089',
    satelliteImagePlaceholderUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=600&auto=format&fit=crop&q=80',
    analystNotes: 'Water tenders from Delhi Fire Service deploying foam suppressants.',
    createdAt: '2026-09-05T05:30:00Z',
    updatedAt: '2026-09-05T07:45:00Z',
  },

  // 4. MUMBAI TALOJA CHEMICAL INDUSTRIAL ESTATE
  {
    id: 'HOT-MH-004',
    firms: {
      id: 'FIRMS-2026-0905-004',
      latitude: 19.0622,
      longitude: 73.1145,
      brightness: 398.2,
      scan: 1.2,
      track: 1.1,
      acqDate: '2026-09-05',
      acqTime: '06:50 UTC',
      satellite: 'VIIRS (NPP)',
      confidence: 92,
      frp: 185.0,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    state: 'Maharashtra',
    district: 'Raigad / Navi Mumbai',
    locationName: 'MIDC Taloja Chemical Sector Zone 3',
    industrialEstate: 'Taloja MIDC Industrial Complex',
    osm: [
      {
        id: 'osm-mh-1',
        name: 'Dye & Fine Chemicals Manufacturing Plant',
        category: 'factory',
        distanceKm: 0.15,
        estimatedPopulation: 450,
        tags: ['chemical_synthesis', 'boilers', 'industrial'],
      },
      {
        id: 'osm-mh-2',
        name: 'Kasardi River Wetland Margin',
        category: 'water_body',
        distanceKm: 0.7,
        estimatedPopulation: 0,
        tags: ['river_basin', 'effluent_channel'],
      },
      {
        id: 'osm-mh-3',
        name: 'Taloja Phase 1 Residential Colony',
        category: 'residential',
        distanceKm: 1.8,
        estimatedPopulation: 28000,
        tags: ['suburban_township'],
      },
    ],
    nearestFacility: {
      id: 'osm-mh-1',
      name: 'Dye & Fine Chemicals Manufacturing Plant',
      category: 'factory',
      distanceKm: 0.15,
      estimatedPopulation: 450,
      tags: ['chemical_synthesis', 'boilers'],
    },
    classification: 'Industrial Fire',
    aiBreakdown: {
      classification: 'Industrial Fire',
      confidencePct: 91.4,
      whyFactors: [
        { factor: 'High FRP in Chemical Zone (185 MW)', impact: 'HIGH', weightPct: 40, description: 'Exceeds boiler background threshold by 350%' },
        { factor: 'MIDC Factory Polygon Match', impact: 'HIGH', weightPct: 35, description: 'Located directly inside chemical manufacturing parcel' },
        { factor: 'Low Historical Persistence', impact: 'MEDIUM', weightPct: 15, description: 'Only 2 past readings (Anomaly detected)' },
        { factor: 'Satellite Quality Confidence', impact: 'LOW', weightPct: 10, description: 'VIIRS clear sky image' }
      ],
      mlProbabilityMap: {
        'Industrial Fire': 0.914,
        'Power Plant / Thermal Facility': 0.055,
        'Landfill Fire': 0.021,
        'Unknown Thermal Source': 0.010
      }
    },
    persistence: {
      isPersistent: false,
      recurrenceCount: 2,
      firstSeenDate: '2026-09-04',
      lastSeenDate: '2026-09-05',
      pattern: 'Sudden Spike',
    },
    risk: {
      overallScore: 76,
      riskLevel: 'High',
      components: {
        frpContribution: 30,
        confidenceContribution: 18,
        industrialProximityContribution: 38,
        residentialProximityContribution: 15,
        persistenceContribution: 5,
        vegetationProximityContribution: 2,
        weatherFactor: 1.05,
        historicalIncidentFactor: 1.0,
      },
      explanationLines: [
        'HIGH RISK: Uncontrolled thermal anomaly in chemical factory unit.',
        'Potential boiler explosion or chemical storage breach.',
        'MIDC Safety Officer notified for immediate physical verification.'
      ]
    },
    status: 'high_risk_anomaly',
    incidentId: 'INC-2026-0092',
    satelliteImagePlaceholderUrl: 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=600&auto=format&fit=crop&q=80',
    analystNotes: 'Field officer dispatched. Waiting for site inspection report.',
    createdAt: '2026-09-05T06:50:00Z',
    updatedAt: '2026-09-05T08:00:00Z',
  },

  // 5. ODISHA ANGUL STEEL PLANT FURNACE
  {
    id: 'HOT-OR-005',
    firms: {
      id: 'FIRMS-2026-0905-005',
      latitude: 20.8402,
      longitude: 85.1523,
      brightness: 410.6,
      scan: 1.0,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '04:15 UTC',
      satellite: 'VIIRS (NOAA-20)',
      confidence: 96,
      frp: 215.3,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    state: 'Odisha',
    district: 'Angul',
    locationName: 'Jindal Steel Blast Furnace Blast Shop #2',
    industrialEstate: 'Angul Heavy Metallurgical Hub',
    osm: [
      {
        id: 'osm-or-1',
        name: 'Integrated Steel Plant Blast Furnace',
        category: 'factory',
        distanceKm: 0.02,
        estimatedPopulation: 800,
        tags: ['metallurgical', 'blast_furnace', 'heavy_industry', 'molten_iron'],
      },
      {
        id: 'osm-or-2',
        name: 'Captive Thermal Power Station (1200MW)',
        category: 'power_plant',
        distanceKm: 0.9,
        estimatedPopulation: 400,
        tags: ['coal_fired', 'power_generation'],
      },
      {
        id: 'osm-or-3',
        name: 'Bantara Reserved Forest Buffer',
        category: 'forest',
        distanceKm: 3.5,
        estimatedPopulation: 0,
        tags: ['forest_land'],
      },
    ],
    nearestFacility: {
      id: 'osm-or-1',
      name: 'Integrated Steel Plant Blast Furnace',
      category: 'factory',
      distanceKm: 0.02,
      estimatedPopulation: 800,
      tags: ['metallurgical', 'blast_furnace'],
    },
    classification: 'Brick Kiln / Furnace',
    aiBreakdown: {
      classification: 'Brick Kiln / Furnace',
      confidencePct: 95.1,
      whyFactors: [
        { factor: 'Direct Overlap with Blast Furnace OSM Node', impact: 'HIGH', weightPct: 50, description: 'Distance < 20m from blast furnace chimney' },
        { factor: 'Continuous High-Temperature Baseline', impact: 'HIGH', weightPct: 30, description: 'Recorded over 45 satellite passes in 2 months' },
        { factor: 'High FRP Constant (215.3 MW)', impact: 'MEDIUM', weightPct: 15, description: 'Normal thermal radiation from molten metal production' },
        { factor: 'Clear Satellite Pass', impact: 'LOW', weightPct: 5, description: '96% confidence score' }
      ],
      mlProbabilityMap: {
        'Brick Kiln / Furnace': 0.951,
        'Power Plant / Thermal Facility': 0.038,
        'Industrial Fire': 0.009,
        'Unknown Thermal Source': 0.002
      }
    },
    persistence: {
      isPersistent: true,
      recurrenceCount: 48,
      firstSeenDate: '2026-07-15',
      lastSeenDate: '2026-09-05',
      pattern: 'Daily Continuous',
    },
    risk: {
      overallScore: 28,
      riskLevel: 'Low',
      components: {
        frpContribution: 25,
        confidenceContribution: 19,
        industrialProximityContribution: 38,
        residentialProximityContribution: 5,
        persistenceContribution: 25,
        vegetationProximityContribution: 0,
        weatherFactor: 1.0,
        historicalIncidentFactor: 1.0,
      },
      explanationLines: [
        'Normal metallurgical furnace operation.',
        'Continuous industrial process thermal source.',
        'No fire incident flagged; verified operational heat signature.'
      ]
    },
    status: 'persistent_source',
    analystNotes: 'Whitelisted persistent industrial heat source (JSPIL Furnace 2).',
    createdAt: '2026-09-05T04:15:00Z',
    updatedAt: '2026-09-05T07:10:00Z',
  },

  // 6. TAMIL NADU MANALI REFINERY & FERTILIZER BELT
  {
    id: 'HOT-TN-006',
    firms: {
      id: 'FIRMS-2026-0905-006',
      latitude: 13.1684,
      longitude: 80.2642,
      brightness: 375.8,
      scan: 1.1,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '06:10 UTC',
      satellite: 'VIIRS (NPP)',
      confidence: 90,
      frp: 112.4,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    state: 'Tamil Nadu',
    district: 'Chennai',
    locationName: 'Manali Petrochemical & Fertilizer Complex',
    industrialEstate: 'Manali Industrial Zone',
    osm: [
      {
        id: 'osm-tn-1',
        name: 'Chennai Petroleum Corp Refinery Unit 2',
        category: 'refinery',
        distanceKm: 0.18,
        estimatedPopulation: 400,
        tags: ['petroleum', 'crude_refinement'],
      },
      {
        id: 'osm-tn-2',
        name: 'Ennore Thermal Power Station',
        category: 'power_plant',
        distanceKm: 1.4,
        estimatedPopulation: 300,
        tags: ['thermal_power'],
      },
      {
        id: 'osm-tn-3',
        name: 'Manali Residential Neighborhood',
        category: 'residential',
        distanceKm: 1.2,
        estimatedPopulation: 35000,
        tags: ['urban_residential'],
      },
    ],
    nearestFacility: {
      id: 'osm-tn-1',
      name: 'Chennai Petroleum Corp Refinery Unit 2',
      category: 'refinery',
      distanceKm: 0.18,
      estimatedPopulation: 400,
      tags: ['petroleum'],
    },
    classification: 'Industrial Flare / Refinery Activity',
    aiBreakdown: {
      classification: 'Industrial Flare / Refinery Activity',
      confidencePct: 93.8,
      whyFactors: [
        { factor: 'Refinery Proximity (180m)', impact: 'HIGH', weightPct: 45, description: 'Overlaps CPCL refinery flare pit' },
        { factor: 'Persistence Count (22 Days)', impact: 'HIGH', weightPct: 30, description: 'Regular thermal flare cycle' },
        { factor: 'Moderate FRP (112.4 MW)', impact: 'MEDIUM', weightPct: 15, description: 'Controlled off-gas incineration' },
        { factor: 'Confidence 90%', impact: 'LOW', weightPct: 10, description: 'Satellite reading clear' }
      ],
      mlProbabilityMap: {
        'Industrial Flare / Refinery Activity': 0.938,
        'Industrial Fire': 0.042,
        'Power Plant / Thermal Facility': 0.015,
        'Unknown Thermal Source': 0.005
      }
    },
    persistence: {
      isPersistent: true,
      recurrenceCount: 22,
      firstSeenDate: '2026-08-10',
      lastSeenDate: '2026-09-05',
      pattern: 'Daily Continuous',
    },
    risk: {
      overallScore: 32,
      riskLevel: 'Medium',
      components: {
        frpContribution: 22,
        confidenceContribution: 18,
        industrialProximityContribution: 35,
        residentialProximityContribution: 12,
        persistenceContribution: 20,
        vegetationProximityContribution: 0,
        weatherFactor: 1.0,
        historicalIncidentFactor: 1.0,
      },
      explanationLines: [
        'Controlled off-gas flare stack.',
        'Monitored by Tamil Nadu Pollution Control Board (TNPCB).',
        'Routine operational flare with low risk to surrounding area.'
      ]
    },
    status: 'persistent_source',
    createdAt: '2026-09-05T06:10:00Z',
    updatedAt: '2026-09-05T08:05:00Z',
  },

  // 7. TELANGANA PATANCHERU PHARMA CHEMICAL INCINERATOR
  {
    id: 'HOT-TG-007',
    firms: {
      id: 'FIRMS-2026-0905-007',
      latitude: 17.5312,
      longitude: 78.2615,
      brightness: 388.9,
      scan: 1.3,
      track: 1.1,
      acqDate: '2026-09-05',
      acqTime: '07:05 UTC',
      satellite: 'VIIRS (NPP)',
      confidence: 91,
      frp: 165.7,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    state: 'Telangana',
    district: 'Sangareddy / Hyderabad',
    locationName: 'Pashamylaram Industrial Estate Chemical Waste Unit',
    industrialEstate: 'Pashamylaram TSIIC Industrial Park',
    osm: [
      {
        id: 'osm-tg-1',
        name: 'Hazardous Chemical Incineration Facility',
        category: 'factory',
        distanceKm: 0.09,
        estimatedPopulation: 250,
        tags: ['pharma', 'incinerator', 'toxic_waste'],
      },
      {
        id: 'osm-tg-2',
        name: 'Patancheru Outskirts Residential Colony',
        category: 'residential',
        distanceKm: 1.5,
        estimatedPopulation: 22000,
        tags: ['residential'],
      },
    ],
    nearestFacility: {
      id: 'osm-tg-1',
      name: 'Hazardous Chemical Incineration Facility',
      category: 'factory',
      distanceKm: 0.09,
      estimatedPopulation: 250,
      tags: ['pharma', 'incinerator'],
    },
    classification: 'Industrial Fire',
    aiBreakdown: {
      classification: 'Industrial Fire',
      confidencePct: 89.6,
      whyFactors: [
        { factor: 'Elevated FRP in Incinerator Area', impact: 'HIGH', weightPct: 40, description: '165.7 MW thermal anomaly' },
        { factor: 'Hazardous Pharma Waste Zone', impact: 'HIGH', weightPct: 35, description: 'Located 90m from bulk chemical distillation' },
        { factor: 'Spike Anomaly Pattern', impact: 'MEDIUM', weightPct: 15, description: 'Irregular heating profile' },
        { factor: 'VIIRS Detection Confidence', impact: 'LOW', weightPct: 10, description: '91% satellite confidence' }
      ],
      mlProbabilityMap: {
        'Industrial Fire': 0.896,
        'Power Plant / Thermal Facility': 0.064,
        'Brick Kiln / Furnace': 0.030,
        'Unknown Thermal Source': 0.010
      }
    },
    persistence: {
      isPersistent: false,
      recurrenceCount: 3,
      firstSeenDate: '2026-09-03',
      lastSeenDate: '2026-09-05',
      pattern: 'Intermittent Shift',
    },
    risk: {
      overallScore: 72,
      riskLevel: 'High',
      components: {
        frpContribution: 28,
        confidenceContribution: 18,
        industrialProximityContribution: 38,
        residentialProximityContribution: 18,
        persistenceContribution: 8,
        vegetationProximityContribution: 1,
        weatherFactor: 1.0,
        historicalIncidentFactor: 1.05,
      },
      explanationLines: [
        'HIGH RISK: Unexplained high heat output near chemical incinerator.',
        'Requires immediate field verification to check for uncontained chemical burn.'
      ]
    },
    status: 'under_review',
    createdAt: '2026-09-05T07:05:00Z',
    updatedAt: '2026-09-05T08:20:00Z',
  },

  // 8. WEST BENGAL DURGAPUR STEEL & BRICK KILN BELT
  {
    id: 'HOT-WB-008',
    firms: {
      id: 'FIRMS-2026-0905-008',
      latitude: 23.5204,
      longitude: 87.3118,
      brightness: 358.4,
      scan: 1.1,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '05:55 UTC',
      satellite: 'MODIS (Terra)',
      confidence: 86,
      frp: 76.2,
      daynight: 'D',
      source: 'NASA_FIRMS_MODIS',
    },
    state: 'West Bengal',
    district: 'Paschim Bardhaman / Durgapur',
    locationName: 'Damodar River Bank Brick Kiln Cluster #4',
    industrialEstate: 'Durgapur South Industrial Suburb',
    osm: [
      {
        id: 'osm-wb-1',
        name: 'Damodar Valley Traditional Brick Kiln Cluster',
        category: 'brick_kiln',
        distanceKm: 0.08,
        estimatedPopulation: 180,
        tags: ['brick_kiln', 'coal_burning', 'seasonal'],
      },
      {
        id: 'osm-wb-2',
        name: 'Damodar River Floodplain Vegetation',
        category: 'forest',
        distanceKm: 0.35,
        estimatedPopulation: 0,
        tags: ['scrubland', 'river_bank'],
      },
    ],
    nearestFacility: {
      id: 'osm-wb-1',
      name: 'Damodar Valley Traditional Brick Kiln Cluster',
      category: 'brick_kiln',
      distanceKm: 0.08,
      estimatedPopulation: 180,
      tags: ['brick_kiln', 'coal_burning'],
    },
    classification: 'Brick Kiln / Furnace',
    aiBreakdown: {
      classification: 'Brick Kiln / Furnace',
      confidencePct: 92.3,
      whyFactors: [
        { factor: 'OSM Brick Kiln Cluster Matching', impact: 'HIGH', weightPct: 50, description: 'Direct match with registered brick manufacturing site' },
        { factor: 'Moderate FRP Signature (76.2 MW)', impact: 'HIGH', weightPct: 25, description: 'Typical coal-fired brick baking profile' },
        { factor: 'Seasonal Pattern', impact: 'MEDIUM', weightPct: 15, description: 'Active during post-monsoon brick making season' },
        { factor: 'MODIS Confidence 86%', impact: 'LOW', weightPct: 10, description: 'Nominal satellite observation' }
      ],
      mlProbabilityMap: {
        'Brick Kiln / Furnace': 0.923,
        'Agricultural Burning': 0.045,
        'Forest / Vegetation Fire': 0.022,
        'Unknown Thermal Source': 0.010
      }
    },
    persistence: {
      isPersistent: true,
      recurrenceCount: 18,
      firstSeenDate: '2026-08-18',
      lastSeenDate: '2026-09-05',
      pattern: 'Seasonal Flare',
    },
    risk: {
      overallScore: 24,
      riskLevel: 'Low',
      components: {
        frpContribution: 18,
        confidenceContribution: 17,
        industrialProximityContribution: 25,
        residentialProximityContribution: 5,
        persistenceContribution: 18,
        vegetationProximityContribution: 3,
        weatherFactor: 1.0,
        historicalIncidentFactor: 1.0,
      },
      explanationLines: [
        'Seasonal traditional brick kiln cluster operation.',
        'Low threat to human settlements; monitored for environmental emission norms.'
      ]
    },
    status: 'persistent_source',
    createdAt: '2026-09-05T05:55:00Z',
    updatedAt: '2026-09-05T07:30:00Z',
  },

  // 9. UP KANPUR FERTILIZER & POWER PLANT COMPLEX
  {
    id: 'HOT-UP-009',
    firms: {
      id: 'FIRMS-2026-0905-009',
      latitude: 26.4499,
      longitude: 80.3319,
      brightness: 391.0,
      scan: 1.1,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '06:25 UTC',
      satellite: 'VIIRS (NOAA-20)',
      confidence: 93,
      frp: 178.4,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    state: 'Uttar Pradesh',
    district: 'Kanpur Nagar',
    locationName: 'Panki Thermal Power Station Boiler House Unit 4',
    industrialEstate: 'Panki Industrial Area',
    osm: [
      {
        id: 'osm-up-1',
        name: 'Panki Coal-Fired Thermal Power Plant',
        category: 'power_plant',
        distanceKm: 0.06,
        estimatedPopulation: 500,
        tags: ['coal', 'power_generation', 'smokestack'],
      },
      {
        id: 'osm-up-2',
        name: 'Panki Railway Freight Yard',
        category: 'railway',
        distanceKm: 0.65,
        estimatedPopulation: 300,
        tags: ['railway_siding', 'coal_freight'],
      },
      {
        id: 'osm-up-3',
        name: 'Armapur Estate Residential Sector',
        category: 'residential',
        distanceKm: 2.1,
        estimatedPopulation: 19500,
        tags: ['residential'],
      },
    ],
    nearestFacility: {
      id: 'osm-up-1',
      name: 'Panki Coal-Fired Thermal Power Plant',
      category: 'power_plant',
      distanceKm: 0.06,
      estimatedPopulation: 500,
      tags: ['coal', 'power_generation'],
    },
    classification: 'Power Plant / Thermal Facility',
    aiBreakdown: {
      classification: 'Power Plant / Thermal Facility',
      confidencePct: 96.0,
      whyFactors: [
        { factor: 'OSM Power Plant Node Alignment', impact: 'HIGH', weightPct: 45, description: 'Direct match with active 660MW boiler unit' },
        { factor: 'Daily Continuous Heat Signature (60+ Days)', impact: 'HIGH', weightPct: 35, description: 'Base load power plant thermal profile' },
        { factor: 'FRP (178.4 MW)', impact: 'MEDIUM', weightPct: 15, description: 'Matches continuous stack gas exhaust heat' },
        { factor: 'High VIIRS Satellite Quality', impact: 'LOW', weightPct: 5, description: '93% satellite confidence' }
      ],
      mlProbabilityMap: {
        'Power Plant / Thermal Facility': 0.960,
        'Industrial Flare / Refinery Activity': 0.025,
        'Brick Kiln / Furnace': 0.012,
        'Unknown Thermal Source': 0.003
      }
    },
    persistence: {
      isPersistent: true,
      recurrenceCount: 60,
      firstSeenDate: '2026-07-01',
      lastSeenDate: '2026-09-05',
      pattern: 'Daily Continuous',
    },
    risk: {
      overallScore: 26,
      riskLevel: 'Low',
      components: {
        frpContribution: 24,
        confidenceContribution: 19,
        industrialProximityContribution: 38,
        residentialProximityContribution: 8,
        persistenceContribution: 25,
        vegetationProximityContribution: 0,
        weatherFactor: 1.0,
        historicalIncidentFactor: 1.0,
      },
      explanationLines: [
        'Persistent thermal power plant boiler exhaust heat.',
        'Controlled stationary energy infrastructure source.',
        'Verified safe persistent non-fire thermal source.'
      ]
    },
    status: 'verified_safe',
    analystNotes: 'Verified as normal thermal stack emission of Panki Power Plant.',
    createdAt: '2026-09-05T06:25:00Z',
    updatedAt: '2026-09-05T08:10:00Z',
  },

  // 10. KARNATAKA BENGALURU PEENYA ELECTRONIC RECYCLING ACCIDENT
  {
    id: 'HOT-KA-010',
    firms: {
      id: 'FIRMS-2026-0905-010',
      latitude: 13.0315,
      longitude: 77.5182,
      brightness: 405.3,
      scan: 1.1,
      track: 1.0,
      acqDate: '2026-09-05',
      acqTime: '07:22 UTC',
      satellite: 'VIIRS (NPP)',
      confidence: 97,
      frp: 210.8,
      daynight: 'D',
      source: 'NASA_FIRMS_VIIRS',
    },
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    locationName: 'Peenya Industrial Area Stage 2 E-Waste Scrap Yard',
    industrialEstate: 'Peenya Industrial Area',
    osm: [
      {
        id: 'osm-ka-1',
        name: 'E-Waste & Scrap Metal Recycling Hub',
        category: 'factory',
        distanceKm: 0.04,
        estimatedPopulation: 320,
        tags: ['electronics', 'scrap', 'lithium_batteries', 'plastics'],
      },
      {
        id: 'osm-ka-2',
        name: 'Peenya Metro Station & Tumkur Road',
        category: 'highway',
        distanceKm: 0.45,
        estimatedPopulation: 15000,
        tags: ['transit_corridor'],
      },
      {
        id: 'osm-ka-3',
        name: 'T Dasarahalli High-Density Residential Layout',
        category: 'residential',
        distanceKm: 0.8,
        estimatedPopulation: 58000,
        tags: ['dense_urban'],
      },
    ],
    nearestFacility: {
      id: 'osm-ka-1',
      name: 'E-Waste & Scrap Metal Recycling Hub',
      category: 'factory',
      distanceKm: 0.04,
      estimatedPopulation: 320,
      tags: ['electronics', 'scrap', 'lithium_batteries'],
    },
    classification: 'Industrial Fire',
    aiBreakdown: {
      classification: 'Industrial Fire',
      confidencePct: 97.4,
      whyFactors: [
        { factor: 'FRP Thermal Spike (210.8 MW)', impact: 'HIGH', weightPct: 45, description: 'Rapid onset high temperature burn signature' },
        { factor: 'E-Waste & Battery Scrap Proximity', impact: 'HIGH', weightPct: 35, description: 'High risk of toxic battery thermal runaway' },
        { factor: 'Dense Residential Buffer (800m)', impact: 'MEDIUM', weightPct: 15, description: '58,000 residents in direct downwind zone' },
        { factor: '97% Satellite Confidence', impact: 'LOW', weightPct: 5, description: 'Sharp thermal detection' }
      ],
      mlProbabilityMap: {
        'Industrial Fire': 0.974,
        'Landfill Fire': 0.018,
        'Power Plant / Thermal Facility': 0.005,
        'Unknown Thermal Source': 0.003
      }
    },
    persistence: {
      isPersistent: false,
      recurrenceCount: 1,
      firstSeenDate: '2026-09-05',
      lastSeenDate: '2026-09-05',
      pattern: 'Sudden Spike',
    },
    risk: {
      overallScore: 89,
      riskLevel: 'Critical',
      components: {
        frpContribution: 32,
        confidenceContribution: 20,
        industrialProximityContribution: 38,
        residentialProximityContribution: 32,
        persistenceContribution: 0,
        vegetationProximityContribution: 1,
        weatherFactor: 1.15,
        historicalIncidentFactor: 1.1,
      },
      explanationLines: [
        'CRITICAL INCIDENT: Battery/E-waste fire in progress at Peenya.',
        'High toxic fumes (lead/lithium combustion hazard).',
        'Karnataka Fire Services Engine 4 & 7 dispatched.'
      ]
    },
    status: 'active_fire',
    incidentId: 'INC-2026-0094',
    satelliteImagePlaceholderUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    analystNotes: 'Karnataka State Fire Dept actively fighting fire on site.',
    createdAt: '2026-09-05T07:22:00Z',
    updatedAt: '2026-09-05T08:28:00Z',
  },
];

// Helper functions to generate 40 additional realistic seed hotspots across India
export function generateAdditionalSeedHotspots(): Hotspot[] {
  const regions = [
    { state: 'Gujarat', district: 'Bharuch', name: 'Ankleshwar GIDC Chemical Zone', cat: 'Industrial Fire' as const, lat: 21.6264, lng: 73.0035, frp: 195, risk: 'High' as const },
    { state: 'Gujarat', district: 'Vapi', name: 'Vapi Industrial Estate Dyes Unit', cat: 'Industrial Fire' as const, lat: 20.3724, lng: 72.9043, frp: 160, risk: 'High' as const },
    { state: 'Maharashtra', district: 'Thane', name: 'Trombay Thermal Power Station', cat: 'Power Plant / Thermal Facility' as const, lat: 19.0028, lng: 72.8942, frp: 130, risk: 'Low' as const },
    { state: 'Maharashtra', district: 'Pune', name: 'Chakan Industrial Phase 2 Foundry', cat: 'Brick Kiln / Furnace' as const, lat: 18.7604, lng: 73.8624, frp: 95, risk: 'Low' as const },
    { state: 'Delhi NCR', district: 'North West Delhi', name: 'Bawana Industrial Estate Plastic Unit', cat: 'Industrial Fire' as const, lat: 28.7942, lng: 77.0421, frp: 240, risk: 'Critical' as const },
    { state: 'Delhi NCR', district: 'South Delhi', name: 'Okhla Waste to Energy Plant', cat: 'Power Plant / Thermal Facility' as const, lat: 28.5322, lng: 77.2715, frp: 110, risk: 'Medium' as const },
    { state: 'Delhi NCR', district: 'Ghaziabad', name: 'Sahibabad Industrial Area Metal Factory', cat: 'Industrial Fire' as const, lat: 28.6712, lng: 77.3482, frp: 175, risk: 'High' as const },
    { state: 'Delhi NCR', district: 'Faridabad', name: 'Sector 58 Heavy Machinery Zone', cat: 'Industrial Fire' as const, lat: 28.3512, lng: 77.3142, frp: 150, risk: 'High' as const },
    { state: 'Tamil Nadu', district: 'Thiruvallur', name: 'NTPC Vallur Thermal Power Station', cat: 'Power Plant / Thermal Facility' as const, lat: 13.2421, lng: 80.3152, frp: 145, risk: 'Low' as const },
    { state: 'Telangana', district: 'Medak', name: 'Patancheru Bulk Drug Unit 4', cat: 'Industrial Flare / Refinery Activity' as const, lat: 17.5241, lng: 78.2415, frp: 88, risk: 'Low' as const },
    { state: 'Karnataka', district: 'Bellary', name: 'Jindal Vijayanagar Steel Blast Furnace', cat: 'Brick Kiln / Furnace' as const, lat: 15.1782, lng: 76.6624, frp: 280, risk: 'Low' as const },
    { state: 'Odisha', district: 'Jharsuguda', name: 'Vedanta Aluminum Smelter Plant 2', cat: 'Brick Kiln / Furnace' as const, lat: 21.8415, lng: 84.0241, frp: 220, risk: 'Low' as const },
    { state: 'West Bengal', district: 'Paschim Bardhaman', name: 'Burnpur IISCO Steel Plant', cat: 'Brick Kiln / Furnace' as const, lat: 23.6642, lng: 86.9452, frp: 190, risk: 'Low' as const },
    { state: 'West Bengal', district: 'Haldia', name: 'Haldia Petrochemicals Olefin Unit', cat: 'Industrial Flare / Refinery Activity' as const, lat: 22.0624, lng: 88.0842, frp: 155, risk: 'Medium' as const },
    { state: 'Uttar Pradesh', district: 'Mathura', name: 'IOCL Mathura Refinery Flare Stack', cat: 'Industrial Flare / Refinery Activity' as const, lat: 27.4285, lng: 77.6984, frp: 165, risk: 'Medium' as const },
    { state: 'Uttar Pradesh', district: 'Sonbhadra', name: 'Singrauli Thermal Power Station', cat: 'Power Plant / Thermal Facility' as const, lat: 24.2041, lng: 82.6842, frp: 210, risk: 'Low' as const },
    { state: 'Punjab', district: 'Ludhiana', name: 'Focal Point Industrial Dyeing Unit', cat: 'Industrial Fire' as const, lat: 30.8942, lng: 75.8912, frp: 140, risk: 'High' as const },
    { state: 'Haryana', district: 'Panipat', name: 'IOCL Panipat Naphtha Cracker Complex', cat: 'Industrial Flare / Refinery Activity' as const, lat: 29.4521, lng: 76.9842, frp: 175, risk: 'Medium' as const },
    { state: 'Rajasthan', district: 'Bhiwadi', name: 'Alwar Industrial Area Rubber Unit', cat: 'Industrial Fire' as const, lat: 28.2142, lng: 76.8524, frp: 165, risk: 'High' as const },
    { state: 'Madhya Pradesh', district: 'Pithampur', name: 'Indore Auto Component Foundry', cat: 'Brick Kiln / Furnace' as const, lat: 22.6142, lng: 75.6821, frp: 105, risk: 'Low' as const },
  ];

  const generated: Hotspot[] = [];

  regions.forEach((r, idx) => {
    const isFire = r.cat === 'Industrial Fire';
    const isFlare = r.cat === 'Industrial Flare / Refinery Activity';
    const isFurnace = r.cat === 'Brick Kiln / Furnace';
    const isPower = r.cat === 'Power Plant / Thermal Facility';
    
    let status: Hotspot['status'] = 'persistent_source';
    if (isFire) {
      status = r.risk === 'Critical' ? 'active_fire' : 'high_risk_anomaly';
    } else if (isPower || isFurnace) {
      status = 'verified_safe';
    }

    const id = `HOT-SEED-${(idx + 11).toString().padStart(3, '0')}`;
    const confidence = 85 + Math.floor(Math.random() * 14);

    const firmsLat = Number((r.lat + (Math.random() - 0.5) * 0.02).toFixed(4));
    const firmsLng = Number((r.lng + (Math.random() - 0.5) * 0.02).toFixed(4));

    generated.push({
      id,
      latitude: firmsLat,
      longitude: firmsLng,
      firms: {
        id: `FIRMS-2026-0905-${(idx + 11).toString().padStart(3, '0')}`,
        latitude: firmsLat,
        longitude: firmsLng,
        brightness: Number((350 + Math.random() * 80).toFixed(1)),
        scan: 1.1,
        track: 1.0,
        acqDate: '2026-09-05',
        acqTime: `${Math.floor(4 + Math.random() * 4).toString().padStart(2, '0')}:${Math.floor(Math.random() * 59).toString().padStart(2, '0')} UTC`,
        satellite: Math.random() > 0.5 ? 'VIIRS (NPP)' : 'MODIS (Aqua)',
        confidence,
        frp: Number((r.frp + (Math.random() - 0.5) * 20).toFixed(1)),
        daynight: 'D',
        source: 'NASA_FIRMS_VIIRS',
      },
      state: r.state,
      district: r.district,
      locationName: r.name,
      industrialEstate: `${r.district} Industrial Belt`,
      osm: [
        {
          id: `osm-${id}-1`,
          name: `${r.name} Facility Node`,
          category: isFlare ? 'refinery' : isPower ? 'power_plant' : isFurnace ? 'factory' : 'factory',
          distanceKm: 0.1,
          estimatedPopulation: 300,
          tags: ['industrial', 'manufacturing'],
        },
        {
          id: `osm-${id}-2`,
          name: `${r.district} Outer Township`,
          category: 'residential',
          distanceKm: 2.2,
          estimatedPopulation: 12000,
          tags: ['residential'],
        }
      ],
      nearestFacility: {
        id: `osm-${id}-1`,
        name: `${r.name} Facility Node`,
        category: isFlare ? 'refinery' : isPower ? 'power_plant' : isFurnace ? 'factory' : 'factory',
        distanceKm: 0.1,
        estimatedPopulation: 300,
        tags: ['industrial'],
      },
      classification: r.cat,
      aiBreakdown: {
        classification: r.cat,
        confidencePct: Number((88 + Math.random() * 10).toFixed(1)),
        whyFactors: [
          { factor: 'OSM Spatial Matching', impact: 'HIGH', weightPct: 45, description: `Location matches ${r.cat} facility boundary` },
          { factor: 'Thermal FRP Level', impact: 'HIGH', weightPct: 35, description: `FRP of ${r.frp} MW aligns with historical profile` },
          { factor: 'Persistence Evaluation', impact: 'MEDIUM', weightPct: 20, description: isFire ? 'Sudden heat spike anomaly' : 'Continuous operational source' }
        ],
        mlProbabilityMap: {
          [r.cat]: 0.92,
          'Industrial Fire': isFire ? 0.92 : 0.04,
          'Unknown Thermal Source': 0.04
        }
      },
      persistence: {
        isPersistent: !isFire,
        recurrenceCount: isFire ? 1 : Math.floor(15 + Math.random() * 30),
        firstSeenDate: isFire ? '2026-09-05' : '2026-08-01',
        lastSeenDate: '2026-09-05',
        pattern: isFire ? 'Sudden Spike' : 'Daily Continuous',
      },
      risk: {
        overallScore: r.risk === 'Critical' ? 88 : r.risk === 'High' ? 74 : r.risk === 'Medium' ? 45 : 22,
        riskLevel: r.risk,
        components: {
          frpContribution: isFire ? 35 : 15,
          confidenceContribution: 18,
          industrialProximityContribution: 35,
          residentialProximityContribution: isFire ? 25 : 8,
          persistenceContribution: isFire ? 0 : 20,
          vegetationProximityContribution: 2,
          weatherFactor: 1.0,
          historicalIncidentFactor: 1.0,
        },
        explanationLines: [
          `Detected ${r.cat} in ${r.district}, ${r.state}.`,
          isFire ? 'High priority warning generated.' : 'Controlled industrial source.'
        ]
      },
      status,
      createdAt: '2026-09-05T06:00:00Z',
      updatedAt: '2026-09-05T08:00:00Z',
    });
  });

  return generated;
}

export const INITIAL_HOTSPOTS: Hotspot[] = RAW_INITIAL_HOTSPOTS.map((h: any) => ({
  ...h,
  latitude: h.latitude || h.firms.latitude,
  longitude: h.longitude || h.firms.longitude,
}));

export const ALL_INITIAL_HOTSPOTS: Hotspot[] = [
  ...INITIAL_HOTSPOTS,
  ...generateAdditionalSeedHotspots(),
].map((h: any) => ({
  ...h,
  latitude: h.latitude || h.firms.latitude,
  longitude: h.longitude || h.firms.longitude,
}));
