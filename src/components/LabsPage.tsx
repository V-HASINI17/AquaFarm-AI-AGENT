import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Phone,
  MapPin,
  CheckCircle2,
  FlaskConical,
  Search,
  ExternalLink,
  Navigation,
  RefreshCw,
  AlertCircle,
  Globe,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { apiRequest, ApiError } from '../api/client';
import { LocationSelector, type LocationValue } from './LocationSelector';
import { TranslatedText } from './TranslatedText';
import { resolveDistrictCoords } from '../../shared/locations';
import { DEMO_LAB_HISTORY, DEMO_LAB_REPORTS, DEMO_LABS } from '../services/demoData';
import { loadDemoState } from '../services/demoStore';
import type {
  Laboratory,
  LaboratoryHistoryRecord,
  LaboratoryReport,
  NearbyCategory,
  NearbyResponse,
  NearbyService,
} from '../../shared/types';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

const NEARBY_CATEGORIES: Array<{ id: NearbyCategory; labelEn: string; labelTe: string }> = [
  { id: 'water_labs', labelEn: 'Water-Testing Labs', labelTe: 'నీటి పరీక్ష ల్యాబ్‌లు' },
  { id: 'aquaculture_labs', labelEn: 'Aquaculture Labs', labelTe: 'ఆక్వా ల్యాబ్‌లు' },
  { id: 'fisheries', labelEn: 'Fisheries Offices', labelTe: 'మత్స్యశాఖ కార్యాలయాలు' },
  { id: 'experts', labelEn: 'Aquaculture Experts', labelTe: 'ఆక్వా నిపుణులు' },
  { id: 'hatcheries', labelEn: 'Fish & Shrimp Hatcheries', labelTe: 'హ్యాచరీలు (విత్తన కేంద్రాలు)' },
  { id: 'feed', labelEn: 'Feed Suppliers', labelTe: 'మేత సరఫరాదారులు' },
  { id: 'vet', labelEn: 'Veterinary / Support', labelTe: 'పశువైద్య / ఆక్వా సహాయం' },
  { id: 'all', labelEn: 'All Services', labelTe: 'అన్ని సేవలు' },
];

const DEFAULT_AP_COORDS = { lat: 16.5062, lng: 80.648 };

interface LabsPageProps {
  labs: Laboratory[];
  defaultState?: string;
  defaultDistrict?: string;
  demoMode?: boolean;
}

