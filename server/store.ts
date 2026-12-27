import crypto from 'crypto';
import type {
  ActivityLog,
  AiErrorReport,
  AnalysisResult,
  CalendarTask,
  DailyLog,
  ExpertContact,
  ExpertRequest,
  GovScheme,
  Laboratory,
  Language,
  MarketPrice,
  ParameterComparison,
  Pond,
  ReferenceRange,
  SpeciesType,
  User,
  UserRole,
  WaterMeasurements,
  WaterParamKey,
  WaterReport,
} from '../shared/types.js';
import type { ChatHistoryDoc } from './models.js';

export const WATER_PARAMS: WaterParamKey[] = [
  'ph',
  'dissolvedOxygen',
  'ammonia',
  'nitrite',
  'alkalinity',
  'hardness',
  'salinity',
  'temperature',
];

interface StoredUser extends User {
  passwordHash?: string;
  passwordSalt?: string;
}

interface Session {
  token: string;
  userId: string;
  role: UserRole;
  createdAt: number;
  expiresAt: number;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const computed = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHash, 'hex');
  if (computed.length !== stored.length) return false;
  return crypto.timingSafeEqual(computed, stored);
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export function normalizeUnit(unit: string, param: WaterParamKey): string {
  const clean = (unit || '').trim();
  if (param === 'ph') return clean === '' ? 'pH' : clean;
  if (clean.toLowerCase() === 'ppm' || clean.toLowerCase() === 'mg/l' || clean.toLowerCase() === 'mg/l caco3') return 'mg/L';
  if (clean.toLowerCase() === 'ppt' || clean.toLowerCase() === 'psu') return 'ppt';
  if (clean.toLowerCase() === 'c' || clean === '°C' || clean === '°c') return '°C';
  return clean;
}

