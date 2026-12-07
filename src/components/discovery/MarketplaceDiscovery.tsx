import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ACTIVITY_FORMATS,
  ALL_INDIAN_LANGUAGES,
  CITY_HUBS,
  CITY_NEIGHBORHOODS,
} from '../../data/sathiData';
import {
  CompanionStylePreference,
  filterAndSortCompanions,
  inferCompanionStyle,
  isLgbtqCompanion,
} from '../../domain/marketplaceRules';
import { CityHub, Companion, MapConfig } from '../../types/sathi';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { MOTION_DURATION, MOTION_EASE_OUT } from '../../motion/motionTokens';
import { AccessibleModal } from '../common/AccessibleModal';
import { DraggableBottomSheet } from '../common/DraggableBottomSheet';
import { HeartSaveButton } from '../common/HeartSaveButton';
import { HorizontalCarousel } from '../common/HorizontalCarousel';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { SathiSelect } from '../common/SathiSelect';
import { SathiInteractiveMap } from '../map/SathiInteractiveMap';
import { getVenueMapEntries, resolveVenueCoords } from '../../data/geoCoordinates';

interface MarketplaceDiscoveryProps {
  companions: Companion[];
  savedIds: string[];
  selectedCity: CityHub;
  searchQuery: string;
  mapConfig?: MapConfig;
  initialCompanionStyle?: CompanionStylePreference;
  initialActivity?: string;
  initialLanguage?: string;
  onSelectCity: (city: CityHub) => void;
  onSearchChange: (q: string) => void;
  onOpenProfile: (companion: Companion) => void;
  onToggleSave: (companionId: string) => void;
  onToast: (message: string, tone?: 'teal' | 'terracotta') => void;
}

