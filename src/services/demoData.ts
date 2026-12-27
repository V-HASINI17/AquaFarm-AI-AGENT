import type {
  ActivityLog,
  AiErrorReport,
  AnalysisResult,
  CalendarTask,
  DailyLog,
  ExpertContact,
  GovScheme,
  Laboratory,
  LaboratoryHistoryRecord,
  LaboratoryReport,
  Language,
  MarketPrice,
  Pond,
  ReferenceRange,
  User,
  WaterReport,
} from '../../shared/types';

export type DemoUserAccount = User;

export const DEMO_USERS: DemoUserAccount[] = [
  {
    id: 'demo_farmer_1',
    name: 'రామారావు / Rama Rao',
    mobile: '9876543210',
    role: 'farmer',
    preferredLanguage: 'te',
    state: 'Andhra Pradesh',
    district: 'West Godavari',
    locality: 'Bhimavaram',
    location: 'Bhimavaram, West Godavari',
    createdAt: '2026-10-01T08:00:00.000Z',
  },
  {
    id: 'demo_admin_1',
    name: 'అడ్మిన్ / AquaFarm Admin',
    mobile: '9000000001',
    role: 'admin',
    preferredLanguage: 'te',
    state: 'Andhra Pradesh',
    district: 'NTR',
    locality: 'Vijayawada',
    location: 'Vijayawada, NTR',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
];

export const DEMO_PONDS: Pond[] = [
  {
    id: 'pond_shrimp_1',
    farmerId: 'demo_farmer_1',
    name: 'రొయ్యల చెరువు - 1',
    species: 'shrimp',
    variety: 'Vannamei (వనామీ)',
    areaAcres: 2.5,
    stockingDate: '2026-10-15',
    initialStockingQty: 180000,
    farmingStage: 'grow_out',
    notes: 'Vannamei culture pond.',
    createdAt: '2026-10-15T06:00:00.000Z',
    updatedAt: '2026-12-18T10:30:00.000Z',
  },
  {
    id: 'pond_fish_1',
    farmerId: 'demo_farmer_1',
    name: 'చేపల చెరువు - 1',
    species: 'fish',
    variety: 'Rohu (రోహు)',
    areaAcres: 3.0,
    stockingDate: '2026-09-20',
    initialStockingQty: 9500,
    farmingStage: 'mid_culture',
    notes: 'Freshwater Rohu culture pond.',
    createdAt: '2026-09-20T06:00:00.000Z',
    updatedAt: '2026-12-16T09:15:00.000Z',
  },
];

export const DEMO_REPORTS: WaterReport[] = [
  {
    id: 'rep_shrimp_2',
    pondId: 'pond_shrimp_1',
    farmerId: 'demo_farmer_1',
    testingDate: '2026-12-18',
    labName: 'గోదావరి ఆక్వా టెస్టింగ్ ల్యాబ్',
    reportRef: 'WR-SH-002',
    extractionMethod: 'manual_entry',
    confirmed: true,
    createdAt: '2026-12-18T10:30:00.000Z',
    measurements: {
      ph: { value: 8.6, unit: 'pH', confidence: 'high' },
      dissolvedOxygen: { value: 3.8, unit: 'mg/L', confidence: 'high' },
      ammonia: { value: 0.45, unit: 'mg/L', confidence: 'high' },
      nitrite: { value: 0.2, unit: 'mg/L', confidence: 'high' },
      alkalinity: { value: 135, unit: 'mg/L', confidence: 'high' },
      hardness: { value: 260, unit: 'mg/L', confidence: 'high' },
      salinity: { value: 18, unit: 'ppt', confidence: 'high' },
      temperature: { value: 29.5, unit: '°C', confidence: 'high' },
    },
  },
  {
    id: 'rep_shrimp_1',
    pondId: 'pond_shrimp_1',
    farmerId: 'demo_farmer_1',
    testingDate: '2026-12-08',
    labName: 'గోదావరి ఆక్వా టెస్టింగ్ ల్యాబ్',
    reportRef: 'WR-SH-001',
    extractionMethod: 'manual_entry',
    confirmed: true,
    createdAt: '2026-12-08T10:00:00.000Z',
    measurements: {
      ph: { value: 8.0, unit: 'pH', confidence: 'high' },
      dissolvedOxygen: { value: 5.4, unit: 'mg/L', confidence: 'high' },
      ammonia: { value: 0.12, unit: 'mg/L', confidence: 'high' },
      nitrite: { value: 0.1, unit: 'mg/L', confidence: 'high' },
      alkalinity: { value: 140, unit: 'mg/L', confidence: 'high' },
      hardness: { value: 280, unit: 'mg/L', confidence: 'high' },
      salinity: { value: 17, unit: 'ppt', confidence: 'high' },
      temperature: { value: 28.8, unit: '°C', confidence: 'high' },
    },
  },
  {
    id: 'rep_fish_1',
    pondId: 'pond_fish_1',
    farmerId: 'demo_farmer_1',
    testingDate: '2026-12-16',
    labName: 'గోదావరి ఆక్వా టెస్టింగ్ ల్యాబ్',
    reportRef: 'WR-FI-001',
    extractionMethod: 'manual_entry',
    confirmed: true,
    createdAt: '2026-12-16T09:15:00.000Z',
    measurements: {
      ph: { value: 7.6, unit: 'pH', confidence: 'high' },
      dissolvedOxygen: { value: 5.8, unit: 'mg/L', confidence: 'high' },
      ammonia: { value: 0.08, unit: 'mg/L', confidence: 'high' },
      nitrite: { value: 0.05, unit: 'mg/L', confidence: 'high' },
      alkalinity: { value: 120, unit: 'mg/L', confidence: 'high' },
      hardness: { value: 130, unit: 'mg/L', confidence: 'high' },
      salinity: { value: 0.4, unit: 'ppt', confidence: 'high' },
      temperature: { value: 27.9, unit: '°C', confidence: 'high' },
    },
  },
];

export const DEMO_REFERENCES: ReferenceRange[] = [
  // Shrimp ranges (separate from Fish)
  { species: 'shrimp', parameter: 'ph', labelEn: 'pH', labelTe: 'pH', expectedUnit: 'pH', minSafe: 7.5, maxSafe: 8.5, minCaution: 7.2, maxCaution: 8.8, source: 'Aquaculture Water Quality Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'shrimp', parameter: 'dissolvedOxygen', labelEn: 'Dissolved Oxygen', labelTe: 'కరిగిన ఆక్సిజన్ (DO)', expectedUnit: 'mg/L', minSafe: 4.5, maxSafe: 8.0, minCaution: 3.7, maxCaution: 9.0, source: 'Aquaculture Water Quality Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'shrimp', parameter: 'ammonia', labelEn: 'Ammonia', labelTe: 'అమ్మోనియా', expectedUnit: 'mg/L', minSafe: 0.0, maxSafe: 0.25, minCaution: 0.0, maxCaution: 0.5, source: 'Aquaculture Water Quality Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'shrimp', parameter: 'nitrite', labelEn: 'Nitrite', labelTe: 'నైట్రైట్', expectedUnit: 'mg/L', minSafe: 0.0, maxSafe: 0.5, minCaution: 0.0, maxCaution: 0.8, source: 'Aquaculture Water Quality Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'shrimp', parameter: 'alkalinity', labelEn: 'Alkalinity', labelTe: 'ఆల్కలీనిటీ', expectedUnit: 'mg/L', minSafe: 100, maxSafe: 180, minCaution: 75, maxCaution: 210, source: 'Aquaculture Water Quality Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'shrimp', parameter: 'hardness', labelEn: 'Total Hardness', labelTe: 'మొత్తం కాఠిన్యత (Hardness)', expectedUnit: 'mg/L', minSafe: 150, maxSafe: 400, minCaution: 100, maxCaution: 500, source: 'Aquaculture Water Quality Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'shrimp', parameter: 'salinity', labelEn: 'Salinity', labelTe: 'లవణీయత', expectedUnit: 'ppt', minSafe: 10, maxSafe: 30, minCaution: 5, maxCaution: 35, source: 'Aquaculture Water Quality Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'shrimp', parameter: 'temperature', labelEn: 'Temperature', labelTe: 'ఉష్ణోగ్రత', expectedUnit: '°C', minSafe: 26, maxSafe: 32, minCaution: 24, maxCaution: 34, source: 'Aquaculture Water Quality Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  // Fish ranges (separate from Shrimp)
  { species: 'fish', parameter: 'ph', labelEn: 'pH', labelTe: 'pH', expectedUnit: 'pH', minSafe: 6.8, maxSafe: 8.2, minCaution: 6.4, maxCaution: 8.6, source: 'Freshwater Fish Reference Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'fish', parameter: 'dissolvedOxygen', labelEn: 'Dissolved Oxygen', labelTe: 'కరిగిన ఆక్సిజన్ (DO)', expectedUnit: 'mg/L', minSafe: 4.5, maxSafe: 9.0, minCaution: 3.5, maxCaution: 10.0, source: 'Freshwater Fish Reference Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'fish', parameter: 'ammonia', labelEn: 'Ammonia', labelTe: 'అమ్మోనియా', expectedUnit: 'mg/L', minSafe: 0.0, maxSafe: 0.2, minCaution: 0.0, maxCaution: 0.4, source: 'Freshwater Fish Reference Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'fish', parameter: 'nitrite', labelEn: 'Nitrite', labelTe: 'నైట్రైట్', expectedUnit: 'mg/L', minSafe: 0.0, maxSafe: 0.25, minCaution: 0.0, maxCaution: 0.5, source: 'Freshwater Fish Reference Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'fish', parameter: 'alkalinity', labelEn: 'Alkalinity', labelTe: 'ఆల్కలీనిటీ', expectedUnit: 'mg/L', minSafe: 60, maxSafe: 180, minCaution: 40, maxCaution: 210, source: 'Freshwater Fish Reference Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'fish', parameter: 'hardness', labelEn: 'Total Hardness', labelTe: 'మొత్తం కాఠిన్యత (Hardness)', expectedUnit: 'mg/L', minSafe: 75, maxSafe: 200, minCaution: 50, maxCaution: 300, source: 'Freshwater Fish Reference Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'fish', parameter: 'salinity', labelEn: 'Salinity', labelTe: 'లవణీయత', expectedUnit: 'ppt', minSafe: 0, maxSafe: 3, minCaution: 0, maxCaution: 5, source: 'Freshwater Fish Reference Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
  { species: 'fish', parameter: 'temperature', labelEn: 'Temperature', labelTe: 'ఉష్ణోగ్రత', expectedUnit: '°C', minSafe: 24, maxSafe: 32, minCaution: 22, maxCaution: 34, source: 'Freshwater Fish Reference Guide', approvedBy: 'Fisheries Reference', isDemo: false, updatedAt: '2026-12-01' },
];

export const DEMO_DAILY_LOGS: DailyLog[] = [
  {
    id: 'log_1',
    pondId: 'pond_shrimp_1',
    farmerId: 'demo_farmer_1',
    date: '2026-12-19',
    feedQuantityKg: 42,
    feedingFrequency: 4,
    feedingResponse: 'moderate',
    mortalityCount: 12,
    waterAppearance: 'dark_green',
    avgBodyWeightGrams: 16.4,
    aeratorHours: 16,
    waterExchangePct: 15,
    observations: 'సాయంత్రం మేత తక్కువగా తీసుకున్నాయి.',
    entryMethod: 'manual',
    createdAt: '2026-12-19T18:00:00.000Z',
  },
  {
    id: 'log_2',
    pondId: 'pond_shrimp_1',
    farmerId: 'demo_farmer_1',
    date: '2026-12-18',
    feedQuantityKg: 48,
    feedingFrequency: 4,
    feedingResponse: 'good',
    mortalityCount: 4,
    waterAppearance: 'light_green',
    avgBodyWeightGrams: 15.9,
    aeratorHours: 14,
    waterExchangePct: 10,
    observations: 'ఉదయం ఏరేటర్లు సరిగ్గా పనిచేశాయి.',
    entryMethod: 'manual',
    createdAt: '2026-12-18T18:00:00.000Z',
  },
  {
    id: 'log_3',
    pondId: 'pond_fish_1',
    farmerId: 'demo_farmer_1',
    date: '2026-12-19',
    feedQuantityKg: 55,
    feedingFrequency: 2,
    feedingResponse: 'good',
    mortalityCount: 0,
    waterAppearance: 'light_green',
    avgBodyWeightGrams: 640,
    aeratorHours: 6,
    waterExchangePct: 5,
    observations: 'చేపలు చురుకుగా ఉన్నాయి.',
    entryMethod: 'manual',
    createdAt: '2026-12-19T17:00:00.000Z',
  },
];

export const DEMO_CALENDAR_TASKS: CalendarTask[] = [
  {
    id: 'cal_1',
    farmerId: 'demo_farmer_1',
    pondId: 'pond_shrimp_1',
    title: 'నీటి పరీక్ష మళ్లీ చేయించాలి',
    dueDate: '2026-12-22',
    type: 'water_test',
    completed: false,
    notes: 'Collect sample in the morning before feeding.',
    createdAt: '2026-12-19T08:00:00.000Z',
  },
  {
    id: 'cal_2',
    farmerId: 'demo_farmer_1',
    pondId: 'pond_shrimp_1',
    title: 'ఏరేటర్ల తనిఖీ',
    dueDate: '2026-12-21',
    type: 'follow_up',
    completed: false,
    createdAt: '2026-12-19T09:00:00.000Z',
  },
  {
    id: 'cal_3',
    farmerId: 'demo_farmer_1',
    pondId: 'pond_fish_1',
    title: 'బరువు తనిఖీ నమోదు',
    dueDate: '2026-12-25',
    type: 'growth_check',
    completed: false,
    createdAt: '2026-12-18T09:00:00.000Z',
  },
];

export const DEMO_LABS: Laboratory[] = [
  {
    id: 'lab_sample_ap_001',
    laboratoryId: 'DEMO-AP-001',
    name: 'Demo Aqua Water Testing Centre — Kakinada',
    state: 'Andhra Pradesh',
    district: 'Kakinada',
    locality: 'Kakinada',
    address: 'Fictional demo address: Sample Aqua Park Road, Demo Testing Block, Kakinada, Andhra Pradesh',
    phone: '+91 00000 10001',
    services: ['pH', 'Dissolved Oxygen (DO)', 'Ammonia', 'Nitrite', 'Salinity'],
    timings: 'Monday–Saturday, 9:00 AM–5:00 PM (sample hours)',
    onSiteTestingVerified: false,
    lat: 16.9604,
    lng: 82.2371,
    description: 'Fictional demonstration laboratory for showing common brackish-water test services.',
    status: 'available',
    verified: false,
    isDemo: true,
    updatedAt: '2026-12-20',
  },
  {
    id: 'lab_sample_ap_002',
    laboratoryId: 'DEMO-AP-002',
    name: 'Demo Coastal Water Lab — Bhimavaram',
    state: 'Andhra Pradesh',
    district: 'West Godavari',
    locality: 'Bhimavaram',
    address: 'Fictional demo address: Illustrative Canal View Lane, Sample Lab Campus, Bhimavaram, Andhra Pradesh',
    phone: '+91 00000 10002',
    services: ['pH', 'Dissolved Oxygen (DO)', 'Ammonia', 'Alkalinity', 'Salinity'],
    timings: 'Monday–Friday, 8:30 AM–4:30 PM (sample hours)',
    onSiteTestingVerified: false,
    lat: 16.5428,
    lng: 81.5201,
    description: 'Fictional demonstration laboratory with sample services for shrimp pond water.',
    status: 'available',
    verified: false,
    isDemo: true,
    updatedAt: '2026-12-20',
  },
  {
    id: 'lab_sample_ap_003',
    laboratoryId: 'DEMO-AP-003',
    name: 'Demo Delta Aquaculture Test Point — Machilipatnam',
    state: 'Andhra Pradesh',
    district: 'Krishna',
    locality: 'Machilipatnam',
    address: 'Fictional demo address: Sample Delta Service Road, Demo Aquaculture Quarter, Machilipatnam, Andhra Pradesh',
    phone: '+91 00000 10003',
    services: ['pH', 'Dissolved Oxygen (DO)', 'Ammonia', 'Temperature', 'Salinity'],
    timings: 'Monday–Saturday, 9:30 AM–5:30 PM (sample hours)',
    onSiteTestingVerified: false,
    lat: 16.1875,
    lng: 81.1357,
    description: 'Fictional demonstration location for illustrative routine pond-water testing.',
    status: 'temporarily_unavailable',
    verified: false,
    isDemo: true,
    updatedAt: '2026-12-20',
  },
  {
    id: 'lab_sample_ap_004',
    laboratoryId: 'DEMO-AP-004',
    name: 'Demo Godavari Water Quality Lab — Rajamahendravaram',
    state: 'Andhra Pradesh',
    district: 'East Godavari',
    locality: 'Rajamahendravaram',
    address: 'Fictional demo address: Illustrative Riverbank Road, Sample Science Building, Rajamahendravaram, Andhra Pradesh',
    phone: '+91 00000 10004',
    services: ['pH', 'Dissolved Oxygen (DO)', 'Ammonia', 'Nitrite', 'Hardness'],
    timings: 'Monday–Friday, 9:00 AM–5:00 PM (sample hours)',
    onSiteTestingVerified: false,
    lat: 17.0052,
    lng: 81.7778,
    description: 'Fictional demo record for freshwater and aquaculture water-quality checks.',
    status: 'available',
    verified: false,
    isDemo: true,
    updatedAt: '2026-12-20',
  },
  {
    id: 'lab_sample_ap_005',
    laboratoryId: 'DEMO-AP-005',
    name: 'Demo Nellore Pond Analysis Centre — Nellore',
    state: 'Andhra Pradesh',
    district: 'SPSR Nellore',
    locality: 'Nellore',
    address: 'Fictional demo address: Sample Tank Bund Avenue, Demo Testing Suite, Nellore, Andhra Pradesh',
    phone: '+91 00000 10005',
    services: ['pH', 'Dissolved Oxygen (DO)', 'Ammonia', 'Salinity', 'Temperature'],
    timings: 'Monday–Saturday, 8:00 AM–4:00 PM (sample hours)',
    onSiteTestingVerified: false,
    lat: 14.4426,
    lng: 79.9865,
    description: 'Fictional sample centre for demonstrating coastal pond testing options.',
    status: 'available',
    verified: false,
    isDemo: true,
    updatedAt: '2026-12-20',
  },
  {
    id: 'lab_sample_ap_006',
    laboratoryId: 'DEMO-AP-006',
    name: 'Demo Prakasam Aqua Testing Unit — Ongole',
    state: 'Andhra Pradesh',
    district: 'Prakasam',
    locality: 'Ongole',
    address: 'Fictional demo address: Illustrative Farm Service Street, Sample Water Lab, Ongole, Andhra Pradesh',
    phone: '+91 00000 10006',
    services: ['pH', 'Dissolved Oxygen (DO)', 'Ammonia', 'Alkalinity', 'Hardness'],
    timings: 'Monday–Friday, 9:00 AM–5:30 PM (sample hours)',
    onSiteTestingVerified: false,
    lat: 15.5057,
    lng: 80.0499,
    description: 'Fictional demonstration unit with illustrative freshwater test services.',
    status: 'temporarily_unavailable',
    verified: false,
    isDemo: true,
    updatedAt: '2026-12-20',
  },
  {
    id: 'lab_sample_ap_007',
    laboratoryId: 'DEMO-AP-007',
    name: 'Demo Visakhapatnam Marine Water Lab — Visakhapatnam',
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    locality: 'Visakhapatnam',
    address: 'Fictional demo address: Sample Seaview Link Road, Illustrative Lab Block, Visakhapatnam, Andhra Pradesh',
    phone: '+91 00000 10007',
    services: ['pH', 'Dissolved Oxygen (DO)', 'Ammonia', 'Salinity', 'Temperature'],
    timings: 'Monday–Saturday, 9:00 AM–5:00 PM (sample hours)',
    onSiteTestingVerified: false,
    lat: 17.7187,
    lng: 83.3046,
    description: 'Fictional example laboratory for marine and brackish-water test demonstrations.',
    status: 'available',
    verified: false,
    isDemo: true,
    updatedAt: '2026-12-20',
  },
  {
    id: 'lab_sample_ap_008',
    laboratoryId: 'DEMO-AP-008',
    name: 'Demo Guntur Aquaculture Water Desk — Guntur',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    locality: 'Guntur',
    address: 'Fictional demo address: Illustrative Market Yard Road, Sample Aquaculture Office, Guntur, Andhra Pradesh',
    phone: '+91 00000 10008',
    services: ['pH', 'Dissolved Oxygen (DO)', 'Ammonia', 'Nitrite', 'Alkalinity'],
    timings: 'Monday–Friday, 8:30 AM–4:30 PM (sample hours)',
    onSiteTestingVerified: false,
    lat: 16.2997,
    lng: 80.4428,
    description: 'Fictional demo listing for illustrating common pond-water test requests.',
    status: 'available',
    verified: false,
    isDemo: true,
    updatedAt: '2026-12-20',
  },
];

export const DEMO_LAB_HISTORY: LaboratoryHistoryRecord[] = [
  {
    id: 'lab_history_sample_001',
    laboratoryId: 'DEMO-AP-001',
    laboratoryName: 'Demo Aqua Water Testing Centre — Kakinada',
    requestedAt: '2026-12-15',
    pondName: 'Demo Coastal Pond A',
    testRequested: 'pH, dissolved oxygen, ammonia',
    status: 'completed',
    notes: 'Fictional sample record; values are for demonstration only.',
    isSample: true,
  },
  {
    id: 'lab_history_sample_002',
    laboratoryId: 'DEMO-AP-002',
    laboratoryName: 'Demo Coastal Water Lab — Bhimavaram',
    requestedAt: '2026-12-19',
    pondName: 'Demo Shrimp Pond B',
    testRequested: 'Salinity and alkalinity',
    status: 'pending',
    notes: 'Illustrative request awaiting sample drop-off; not a real booking.',
    isSample: true,
  },
  {
    id: 'lab_history_sample_003',
    laboratoryId: 'DEMO-AP-005',
    laboratoryName: 'Demo Nellore Pond Analysis Centre — Nellore',
    requestedAt: '2026-12-10',
    pondName: 'Demo Grow-out Pond C',
    testRequested: 'Full water quality panel',
    status: 'cancelled',
    notes: 'Fictional cancelled request for interface demonstration.',
    isSample: true,
  },
];

export const DEMO_LAB_REPORTS: LaboratoryReport[] = [
  {
    id: 'DEMO-REPORT-001',
    laboratoryId: 'DEMO-AP-001',
    laboratoryName: 'Demo Aqua Water Testing Centre — Kakinada',
    pondName: 'Demo Coastal Pond A',
    sampleCollectionDate: '2026-12-14',
    reportDate: '2026-12-15',
    ph: 7.8,
    dissolvedOxygen: 5.6,
    ammonia: 0.18,
    temperature: 29.1,
    salinity: 18,
    status: 'completed',
    isSample: true,
  },
  {
    id: 'DEMO-REPORT-002',
    laboratoryId: 'DEMO-AP-004',
    laboratoryName: 'Demo Godavari Water Quality Lab — Rajamahendravaram',
    pondName: 'Demo Freshwater Pond D',
    sampleCollectionDate: '2026-12-08',
    reportDate: '2026-12-09',
    ph: 7.2,
    dissolvedOxygen: 4.9,
    ammonia: 0.12,
    temperature: 27.8,
    salinity: 0.5,
    status: 'completed',
    isSample: true,
  },
];

export const DEMO_EXPERTS: ExpertContact[] = [
  {
    id: 'exp_demo_1',
    name: 'రొయ్యల ఆరోగ్య సలహాదారు',
    roleTitle: 'Shrimp Health Specialist',
    category: 'aquaculture_expert',
    specialization: 'shrimp_health',
    state: 'Andhra Pradesh',
    district: 'West Godavari',
    address: 'District Fisheries Extension Office, Bhimavaram',
    phone: 'Verify via District Office',
    verified: false,
    isDemo: false,
    updatedAt: '2026-12-01',
  },
  {
    id: 'exp_demo_2',
    name: 'నీటి నాణ్యత సలహాదారు',
    roleTitle: 'Water Quality Specialist',
    category: 'lab_specialist',
    specialization: 'water_quality',
    state: 'Andhra Pradesh',
    district: 'Kakinada',
    address: 'Regional Aqua Testing Centre, Kakinada',
    phone: 'Verify via District Office',
    verified: false,
    isDemo: false,
    updatedAt: '2026-12-01',
  },
  {
    id: 'exp_demo_3',
    name: 'చేపల సాగు సలహాదారు',
    roleTitle: 'Fisheries Extension Officer',
    category: 'fisheries_officer',
    specialization: 'fish_health',
    state: 'Andhra Pradesh',
    district: 'Eluru',
    address: 'Mandal Fisheries Office, Eluru',
    phone: 'Verify via District Office',
    verified: false,
    isDemo: false,
    updatedAt: '2026-12-01',
  },
];

const DEMO_MARKET_PRODUCTS: Array<{
  species: MarketPrice['species'];
  variety: string;
  sizeGrade?: string;
  wholesale: number;
  retail: number;
}> = [
  { species: 'fish', variety: 'Rohu', sizeGrade: 'Standard (1 kg+)', wholesale: 125, retail: 160 },
  { species: 'fish', variety: 'Catla', sizeGrade: 'Standard (1.5 kg+)', wholesale: 145, retail: 185 },
  { species: 'fish', variety: 'Tilapia', sizeGrade: 'Standard', wholesale: 85, retail: 115 },
  { species: 'fish', variety: 'Mrigal', sizeGrade: 'Standard', wholesale: 110, retail: 145 },
  { species: 'fish', variety: 'Pangasius', sizeGrade: 'Standard', wholesale: 95, retail: 125 },
  { species: 'fish', variety: 'Murrel', sizeGrade: 'Live', wholesale: 420, retail: 520 },
  { species: 'shrimp', variety: 'Vannamei Shrimp', sizeGrade: '30 Count (Sample)', wholesale: 410, retail: 490 },
  { species: 'shrimp', variety: 'Vannamei Shrimp', sizeGrade: '40 Count (Sample)', wholesale: 350, retail: 420 },
  { species: 'shrimp', variety: 'Vannamei Shrimp', sizeGrade: '60 Count (Sample)', wholesale: 290, retail: 360 },
  { species: 'shrimp', variety: 'Black Tiger Prawn', sizeGrade: '20 Count (Sample)', wholesale: 490, retail: 590 },
  { species: 'shrimp', variety: 'Indian White Prawn', sizeGrade: '40 Count (Sample)', wholesale: 320, retail: 400 },
  { species: 'shrimp', variety: 'Giant Freshwater Prawn', sizeGrade: 'Standard (Sample)', wholesale: 380, retail: 470 },
];

const DEMO_MARKET_STATES = ['Andhra Pradesh', 'Telangana'];
const DEMO_MARKET_DATES = [
  { date: '2026-12-20T06:00:00.000Z', factor: 0.94 },
  { date: '2026-12-21T06:00:00.000Z', factor: 0.98 },
  { date: '2026-12-22T06:00:00.000Z', factor: 1 },
];

export const DEMO_MARKETS: MarketPrice[] = DEMO_MARKET_STATES.flatMap((state, stateIndex) =>
  DEMO_MARKET_PRODUCTS.flatMap((product) =>
    DEMO_MARKET_DATES.map(({ date, factor }, dateIndex) => {
      const stateFactor = stateIndex === 0 ? 1 : 1.04;
      const wholesalePricePerKg = Math.round((product.wholesale * factor * stateFactor) / 5) * 5;
      const retailPricePerKg = Math.round((product.retail * factor * stateFactor) / 5) * 5;
      const gradeSlug = (product.sizeGrade || 'sample').toLowerCase().replace(/[^a-z0-9]+/g, '_');
      return {
        id: `mkt_demo_${stateIndex}_${product.variety.toLowerCase().replace(/[^a-z]+/g, '_')}_${gradeSlug}_${dateIndex}`,
        species: product.species,
        variety: product.variety,
        sizeGrade: product.sizeGrade || 'Sample',
        marketName: 'Demo market (sample only)',
        state,
        district: 'Sample location — no specific market',
        pricePerKg: wholesalePricePerKg,
        wholesalePricePerKg,
        retailPricePerKg,
        source: 'Synthetic demonstration data — not reported by any market',
        dataStatus: 'sample',
        lastUpdated: date,
        isDemo: true,
      };
    })
  )
);

export const DEMO_SCHEMES: GovScheme[] = [
  {
    id: 'sch_ap_aqua_power',
    titleEn: 'AP Aqua Power Tariff Concession',
    titleTe: 'ఆంధ్రప్రదేశ్ ఆక్వా విద్యుత్ రాయితీ',
    departmentEn: 'Department of Fisheries, Government of Andhra Pradesh',
    departmentTe: 'ఆంధ్రప్రదేశ్ మత్స్య శాఖ',
    summaryEn: 'Official AP Fisheries portal link for Aqua Power tariff concession information. Confirm current eligibility and terms on the portal.',
    summaryTe: 'ఆక్వా విద్యుత్ టారిఫ్ రాయితీ వివరాల కోసం అధికారిక AP Fisheries పోర్టల్. ప్రస్తుత అర్హత మరియు నిబంధనలను అక్కడ సరిచూడండి.',
    eligibilityEn: 'Check current eligibility directly on the official portal.',
    eligibilityTe: 'ప్రస్తుత అర్హతను అధికారిక పోర్టల్‌లో నేరుగా సరిచూడండి.',
    benefitsEn: 'Current concession and benefit details must be confirmed on the portal.',
    benefitsTe: 'ప్రస్తుత రాయితీ మరియు ప్రయోజనాల వివరాలను పోర్టల్‌లో ధృవీకరించండి.',
    applicationProcessEn: 'Open the portal and follow its current instructions. AquaFarm AI does not submit applications.',
    applicationProcessTe: 'పోర్టల్‌ను తెరిచి తాజా సూచనలను అనుసరించండి. AquaFarm AI దరఖాస్తులు సమర్పించదు.',
    officialUrl: 'https://fisheries.ap.gov.in/',
    applicationPortalUrl: 'https://fisheries.ap.gov.in/',
    category: 'electricity',
    source: 'User-requested portal link; not independently verified',
    authority: 'Government of Andhra Pradesh',
    status: 'verify',
    linkVerified: false,
    lastUpdated: '2026-12-22',
    isDemo: true,
  },
  {
    id: 'sch_nacsa_ap',
    titleEn: 'NaCSA – MPEDA Shrimp & Aqua Farmer Schemes Portal',
    titleTe: 'NaCSA – MPEDA రొయ్యలు & ఆక్వా రైతుల పథకాల పోర్టల్',
    departmentEn: 'NaCSA / MPEDA',
    departmentTe: 'NaCSA / MPEDA',
    summaryEn: 'Portal link supplied for NaCSA and MPEDA shrimp and aquaculture farmer scheme information. Confirm current details on the portal.',
    summaryTe: 'NaCSA మరియు MPEDA రొయ్యలు, ఆక్వా రైతుల పథకాల సమాచారం కోసం ఇచ్చిన పోర్టల్ లింక్. తాజా వివరాలను అక్కడ సరిచూడండి.',
    eligibilityEn: 'Check current eligibility directly on the portal.',
    eligibilityTe: 'ప్రస్తుత అర్హతను పోర్టల్‌లో నేరుగా సరిచూడండి.',
    benefitsEn: 'Current schemes and benefits must be confirmed on the portal.',
    benefitsTe: 'ప్రస్తుత పథకాలు మరియు ప్రయోజనాలను పోర్టల్‌లో ధృవీకరించండి.',
    applicationProcessEn: 'Open the portal and follow its current instructions. AquaFarm AI does not submit applications.',
    applicationProcessTe: 'పోర్టల్‌ను తెరిచి తాజా సూచనలను అనుసరించండి. AquaFarm AI దరఖాస్తులు సమర్పించదు.',
    officialUrl: 'https://fisheries.ap.gov.in/fisheries/schemes',
    applicationPortalUrl: 'https://fisheries.ap.gov.in/fisheries/schemes',
    category: 'ap_state',
    source: 'User-requested portal link; not independently verified',
    authority: 'NaCSA / MPEDA',
    status: 'verify',
    linkVerified: false,
    lastUpdated: '2026-12-22',
    isDemo: true,
  },
  {
    id: 'sch_nfdp_pm_mkssy',
    titleEn: 'National Fisheries Digital Platform (NFDP) – PM-MKSSY Portal',
    titleTe: 'జాతీయ మత్స్య డిజిటల్ వేదిక (NFDP) – PM-MKSSY పోర్టల్',
    departmentEn: 'Department of Fisheries, Government of India',
    departmentTe: 'మత్స్య శాఖ, భారత ప్రభుత్వం',
    summaryEn: 'National Fisheries Digital Platform and PM-MKSSY portal link. Check current registration and program requirements there.',
    summaryTe: 'జాతీయ మత్స్య డిజిటల్ వేదిక మరియు PM-MKSSY పోర్టల్ లింక్. ప్రస్తుత నమోదు మరియు కార్యక్రమ నిబంధనలను అక్కడ చూడండి.',
    eligibilityEn: 'Check current eligibility directly on the portal.',
    eligibilityTe: 'ప్రస్తుత అర్హతను పోర్టల్‌లో నేరుగా సరిచూడండి.',
    benefitsEn: 'Current schemes and benefits must be confirmed on the portal.',
    benefitsTe: 'ప్రస్తుత పథకాలు మరియు ప్రయోజనాలను పోర్టల్‌లో ధృవీకరించండి.',
    applicationProcessEn: 'Open the portal and follow its current instructions. AquaFarm AI does not submit applications.',
    applicationProcessTe: 'పోర్టల్‌ను తెరిచి తాజా సూచనలను అనుసరించండి. AquaFarm AI దరఖాస్తులు సమర్పించదు.',
    officialUrl: 'https://nfdp.dof.gov.in/nfdp/#/',
    applicationPortalUrl: 'https://nfdp.dof.gov.in/nfdp/#/',
    category: 'registration',
    source: 'User-requested portal link; not independently verified',
    authority: 'Government of India',
    status: 'verify',
    linkVerified: false,
    lastUpdated: '2026-12-22',
    isDemo: true,
  },
  {
    id: 'sch_caa_portal',
    titleEn: 'Coastal Aquaculture Authority (CAA) – Brackishwater Shrimp Portal',
    titleTe: 'తీరప్రాంత ఆక్వాకల్చర్ అథారిటీ (CAA) – ఉప్పునీటి రొయ్యల పోర్టల్',
    departmentEn: 'Coastal Aquaculture Authority, Government of India',
    departmentTe: 'తీరప్రాంత ఆక్వాకల్చర్ అథారిటీ, భారత ప్రభుత్వం',
    summaryEn: 'Coastal Aquaculture Authority portal link. Check current licensing and compliance requirements there.',
    summaryTe: 'తీరప్రాంత ఆక్వాకల్చర్ అథారిటీ పోర్టల్ లింక్. ప్రస్తుత లైసెన్సింగ్ మరియు నిబంధనలను అక్కడ సరిచూడండి.',
    eligibilityEn: 'Check current requirements directly on the portal.',
    eligibilityTe: 'ప్రస్తుత అవసరాలను పోర్టల్‌లో నేరుగా సరిచూడండి.',
    benefitsEn: 'Current guidance and requirements must be confirmed on the portal.',
    benefitsTe: 'ప్రస్తుత మార్గదర్శకాలు మరియు అవసరాలను పోర్టల్‌లో ధృవీకరించండి.',
    applicationProcessEn: 'Open the portal and follow its current instructions. AquaFarm AI does not submit applications.',
    applicationProcessTe: 'పోర్టల్‌ను తెరిచి తాజా సూచనలను అనుసరించండి. AquaFarm AI దరఖాస్తులు సమర్పించదు.',
    officialUrl: 'https://caa.gov.in/',
    applicationPortalUrl: 'https://caa.gov.in/',
    category: 'compliance',
    source: 'User-requested portal link; not independently verified',
    authority: 'Coastal Aquaculture Authority, Government of India',
    status: 'verify',
    linkVerified: false,
    lastUpdated: '2026-12-22',
    isDemo: true,
  },
];

export const DEMO_AI_ERRORS: AiErrorReport[] = [
  {
    id: 'err_demo_1',
    farmerId: 'demo_farmer_1',
    farmerName: 'రామారావు / Rama Rao',
    pondId: 'pond_shrimp_1',
    contextType: 'assistant_chat',
    description: 'AI సమీక్ష అభ్యర్థన: అధిక pH వివరణ మరింత సులభమైన తెలుగులో కావాలి.',
    status: 'open',
    createdAt: '2026-12-19T12:00:00.000Z',
  },
];

export const DEMO_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'act_demo_1',
    userId: 'demo_farmer_1',
    userName: 'రామారావు / Rama Rao',
    role: 'farmer',
    action: 'Account initialized',
    details: 'Farmer ponds and water records loaded.',
    createdAt: '2026-12-21T08:00:00.000Z',
  },
];

export function buildDemoAnalysis(
  pond: Pond,
  report: WaterReport,
  references: ReferenceRange[],
  language: Language
): AnalysisResult {
  const speciesRefs = references.filter((r) => r.species === pond.species);
  const comparisons = (Object.keys(report.measurements) as Array<keyof typeof report.measurements>).map((param) => {
    const m = report.measurements[param];
    const ref = speciesRefs.find((r) => r.parameter === param);
    if (m.value === null || m.value === undefined) {
      return {
        parameter: param,
        measuredValue: null,
        measuredUnit: m.unit,
        expectedUnit: ref?.expectedUnit || m.unit,
        minSafe: ref?.minSafe ?? null,
        maxSafe: ref?.maxSafe ?? null,
        status: 'missing' as const,
        noteEn: 'Value not provided in this report.',
        noteTe: 'ఈ నివేదికలో ఈ విలువ నమోదు కాలేదు.',
      };
    }
    if (!ref) {
      return {
        parameter: param,
        measuredValue: m.value,
        measuredUnit: m.unit,
        expectedUnit: m.unit,
        minSafe: null,
        maxSafe: null,
        status: 'no_reference' as const,
        noteEn: 'No reference range configured.',
        noteTe: 'సూచిక పరిధి అందుబాటులో లేదు.',
      };
    }
    let status: 'normal' | 'caution' | 'critical' = 'normal';
    let noteEn = `Within reference range (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}).`;
    let noteTe = `సూచిక పరిధిలో ఉంది (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}).`;

    if (m.value < ref.minSafe) {
      status = m.value < ref.minCaution ? 'critical' : 'caution';
      noteEn = `Below reference range (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}). Recheck with a lab.`;
      noteTe = `సూచిక పరిధి కంటే తక్కువ (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}). ల్యాబ్‌లో మళ్లీ పరీక్షించండి.`;
    } else if (m.value > ref.maxSafe) {
      status = m.value > ref.maxCaution ? 'critical' : 'caution';
      noteEn = `Above reference range (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}). Monitor closely and seek guidance.`;
      noteTe = `సూచిక పరిధి కంటే ఎక్కువ (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}). జాగ్రత్తగా పరిశీలించి సలహా తీసుకోండి.`;
    }

    return {
      parameter: param,
      measuredValue: m.value,
      measuredUnit: m.unit,
      expectedUnit: ref.expectedUnit,
      minSafe: ref.minSafe,
      maxSafe: ref.maxSafe,
      status,
      noteEn,
      noteTe,
    };
  });

  const hasCritical = comparisons.some((c) => c.status === 'critical');
  const hasCaution = comparisons.some((c) => c.status === 'caution');
  const hasMissing = comparisons.some((c) => c.status === 'missing');
  const hasMeasuredValue = comparisons.some((c) => c.measuredValue !== null);
  const isIncomplete = hasMissing || !hasMeasuredValue;
  const overallStatus = hasCritical
    ? 'critical'
    : hasCaution
    ? 'caution'
    : isIncomplete
    ? 'incomplete'
    : 'normal';
  const isTe = language === 'te';

  return {
    id: `ana_${report.id}_${language}`,
    reportId: report.id,
    pondId: pond.id,
    farmerId: pond.farmerId,
    species: pond.species,
    language,
    createdAt: new Date().toISOString(),
    overallStatus,
    aiEngine: 'deterministic_fallback',
    referenceSourceNote: isTe
      ? 'సూచిక పరిధులు — స్థానిక ల్యాబ్‌తో నిర్ధారించుకోండి.'
      : 'Reference ranges — verify with a local laboratory.',
    measuredSummary: isTe
      ? hasCritical
        ? 'కొన్ని విలువలు సూచిక పరిధికి బాగా దూరంగా ఉన్నాయి. వెంటనే మళ్లీ పరీక్షించి నిపుణుల సలహా తీసుకోండి.'
        : hasCaution
        ? 'కొన్ని విలువలు సూచిక పరిధికి బయట ఉన్నాయి. జాగ్రత్తగా గమనించండి.'
        : isIncomplete
        ? 'కొన్ని కొలతలు లేవు. మొత్తం నీటి నాణ్యతను అంచనా వేయడానికి మిగిలిన పరీక్షలు అవసరం.'
        : 'నమోదు చేసిన విలువలు సాధారణ సూచిక పరిధిలో ఉన్నాయి.'
      : hasCritical
      ? 'One or more readings are well outside the reference range. Retest promptly and consult an expert.'
      : hasCaution
      ? 'One or more readings are slightly outside the reference range. Monitor closely.'
      : isIncomplete
      ? 'Some measurements are missing, so the overall water quality cannot be fully assessed.'
      : 'All provided readings are within the reference range.',
    comparisons,
    possibleExplanations: isIncomplete && !hasCritical && !hasCaution
      ? isTe
        ? ['కొన్ని పరీక్షా విలువలు నివేదికలో లేవు; అందుబాటులో ఉన్న కొలతల ఆధారంగా మాత్రమే అంచనా ఇచ్చాం.', 'పూర్తి అంచనా కోసం ల్యాబ్‌లో మిగిలిన విలువలను పరీక్షించండి.']
        : ['Some test values are absent from the report; this assessment uses only the readings provided.', 'Have the missing parameters tested at a laboratory for a complete assessment.']
      : isTe
      ? [
          'మేత అవశేషాలు, వాతావరణ మార్పులు లేదా ఏరేటర్ సమయం వల్ల నీటి విలువలు మారవచ్చు.',
          'ఖచ్చితమైన కారణం కోసం స్థానిక ల్యాబ్ నిర్ధారణ అవసరం.',
        ]
      : [
          'Changes in feeding load, weather, or aerator hours can influence pond water values.',
          'Confirm exact causes with a local laboratory.',
        ],
    possibleRisks: isIncomplete && !hasCritical && !hasCaution
      ? isTe
        ? ['కొన్ని విలువలు లేనందున మొత్తం ప్రమాద స్థాయిని నిర్ధారించలేము.']
        : ['The overall risk cannot be determined while measurements are missing.']
      : isTe
      ? hasCritical || hasCaution
        ? ['ఒత్తిడి పెరిగి మేత తినడం తగ్గవచ్చు.', 'జాగ్రత్త తీసుకోకపోతే మరణాల ప్రమాదం పెరగవచ్చు.']
        : ['ప్రస్తుతం పెద్ద ప్రమాద సూచన లేదు; రోజువారీ పర్యవేక్షణ కొనసాగించండి.']
      : hasCritical || hasCaution
      ? ['Stock stress and reduced feeding response may occur.', 'Mortality risk increases if readings worsen.']
      : ['No immediate warning; keep daily monitoring active.'],
    suggestedNextSteps: isTe
      ? [
          ...(isIncomplete ? ['లేని కొలతలను స్థానిక ల్యాబ్‌లో పరీక్షించండి.'] : []),
          'రోజువారీ మేత స్పందన, ఏరేటర్ గంటలను నమోదు చేయండి.',
          'సందేహాస్పద విలువలను మరుసటి రోజు మళ్లీ పరీక్షించండి.',
          'సొంతంగా మందులు/రసాయనాలు వాడకుండా అర్హత గల నిపుణుల సలహా తీసుకోండి.',
        ]
      : [
          ...(isIncomplete ? ['Arrange laboratory testing for the missing measurements.'] : []),
          'Record daily feeding response and aerator hours.',
          'Retest flagged parameters with a local lab.',
          'Avoid self-medicating; seek qualified fisheries guidance before any treatment.',
        ],
    expertEscalation: {
      recommended: hasCritical || hasCaution,
      urgency: hasCritical ? 'urgent' : hasCaution ? 'soon' : 'routine',
      reason: isTe
        ? hasCritical
          ? 'తీవ్రమైన విలువలు ఉన్నాయి; వెంటనే మత్స్య నిపుణులను సంప్రదించండి.'
          : hasCaution
          ? 'విలువలు మార్పు చూపుతున్నాయి; అనుమానం ఉంటే నిపుణుల సలహా తీసుకోండి.'
          : 'సాధారణ పర్యవేక్షణ సరిపోతుంది.'
        : hasCritical
        ? 'Critical readings detected; consult a qualified fisheries officer promptly.'
        : hasCaution
        ? 'Some readings need attention; consider checking with a local specialist.'
        : 'Routine monitoring is sufficient.',
    },
    missingInfoQuestions: isTe
      ? ['ఈ పరీక్ష ఉదయం చేశారా లేక మధ్యాహ్నం చేశారా?']
      : ['Was this water sample collected in the morning or afternoon?'],
  };
}

export const INITIAL_DEMO_ANALYSES: AnalysisResult[] = [
  buildDemoAnalysis(DEMO_PONDS[0], DEMO_REPORTS[0], DEMO_REFERENCES, 'te'),
  buildDemoAnalysis(DEMO_PONDS[1], DEMO_REPORTS[2], DEMO_REFERENCES, 'te'),
];