export function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export class AquaStore {
  users: StoredUser[] = [];
  ponds: Pond[] = [];
  reports: WaterReport[] = [];
  analyses: AnalysisResult[] = [];
  dailyLogs: DailyLog[] = [];
  labs: Laboratory[] = [];
  experts: ExpertContact[] = [];
  expertRequests: ExpertRequest[] = [];
  marketPrices: MarketPrice[] = [];
  schemes: GovScheme[] = [];
  references: ReferenceRange[] = [];
  calendarTasks: CalendarTask[] = [];
  aiErrors: AiErrorReport[] = [];
  activityLogs: ActivityLog[] = [];
  chatHistory: ChatHistoryDoc[] = [];
  sessions = new Map<string, Session>();

  private claimedAdminHash: { hash: string; salt: string } | null = null;
  private adminUserId = 'usr_admin_1';
  lastSchemeCheckAt: string | null = null;

  constructor() {
    this.seed();
  }

  private todayStr(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private seed(): void {
    const now = new Date().toISOString();
    const today = this.todayStr();

    // Only the protected Admin account exists initially. Farmers must register their own accounts.
    this.users = [
      {
        id: this.adminUserId,
        name: 'Portal Administrator',
        mobile: '0000000000',
        state: 'Andhra Pradesh',
        district: 'NTR',
        locality: 'Vijayawada',
        location: 'Vijayawada, NTR, Andhra Pradesh',
        preferredLanguage: 'en',
        role: 'admin',
        createdAt: now,
      },
    ];

    // Separate Fish and Shrimp reference baselines (clearly labelled as Sample Reference Data until approved by Admin)
    this.references = [
      // SHRIMP (Brackishwater Litopenaeus vannamei)
      {
        species: 'shrimp',
        parameter: 'ph',
        labelEn: 'pH',
        labelTe: 'pH (ఆమ్లత్వం)',
        expectedUnit: 'pH',
        minSafe: 7.5,
        maxSafe: 8.5,
        minCaution: 7.0,
        maxCaution: 9.0,
        source: 'Sample Reference Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'shrimp',
        parameter: 'dissolvedOxygen',
        labelEn: 'Dissolved Oxygen (DO)',
        labelTe: 'కరిగిన ఆక్సిజన్ (DO)',
        expectedUnit: 'mg/L',
        minSafe: 5.0,
        maxSafe: 8.5,
        minCaution: 4.0,
        maxCaution: 10.0,
        source: 'Sample Reference Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'shrimp',
        parameter: 'ammonia',
        labelEn: 'Total Ammonia (TAN)',
        labelTe: 'అమ్మోనియా (TAN)',
        expectedUnit: 'mg/L',
        minSafe: 0.0,
        maxSafe: 0.5,
        minCaution: 0.0,
        maxCaution: 1.0,
        source: 'Sample Reference Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'shrimp',
        parameter: 'nitrite',
        labelEn: 'Nitrite',
        labelTe: 'నైట్రైట్',
        expectedUnit: 'mg/L',
        minSafe: 0.0,
        maxSafe: 0.25,
        minCaution: 0.0,
        maxCaution: 0.5,
        source: 'Sample Reference Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'shrimp',
        parameter: 'alkalinity',
        labelEn: 'Alkalinity',
        labelTe: 'క్షారత్వం (Alkalinity)',
        expectedUnit: 'mg/L',
        minSafe: 100,
        maxSafe: 160,
        minCaution: 80,
        maxCaution: 200,
        source: 'Sample Reference Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'shrimp',
        parameter: 'hardness',
        labelEn: 'Total Hardness',
        labelTe: 'మొత్తం కాఠిన్యత (Hardness)',
        expectedUnit: 'mg/L',
        minSafe: 150,
        maxSafe: 400,
        minCaution: 100,
        maxCaution: 500,
        source: 'Sample Reference Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'shrimp',
        parameter: 'salinity',
        labelEn: 'Salinity',
        labelTe: 'లవణీయత (Salinity)',
        expectedUnit: 'ppt',
        minSafe: 10,
        maxSafe: 25,
        minCaution: 5,
        maxCaution: 32,
        source: 'Sample Reference Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'shrimp',
        parameter: 'temperature',
        labelEn: 'Water Temperature',
        labelTe: 'నీటి ఉష్ణోగ్రత',
        expectedUnit: '°C',
        minSafe: 27,
        maxSafe: 32,
        minCaution: 24,
        maxCaution: 34,
        source: 'Sample Reference Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },

      // FISH (Freshwater Carps)
      {
        species: 'fish',
        parameter: 'ph',
        labelEn: 'pH',
        labelTe: 'pH (ఆమ్లత్వం)',
        expectedUnit: 'pH',
        minSafe: 7.0,
        maxSafe: 8.5,
        minCaution: 6.5,
        maxCaution: 9.0,
        source: 'Sample Freshwater Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'fish',
        parameter: 'dissolvedOxygen',
        labelEn: 'Dissolved Oxygen (DO)',
        labelTe: 'కరిగిన ఆక్సిజన్ (DO)',
        expectedUnit: 'mg/L',
        minSafe: 5.0,
        maxSafe: 8.5,
        minCaution: 4.0,
        maxCaution: 10.0,
        source: 'Sample Freshwater Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'fish',
        parameter: 'ammonia',
        labelEn: 'Total Ammonia (TAN)',
        labelTe: 'అమ్మోనియా (TAN)',
        expectedUnit: 'mg/L',
        minSafe: 0.0,
        maxSafe: 0.5,
        minCaution: 0.0,
        maxCaution: 1.0,
        source: 'Sample Freshwater Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'fish',
        parameter: 'nitrite',
        labelEn: 'Nitrite',
        labelTe: 'నైట్రైట్',
        expectedUnit: 'mg/L',
        minSafe: 0.0,
        maxSafe: 0.1,
        minCaution: 0.0,
        maxCaution: 0.3,
        source: 'Sample Freshwater Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'fish',
        parameter: 'alkalinity',
        labelEn: 'Alkalinity',
        labelTe: 'క్షారత్వం (Alkalinity)',
        expectedUnit: 'mg/L',
        minSafe: 80,
        maxSafe: 180,
        minCaution: 50,
        maxCaution: 240,
        source: 'Sample Freshwater Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'fish',
        parameter: 'hardness',
        labelEn: 'Total Hardness',
        labelTe: 'మొత్తం కాఠిన్యత (Hardness)',
        expectedUnit: 'mg/L',
        minSafe: 75,
        maxSafe: 200,
        minCaution: 50,
        maxCaution: 300,
        source: 'Sample Freshwater Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'fish',
        parameter: 'salinity',
        labelEn: 'Salinity',
        labelTe: 'లవణీయత (Salinity)',
        expectedUnit: 'ppt',
        minSafe: 0.0,
        maxSafe: 2.0,
        minCaution: 0.0,
        maxCaution: 5.0,
        source: 'Sample Freshwater Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
      {
        species: 'fish',
        parameter: 'temperature',
        labelEn: 'Water Temperature',
        labelTe: 'నీటి ఉష్ణోగ్రత',
        expectedUnit: '°C',
        minSafe: 25,
        maxSafe: 32,
        minCaution: 20,
        maxCaution: 35,
        source: 'Sample Freshwater Baseline (Verify & approve in Admin)',
        approvedBy: 'Pending Admin Approval',
        updatedAt: today,
        isDemo: true,
      },
    ];

    // No invented verified labs, experts, or fake farmer records!
    // Empty directories are honest by default until Admin adds verified entries in the Admin Console.
    this.labs = [];
    this.experts = [];
    this.marketPrices = [];

    // Link-only entries; current eligibility, availability, and terms must be checked at each portal.
    this.schemes = [
      {
        id: 'sch_ap_aqua_power',
        titleEn: 'AP Aqua Power Tariff Concession',
        titleTe: 'ఆంధ్రప్రదేశ్ ఆక్వా విద్యుత్ రాయితీ',
        departmentEn: 'Department of Fisheries, Government of Andhra Pradesh',
        departmentTe: 'ఆంధ్రప్రదేశ్ మత్స్య శాఖ',
        summaryEn: 'Official AP Fisheries portal link for Aqua Power tariff concession information. Confirm current eligibility and terms on the portal.',
        summaryTe: 'ఆక్వా విద్యుత్ టారిఫ్ రాయితీ వివరాల కోసం అధికారిక AP Fisheries పోర్టల్. ప్రస్తుత అర్హత మరియు నిబంధనలను అక్కడ సరిచూడండి.',
        eligibilityEn: 'Check current eligibility directly on the portal.',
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
        titleEn: 'NaCSA - MPEDA Shrimp & Aqua Farmer Schemes Portal',
        titleTe: 'NaCSA - MPEDA రొయ్యలు & ఆక్వా రైతుల పథకాల పోర్టల్',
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
        titleEn: 'National Fisheries Digital Platform (NFDP) - PM-MKSSY Portal',
        titleTe: 'జాతీయ మత్స్య డిజిటల్ వేదిక (NFDP) - PM-MKSSY పోర్టల్',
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
        titleEn: 'Coastal Aquaculture Authority (CAA) - Brackishwater Shrimp Portal',
        titleTe: 'తీరప్రాంత ఆక్వాకల్చర్ అథారిటీ (CAA) - ఉప్పునీటి రొయ్యల పోర్టల్',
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

    this.activityLogs = [
      {
        id: 'act_boot',
        userId: this.adminUserId,
        userName: 'System',
        role: 'admin',
        action: 'Server initialized',
        details: 'Loaded four requested scheme portal links; verify current eligibility and terms at each portal.',
        createdAt: now,
      },
    ];
  }

  // ---- Admin Auth Status & Setup ----
  isAdminEnvConfigured(): boolean {
    return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  }

  isAdminConfigured(): boolean {
    return this.isAdminEnvConfigured() || this.claimedAdminHash !== null;
  }

  claimInitialAdminPassword(password: string): boolean {
    if (this.isAdminConfigured()) return false;
    this.claimedAdminHash = hashPassword(password);
    this.logActivity(this.adminUserId, 'Portal Administrator', 'admin', 'Admin password claimed', 'Initial admin password configured on first run.');
    return true;
  }

  verifyAdminPasscode(password: string): boolean {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPass);
      if (a.length !== b.length) return false;
      return crypto.timingSafeEqual(a, b);
    }
    if (this.claimedAdminHash) {
      return verifyPassword(password, this.claimedAdminHash.salt, this.claimedAdminHash.hash);
    }
    return false;
  }

  createSession(user: StoredUser): string {
    const token = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    this.sessions.set(token, {
      token,
      userId: user.id,
      role: user.role,
      createdAt: now,
      expiresAt: now + 1000 * 60 * 60 * 12,
    });
    return token;
  }

  getUserByToken(token: string | undefined): User | null {
    if (!token) return null;
    const session = this.sessions.get(token);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      this.sessions.delete(token);
      return null;
    }
    const found = this.users.find((u) => u.id === session.userId);
    if (!found) return null;
    return this.sanitizeUser(found);
  }

  revokeSession(token: string): void {
    this.sessions.delete(token);
  }

  sanitizeUser(user: StoredUser): User {
    const { passwordHash: _ph, passwordSalt: _ps, ...safe } = user;
    return safe;
  }

  logActivity(userId: string, userName: string, role: UserRole, action: string, details: string): void {
    this.activityLogs.unshift({
      id: generateId('act'),
      userId,
      userName,
      role,
      action,
      details,
      createdAt: new Date().toISOString(),
    });
    if (this.activityLogs.length > 150) {
      this.activityLogs.length = 150;
    }
  }

  // ---- Deterministic Species-Specific Water Quality Comparison ----
  compareMeasurements(species: SpeciesType, measurements: WaterMeasurements): ParameterComparison[] {
    const speciesRefs = this.references.filter((r) => r.species === species);
    return WATER_PARAMS.map((param) => {
      const ref = speciesRefs.find((r) => r.parameter === param);
      const measured = measurements[param];
      const measuredValue = measured?.value ?? null;
      const measuredUnit = normalizeUnit(measured?.unit ?? '', param);

      if (!ref) {
        return {
          parameter: param,
          measuredValue,
          measuredUnit,
          expectedUnit: null,
          minSafe: null,
          maxSafe: null,
          status: 'no_reference',
          noteEn: 'No approved reference range configured for this parameter.',
          noteTe: 'ఈ కొలతకు ఆమోదించిన ప్రమాణ పరిధి అందుబాటులో లేదు.',
        };
      }

      if (measuredValue === null || Number.isNaN(measuredValue)) {
        return {
          parameter: param,
          measuredValue: null,
          measuredUnit: measuredUnit || ref.expectedUnit,
          expectedUnit: ref.expectedUnit,
          minSafe: ref.minSafe,
          maxSafe: ref.maxSafe,
          status: 'missing',
          noteEn: 'Measurement missing in report. Do not assume it is normal.',
          noteTe: 'నివేదికలో ఈ కొలత లేదు. ఇది సాధారణంగా ఉందని అనుకోవద్దు.',
        };
      }

      const expectedNorm = normalizeUnit(ref.expectedUnit, param);
      if (param !== 'ph' && measuredUnit && measuredUnit !== expectedNorm) {
        return {
          parameter: param,
          measuredValue,
          measuredUnit,
          expectedUnit: ref.expectedUnit,
          minSafe: ref.minSafe,
          maxSafe: ref.maxSafe,
          status: 'unit_mismatch',
          noteEn: `Unit mismatch: report shows ${measuredUnit}, reference expects ${ref.expectedUnit}.`,
          noteTe: `యూనిట్ సరిపోలడం లేదు: నివేదికలో ${measuredUnit} ఉంది, ప్రమాణం ${ref.expectedUnit} కావాలి.`,
        };
      }

      if (measuredValue >= ref.minSafe && measuredValue <= ref.maxSafe) {
        return {
          parameter: param,
          measuredValue,
          measuredUnit: expectedNorm,
          expectedUnit: ref.expectedUnit,
          minSafe: ref.minSafe,
          maxSafe: ref.maxSafe,
          status: 'normal',
          noteEn: `Within configured ${species} range (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}).`,
          noteTe: `నిర్ధారిత ${species === 'shrimp' ? 'రొయ్యల' : 'చేపల'} పరిధిలోనే ఉంది (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}).`,
        };
      }

      if (measuredValue >= ref.minCaution && measuredValue <= ref.maxCaution) {
        const directionEn = measuredValue < ref.minSafe ? 'below' : 'above';
        const directionTe = measuredValue < ref.minSafe ? 'తక్కువగా' : 'ఎక్కువగా';
        return {
          parameter: param,
          measuredValue,
          measuredUnit: expectedNorm,
          expectedUnit: ref.expectedUnit,
          minSafe: ref.minSafe,
          maxSafe: ref.maxSafe,
          status: 'caution',
          noteEn: `Slightly ${directionEn} reference range (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}). Monitor closely.`,
          noteTe: `ప్రమాణ పరిధి (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}) కంటే కొంచెం ${directionTe} ఉంది. జాగ్రత్తగా గమనించండి.`,
        };
      }

      const dirEn = measuredValue < ref.minCaution ? 'well below' : 'well above';
      const dirTe = measuredValue < ref.minCaution ? 'చాలా తక్కువగా' : 'చాలా ఎక్కువగా';
      return {
        parameter: param,
        measuredValue,
        measuredUnit: expectedNorm,
        expectedUnit: ref.expectedUnit,
        minSafe: ref.minSafe,
        maxSafe: ref.maxSafe,
        status: 'critical',
        noteEn: `Reading is ${dirEn} reference range (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}). Seek expert guidance.`,
        noteTe: `కొలత ప్రమాణ పరిధి (${ref.minSafe}–${ref.maxSafe} ${ref.expectedUnit}) కంటే ${dirTe} ఉంది. వెంటనే నిపుణులను సంప్రదించండి.`,
      };
    });
  }

  buildDeterministicAnalysis(
    farmerId: string,
    pond: Pond,
    report: WaterReport,
    language: Language
  ): AnalysisResult {
    const comparisons = this.compareMeasurements(pond.species, report.measurements);
    const hasCritical = comparisons.some((c) => c.status === 'critical');
    const hasCaution = comparisons.some((c) => c.status === 'caution' || c.status === 'unit_mismatch');
    const missingItems = comparisons.filter((c) => c.status === 'missing');

    const overallStatus: AnalysisResult['overallStatus'] = hasCritical
      ? 'critical'
      : hasCaution
      ? 'caution'
      : missingItems.length > 0
      ? 'incomplete'
      : 'normal';

    const speciesLabelEn = pond.species === 'shrimp' ? 'shrimp' : 'fish';
    const speciesLabelTe = pond.species === 'shrimp' ? 'రొయ్యలు' : 'చేపలు';

    const flagged = comparisons.filter((c) => c.status === 'caution' || c.status === 'critical');

    const measuredSummary =
      language === 'te'
        ? `${pond.name} (${speciesLabelTe}) కోసం ${report.testingDate} నాటి నివేదిక పరిశీలించబడింది. ${flagged.length > 0 ? `${flagged.length} కొలతలపై శ్రద్ధ అవసరం.` : missingItems.length > 0 ? `${missingItems.length} కొలతలు లేవు; మొత్తం నాణ్యతను పూర్తిగా అంచనా వేయలేము.` : 'నమోదు చేసిన కొలతలు నిర్ధారిత పరిధిలోనే ఉన్నాయి.'}`
        : `Reviewed report dated ${report.testingDate} for ${pond.name} (${speciesLabelEn}). ${flagged.length > 0 ? `${flagged.length} measurement(s) need attention.` : missingItems.length > 0 ? `${missingItems.length} measurement(s) are missing; overall quality cannot be fully assessed.` : 'Recorded measurements are within the configured reference ranges.'}`;

    const possibleExplanations = flagged.length
      ? flagged.map((c) => (language === 'te' ? `${c.parameter}: ${c.noteTe}` : `${c.parameter}: ${c.noteEn}`))
      : missingItems.length > 0
      ? [
          language === 'te'
            ? `నివేదికలో ${missingItems.length} కొలతలు లేవు. అందుబాటులో ఉన్న విలువలకే పోలిక చూపించబడింది.`
            : `${missingItems.length} measurements are absent from this report; only provided readings were compared.`,
        ]
      : [
          language === 'te'
            ? 'నివేదికలోని కొలతలు ప్రస్తుతం నిర్ధారిత పరిధిలోనే ఉన్నాయి. ఇది పరీక్షించిన తేదీ నాటి స్థితిని మాత్రమే చూపుతుంది.'
            : 'Recorded measurements are within the configured reference range as of the testing date.',
        ];

    const possibleRisks = flagged.length
      ? [
          language === 'te'
            ? 'నీటి నాణ్యతలో మార్పుల వల్ల మేత తినడం తగ్గడం మరియు ఒత్తిడి పెరగవచ్చు.'
            : 'Water quality deviations may increase stress and reduce feeding response.',
          ...(comparisons.some((c) => c.parameter === 'dissolvedOxygen' && (c.status === 'caution' || c.status === 'critical'))
            ? [
                language === 'te'
                  ? 'తక్కువ ఆక్సిజన్ వల్ల ఉదయం పూట చేపలు/రొయ్యలు పైకి రావచ్చు.'
                  : 'Lower dissolved oxygen may cause early-morning surfacing and stress.',
              ]
            : []),
        ]
      : missingItems.length > 0
      ? [
          language === 'te'
            ? 'లేని కొలతల కారణంగా మొత్తం ప్రమాద స్థాయిని నిర్ధారించలేము.'
            : 'The overall risk cannot be determined until the missing measurements are available.',
        ]
      : [
          language === 'te'
            ? 'ఈ నివేదిక పాత తేదీ నాటిదైతే, ప్రస్తుత చెరువు నీరు మారి ఉండవచ్చు.'
            : 'If this report is older than a few days, current pond water conditions may have changed.',
        ];

    const suggestedNextSteps = [
      language === 'te'
        ? 'ప్రతిరోజూ మేత ప్రతిస్పందన మరియు నీటి స్థితిని నమోదు చేయండి.'
        : 'Continue recording daily feeding response and pond observations.',
      ...(missingItems.length > 0
        ? [
            language === 'te'
              ? 'లేని కొలతలను ల్యాబ్‌లో పరీక్షించండి.'
              : 'Arrange laboratory testing for the missing measurements.',
          ]
        : []),
      ...(comparisons.some((c) => c.parameter === 'dissolvedOxygen' && c.status !== 'normal')
        ? [
            language === 'te'
              ? 'ఏరేటర్ల పనితీరును తనిఖీ చేసి, మళ్లీ ఆక్సిజన్ పరీక్ష చేయించండి.'
              : 'Check aerator operation and arrange a follow-up dissolved oxygen test.',
          ]
        : []),
      ...(flagged.length > 0
        ? [
            language === 'te'
              ? 'ఏవైనా రసాయనాలు లేదా మందులు వేసే ముందు అర్హత కలిగిన నిపుణులను సంప్రదించండి.'
              : 'Consult a qualified fisheries professional before applying any treatment.',
          ]
        : []),
    ];

    const refSource =
      this.references.find((r) => r.species === pond.species)?.source ||
      'No approved reference ranges configured.';

    return {
      id: generateId('ana'),
      farmerId,
      pondId: pond.id,
      reportId: report.id,
      species: pond.species,
      language,
      overallStatus,
      comparisons,
      measuredSummary,
      possibleExplanations,
      possibleRisks,
      suggestedNextSteps,
      expertEscalation: {
        recommended: hasCritical || hasCaution,
        urgency: hasCritical ? 'urgent' : hasCaution ? 'soon' : 'routine',
        reason:
          language === 'te'
            ? hasCritical
              ? 'కొన్ని కొలతలు ప్రమాదకర పరిధిలో ఉన్నాయి. వెంటనే నిపుణులను సంప్రదించండి.'
              : hasCaution
              ? 'కొన్ని కొలతలలో స్వల్ప తేడాలు ఉన్నాయి. మళ్లీ పరీక్షించి అవసరమైతే నిపుణుల సలహా తీసుకోండి.'
              : 'ప్రస్తుతం అత్యవసర సూచనలు లేవు. సాధారణ పర్యవేక్షణ కొనసాగించండి.'
            : hasCritical
            ? 'One or more readings are well outside reference limits. Please contact a qualified expert promptly.'
            : hasCaution
            ? 'Some readings are outside the ideal range. Recheck and consult an expert if symptoms appear.'
            : 'No urgent escalation triggered from this report. Keep up routine monitoring.',
      },
      missingInfoQuestions: missingItems.map((m) =>
        language === 'te'
          ? `${m.parameter} కొలత ఈ నివేదికలో లేదు. ల్యాబ్‌లో పరీక్షించారో లేదో సరిచూడండి.`
          : `${m.parameter} is missing from this report. Please confirm if it was tested.`
      ),
      referenceSourceNote: refSource,
      aiEngine: 'deterministic_fallback',
      createdAt: new Date().toISOString(),
    };
  }
}

export const store = new AquaStore();