export const MarketplaceDiscovery: React.FC<MarketplaceDiscoveryProps> = ({
  companions,
  savedIds,
  selectedCity,
  searchQuery,
  mapConfig,
  initialCompanionStyle = 'all',
  initialActivity = 'All',
  initialLanguage = 'All',
  onSelectCity,
  onSearchChange,
  onOpenProfile,
  onToggleSave,
  onToast,
}) => {
  const { prefersReducedMotion, canHover } = useMotionCapabilities();
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [cityScopeAll, setCityScopeAll] = useState<boolean>(false);
  const [companionStyle, setCompanionStyle] = useState<CompanionStylePreference>(
    initialCompanionStyle
  );
  const [selectedNeighborhoods, setSelectedNeighborhoods] = useState<string[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<string>(initialActivity);
  const [minVettingTier, setMinVettingTier] = useState<number>(1);
  const [maxHourlyRate, setMaxHourlyRate] = useState<number>(5000);
  const [availableTodayOnly, setAvailableTodayOnly] = useState(false);
  const [weekendOnly, setWeekendOnly] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>(initialLanguage);
  const [sortBy, setSortBy] = useState<'recommended' | 'rating' | 'rate-low' | 'rate-high'>('recommended');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickEnquiryTarget, setQuickEnquiryTarget] = useState<Companion | null>(null);
  const [enquiryNote, setEnquiryNote] = useState('');
  const [enquiryActivity, setEnquiryActivity] = useState('Cafe Chats');
  const [activeMapCompanionId, setActiveMapCompanionId] = useState<string>('aanya-s');

  useEffect(() => {
    setCompanionStyle(initialCompanionStyle);
  }, [initialCompanionStyle]);

  useEffect(() => {
    setSelectedActivity(initialActivity);
  }, [initialActivity]);

  useEffect(() => {
    setSelectedLanguage(initialLanguage);
  }, [initialLanguage]);

  useEffect(() => {
    setCityScopeAll(false);
  }, [selectedCity]);

  const effectiveCity: CityHub | 'All' = cityScopeAll ? 'All' : selectedCity;
  const cityNeighborhoods = cityScopeAll ? [] : CITY_NEIGHBORHOODS[selectedCity] || [];

  const filteredCompanions = useMemo(
    () =>
      filterAndSortCompanions(companions, {
        city: effectiveCity,
        companionStyle,
        neighborhoodKeys: selectedNeighborhoods,
        activity: selectedActivity,
        minVettingTier,
        maxHourlyRate,
        availableTodayOnly,
        weekendOnly,
        language: selectedLanguage,
        searchQuery,
        sortBy,
      }),
    [
      companions,
      effectiveCity,
      companionStyle,
      selectedNeighborhoods,
      selectedActivity,
      minVettingTier,
      maxHourlyRate,
      availableTodayOnly,
      weekendOnly,
      selectedLanguage,
      searchQuery,
      sortBy,
    ]
  );

  const toggleNeighborhood = (key: string) => {
    setSelectedNeighborhoods((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const resetFilters = () => {
    setCompanionStyle('all');
    setSelectedNeighborhoods([]);
    setSelectedActivity('All');
    setMinVettingTier(1);
    setMaxHourlyRate(5000);
    setAvailableTodayOnly(false);
    setWeekendOnly(false);
    setSelectedLanguage('All');
    onSearchChange('');
  };

  const activeMapCompanion =
    filteredCompanions.find((c) => c.id === activeMapCompanionId) ||
    filteredCompanions[0] ||
    companions[0];

  const activeFilterCount =
    (companionStyle !== 'all' ? 1 : 0) +
    selectedNeighborhoods.length +
    (selectedActivity !== 'All' ? 1 : 0) +
    (minVettingTier > 1 ? 1 : 0) +
    (maxHourlyRate < 5000 ? 1 : 0) +
    (availableTodayOnly ? 1 : 0) +
    (weekendOnly ? 1 : 0) +
    (selectedLanguage !== 'All' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const renderFiltersContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-on-surface flex items-center gap-2">
          <Icon name="tune" className="text-primary-ink text-[18px]" />
          Discovery Filters
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-bold text-primary-ink hover:underline"
        >
          Reset All
        </button>
      </div>

      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-2.5">
          Companion Preference
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'all' as const, label: 'All' },
            { id: 'girlfriend' as const, label: 'Girlfriend' },
            { id: 'boyfriend' as const, label: 'Boyfriend' },
            { id: 'lgbtq' as const, label: 'LGBTQ+ Safe' },
          ].map((roleOpt) => (
            <button
              key={roleOpt.id}
              type="button"
              onClick={() => setCompanionStyle(roleOpt.id)}
              className={`py-2 px-2 rounded-xl text-xs font-bold border transition-colors ${
                companionStyle === roleOpt.id
                  ? roleOpt.id === 'lgbtq'
                    ? 'sathi-rainbow-cta border-transparent shadow-xs'
                    : 'bg-primary text-white border-primary'
                  : roleOpt.id === 'lgbtq'
                    ? 'sathi-rainbow-badge hover:opacity-90'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'
              }`}
            >
              <span className={companionStyle !== roleOpt.id && roleOpt.id === 'lgbtq' ? 'sathi-rainbow-text' : ''}>
                {roleOpt.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {cityNeighborhoods.length > 0 && (
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-2.5">
            {selectedCity} Neighborhoods
          </p>
          <div className="space-y-1.5">
            {cityNeighborhoods.map((nb) => {
              const checked = selectedNeighborhoods.includes(nb.key);
              return (
                <label
                  key={nb.key}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer text-xs font-medium border transition-colors ${
                    checked
                      ? 'bg-primary-fixed/30 border-primary/40 text-on-surface font-semibold'
                      : 'bg-surface-container-low/60 border-transparent hover:bg-surface-container text-on-surface-variant'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleNeighborhood(nb.key)}
                      className="rounded border-outline text-primary focus:ring-primary"
                    />
                    {nb.label}
                  </span>
                  <span className="tabular-nums text-[11px] text-outline">{nb.count}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-2.5">
          Activity Format
        </p>
        <div className="grid grid-cols-1 gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedActivity('All')}
            className={`text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
              selectedActivity === 'All'
                ? 'bg-primary text-white'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            <span>All Public Activities</span>
            <Icon name="apps" className="text-[16px]" />
          </button>
          {ACTIVITY_FORMATS.map((act) => {
            const active = selectedActivity === act.id;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => setSelectedActivity(act.id)}
                className={`text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                  active
                    ? 'bg-primary text-white'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon name={act.icon} className="text-[15px]" />
                  {act.label}
                </span>
                <Icon name="arrow_forward" className="text-[14px] opacity-60" />
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-2.5">
          Minimum Verification Tier
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { tier: 1, label: 'All' },
            { tier: 2, label: 'Tier 2+' },
            { tier: 3, label: 'Tier 3+' },
            { tier: 4, label: 'Tier 4' },
          ].map((t) => (
            <button
              key={t.tier}
              type="button"
              onClick={() => setMinVettingTier(t.tier)}
              className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                minVettingTier === t.tier
                  ? 'bg-tertiary text-white border-tertiary'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-on-surface-variant mt-1.5">
          Badges summarize verified steps completed; never treated as guaranteed safety.
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant">
            Max Hourly Honorarium
          </p>
          <span className="tabular-nums text-xs font-extrabold text-primary-ink">
            ₹{maxHourlyRate.toLocaleString('en-IN')}/hr
          </span>
        </div>
        <input
          type="range"
          aria-label="Maximum hourly honorarium"
          min={500}
          max={5000}
          step={50}
          value={maxHourlyRate}
          onChange={(e) => setMaxHourlyRate(Number(e.target.value))}
          className="w-full accent-primary cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-outline font-semibold tabular-nums mt-1">
          <span>₹500</span>
          <span>₹2,500</span>
          <span>₹5,000</span>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant">
          Schedule Window
        </p>
        <label className="flex items-center justify-between px-3 py-2 bg-surface-container-low rounded-xl cursor-pointer text-xs font-semibold">
          <span>Available Today</span>
          <input
            type="checkbox"
            checked={availableTodayOnly}
            onChange={(e) => setAvailableTodayOnly(e.target.checked)}
            className="rounded text-primary focus:ring-primary"
          />
        </label>
        <label className="flex items-center justify-between px-3 py-2 bg-surface-container-low rounded-xl cursor-pointer text-xs font-semibold">
          <span>Weekend Specialist</span>
          <input
            type="checkbox"
            checked={weekendOnly}
            onChange={(e) => setWeekendOnly(e.target.checked)}
            className="rounded text-primary focus:ring-primary"
          />
        </label>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant">
            Partner Language Preference
          </p>
          <span className="text-[10px] font-bold text-tertiary-ink">
            {ALL_INDIAN_LANGUAGES.length} Indian
          </span>
        </div>
        <SathiSelect
          ariaLabel="Filter companions by Indian language preference"
          size="sm"
          leadingIcon="translate"
          leadingIconClassName="text-tertiary-ink"
          value={selectedLanguage}
          onChange={setSelectedLanguage}
          options={[
            {
              value: 'All',
              label: 'All Indian Languages',
              sublabel: 'Any spoken language',
              icon: 'translate',
            },
            ...ALL_INDIAN_LANGUAGES.map((l) => ({
              value: l.value,
              label: l.label,
              sublabel: l.nativeName,
              badge: l.group.includes('Constitutional') ? '8th Sched.' : 'Regional',
              icon: 'translate',
              iconClassName: 'text-tertiary-ink',
            })),
          ]}
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            'All',
            'Hindi',
            'English',
            'Bengali',
            'Marathi',
            'Tamil',
            'Telugu',
            'Gujarati',
            'Kannada',
            'Malayalam',
            'Punjabi',
            'Rajasthani',
            'Urdu',
          ].map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setSelectedLanguage(lang)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                selectedLanguage === lang
                  ? 'bg-on-surface text-surface border-on-surface'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-12 space-y-6">
      {/* Discovery Hero Strip */}
      <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-8 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink flex items-center gap-1.5">
              <Icon name="verified_user" filled className="text-[14px]" />
              <span>18+ KYC Verified · 100% Platonic Hangouts · Public Places Only</span>
            </p>
            <h1 className="font-display text-[26px] md:text-[34px] leading-[1.15] font-extrabold tracking-tight text-on-surface">
              Rent a Verified Boyfriend, Girlfriend or{' '}
              <span className="sathi-rainbow-text">LGBTQ+</span> Companion in{' '}
              <span className="text-primary-ink">
                {cityScopeAll ? 'All Indian Cities' : selectedCity}
              </span>
            </h1>
            <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed">
              Coffee, movies, bazaar shopping ya wedding plus-one — friendly 18+ KYC-verified hosts
              with clear INR rates. Save ♥ favorites to compare vibes; numbers stay private inside Yaarova.
            </p>
          </div>

          {/* Interactive Role Filter Segmented Tabs */}
          <div
            role="group"
            aria-label="Filter companion preference"
            className="inline-flex flex-wrap items-center gap-1.5 bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/40 self-start lg:self-end"
          >
            {[
              { id: 'all' as const, label: 'All Companions' },
              { id: 'girlfriend' as const, label: 'Rent a Girlfriend' },
              { id: 'boyfriend' as const, label: 'Rent a Boyfriend' },
              { id: 'lgbtq' as const, label: '🏳️‍🌈 LGBTQ+ Circle' },
            ].map((roleTab) => (
              <button
                key={roleTab.id}
                type="button"
                onClick={() => setCompanionStyle(roleTab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors duration-75 ${
                  companionStyle === roleTab.id
                    ? roleTab.id === 'lgbtq'
                      ? 'bg-gradient-to-r from-rose-600 via-amber-500 via-emerald-500 via-sky-500 to-violet-600 text-white shadow-sm'
                      : 'bg-primary text-white shadow-xs'
                    : roleTab.id === 'lgbtq'
                      ? 'text-violet-700 dark:text-violet-300 hover:bg-violet-500/10'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <span className={companionStyle !== roleTab.id && roleTab.id === 'lgbtq' ? 'sathi-rainbow-text' : ''}>
                  {roleTab.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Search, City & Language Filter Bar */}
        <div className="bg-surface-container-low/70 rounded-2xl border border-outline-variant/50 p-2 flex flex-col md:flex-row items-stretch md:items-center gap-2">
          <div className="md:w-60 shrink-0">
            <SathiSelect
              ariaLabel="Select City Hub"
              variant="lowest"
              leadingIcon="location_on"
              leadingIconClassName="text-primary-ink"
              value={effectiveCity}
              onChange={(val) => {
                if (val === 'All') {
                  setCityScopeAll(true);
                } else {
                  setCityScopeAll(false);
                  onSelectCity(val as CityHub);
                }
                setSelectedNeighborhoods([]);
              }}
              options={[
                {
                  value: 'All',
                  label: `All ${CITY_HUBS.length} Indian Cities`,
                  sublabel: 'Pan-India directory',
                  icon: 'apps',
                  iconClassName: 'text-primary-ink',
                },
                ...CITY_HUBS.map((hub) => ({
                  value: hub.id,
                  label: hub.label,
                  sublabel: hub.state,
                  badge: `${hub.count}`,
                  icon: 'location_city',
                  iconClassName: 'text-tertiary-ink',
                })),
              ]}
            />
          </div>

          <div className="md:w-52 shrink-0">
            <SathiSelect
              ariaLabel="Partner Language Preference"
              variant="lowest"
              leadingIcon="translate"
              leadingIconClassName="text-tertiary-ink"
              value={selectedLanguage}
              onChange={setSelectedLanguage}
              options={[
                {
                  value: 'All',
                  label: 'All Languages',
                  sublabel: `${ALL_INDIAN_LANGUAGES.length} Indian languages`,
                  icon: 'translate',
                },
                ...ALL_INDIAN_LANGUAGES.map((l) => ({
                  value: l.value,
                  label: l.label,
                  sublabel: l.nativeName,
                  badge: l.group.includes('Constitutional') ? '8th Sched.' : 'Regional',
                  icon: 'translate',
                  iconClassName: 'text-tertiary-ink',
                })),
              ]}
            />
          </div>

          <div className="flex-1 flex items-center gap-2 px-3 py-2">
            <Icon name="search" className="text-outline text-[18px]" />
            <input
              type="text"
              aria-label="Filter companions by interest, name, or area"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search coffee, movie, wedding plus-one, language, or companion name..."
              className="w-full bg-transparent text-xs md:text-sm font-medium text-on-surface placeholder:text-outline focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-xs font-semibold text-outline hover:text-primary-ink"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 px-1">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="sathi-press lg:hidden flex-1 md:flex-none px-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-xs font-bold text-on-surface flex items-center justify-center gap-1.5 border border-outline-variant/40 min-h-[42px]"
            >
              <Icon name="tune" className="text-[16px]" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-primary text-white text-[10px] font-extrabold tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="flex items-center bg-surface-container-lowest p-1 rounded-xl border border-outline-variant/30 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 whitespace-nowrap transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-on-surface-variant'
                }`}
              >
                <Icon name="grid_view" className="text-[15px]" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 whitespace-nowrap transition-colors ${
                  viewMode === 'map'
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-on-surface-variant'
                }`}
              >
                <Icon name="map" className="text-[15px]" />
                Venue Map
              </button>
            </div>
          </div>
        </div>

        {/* Quick Vibe & Activity Strip */}
        <HorizontalCarousel
          ariaLabel="Activity format filters"
          itemCount={ACTIVITY_FORMATS.length + 2}
          showDots={false}
          railClassName="gap-2 pb-1"
        >
          <button
            type="button"
            onClick={() => setAvailableTodayOnly((prev) => !prev)}
            className={`sathi-press px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 transition-colors min-h-[38px] shrink-0 ${
              availableTodayOnly
                ? 'bg-tertiary text-white shadow-xs'
                : 'bg-tertiary-fixed/45 border border-tertiary/30 text-on-tertiary-fixed hover:bg-tertiary-fixed/80'
            }`}
          >
            <Icon name="check_circle" filled={availableTodayOnly} className="text-[14px]" />
            Available Today
          </button>
          <button
            type="button"
            onClick={() => setSelectedActivity('All')}
            className={`sathi-press px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors min-h-[38px] shrink-0 ${
              selectedActivity === 'All'
                ? 'bg-on-surface text-surface'
                : 'bg-surface-container-low border border-outline-variant/40 text-on-surface-variant hover:border-primary/40'
            }`}
          >
            All Formats
          </button>
          {ACTIVITY_FORMATS.map((act) => {
            const active = selectedActivity === act.id;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => setSelectedActivity(act.id)}
                className={`sathi-press px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors min-h-[38px] shrink-0 ${
                  active
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-surface-container-low border border-outline-variant/40 text-on-surface-variant hover:border-primary/40'
                }`}
              >
                <Icon name={act.icon} className="text-[15px]" />
                {act.label}
              </button>
            );
          })}
        </HorizontalCarousel>

        {/* Active Filter Chips Summary */}
        <AnimatePresence>
          {activeFilterCount > 0 && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE_OUT }}
              className="flex flex-wrap items-center gap-1.5 pt-1"
            >
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant mr-1">
                Active ({activeFilterCount}):
              </span>
              {companionStyle !== 'all' && (
                <button
                  type="button"
                  onClick={() => setCompanionStyle('all')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary-fixed/50 text-primary-ink text-[11px] font-bold"
                >
                  <span>Style: {companionStyle}</span>
                  <Icon name="close" className="text-[12px]" />
                </button>
              )}
              {selectedActivity !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedActivity('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary-fixed/50 text-primary-ink text-[11px] font-bold"
                >
                  <span>{selectedActivity}</span>
                  <Icon name="close" className="text-[12px]" />
                </button>
              )}
              {selectedLanguage !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedLanguage('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-tertiary-fixed/60 text-on-tertiary-fixed text-[11px] font-bold"
                >
                  <span>{selectedLanguage}</span>
                  <Icon name="close" className="text-[12px]" />
                </button>
              )}
              {availableTodayOnly && (
                <button
                  type="button"
                  onClick={() => setAvailableTodayOnly(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-tertiary-fixed/60 text-on-tertiary-fixed text-[11px] font-bold"
                >
                  <span>Available Today</span>
                  <Icon name="close" className="text-[12px]" />
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] font-extrabold text-primary-ink hover:underline ml-1"
              >
                Clear All
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Main Split */}
      <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 items-start">
        <aside className="hidden lg:block w-[290px] xl:w-[320px] shrink-0 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto sathi-scrollbar shadow-xs">
          {renderFiltersContent()}
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-lowest rounded-2xl border border-outline-variant/35 px-4 py-3">
            <div className="text-xs font-semibold text-on-surface-variant">
              Showing{' '}
              <span className="font-extrabold text-on-surface tabular-nums">
                {filteredCompanions.length}
              </span>{' '}
              approved companions in{' '}
              <span className="font-bold text-primary-ink">
                {cityScopeAll ? `All ${CITY_HUBS.length} Indian Cities` : selectedCity}
              </span>
              {selectedLanguage !== 'All' && (
                <span>
                  {' '}
                  · Language:{' '}
                  <span className="font-bold text-tertiary-ink">{selectedLanguage}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-companions" className="text-xs font-semibold text-on-surface-variant">
                Sort:
              </label>
              <SathiSelect
                id="sort-companions"
                ariaLabel="Sort companions"
                size="sm"
                align="right"
                className="w-52"
                value={sortBy}
                onChange={(val) => setSortBy(val as typeof sortBy)}
                options={[
                  { value: 'recommended', label: 'Recommended', icon: 'sparkles', iconClassName: 'text-primary-ink' },
                  { value: 'rating', label: 'Highest Rated', icon: 'star', iconClassName: 'text-amber-500' },
                  { value: 'rate-low', label: 'Honorarium: Low to High', icon: 'trending_up', iconClassName: 'text-emerald-600 dark:text-emerald-400' },
                  { value: 'rate-high', label: 'Honorarium: High to Low', icon: 'gem', iconClassName: 'text-sky-600 dark:text-sky-400' },
                ]}
              />
            </div>
          </div>

          {/* 1-Tap Lazy Mode Vibe Bar */}
          {filteredCompanions.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-primary/8 to-violet-500/10 border border-primary/25 p-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-extrabold text-on-surface mr-1">
                  ⚡ Lazy Mode:
                </span>
                {[
                  { act: 'All', label: '✨ Show All' },
                  { act: 'Cafe Chats', label: '☕ Chai & Talk' },
                  { act: 'Movie & Theatre', label: '🎬 Movie Buddy' },
                  { act: 'Bazaar Sourcing', label: '🛍️ Mall Walk' },
                  { act: 'Wedding Plus-One', label: '💃 Shaadi Flex' },
                ].map((mood) => (
                  <button
                    key={mood.act}
                    type="button"
                    onClick={() => setSelectedActivity(mood.act)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      selectedActivity === mood.act
                        ? 'bg-primary text-white border-primary shadow-xs'
                        : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/45 hover:text-on-surface'
                    }`}
                  >
                    {mood.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                data-testid="discovery-surprise-me-btn"
                onClick={() => {
                  const pick =
                    filteredCompanions[Math.floor(Math.random() * filteredCompanions.length)] ||
                    filteredCompanions[0];
                  if (pick) onOpenProfile(pick);
                }}
                className="sathi-press px-4 py-2 rounded-xl bg-gradient-to-r from-primary via-rose-500 to-amber-500 text-white text-xs font-extrabold shadow-xs whitespace-nowrap"
              >
                🎲 Surprise Me (Pick 1 Instantly!)
              </button>
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
          {filteredCompanions.length === 0 ? (
            <motion.div
              key="empty-state"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: MOTION_DURATION.small, ease: MOTION_EASE_OUT }}
              className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-10 text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-primary-fixed/40 text-primary-ink flex items-center justify-center mx-auto">
                <Icon name="search_off" className="text-[24px]" />
              </div>
              <h3 className="text-base font-bold text-on-surface">
                No approved companions match these exact filters in{' '}
                {cityScopeAll ? 'All Indian Cities' : selectedCity}
              </h3>
              <p className="text-xs text-on-surface-variant max-w-md mx-auto">
                Try switching to All Indian Cities or clearing language/activity filters to discover verified companions available across India.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {!cityScopeAll && (
                  <button
                    type="button"
                    onClick={() => setCityScopeAll(true)}
                    className="px-4 py-2.5 rounded-xl bg-tertiary text-white text-xs font-extrabold hover:opacity-95 transition-opacity"
                  >
                    Browse All {CITY_HUBS.length} Indian Cities
                  </button>
                )}
                {selectedActivity !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setSelectedActivity('All')}
                    className="px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-on-surface text-xs font-bold hover:border-primary/50 transition-colors"
                  >
                    Show All Formats
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCityScopeAll(false);
                    resetFilters();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors"
                >
                  Reset Discovery Filters
                </button>
              </div>
            </motion.div>
          ) : viewMode === 'map' ? (
            <motion.div
              key="map-view"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: MOTION_DURATION.small, ease: MOTION_EASE_OUT }}
              className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 shadow-xs"
            >
              <div className="lg:col-span-7 space-y-2.5">
                <SathiInteractiveMap
                  mode="discovery"
                  city={effectiveCity}
                  mapConfig={mapConfig}
                  companions={filteredCompanions}
                  selectedCompanionId={activeMapCompanion?.id}
                  onSelectCompanion={(comp) => setActiveMapCompanionId(comp.id)}
                  onOpenCompanionProfile={onOpenProfile}
                  heightClassName="h-[420px] sm:h-[460px] lg:h-[500px]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-semibold text-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="shield_lock" className="text-tertiary-ink text-[14px]" />
                    <span>
                      {mapConfig?.privacyBannerText ||
                        'Coarse neighborhood zones & verified public venues only — private addresses never exposed.'}
                    </span>
                  </span>
                </div>
              </div>

              {activeMapCompanion && (
                <div className="lg:col-span-5 flex flex-col justify-between bg-surface-container-low/70 rounded-2xl border border-outline-variant/40 p-5 space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <SafeImage
                          src={activeMapCompanion.avatar}
                          alt={activeMapCompanion.avatarAlt}
                          fallbackText={activeMapCompanion.name}
                          className="w-16 h-16 rounded-2xl object-cover object-[50%_38%] border border-outline-variant/40 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-tertiary-ink">
                            Tier {activeMapCompanion.vettingTier} Verified Host
                          </div>
                          <h3 className="text-lg font-extrabold text-on-surface truncate">
                            {activeMapCompanion.name}, {activeMapCompanion.age}
                          </h3>
                          <p className="text-xs font-semibold text-primary-ink line-clamp-1">
                            {activeMapCompanion.tagline}
                          </p>
                          <p className="text-xs text-on-surface-variant mt-0.5 inline-flex items-center gap-1">
                            <Icon name="location_on" className="text-primary-ink text-[13px]" />
                            <span>{activeMapCompanion.neighborhood}</span>
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-xs font-extrabold tabular-nums inline-flex items-center gap-1 shrink-0">
                        <Icon name="star" filled className="text-amber-500 text-[13px]" />
                        {activeMapCompanion.rating.toFixed(2)}
                      </span>
                    </div>

                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {activeMapCompanion.bio}
                    </p>

                    <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/35 p-3 space-y-2">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5">
                        <Icon name="verified_user" filled className="text-emerald-600 dark:text-emerald-400 text-[13px]" />
                        <span>Nearby Safe Public Venues ({selectedCity})</span>
                      </div>
                      <div className="space-y-1.5">
                        {getVenueMapEntries(selectedCity)
                          .slice(0, 3)
                          .map((v) => {
                            const coords = resolveVenueCoords(v);
                            return (
                              <div
                                key={v.id}
                                className="flex items-center justify-between gap-2 text-[11px] bg-surface-container-low/65 rounded-lg px-2.5 py-1.5"
                              >
                                <div className="min-w-0">
                                  <div className="font-bold text-on-surface truncate">{v.name}</div>
                                  <div className="text-[10px] text-on-surface-variant truncate">
                                    {v.metroOrLandmark} · {v.crowdLevel}
                                  </div>
                                </div>
                                <span className="font-mono text-[10px] font-semibold text-tertiary-ink shrink-0">
                                  {coords.lat.toFixed(2)}°N
                                </span>
                              </div>
                            );
                          })}
                      </div>
                    </div>

                    {filteredCompanions.length > 1 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant">
                          Switch Host Pin on Map
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {filteredCompanions.slice(0, 6).map((c) => {
                            const isCurrent = c.id === activeMapCompanion.id;
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => setActiveMapCompanionId(c.id)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                                  isCurrent
                                    ? 'bg-primary text-white border-primary'
                                    : 'bg-surface-container-lowest text-on-surface border-outline-variant/40 hover:border-primary/50'
                                }`}
                              >
                                {c.name.split(' ')[0]} · ₹{c.hourlyRate}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-outline-variant/30 flex items-center justify-between gap-3">
                    <div className="text-lg font-extrabold text-on-surface tabular-nums">
                      ₹{activeMapCompanion.hourlyRate}
                      <span className="text-xs font-medium text-on-surface-variant">/hr</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProfile(activeMapCompanion)}
                      className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold transition-colors"
                    >
                      View Profile & Book
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="grid-view"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: MOTION_DURATION.small, ease: MOTION_EASE_OUT }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
            >
              {filteredCompanions.map((comp, idx) => {
                const isSaved = savedIds.includes(comp.id);
                const shouldAnimateEntrance = !prefersReducedMotion && idx < 9;
                return (
                  <motion.article
                    key={comp.id}
                    initial={shouldAnimateEntrance ? { opacity: 0, y: 10 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      shouldAnimateEntrance
                        ? { duration: MOTION_DURATION.modal, delay: idx * 0.03, ease: MOTION_EASE_OUT }
                        : undefined
                    }
                    whileHover={canHover && !prefersReducedMotion ? { y: -3 } : undefined}
                    className="group bg-surface-container-lowest rounded-3xl border border-outline-variant/45 overflow-hidden shadow-xs hover:shadow-md hover:border-primary/40 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[5/4] w-full bg-surface-container-high overflow-hidden">
                        <SafeImage
                          src={comp.avatar}
                          alt={comp.avatarAlt}
                          fallbackText={comp.name}
                          className="w-full h-full object-cover object-[50%_38%] group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                        <div className="absolute top-3 left-3 right-14 flex items-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-700/95 text-white text-[11px] font-bold flex items-center gap-1 shadow-sm truncate">
                            <Icon name="verified_user" filled className="text-emerald-200 text-[13px] shrink-0" />
                            <span className="truncate">
                              Tier {comp.vettingTier} ·{' '}
                              {comp.verificationLabel
                                .replace(/^tier\s*\d+\s*[•·\-:]?\s*/i, '')
                                .trim() || 'Verified'}
                            </span>
                          </span>
                          {comp.availableToday && (
                            <span className="px-2 py-0.5 rounded-lg bg-black/65 backdrop-blur-sm text-emerald-200 text-[10px] font-extrabold inline-flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse motion-reduce:animate-none" />
                              Today
                            </span>
                          )}
                        </div>

                        <HeartSaveButton
                          isSaved={isSaved}
                          ariaLabel={isSaved ? `Unsave ${comp.name}` : `Save ${comp.name}`}
                          onToggle={() => onToggleSave(comp.id)}
                          className="absolute top-3 right-3"
                        />

                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                          <div className="min-w-0">
                            <h2 className="text-lg font-extrabold leading-tight truncate">
                              {comp.name}, {comp.age}
                            </h2>
                            <p className="text-[11px] font-medium text-white/90 flex items-center gap-1 mt-0.5 truncate">
                              <Icon name="location_on" className="text-primary-fixed-dim text-[13px] shrink-0" />
                              <span className="truncate">{comp.neighborhood}</span>
                            </p>
                          </div>
                          <div className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-sm text-xs font-extrabold tabular-nums flex items-center gap-1 shrink-0">
                            <Icon name="star" filled className="text-amber-400 text-[13px]" />
                            {comp.rating.toFixed(2)}
                          </div>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-tertiary-ink">
                          <span className="inline-flex items-center gap-1.5">
                            <Icon
                              name={inferCompanionStyle(comp) === 'girlfriend' ? 'favorite' : 'heart_handshake'}
                              className={
                                inferCompanionStyle(comp) === 'girlfriend'
                                  ? 'text-rose-500 dark:text-rose-400 text-[13px]'
                                  : 'text-tertiary-ink text-[13px]'
                              }
                            />
                            {isLgbtqCompanion(comp) ? (
                              <span className="px-2 py-0.5 rounded-md sathi-rainbow-badge">
                                <span className="sathi-rainbow-text">🏳️‍🌈 LGBTQ+ Safe Friend</span>
                                {comp.isSponsored ? ' · Featured' : ''}
                              </span>
                            ) : (
                              <span>
                                {inferCompanionStyle(comp) === 'girlfriend'
                                  ? 'Rent a Girlfriend Host'
                                  : 'Rent a Boyfriend Host'}
                                {comp.isSponsored ? ' · Featured' : ''}
                              </span>
                            )}
                          </span>
                          {comp.isDemo && (
                            <span className="px-1.5 py-0.5 rounded bg-secondary-fixed/70 text-on-secondary-fixed text-[10px] font-bold">
                              Sample
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-primary-ink line-clamp-1">
                          {comp.tagline}
                        </p>
                        <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-2">
                          {comp.bio}
                        </p>

                        <p className="text-[11px] text-on-surface font-medium line-clamp-1">
                          {comp.activities.slice(0, 3).join(' · ')}
                        </p>

                        <div className="flex items-center justify-between text-[11px] text-on-surface-variant pt-0.5">
                          <span className="flex items-center gap-1">
                            <Icon name="translate" className="text-[14px] text-outline" />
                            {comp.languages.join(', ')}
                          </span>
                          <span className="font-mono tabular-nums font-semibold">
                            {comp.reviewCount} reviews
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-3.5 bg-surface-container-low/65 border-t border-outline-variant/30 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-base font-extrabold text-on-surface tabular-nums">
                          ₹{comp.hourlyRate}
                          <span className="text-[11px] font-medium text-on-surface-variant">
                            /hr
                          </span>
                        </div>
                        <div className="text-[10px] font-semibold text-outline tabular-nums">
                          Min {comp.minHours} hrs • Public Venue
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setQuickEnquiryTarget(comp);
                            setEnquiryActivity(comp.activities[0] || 'Cafe Chats');
                            setEnquiryNote('');
                          }}
                          className="sathi-press px-3 py-2 rounded-xl border border-outline-variant/65 bg-surface-container-lowest text-xs font-bold text-on-surface hover:bg-surface-container transition-colors min-h-[40px]"
                        >
                          Say Hi 👋
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenProfile(comp)}
                          className="sathi-press px-4 py-2 rounded-xl bg-primary text-white text-xs font-extrabold hover:bg-primary-container transition-colors min-h-[40px]"
                        >
                          Book / Slots →
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <DraggableBottomSheet
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        ariaLabel="Filter Companions"
        desktopVariant="modal"
        maxWidthClassName="md:max-w-md"
        className="px-5 pb-5 space-y-4"
      >
        <div className="space-y-5 pt-1">
          <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
            <span className="text-sm font-extrabold text-on-surface">
              Filter Companions {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </span>
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-9 h-9 rounded-xl bg-surface-container-low text-on-surface flex items-center justify-center"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
          {renderFiltersContent()}
          <div className="sticky bottom-0 pt-2 pb-1 bg-surface-container-lowest">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="sathi-press w-full py-3 rounded-xl bg-primary text-white text-xs font-bold min-h-[44px]"
            >
              Show {filteredCompanions.length} Companions
            </button>
          </div>
        </div>
      </DraggableBottomSheet>

      {/* Quick Enquiry Modal */}
      <AccessibleModal
        open={Boolean(quickEnquiryTarget)}
        onClose={() => setQuickEnquiryTarget(null)}
        ariaLabel={
          quickEnquiryTarget
            ? `Quick Platonic Enquiry with ${quickEnquiryTarget.name}`
            : 'Quick Platonic Enquiry'
        }
        maxWidthClassName="max-w-md"
      >
        {quickEnquiryTarget && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={quickEnquiryTarget.avatar}
                  alt={quickEnquiryTarget.name}
                  fallbackText={quickEnquiryTarget.name}
                  className="w-11 h-11 rounded-xl object-cover object-[50%_38%] shrink-0"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-on-surface">
                    Quick Platonic Enquiry • {quickEnquiryTarget.name}
                  </h3>
                  <p className="text-[11px] text-on-surface-variant">
                    Avg response {quickEnquiryTarget.avgResponse} • Moderated intro
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close enquiry dialog"
                onClick={() => setQuickEnquiryTarget(null)}
                className="w-9 h-9 rounded-xl hover:bg-surface-container-low flex items-center justify-center"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  Topic / Public Activity
                </label>
                <SathiSelect
                  ariaLabel="Topic or Public Activity"
                  value={enquiryActivity}
                  onChange={setEnquiryActivity}
                  options={quickEnquiryTarget.activities.map((act) => ({
                    value: act,
                    label: act,
                    icon: 'heart_handshake',
                    iconClassName: 'text-primary-ink',
                  }))}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  Short Public Meetup Intro
                </label>
                <textarea
                  rows={3}
                  value={enquiryNote}
                  onChange={(e) => setEnquiryNote(e.target.value)}
                  placeholder="Share preferred public cafe, timing, or cultural topic..."
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const targetName = quickEnquiryTarget.name;
                  setQuickEnquiryTarget(null);
                  onToast(`Moderated enquiry sent to ${targetName}.`, 'teal');
                }}
                className="sathi-press flex-1 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors min-h-[42px]"
              >
                Send Moderated Enquiry
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = quickEnquiryTarget;
                  setQuickEnquiryTarget(null);
                  onOpenProfile(target);
                }}
                className="sathi-press px-4 py-2.5 rounded-xl bg-surface-container-low text-xs font-bold text-on-surface hover:bg-surface-container min-h-[42px]"
              >
                Full Profile
              </button>
            </div>
          </div>
        )}
      </AccessibleModal>
    </div>
  );
};