export function LabsPage({
  labs,
  defaultState = 'Andhra Pradesh',
  defaultDistrict = '',
  demoMode = false,
}: LabsPageProps) {
  const { language, t } = useLanguage();
  const isTe = language === 'te';
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [loc, setLoc] = useState<LocationValue>({
    state: defaultState,
    district: defaultDistrict,
    locality: '',
    lat: null,
    lng: null,
  });
  const [appliedQuery, setAppliedQuery] = useState('');
  const [appliedLoc, setAppliedLoc] = useState<LocationValue>({
    state: defaultState,
    district: defaultDistrict,
    locality: '',
    lat: null,
    lng: null,
  });

  // Live Google Maps Places API (New) state
  const [nearbyCategory, setNearbyCategory] = useState<NearbyCategory>('water_labs');
  const [nearbyResults, setNearbyResults] = useState<NearbyService[]>([]);
  const [nearbyProvider, setNearbyProvider] = useState<string>('');
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState<string | null>(null);
  const [nearbyFetchedOnce, setNearbyFetchedOnce] = useState(false);
  const [selectedLab, setSelectedLab] = useState<Laboratory | null>(null);
  const [selectedReport, setSelectedReport] = useState<LaboratoryReport | null>(null);
  const [recordStatus, setRecordStatus] = useState<'all' | 'pending' | 'completed' | 'cancelled'>('all');
  const [recordSearch, setRecordSearch] = useState('');
  const [storedDemoLaboratoryData] = useState(() => demoMode ? loadDemoState() : null);
  const [labHistory] = useState<LaboratoryHistoryRecord[]>(() =>
    storedDemoLaboratoryData?.labHistory || DEMO_LAB_HISTORY
  );
  const [labReports] = useState<LaboratoryReport[]>(() =>
    storedDemoLaboratoryData?.labReports || DEMO_LAB_REPORTS
  );
  const directoryLabs = useMemo(() => {
    const sampleIds = new Set([...DEMO_LABS.map((lab) => lab.id), 'lab_demo_1', 'lab_demo_2']);
    return [...labs.filter((lab) => !sampleIds.has(lab.id)), ...DEMO_LABS];
  }, [labs]);
  const directoryServices = useMemo(
    () => [...new Set(directoryLabs.flatMap((lab) => lab.services))].sort((a, b) => a.localeCompare(b)),
    [directoryLabs]
  );

  const effectiveCoords = useMemo(() => {
    if (
      appliedLoc.lat !== null &&
      appliedLoc.lat !== undefined &&
      appliedLoc.lng !== null &&
      appliedLoc.lng !== undefined
    ) {
      return { lat: appliedLoc.lat, lng: appliedLoc.lng };
    }
    if (appliedLoc.district) {
      const resolved = resolveDistrictCoords(appliedLoc.district, appliedLoc.locality);
      if (resolved) return resolved;
    }
    if (defaultDistrict) {
      const resolved = resolveDistrictCoords(defaultDistrict);
      if (resolved) return resolved;
    }
    return DEFAULT_AP_COORDS;
  }, [appliedLoc, defaultDistrict]);

  const fetchNearby = useCallback(
    async (category: NearbyCategory, coords: { lat: number; lng: number }, queryText: string) => {
      setNearbyLoading(true);
      setNearbyError(null);
      try {
        const qs = new URLSearchParams({
          lat: String(coords.lat),
          lng: String(coords.lng),
          category,
          radiusMeters: '30000',
          language: isTe ? 'te' : 'en',
        });
        if (queryText.trim()) qs.set('query', queryText.trim());
        const resp = await apiRequest<NearbyResponse>(`/api/nearby?${qs.toString()}`);
        setNearbyResults(resp.results || []);
        setNearbyProvider(resp.provider || 'Google Maps Places API (New)');
        setNearbyFetchedOnce(true);
      } catch (err) {
        setNearbyResults([]);
        setNearbyError(
          err instanceof ApiError
            ? err.message
            : isTe
            ? 'సమీప సేవలను పొందడంలో సమస్య వచ్చింది. దయచేసి మళ్లీ ప్రయత్నించండి.'
            : 'Unable to fetch nearby services right now. Please try again.'
        );
        setNearbyFetchedOnce(true);
      } finally {
        setNearbyLoading(false);
      }
    },
    [isTe]
  );

  useEffect(() => {
    void fetchNearby(nearbyCategory, effectiveCoords, appliedQuery);
  }, [nearbyCategory, effectiveCoords, appliedQuery, fetchNearby]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedQuery(search);
    setAppliedLoc(loc);
  };

  const filtered = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase();
    const dFilter = appliedLoc.district.trim().toLowerCase();
    const lFilter = appliedLoc.locality.trim().toLowerCase();
    return directoryLabs
      .filter((lab) => {
        if (appliedLoc.state && lab.state && lab.state.toLowerCase() !== appliedLoc.state.toLowerCase()) {
          return false;
        }
        if (dFilter && !lab.district.toLowerCase().includes(dFilter)) {
          return false;
        }
        if (
          lFilter &&
          !`${lab.locality} ${lab.address} ${lab.name}`.toLowerCase().includes(lFilter)
        ) {
          return false;
        }
        if (serviceFilter !== 'all' && !lab.services.some((service) => service.toLowerCase() === serviceFilter.toLowerCase())) {
          return false;
        }
        if (availabilityFilter !== 'all' && lab.status !== availabilityFilter) {
          return false;
        }
        if (q) {
          return `${lab.name} ${lab.district} ${lab.locality} ${lab.address}`
            .toLowerCase()
            .includes(q);
        }
        return true;
      })
      .map((lab) => ({
        ...lab,
        distanceKm:
          appliedLoc.lat !== null &&
          appliedLoc.lat !== undefined &&
          appliedLoc.lng !== null &&
          appliedLoc.lng !== undefined &&
          lab.lat !== null &&
          lab.lng !== null
            ? haversineKm(appliedLoc.lat, appliedLoc.lng, lab.lat, lab.lng)
            : null,
      }))
      .sort((a, b) => {
        if (a.distanceKm !== null && b.distanceKm !== null) return a.distanceKm - b.distanceKm;
        if (a.distanceKm !== null) return -1;
        if (b.distanceKm !== null) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [directoryLabs, appliedLoc, appliedQuery, serviceFilter, availabilityFilter]);

  const matchingLabHistory = useMemo(() => {
    const query = recordSearch.trim().toLowerCase();
    return labHistory.filter((record) => {
      if (recordStatus !== 'all' && record.status !== recordStatus) return false;
      return !query || `${record.laboratoryName} ${record.pondName}`.toLowerCase().includes(query);
    });
  }, [labHistory, recordSearch, recordStatus]);

  const matchingLabReports = useMemo(() => {
    const query = recordSearch.trim().toLowerCase();
    return labReports.filter((record) => {
      if (recordStatus !== 'all' && record.status !== recordStatus) return false;
      return !query || `${record.laboratoryName} ${record.pondName}`.toLowerCase().includes(query);
    });
  }, [labReports, recordSearch, recordStatus]);

  const locationUrl = (lab: Laboratory) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lab.lat},${lab.lng}`)}`;

  const activeCategoryLabel =
    NEARBY_CATEGORIES.find((c) => c.id === nearbyCategory)?.[isTe ? 'labelTe' : 'labelEn'] || '';

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="border-b border-[#D8E0E8] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0E3A63]">
          {isTe ? 'సమీప ఆక్వా సేవలు & ప్రయోగశాలలు' : 'Nearby Aquaculture Services & Labs'}
        </h1>
        <p className="mt-1 text-base text-[#4A5A6A]">
          {isTe
            ? 'మీ ప్రాంతం చుట్టూ ఉన్న నీటి పరీక్ష ల్యాబ్‌లు, మత్స్యశాఖ కార్యాలయాలు, హ్యాచరీలు, మేత సరఫరాదారులు మరియు నిపుణులను కనుగొనండి.'
            : 'Find live nearby water-testing labs, aquaculture labs, fisheries offices, experts, hatcheries, feed suppliers, and veterinary support.'}
        </p>
      </div>

      <p className="text-sm sm:text-base bg-[#EEF4FA] border border-[#C6D8EC] text-[#0E3A63] rounded p-4">
        {t('labsWorkflowNote')}
      </p>

      <p className="text-sm sm:text-base bg-[#F2F5F8] border border-[#D8E0E8] text-[#4A5A6A] rounded p-4">
        {isTe
          ? 'డెమో ల్యాబ్ పేర్లు, చిరునామాలు, ఫోన్ నంబర్లు, సమన్వయాలు మరియు అందుబాటు స్థితి కల్పితం. ఫోన్ నంబర్లు పరీక్ష కోసం మాత్రమే; మ్యాప్ స్థానాలు సూచనాత్మకమైనవి, ధృవీకరించబడలేదు.'
          : 'Demo laboratory names, addresses, phone numbers, coordinates, and availability are fictional. Phone numbers are for demonstration only; map locations are illustrative and not verified.'}
      </p>

      {/* Centralized Location Selector + Explicit Search Button */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white border border-[#D8E0E8] rounded-md p-4 sm:p-5 space-y-4"
      >
        <LocationSelector
          value={loc}
          onChange={setLoc}
          showUseMyLocation
          allowAllDistricts
          compact
        />
        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-[#E6ECF2]">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isTe
                ? 'ల్యాబ్, హ్యాచరీ లేదా ప్రాంతం పేరు వెతకండి...'
                : 'Search lab, hatchery, feed dealer, or town name...'
            }
            className="flex-1 min-h-[46px] px-3.5 rounded border border-[#B9C6D3] text-base"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded bg-[#0E3A63] hover:bg-[#0A2B4B] text-white font-semibold whitespace-nowrap"
          >
            <Search className="w-4 h-4" />
            <span>{t('searchBtn')}</span>
          </button>
          {(loc.district || loc.locality || search || appliedLoc.district || appliedQuery || serviceFilter !== 'all' || availabilityFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                const reset = { state: loc.state, district: '', locality: '', lat: null, lng: null };
                setSearch('');
                setAppliedQuery('');
                setServiceFilter('all');
                setAvailabilityFilter('all');
                setLoc(reset);
                setAppliedLoc(reset);
              }}
              className="min-h-[46px] px-4 rounded border border-[#D8E0E8] text-sm font-semibold hover:bg-[#F2F5F8] whitespace-nowrap"
            >
              {t('clearFilter')}
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="block text-sm font-semibold text-[#14212E]">
              {isTe ? 'పరీక్ష సేవ' : 'Testing service'}
            </span>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded border border-[#B9C6D3] bg-white text-sm"
            >
              <option value="all">{isTe ? 'అన్ని సేవలు' : 'All services'}</option>
              {directoryServices.map((service) => (
                <option key={service} value={service}>{service}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-sm font-semibold text-[#14212E]">
              {isTe ? 'అందుబాటు' : 'Availability'}
            </span>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded border border-[#B9C6D3] bg-white text-sm"
            >
              <option value="all">{isTe ? 'అన్ని స్థితులు' : 'All statuses'}</option>
              <option value="available">{isTe ? 'అందుబాటులో ఉంది' : 'Available'}</option>
              <option value="temporarily_unavailable">{isTe ? 'తాత్కాలికంగా అందుబాటులో లేదు' : 'Temporarily unavailable'}</option>
            </select>
          </label>
        </div>
      </form>

      {/* Live Google Maps Nearby Services Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#0E3A63]">
              {isTe ? 'లైవ్ సమీప సేవలు (Google Maps)' : 'Live Nearby Services (Google Maps)'}
            </h2>
            <p className="text-xs text-[#4A5A6A] tabular-nums mt-0.5">
              {isTe ? 'శోధన కేంద్రం' : 'Search center'}:{' '}
              {[appliedLoc.locality, appliedLoc.district || defaultDistrict].filter(Boolean).join(', ') ||
                (isTe ? 'విజయవాడ, ఆంధ్రప్రదేశ్' : 'Vijayawada, Andhra Pradesh')}{' '}
              ({effectiveCoords.lat.toFixed(3)}, {effectiveCoords.lng.toFixed(3)})
              {nearbyProvider ? (
                <>
                  {' '}
                  · <TranslatedText text={nearbyProvider} />
                </>
              ) : null}
            </p>
          </div>
          <button
            type="button"
            disabled={nearbyLoading}
            onClick={() => void fetchNearby(nearbyCategory, effectiveCoords, appliedQuery)}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded border border-[#D8E0E8] bg-white hover:bg-[#F2F5F8] text-sm font-semibold text-[#14212E]"
          >
            <RefreshCw className={`w-4 h-4 ${nearbyLoading ? 'animate-spin' : ''}`} />
            <span>{isTe ? 'మళ్లీ లోడ్ చేయండి' : 'Refresh'}</span>
          </button>
        </div>

        {/* Category Selector Buttons */}
        <div className="flex flex-wrap gap-2">
          {NEARBY_CATEGORIES.map((cat) => {
            const active = cat.id === nearbyCategory;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setNearbyCategory(cat.id)}
                className={`min-h-[40px] px-3.5 rounded border text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#0E3A63] border-[#0E3A63] text-white'
                    : 'bg-white border-[#C6D8EC] text-[#0E3A63] hover:bg-[#EEF4FA]'
                }`}
              >
                {isTe ? cat.labelTe : cat.labelEn}
              </button>
            );
          })}
        </div>

        {nearbyError && (
          <div
            role="alert"
            className="p-4 rounded-md bg-[#FFF8EB] border border-[#F0D399] text-[#7A4800] text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{nearbyError}</span>
          </div>
        )}

        {nearbyLoading ? (
          <div className="bg-white border border-[#D8E0E8] rounded-md p-6 text-center text-[#4A5A6A] text-sm">
            {isTe
              ? `${activeCategoryLabel} వివరాలు Google Maps నుండి లోడ్ అవుతున్నాయి...`
              : `Searching nearby ${activeCategoryLabel.toLowerCase()} on Google Maps...`}
          </div>
        ) : nearbyResults.length === 0 && nearbyFetchedOnce && !nearbyError ? (
          <div className="bg-white border border-[#D8E0E8] rounded-md p-6 text-center space-y-1.5">
            <p className="font-semibold text-[#14212E]">
              {isTe
                ? 'ఈ ప్రాంతం సమీపంలో ఈ విభాగంలో ఫలితాలు దొరకలేదు.'
                : 'No matching services found in this category near the selected location.'}
            </p>
            <p className="text-sm text-[#4A5A6A]">
              {isTe
                ? 'వేరే విభాగాన్ని ఎంచుకోండి లేదా జిల్లా/పట్టణం పేరు మార్చి మళ్లీ వెతకండి.'
                : 'Try another category or pick a nearby district/town above.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nearbyResults.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#D8E0E8] rounded-md p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-[#0E3A63] leading-snug">
                      <TranslatedText text={item.name} />
                    </h3>
                    {item.distanceKm !== null && (
                      <span className="text-xs font-bold text-[#145339] bg-[#EDF6F1] border border-[#B8DEC9] px-2 py-0.5 rounded whitespace-nowrap tabular-nums">
                        ~{item.distanceKm} {t('labsDistanceUnit')}
                      </span>
                    )}
                  </div>
                  {item.address && (
                    <p className="text-sm text-[#14212E] flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#4A5A6A] shrink-0 mt-0.5" />
                      <span><TranslatedText text={item.address} /></span>
                    </p>
                  )}
                  {item.phone && (
                    <p className="text-sm text-[#14212E] flex items-center gap-2 tabular-nums">
                      <Phone className="w-4 h-4 text-[#1B6B4A] shrink-0" />
                      <span>{item.phone}</span>
                    </p>
                  )}
                  {item.businessStatus && item.businessStatus !== 'OPERATIONAL' && (
                    <p className="text-xs font-semibold text-[#7A4800]">
                      {item.businessStatus.replace(/_/g, ' ')}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E6ECF2] flex flex-wrap gap-2">
                  {item.phone && (
                    <a
                      href={`tel:${item.phone.replace(/[^0-9+]/g, '')}`}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded bg-[#1B6B4A] hover:bg-[#145339] text-white font-semibold text-sm"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{t('callNow')}</span>
                    </a>
                  )}
                  <a
                    href={item.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded bg-[#0E3A63] hover:bg-[#0A2B4B] text-white font-semibold text-sm"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>{isTe ? 'దిశలు (Directions)' : 'Directions'}</span>
                  </a>
                  <a
                    href={item.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded border border-[#0E3A63] text-[#0E3A63] hover:bg-[#EEF4FA] font-semibold text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{isTe ? 'మ్యాప్‌లో చూడండి' : 'View on Map'}</span>
                  </a>
                  {item.websiteUri && (
                    <a
                      href={item.websiteUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded border border-[#D8E0E8] text-[#14212E] hover:bg-[#F2F5F8] font-semibold text-sm"
                    >
                      <Globe className="w-4 h-4" />
                      <span>{isTe ? 'వెబ్‌సైట్' : 'Website'}</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Verified Directory Listing */}
      <section className="space-y-4 pt-4 border-t border-[#D8E0E8]">
        <div>
          <h2 className="text-xl font-bold text-[#14212E]">
            {isTe ? 'ప్రయోగశాలల జాబితా' : 'Laboratory Directory'}
          </h2>
          <p className="text-sm text-[#4A5A6A]">
            {isTe
              ? 'నమూనా ప్రయోగశాల వివరాలను పరిశీలించి, పరీక్ష వివరాల కోసం సంప్రదించండి.'
              : 'Browse sample laboratory listings and check their test services and details.'}
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-[#D8E0E8] rounded-md p-8 text-center space-y-2.5">
            <FlaskConical className="w-10 h-10 text-[#4A5A6A] mx-auto" />
            <h3 className="text-lg font-bold text-[#14212E]">{t('labsEmptyTitle')}</h3>
            <p className="text-sm sm:text-base text-[#4A5A6A] max-w-2xl mx-auto">
              {t('labsEmptyDesc')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((lab) => (
              <article key={lab.id} className="bg-white border border-[#D8E0E8] rounded-md p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-lg font-bold text-[#0E3A63] leading-snug">
                      <TranslatedText text={lab.name} />
                    </h3>
                    <p className="text-sm text-[#4A5A6A] mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span><TranslatedText text={[lab.locality, lab.district].filter(Boolean).join(', ')} /></span>
                      {lab.laboratoryId && <><span aria-hidden="true">·</span><span>{lab.laboratoryId}</span></>}
                      <span className="px-2 py-0.5 rounded bg-[#F2F5F8] text-[#4A5A6A] text-xs font-semibold">
                        {lab.isDemo
                          ? isTe ? 'కల్పిత డెమో డేటా' : 'Fictional demo data'
                          : lab.verified ? t('verified') : t('unverified')}
                      </span>
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-[#14212E] flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#4A5A6A] shrink-0 mt-1" />
                    <span>
                      <TranslatedText text={lab.address} />
                      {lab.distanceKm !== null && (
                        <span className="block text-sm text-[#4A5A6A] tabular-nums">
                          ~{lab.distanceKm} {t('labsDistanceUnit')}
                        </span>
                      )}
                    </span>
                  </p>

                  {lab.timings && (
                    <p className="text-sm text-[#4A5A6A]">
                      <span className="font-semibold text-[#14212E]">{t('labsTimings')}:</span>{' '}
                      <TranslatedText text={lab.timings} />
                    </p>
                  )}

                  {lab.description && (
                    <p className="text-sm text-[#4A5A6A]">{lab.description}</p>
                  )}

                  {lab.services.length > 0 && (
                    <p className="text-sm text-[#4A5A6A]">
                      <span className="font-semibold text-[#14212E]">{t('labsServices')}:</span>{' '}
                      <TranslatedText text={lab.services.join(', ')} />
                    </p>
                  )}

                  {lab.isDemo ? (
                    <p className="text-sm font-semibold text-[#4A5A6A]">
                      {isTe
                        ? `డెమో స్థితి: ${lab.status === 'available' ? 'అందుబాటులో ఉంది' : 'తాత్కాలికంగా అందుబాటులో లేదు'} — ధృవీకరించబడలేదు`
                        : `Demo status: ${lab.status === 'available' ? 'Available' : 'Temporarily Unavailable'} — not verified`}
                    </p>
                  ) : (
                    <p className="text-sm flex items-center gap-1.5 text-[#14212E]">
                      {lab.onSiteTestingVerified ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#1B6B4A] shrink-0" />
                          <span>{t('onSiteYes')}</span>
                        </>
                      ) : (
                        <span className="text-[#4A5A6A]">{t('onSiteNo')}</span>
                      )}
                    </p>
                  )}
                  {lab.isDemo && (
                    <p className="text-xs text-[#4A5A6A]">
                      {isTe ? 'ఫోన్ నంబర్ (కల్పిత డెమో మాత్రమే)' : 'Phone number (fictional demo only)'}: {lab.phone}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E6ECF2] flex flex-wrap gap-2.5">
                  {lab.phone && (
                    <a
                      href={`tel:${lab.phone.replace(/[^0-9+]/g, '')}`}
                      className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 flex-1 sm:flex-initial rounded bg-[#1B6B4A] hover:bg-[#145339] text-white font-semibold"
                    >
                      <Phone className="w-4 h-4" />
                      <span className="tabular-nums">
                        {isTe ? 'ప్రయోగశాలకు కాల్ చేయండి' : 'Call Laboratory'}
                        {lab.isDemo ? ` · ${isTe ? 'డెమో' : 'Demo'}` : ''}
                      </span>
                    </a>
                  )}
                  <a
                    href={lab.lat !== null && lab.lng !== null
                      ? locationUrl(lab)
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${lab.name} ${lab.address || ''} ${lab.district} Andhra Pradesh`
                        )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded border border-[#0E3A63] text-[#0E3A63] hover:bg-[#EEF4FA] font-semibold text-sm"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>{isTe ? 'స్థానం చూడండి' : 'View Location'}</span>
                  </a>
                  {lab.isDemo && lab.lat !== null && lab.lng !== null && (
                    <span className="text-xs text-[#7A4800] self-center">
                      {isTe ? 'సూచనాత్మక స్థానం' : 'Illustrative location'}: {lab.lat}, {lab.lng}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedLab(lab)}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded border border-[#D8E0E8] text-[#14212E] hover:bg-[#F2F5F8] font-semibold text-sm"
                  >
                    {isTe ? 'వివరాలు చూడండి' : 'View Details'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 pt-4 border-t border-[#D8E0E8]">
        <div>
          <h2 className="text-xl font-bold text-[#14212E]">
            {isTe ? 'ప్రయోగశాల చరిత్ర & నివేదికలు' : 'Laboratory History & Reports'}
          </h2>
          <p className="text-sm text-[#4A5A6A]">
            {isTe
              ? 'ఇవి నమూనా ప్రదర్శన రికార్డులు మాత్రమే; రైతు సమర్పించిన నిజమైన అభ్యర్థనలు లేదా నివేదికలు కావు.'
              : 'These are sample demonstration records only, not real farmer requests or submitted reports.'}
          </p>
        </div>

        <div className="bg-white border border-[#D8E0E8] rounded-md p-4 space-y-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label={isTe ? 'స్థితి ఫిల్టర్' : 'Filter by status'}>
            {(['all', 'pending', 'completed', 'cancelled'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setRecordStatus(status)}
                aria-pressed={recordStatus === status}
                className={`min-h-[40px] px-4 rounded border text-sm font-semibold ${
                  recordStatus === status
                    ? 'bg-[#0E3A63] border-[#0E3A63] text-white'
                    : 'bg-white border-[#C6D8EC] text-[#0E3A63] hover:bg-[#EEF4FA]'
                }`}
              >
                {status === 'all'
                  ? isTe ? 'అన్నీ' : 'All'
                  : status === 'pending'
                  ? isTe ? 'పెండింగ్' : 'Pending'
                  : status === 'completed'
                  ? isTe ? 'పూర్తయినవి' : 'Completed'
                  : isTe ? 'రద్దు' : 'Cancelled'}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={recordSearch}
            onChange={(event) => setRecordSearch(event.target.value)}
            placeholder={isTe ? 'ప్రయోగశాల లేదా చెరువు పేరుతో వెతకండి' : 'Search by laboratory or pond name'}
            className="w-full min-h-[44px] px-3.5 rounded border border-[#B9C6D3] text-base"
          />
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-bold text-[#0E3A63]">
            {isTe ? 'ప్రయోగశాల చరిత్ర' : 'Laboratory History'}
          </h3>
          {matchingLabHistory.length === 0 ? (
            <p className="bg-white border border-[#D8E0E8] rounded-md p-4 text-sm text-[#4A5A6A]">
              {isTe ? 'ఈ ఫిల్టర్‌కు రికార్డులు లేవు.' : 'No history records match this filter.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchingLabHistory.map((record) => (
                <article key={record.id} className="bg-white border border-[#D8E0E8] rounded-md p-4 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="font-bold text-[#0E3A63]">{record.laboratoryName}</h4>
                    <span className="px-2 py-1 rounded bg-[#F2F5F8] text-[#4A5A6A] text-xs font-semibold">
                      {isTe ? 'నమూనా' : 'SAMPLE'}
                    </span>
                  </div>
                  <p className="text-sm text-[#14212E]"><strong>{isTe ? 'తేదీ' : 'Date'}:</strong> {record.requestedAt}</p>
                  <p className="text-sm text-[#14212E]"><strong>{isTe ? 'చెరువు' : 'Pond'}:</strong> {record.pondName}</p>
                  <p className="text-sm text-[#14212E]"><strong>{isTe ? 'పరీక్ష' : 'Test requested'}:</strong> {record.testRequested}</p>
                  <p className="text-sm text-[#14212E]">
                    <strong>{isTe ? 'అభ్యర్థన స్థితి' : 'Request status'}:</strong>{' '}
                    {record.status === 'pending'
                      ? isTe ? 'పెండింగ్' : 'Pending'
                      : record.status === 'completed'
                      ? isTe ? 'పూర్తయింది' : 'Completed'
                      : isTe ? 'రద్దు' : 'Cancelled'}
                  </p>
                  <p className="text-sm text-[#4A5A6A]"><strong>{isTe ? 'గమనికలు' : 'Notes'}:</strong> {record.notes}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-bold text-[#0E3A63]">
            {isTe ? 'ప్రయోగశాల నివేదికలు' : 'Laboratory Reports'}
          </h3>
          {matchingLabReports.length === 0 ? (
            <p className="bg-white border border-[#D8E0E8] rounded-md p-4 text-sm text-[#4A5A6A]">
              {isTe ? 'ఈ ఫిల్టర్‌కు నివేదికలు లేవు.' : 'No reports match this filter.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchingLabReports.map((report) => (
                <article key={report.id} className="bg-white border border-[#D8E0E8] rounded-md p-4 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-[#0E3A63]">{report.id}</h4>
                      <p className="text-sm text-[#14212E]">{report.laboratoryName}</p>
                    </div>
                    <span className="px-2 py-1 rounded bg-[#F2F5F8] text-[#4A5A6A] text-xs font-semibold">
                      {isTe ? 'నమూనా నివేదిక' : 'SAMPLE REPORT'}
                    </span>
                  </div>
                  <p className="text-sm text-[#14212E]"><strong>{isTe ? 'చెరువు' : 'Pond'}:</strong> {report.pondName}</p>
                  <p className="text-sm text-[#14212E]">
                    <strong>{isTe ? 'నమూనా తేదీ' : 'Sample date'}:</strong> {report.sampleCollectionDate}
                    {' · '}<strong>{isTe ? 'నివేదిక తేదీ' : 'Report date'}:</strong> {report.reportDate}
                  </p>
                  <p className="text-sm text-[#14212E]">
                    pH {report.ph} · DO {report.dissolvedOxygen} mg/L · {isTe ? 'అమ్మోనియా' : 'Ammonia'} {report.ammonia} mg/L
                  </p>
                  <p className="text-sm text-[#14212E]">
                    {isTe ? 'ఉష్ణోగ్రత' : 'Temperature'} {report.temperature} °C · {isTe ? 'లవణీయత' : 'Salinity'} {report.salinity} ppt
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#14212E]">
                      <strong>{isTe ? 'స్థితి' : 'Report status'}:</strong>{' '}
                      {report.status === 'completed' ? isTe ? 'పూర్తయింది' : 'Completed' : report.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedReport(report)}
                      className="min-h-[40px] px-3 rounded bg-[#0E3A63] text-white text-sm font-semibold"
                    >
                      {isTe ? 'నివేదిక చూడండి' : 'View Report'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {(selectedLab || selectedReport) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedLab(null);
              setSelectedReport(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="lab-detail-title"
            className="bg-white rounded-md border border-[#D8E0E8] p-5 sm:p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="lab-detail-title" className="text-xl font-bold text-[#0E3A63]">
                  {selectedLab ? selectedLab.name : selectedReport?.id}
                </h2>
                <p className="text-sm text-[#4A5A6A] font-semibold">
                  {selectedLab
                    ? selectedLab.isDemo
                      ? isTe ? 'కల్పిత డెమో ప్రయోగశాల వివరాలు' : 'Fictional demo laboratory details'
                      : isTe ? 'ప్రయోగశాల వివరాలు' : 'Laboratory details'
                    : isTe ? 'నమూనా నివేదిక — నిజమైన పరీక్ష ఫలితాలు కావు' : 'Sample report — not real test results'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedLab(null);
                  setSelectedReport(null);
                }}
                aria-label={isTe ? 'మూసివేయి' : 'Close'}
                className="min-h-[40px] min-w-[40px] rounded border border-[#D8E0E8] text-[#14212E]"
              >
                <X className="w-5 h-5 mx-auto" />
              </button>
            </div>

            {selectedLab && (
              <div className="space-y-2 text-sm text-[#14212E]">
                <p><strong>{isTe ? 'ప్రయోగశాల ID' : 'Laboratory ID'}:</strong> {selectedLab.laboratoryId || selectedLab.id}</p>
                <p><strong>{isTe ? 'చిరునామా' : 'Address'}:</strong> {selectedLab.address}</p>
                <p><strong>{isTe ? 'జిల్లా' : 'District'}:</strong> {selectedLab.district}, Andhra Pradesh</p>
                <p>
                  <strong>
                    {selectedLab.isDemo
                      ? isTe ? 'ఫోన్ (కల్పిత డెమో మాత్రమే)' : 'Phone (fictional demo only)'
                      : isTe ? 'ఫోన్' : 'Phone'}:
                  </strong>{' '}
                  {selectedLab.phone}
                </p>
                <p><strong>{isTe ? 'సేవలు' : 'Services'}:</strong> {selectedLab.services.join(', ')}</p>
                <p><strong>{isTe ? 'పని వేళలు' : 'Operating hours'}:</strong> {selectedLab.timings}</p>
                {selectedLab.status && (
                  <p>
                    <strong>
                      {selectedLab.isDemo
                        ? isTe ? 'స్థితి (ధృవీకరించబడలేదు)' : 'Status (not verified)'
                        : isTe ? 'స్థితి' : 'Status'}:
                    </strong>{' '}
                    {selectedLab.status === 'available' ? 'Available' : 'Temporarily Unavailable'}
                  </p>
                )}
                <p>{selectedLab.description}</p>
                {selectedLab.lat !== null && selectedLab.lng !== null && (
                  <>
                    <p>
                      <strong>
                        {selectedLab.isDemo
                          ? isTe ? 'సూచనాత్మక GPS' : 'Illustrative GPS'
                          : 'GPS'}:
                      </strong>{' '}
                      {selectedLab.lat}, {selectedLab.lng}
                    </p>
                    <a
                      href={locationUrl(selectedLab)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 px-4 rounded bg-[#0E3A63] text-white font-semibold"
                    >
                      <MapPin className="w-4 h-4" />
                      {selectedLab.isDemo
                        ? isTe ? 'సూచనాత్మక స్థానాన్ని మ్యాప్‌లో చూడండి' : 'View illustrative location on map'
                        : isTe ? 'మ్యాప్‌లో స్థానం చూడండి' : 'View location on map'}
                    </a>
                  </>
                )}
              </div>
            )}

            {selectedReport && (
              <div className="space-y-2 text-sm text-[#14212E]">
                <p><strong>{isTe ? 'ప్రయోగశాల' : 'Laboratory'}:</strong> {selectedReport.laboratoryName}</p>
                <p><strong>{isTe ? 'చెరువు' : 'Pond'}:</strong> {selectedReport.pondName}</p>
                <p><strong>{isTe ? 'నమూనా సేకరణ తేదీ' : 'Sample collection date'}:</strong> {selectedReport.sampleCollectionDate}</p>
                <p><strong>{isTe ? 'నివేదిక తేదీ' : 'Report date'}:</strong> {selectedReport.reportDate}</p>
                <p>pH: {selectedReport.ph}</p>
                <p>{isTe ? 'కరిగిన ఆక్సిజన్ (DO)' : 'Dissolved Oxygen (DO)'}: {selectedReport.dissolvedOxygen} mg/L</p>
                <p>{isTe ? 'అమ్మోనియా' : 'Ammonia'}: {selectedReport.ammonia} mg/L</p>
                <p>{isTe ? 'ఉష్ణోగ్రత' : 'Temperature'}: {selectedReport.temperature} °C</p>
                <p>{isTe ? 'లవణీయత' : 'Salinity'}: {selectedReport.salinity} ppt</p>
                <p><strong>{isTe ? 'నివేదిక స్థితి' : 'Report status'}:</strong> {selectedReport.status}</p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
