import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import QRCode from 'qrcode';
import {
  BLOG_ARTICLES,
  CITY_SEO_GUIDES,
} from '../../data/cmsContent';
import { ALL_INDIAN_LANGUAGES, CITY_HUBS, SUPPORT_FAQS } from '../../data/sathiData';
import { SATHI_VECTORS } from '../../data/vectorIllustrations';
import { VERIFIED_MEMBER_STORIES } from '../../data/venuesData';
import {
  calculateBookingQuote,
  CompanionStylePreference,
  filterAndSortCompanions,
  inferCompanionStyle,
  isLgbtqCompanion,
} from '../../domain/marketplaceRules';
import { LgbtqCommunityBanner } from '../lgbtq/LgbtqCommunityPage';
import {
  HANGOUT_SERVICES_CATALOG,
  HOST_SUCCESS_STORIES,
  resolveIndianPincode,
} from '../../domain/pincodeLookup';
import {
  AppRoute,
  BlogArticle,
  CityHub,
  Companion,
  OperationsSubTab,
  PaymentConfig,
  SubscriptionPlan,
  UserSession,
} from '../../types/sathi';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { MOTION_DURATION, MOTION_EASE_OUT, MOTION_SPRING } from '../../motion/motionTokens';
import { getStaggerContainerVariants, getStaggerItemVariants } from '../../motion/motionVariants';
import { DEFAULT_PAYMENT_CONFIG } from '../../utils/marketplaceConfig';
import { HeartSaveButton } from '../common/HeartSaveButton';
import { HorizontalCarousel } from '../common/HorizontalCarousel';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { SathiSelect } from '../common/SathiSelect';
import { PWAInstallButton } from '../pwa/PWAControls';

interface HomePageProps {
  companions: Companion[];
  plans: SubscriptionPlan[];
  savedIds: string[];
  paymentConfig?: PaymentConfig;
  userSession?: UserSession;
  onOpenAuth?: (mode?: 'login' | 'signup') => void;
  onNavigate: (route: AppRoute, opsTab?: OperationsSubTab) => void;
  onExploreWithFilters?: (opts: {
    city?: CityHub;
    companionStyle?: CompanionStylePreference;
    activity?: string;
    language?: string;
  }) => void;
  onSelectCityPage: (city: CityHub) => void;
  onSelectActivityPage: (slug: string) => void;
  onOpenProfile: (companion: Companion) => void;
  onToggleSave: (companionId: string) => void;
  onOpenBlog: (article?: BlogArticle) => void;
}

const SCENARIO_CARDS = [
  {
    id: 'Cafe Chats',
    slug: 'cafe-chats',
    title: 'Coffee, Chai & Real Talks',
    hinglish: 'Akele cafe jaane ka mood nahi? Ek interesting saathi ke saath baatein karo.',
    description:
      'Unwind at open cafes or book corners with someone who actually listens — great for city newcomers, remote workers, and weekend chill.',
    image: SATHI_VECTORS.heroHangout,
    alt: 'Illustration of two friends talking warmly over coffee at an Indian outdoor cafe',
    meta: 'Cafes & Book Corners · 2–3 hrs',
  },
  {
    id: 'Movie & Theatre',
    slug: 'movie-and-theatre',
    title: 'Movies, Standup & Theatre',
    hinglish: 'Dost busy hain par Friday show miss nahi karna? Movie buddy book karo.',
    description:
      'Go to multiplexes, live comedy clubs, or cultural auditoriums together — each person pays their own ticket directly, zero awkwardness.',
    image: SATHI_VECTORS.movieCinema,
    alt: 'Illustration of friends heading into a retro art cinema lobby with tickets',
    meta: 'Cinemas & Plays · 2.5–3.5 hrs',
  },
  {
    id: 'Bazaar Sourcing',
    slug: 'bazaar-sourcing',
    title: 'Shopping & City Exploring',
    hinglish: 'Local markets, malls ya new neighbourhood ghoomo ek trusted local friend ke saath.',
    description:
      'Explore Johari Bazaar, Colaba Causeway, or Indiranagar streets with honest local help — no tourist traps, no pushy sales pressure.',
    image: SATHI_VECTORS.shoppingBuddy,
    alt: 'Illustration of two young adults walking cheerfully through a Jaipur shopping arcade',
    meta: 'Malls & Bazaars · Daylight Hours',
  },
  {
    id: 'Wedding Plus-One',
    slug: 'wedding-plus-one',
    title: 'Wedding & Event Plus-One',
    hinglish: 'Shaadi, reception ya office party mein dignified plus-one chahiye? Sorted.',
    description:
      'Attend family receptions, college reunions, or formal dinners with a well-spoken, courteous platonic companion who fits right in.',
    image: SATHI_VECTORS.weddingPlusOne,
    alt: 'Illustration of two well-dressed guests smiling in a festive Indian wedding courtyard',
    meta: 'Public Events & Banquets · 3–4 hrs',
  },
] as const;

const COMPARISON_ROWS = [
  {
    topic: 'Who It Is For',
    sathi: 'Anyone looking to Rent a Boyfriend, Rent a Girlfriend, or meet LGBTQ+ safe friends for chill company (100% platonic)',
    dating: 'Swiping endlessly for romance, flirting, or hookups',
    matrimony: 'Arranged marriage biodatas & family proposals',
  },
  {
    topic: 'Where You Meet',
    sathi: '100% Public Places Only — Open Cafés, Cinemas, Malls, Galleries & Wedding Venues',
    dating: 'Unchecked private spots & risky blind meets',
    matrimony: 'Formal living room interviews with relatives',
  },
  {
    topic: 'Time & Guarantee',
    sathi: 'Book a verified person in 60 seconds — confirmed slot, zero ghosting, escrow money safety',
    dating: 'Weeks of small talk & last-minute ghosting',
    matrimony: 'Months of awkward back-and-forth phone calls',
  },
  {
    topic: 'Safety & Privacy',
    sathi: 'Govt ID + 3D Liveness check, phone numbers stayed masked, Live GPS check-in & SOS button',
    dating: 'Catfish photos, unverified profiles & spam',
    matrimony: 'Personal numbers & home addresses exposed early',
  },
];

const MOOD_PRESETS = [
  {
    id: 'All',
    label: 'Any Hangout',
    icon: 'explore',
    prompt: 'Akele bore ho rahe ho? Pick coffee, movies, city walks, or events — 100% public spots.',
  },
  {
    id: 'Cafe Chats',
    label: 'Chai & Deep Talks',
    icon: 'coffee',
    prompt: 'Quiet open café table, warm chai/coffee, aur real non-judgmental conversation.',
  },
  {
    id: 'Movie & Theatre',
    label: 'Friday Movie Buddy',
    icon: 'theaters',
    prompt: 'Multiplex film ya comedy show saath dekho — zero awkwardness, each buys own ticket.',
  },
  {
    id: 'Bazaar Sourcing',
    label: 'Shopping Partner',
    icon: 'shopping_bag',
    prompt: 'Local malls ya heritage bazaars ghoomo ek honest local friend ke saath.',
  },
  {
    id: 'Wedding Plus-One',
    label: 'Shaadi Plus-One',
    icon: 'celebration',
    prompt: 'Family shaadi, reception ya office party mein dignified, well-spoken platonic guest.',
  },
] as const;

export const HomePage: React.FC<HomePageProps> = ({
  companions,
  plans,
  savedIds,
  paymentConfig = DEFAULT_PAYMENT_CONFIG,
  userSession,
  onOpenAuth,
  onNavigate,
  onExploreWithFilters,
  onSelectCityPage,
  onOpenProfile,
  onToggleSave,
  onOpenBlog,
}) => {
  const { prefersReducedMotion, canHover } = useMotionCapabilities();
  const [heroStyle, setHeroStyle] = useState<CompanionStylePreference>('all');
  const [spinIndex, setSpinIndex] = useState<number>(0);
  const [estStyle, setEstStyle] = useState<CompanionStylePreference>('girlfriend');
  const [estCity, setEstCity] = useState<CityHub>('Jaipur');
  const [estLanguage, setEstLanguage] = useState<string>('All');
  const [estHours, setEstHours] = useState<number>(2);
  const [estMood, setEstMood] = useState<string>('All');
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);
  const [pinInput, setPinInput] = useState<string>('');
  const [checkedPin, setCheckedPin] = useState<string>('302001');
  const [mobileQrDataUrl, setMobileQrDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    const targetUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://sathisarthi.vercel.app';
    QRCode.toDataURL(targetUrl, {
      width: 200,
      margin: 1,
      color: { dark: '#1c1816', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setMobileQrDataUrl(url);
      })
      .catch(() => {
        // Ignore non-browser QR fallback
      });
    return () => {
      active = false;
    };
  }, []);

  const pinResolution = useMemo(() => {
    if (!checkedPin) return null;
    return resolveIndianPincode(checkedPin);
  }, [checkedPin]);

  const handlePinLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckedPin(pinInput);
  };

  const heroPool = useMemo(() => {
    const filtered = filterAndSortCompanions(companions, {
      companionStyle: heroStyle,
      sortBy: 'recommended',
    });
    return filtered.length > 0 ? filtered : companions;
  }, [companions, heroStyle]);

  const luckyCompanion = heroPool[spinIndex % Math.max(1, heroPool.length)] || companions[0];

  const featuredCompanions = useMemo(() => {
    const filtered = filterAndSortCompanions(companions, {
      companionStyle: heroStyle,
      sortBy: 'recommended',
    });
    return filtered.slice(0, 4);
  }, [companions, heroStyle]);

  const estimatorMatches = useMemo(() => {
    const exactMatch = filterAndSortCompanions(companions, {
      city: estCity,
      companionStyle: estStyle,
      activity: estMood === 'All' ? undefined : estMood,
      language: estLanguage,
      sortBy: 'recommended',
    });
    if (exactMatch.length > 0) return exactMatch.slice(0, 3);
    const cityAndMood = filterAndSortCompanions(companions, {
      city: estCity,
      companionStyle: estStyle,
      activity: estMood === 'All' ? undefined : estMood,
      sortBy: 'recommended',
    });
    if (cityAndMood.length > 0) return cityAndMood.slice(0, 3);
    const cityFiltered = filterAndSortCompanions(companions, {
      city: estCity,
      companionStyle: estStyle,
      sortBy: 'recommended',
    });
    if (cityFiltered.length > 0) return cityFiltered.slice(0, 3);
    return filterAndSortCompanions(companions, {
      companionStyle: estStyle,
      language: estLanguage,
      sortBy: 'recommended',
    }).slice(0, 3);
  }, [companions, estCity, estStyle, estMood, estLanguage]);

  const primaryEstimateCompanion = estimatorMatches[0] || companions[0];
  const estimateQuote = useMemo(() => {
    if (!primaryEstimateCompanion) return null;
    try {
      return calculateBookingQuote(
        primaryEstimateCompanion.hourlyRate,
        estHours,
        paymentConfig.platformFeeInr,
        paymentConfig.gstPercent
      );
    } catch {
      return calculateBookingQuote(850, estHours, paymentConfig.platformFeeInr, paymentConfig.gstPercent);
    }
  }, [primaryEstimateCompanion, estHours, paymentConfig.platformFeeInr, paymentConfig.gstPercent]);

  const goExplore = (opts: {
    city?: CityHub;
    companionStyle?: CompanionStylePreference;
    activity?: string;
    language?: string;
  }) => {
    if (onExploreWithFilters) {
      onExploreWithFilters(opts);
    } else {
      onNavigate('explore');
    }
  };

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-5 md:pt-8 pb-24 md:pb-16 space-y-12 lg:space-y-16">
      {/* Mobile Native Quick-Action Snap Rail */}
      <div className="md:hidden -mx-4 px-4">
        <HorizontalCarousel
          ariaLabel="Quick actions"
          itemCount={7}
          showArrows={false}
          showDots={false}
          railClassName="gap-2 pb-0.5"
        >
          {[
            ...(!userSession?.signedIn && onOpenAuth
              ? [
                  { label: 'Create Account', icon: 'person_add', action: () => onOpenAuth('signup') },
                  { label: 'Log In', icon: 'login', action: () => onOpenAuth('login') },
                ]
              : [
                  { label: 'My Profile & Bookings', icon: 'account_circle', action: () => onNavigate('operations', 'profile') },
                ]),
            { label: 'Rent a Girlfriend', icon: 'favorite', action: () => goExplore({ companionStyle: 'girlfriend' }) },
            { label: 'Rent a Boyfriend', icon: 'shield_lock', action: () => goExplore({ companionStyle: 'boyfriend' }) },
            { label: 'LGBTQ+ Circle', icon: 'sparkles', action: () => onNavigate('lgbtq') },
            { label: 'Safe Venues', icon: 'storefront', action: () => onNavigate('venues') },
            { label: 'About Yaarova', icon: 'verified_user', action: () => onNavigate('about') },
            { label: 'Pricing Plans', icon: 'payments', action: () => onNavigate('pricing') },
          ].map((chip) => (
            <motion.button
              key={chip.label}
              type="button"
              onClick={chip.action}
              whileTap={!prefersReducedMotion ? { scale: 0.96 } : undefined}
              transition={MOTION_SPRING.tactile}
              className="sathi-snap-item shrink-0 px-3.5 py-2.5 rounded-2xl bg-surface-container-lowest border border-outline-variant/45 text-xs font-bold text-on-surface flex items-center gap-1.5 shadow-xs min-h-[44px]"
            >
              <Icon name={chip.icon} className="text-primary-ink text-[15px]" />
              <span className={`whitespace-nowrap ${chip.label.includes('LGBTQ') ? 'sathi-rainbow-text' : ''}`}>
                {chip.label}
              </span>
            </motion.button>
          ))}
        </HorizontalCarousel>
      </div>

      {/* 1. Asymmetric Editorial Hero Split */}
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: MOTION_DURATION.modal, ease: MOTION_EASE_OUT }}
        className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch shadow-xs"
      >
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-[0.08em] text-emerald-900 dark:text-emerald-200 bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-300/80 dark:border-emerald-700/50 px-3.5 py-1.5 rounded-full inline-flex flex-wrap items-center gap-x-2 gap-y-1 w-fit">
              <span>⚡ 3-Tap Booking</span>
              <span className="opacity-60">·</span>
              <span>No Dating App Brain-Rot</span>
              <span className="opacity-60">·</span>
              <span>100% Real Public Vibes</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] xl:text-[48px] 2xl:text-[52px] font-extrabold leading-[1.12] tracking-tight text-on-surface">
              Rent a Chill{' '}
              <span className="text-primary-ink">Boyfriend or Girlfriend</span> for
              Chai, Movies &amp; Good Vibes ✨
            </h1>

            <p className="text-sm md:text-base text-on-surface-variant leading-relaxed max-w-2xl">
              Squad bailed last minute? Too lazy to swipe &amp; small-talk for 3 weeks? Pick a verified friend in 30 seconds —{' '}
              <strong className="font-bold text-on-surface">
                café gossip, movie buddy, mall ghoomna ya shaadi flex in bright open places. Zero creepy vibes, zero reading needed — just tap &amp; chill.
              </strong>
            </p>
          </div>

          {/* Interactive Style Switcher + Primary Actions */}
          <div className="space-y-4 pt-1">
            <div className="space-y-2">
              <span className="block text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant">
                Aaj kis vibe ke saath hangout karna hai? (Pick your companion style)
              </span>
              <div
                role="group"
                aria-label="Choose companion preference"
                className="inline-flex flex-wrap items-center gap-1.5 bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/40"
              >
                {[
                  { id: 'all' as const, label: 'All Verified Friends', icon: 'users' },
                  { id: 'girlfriend' as const, label: 'Rent a Girlfriend', icon: 'favorite' },
                  { id: 'boyfriend' as const, label: 'Rent a Boyfriend', icon: 'shield_lock' },
                  { id: 'lgbtq' as const, label: 'LGBTQ+ Safe Circle', icon: 'sparkles' },
                ].map((opt) => {
                  const active = heroStyle === opt.id;
                  const activeCls =
                    opt.id === 'lgbtq'
                      ? 'bg-gradient-to-r from-rose-600 via-amber-500 via-emerald-500 via-sky-500 to-violet-600 text-white shadow-sm'
                      : 'bg-primary text-white shadow-xs';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setHeroStyle(opt.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors duration-75 min-h-[38px] ${
                        active
                          ? activeCls
                          : opt.id === 'lgbtq'
                            ? 'text-violet-700 dark:text-violet-300 hover:bg-violet-500/10'
                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <Icon name={opt.icon} className="text-[15px]" />
                      <span className={!active && opt.id === 'lgbtq' ? 'sathi-rainbow-text' : ''}>
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={canHover && !prefersReducedMotion ? { y: -1 } : undefined}
                whileTap={!prefersReducedMotion ? { scale: 0.98 } : undefined}
                transition={MOTION_SPRING.tactile}
                onClick={() =>
                  heroStyle === 'lgbtq'
                    ? onNavigate('lgbtq')
                    : goExplore({ companionStyle: heroStyle })
                }
                className="px-6 py-3.5 rounded-2xl bg-primary hover:bg-primary-container text-white text-sm font-extrabold shadow-sm transition-colors flex items-center gap-2 min-h-[48px] whitespace-nowrap"
              >
                <Icon name="explore" className="text-[18px]" />
                <span>
                  {heroStyle === 'girlfriend'
                    ? 'Browse Rent a Girlfriend Profiles'
                    : heroStyle === 'boyfriend'
                      ? 'Browse Rent a Boyfriend Profiles'
                      : heroStyle === 'lgbtq'
                        ? 'Open LGBTQ+ Safe Circle'
                        : 'Explore All Verified Companions'}
                </span>
                <Icon name="arrow_forward" className="text-[17px]" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={canHover && !prefersReducedMotion ? { y: -1 } : undefined}
                whileTap={!prefersReducedMotion ? { scale: 0.98 } : undefined}
                transition={MOTION_SPRING.tactile}
                onClick={() => onNavigate('onboarding')}
                className="px-5 py-3.5 rounded-2xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 text-on-surface text-sm font-bold transition-colors flex items-center gap-2 min-h-[48px] whitespace-nowrap"
              >
                <Icon name="heart_handshake" className="text-primary-ink text-[18px]" />
                <span>Earn ₹18k–₹42k/mo as Host</span>
              </motion.button>
            </div>

            {/* Instant Account / Login Bar right inside Hero */}
            {onOpenAuth && (
              <div className="rounded-2xl bg-surface-container-low/85 border border-outline-variant/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                {userSession?.signedIn ? (
                  <>
                    <div className="text-xs text-on-surface">
                      <span className="font-extrabold text-tertiary-ink">Signed in as {userSession.name}</span>
                      <span className="text-on-surface-variant"> · {userSession.role} · {userSession.city}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate('operations', 'profile')}
                        className="px-3 py-1.5 rounded-xl bg-tertiary text-white text-xs font-extrabold flex items-center gap-1.5"
                      >
                        <Icon name="account_circle" className="text-[15px]" />
                        My Profile &amp; Pics
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('operations', 'live-meetups')}
                        className="px-3 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs font-bold text-on-surface"
                      >
                        Bookings &amp; Hub →
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xs text-on-surface-variant leading-snug">
                      <strong className="text-on-surface">Ready to book or create your profile?</strong> Free 18+ account takes 30 seconds.
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid="hero-login-btn"
                        onClick={() => onOpenAuth('login')}
                        className="px-3.5 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/60 text-xs font-extrabold text-on-surface inline-flex items-center gap-1.5"
                      >
                        <Icon name="login" className="text-[15px] text-tertiary-ink" />
                        Log In
                      </button>
                      <button
                        type="button"
                        data-testid="hero-signup-btn"
                        onClick={() => onOpenAuth('signup')}
                        className="px-3.5 py-2 rounded-xl bg-tertiary hover:opacity-95 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <Icon name="person_add" className="text-[15px]" />
                        Create Free Account
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-on-surface-variant">
              <span className="inline-flex items-center gap-1 font-bold text-tertiary-ink">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {companions.filter((c) => c.availableToday).length} verified hosts free today
              </span>
              <span>·</span>
              <span>Starts ₹500/hr · Escrow protected</span>
              <span>·</span>
              <span>Phone numbers never shared</span>
              <span>·</span>
              <span>Heart ♥ save free without signup</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-center gap-4">
          <div className="rounded-3xl overflow-hidden border border-outline-variant/45 bg-surface-container-low flex flex-col justify-between shadow-xs">
            <div className="relative aspect-[16/9] w-full bg-surface-container flex items-center justify-center overflow-hidden">
              <SafeImage
                src={SATHI_VECTORS.heroHangout}
                alt="Editorial vector illustration of two friendly companions talking happily over coffee at a public outdoor Indian cafe"
                fallbackText="Yaarova Public Cafe Hangout"
                loading="eager"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="p-4 bg-surface-container-lowest border-t border-outline-variant/35 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-on-surface">
                  Real Vibes, Zero Awkwardness 😎
                </div>
                <div className="text-xs text-on-surface-variant mt-0.5">
                  Bright cafés, malls &amp; cinemas · Verified GPS safety
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('how-it-works')}
                className="text-xs font-extrabold text-tertiary-ink hover:underline whitespace-nowrap shrink-0"
              >
                Safety Rules →
              </button>
            </div>
          </div>

          {/* Interactive 1-Tap Lazy Roulette Widget */}
          {luckyCompanion && (
            <div
              data-testid="lazy-roulette-card"
              className="rounded-3xl bg-gradient-to-br from-amber-500/12 via-primary/8 to-violet-500/12 border-2 border-primary/30 p-4 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary-ink block">
                    🎲 Brain-Off Quick Pick
                  </span>
                  <h2 className="text-sm font-extrabold text-on-surface">
                    Too Lazy to Scroll? Let Us Pick!
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSpinIndex((n) => n + 1)}
                  className="sathi-press px-3.5 py-2 rounded-xl bg-gradient-to-r from-primary via-rose-500 to-amber-500 text-white text-xs font-extrabold shadow-xs whitespace-nowrap"
                >
                  Spin Again 🎲
                </button>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={luckyCompanion.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: MOTION_DURATION.small, ease: MOTION_EASE_OUT }}
                  className="rounded-2xl bg-surface-container-lowest border border-outline-variant/45 p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SafeImage
                      src={luckyCompanion.avatar}
                      alt={luckyCompanion.avatarAlt}
                      fallbackText={luckyCompanion.name}
                      className="w-12 h-12 rounded-2xl object-cover object-[50%_38%] shrink-0 border border-outline-variant/40"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-on-surface truncate">
                        {luckyCompanion.name}, {luckyCompanion.age} · {luckyCompanion.city}
                      </div>
                      <div className="text-xs font-bold text-tertiary-ink truncate">
                        ₹{luckyCompanion.hourlyRate}/hr · ⭐ {luckyCompanion.rating.toFixed(1)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(luckyCompanion)}
                    className="sathi-press px-4 py-2.5 rounded-xl bg-tertiary hover:opacity-95 text-white text-xs font-extrabold shrink-0 whitespace-nowrap"
                  >
                    Meet Now →
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.section>

      {/* 1.2 Simple Account & Profile Onboarding Card (Visible when signed out) */}
      {!userSession?.signedIn && onOpenAuth && (
        <section
          aria-label="Create Account or Log In Options"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div className="rounded-3xl bg-surface-container-lowest border border-primary/30 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary-ink">
                <Icon name="person_add" className="text-[15px]" />
                <span>Option 1 · For Booking Companions</span>
              </div>
              <h2 className="text-lg font-extrabold text-on-surface">
                Create Member Account &amp; Profile
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Sign up with Email or Phone (+91), upload your optional photo &amp; preferences in <strong>My Profile</strong>, save favourites, send enquiries, and book public hangouts with full safety protection.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Icon name="person_add" className="text-[15px]" />
                Create Free Profile
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 text-xs font-bold text-on-surface inline-flex items-center gap-1.5"
              >
                <Icon name="login" className="text-[15px]" />
                Already Registered? Log In
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-surface-container-lowest border border-tertiary/30 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
                <Icon name="heart_handshake" className="text-[15px]" />
                <span>Option 2 · For Companion Hosts</span>
              </div>
              <h2 className="text-lg font-extrabold text-on-surface">
                Create Companion Host Profile &amp; Earn
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Create your account first, then submit your 4-step Companion Host Profile (your hourly INR rate, interests, city, and KYC pledge) for Moderator/Admin approval before going live.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="px-4 py-2.5 rounded-xl bg-tertiary hover:opacity-95 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Icon name="badge_check" className="text-[15px]" />
                Sign Up &amp; Apply as Host
              </button>
              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 text-xs font-bold text-on-surface"
              >
                Preview Host Onboarding →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 1.5 Instant 3-Tap Explainer Strip (Super Visual, Zero Jargon) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {[
          {
            step: '1️⃣ Tap Vibe',
            icon: 'search',
            title: 'Girlfriend, Boyfriend ya Bestie Chuno',
            desc: 'Big photos, upfront ₹/hr price, zero long bio essays. Even sleepy eyes can spot a match in 5 seconds.',
          },
          {
            step: '2️⃣ Pick Public Spot',
            icon: 'shield_lock',
            title: 'Open Café, Mall ya Cinema Lock Karo',
            desc: 'Bright public spots only — zero sketchy locations. Pay digitally in 2 clicks so there is zero cash drama.',
          },
          {
            step: '3️⃣ Chill & Vibe',
            icon: 'heart_handshake',
            title: 'Show Up, Talk, Laugh & Go Home Happy',
            desc: 'Good company, safe check-in, zero expectations. Want more coffee? Extend or book again anytime.',
          },
        ].map((item) => (
          <div
            key={item.step}
            className="rounded-2xl bg-surface-container-lowest border border-outline-variant/50 p-4 sm:p-5 flex items-start gap-3.5 shadow-xs"
          >
            <div className="w-10 h-10 rounded-xl bg-primary-fixed/70 text-primary-ink flex items-center justify-center shrink-0">
              <Icon name={item.icon} className="text-[20px]" />
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
                {item.step}
              </div>
              <h2 className="text-sm font-extrabold text-on-surface mt-0.5">{item.title}</h2>
              <p className="text-xs text-on-surface-variant leading-relaxed mt-1">{item.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* 2. Everyday Scenarios Grid with Bespoke Responsive Vector Art */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              Zero Confusion · Clear Purpose
            </p>
            <h2 className="font-display text-2xl md:text-[28px] font-extrabold text-on-surface mt-1">
              When Can You Book a Yaarova Companion?
            </h2>
            <p className="text-xs md:text-sm text-on-surface-variant mt-1">
              Real-life everyday moments where genuine, respectful company makes your day better.
            </p>
          </div>
          <button
            type="button"
            onClick={() => goExplore({})}
            className="text-xs font-extrabold text-primary-ink hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            See All Categories →
          </button>
        </div>

        <motion.div
          variants={getStaggerContainerVariants(prefersReducedMotion, 0.05)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {SCENARIO_CARDS.map((card) => (
            <motion.button
              key={card.id}
              type="button"
              variants={getStaggerItemVariants(prefersReducedMotion)}
              whileHover={canHover && !prefersReducedMotion ? { y: -3 } : undefined}
              whileTap={!prefersReducedMotion ? { scale: 0.985 } : undefined}
              onClick={() => goExplore({ activity: card.id })}
              className="group text-left rounded-3xl bg-surface-container-lowest border border-outline-variant/45 hover:border-primary/60 overflow-hidden shadow-xs hover:shadow-md flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-center">
                  <SafeImage
                    src={card.image}
                    alt={card.alt}
                    fallbackText={card.title}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="text-[11px] font-semibold text-tertiary-ink">
                    {card.meta}
                  </div>
                  <h3 className="text-sm font-extrabold text-on-surface group-hover:text-primary-ink transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs font-semibold text-on-surface leading-snug">
                    “{card.hinglish}”
                  </p>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-outline-variant/30 flex items-center justify-between text-xs font-bold text-primary-ink">
                <span>Find Companion</span>
                <Icon name="arrow_forward" className="text-[16px] group-hover:translate-x-0.5 transition-transform" />
              </div>
            </motion.button>
          ))}
        </motion.div>

        {/* All 10 Social Hangout & Lifestyle Services Matrix */}
        <div className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-5 md:p-7 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary-ink">
                10 Everyday Social Services · Honest Hourly INR Rates
              </p>
              <h3 className="font-display text-xl md:text-2xl font-extrabold text-on-surface mt-0.5">
                Har Vibe Ke Liye Verified Companion — Pick Your Exact Hangout
              </h3>
            </div>
            <span className="text-xs text-on-surface-variant">
              Tap any service to open pre-filtered verified hosts
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {HANGOUT_SERVICES_CATALOG.map((svc) => (
              <button
                key={svc.id}
                type="button"
                data-testid={`service-card-${svc.id}`}
                onClick={() => goExplore({ activity: svc.activityCategory })}
                className="sathi-card-interactive group text-left rounded-2xl bg-surface-container-low/75 hover:bg-surface-container border border-outline-variant/35 hover:border-primary/50 p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-xl bg-primary/12 text-primary-ink flex items-center justify-center">
                      <Icon name={svc.icon} className="text-[18px]" />
                    </div>
                    <span className="font-mono text-[11px] font-bold text-tertiary-ink tabular-nums">
                      {svc.durationLabel}
                    </span>
                  </div>
                  <h4 className="text-xs font-extrabold text-on-surface group-hover:text-primary-ink transition-colors leading-snug">
                    {svc.title}
                  </h4>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed line-clamp-2">
                    {svc.hinglish}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-outline-variant/30 flex items-center justify-between gap-1 text-[11px]">
                  <span className="font-mono font-extrabold text-on-surface tabular-nums">
                    {svc.rateRangeInr}
                  </span>
                  <span className="font-bold text-primary-ink group-hover:translate-x-0.5 transition-transform">
                    Book →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive Live Hangout Budget Estimator + Instant Companion Preview */}
      <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-8 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              Interactive Hangout Planner
            </p>
            <h2 className="font-display text-2xl md:text-[28px] font-extrabold text-on-surface mt-1">
              Check Exact Cost &amp; Available Companions Before Signing Up
            </h2>
            <p className="text-xs md:text-sm text-on-surface-variant mt-1">
              Transparent INR pricing — no surprise table bills or hidden booking fees.
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-on-surface-variant tabular-nums">
            Platform Fee ₹{paymentConfig.platformFeeInr} + {paymentConfig.gstPercent}% GST on fee
          </span>
        </div>

        {/* Quick Vibe Selector Bar */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {MOOD_PRESETS.map((mood) => {
              const active = estMood === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => setEstMood(mood.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors duration-75 inline-flex items-center gap-1.5 whitespace-nowrap ${
                    active
                      ? 'bg-on-surface text-surface border-on-surface'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:border-primary/40 hover:text-on-surface'
                  }`}
                >
                  <Icon name={mood.icon} className="text-[14px]" />
                  <span>{mood.label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-tertiary-ink font-semibold">
            {(MOOD_PRESETS.find((m) => m.id === estMood) || MOOD_PRESETS[0]).prompt}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl bg-surface-container-low/80 border border-outline-variant/40 p-5 space-y-4">
            <div className="space-y-2">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant">
                1. Choose Companion Preference
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {[
                  { id: 'girlfriend' as const, label: 'Girlfriend' },
                  { id: 'boyfriend' as const, label: 'Boyfriend' },
                  { id: 'lgbtq' as const, label: 'LGBTQ+' },
                  { id: 'all' as const, label: 'Anyone' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEstStyle(opt.id)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                      estStyle === opt.id
                        ? opt.id === 'lgbtq'
                          ? 'sathi-rainbow-cta border-transparent shadow-xs'
                          : 'bg-primary text-white border-primary'
                        : opt.id === 'lgbtq'
                          ? 'sathi-rainbow-badge hover:opacity-90'
                          : 'bg-surface-container-lowest text-on-surface border-outline-variant/45 hover:border-primary/40'
                    }`}
                  >
                    <span className={estStyle !== opt.id && opt.id === 'lgbtq' ? 'sathi-rainbow-text' : ''}>
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="estimator-city"
                  className="block text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1.5"
                >
                  2. City Hub ({CITY_HUBS.length} Cities)
                </label>
                <SathiSelect
                  id="estimator-city"
                  ariaLabel="Select City Hub"
                  variant="lowest"
                  leadingIcon="location_on"
                  leadingIconClassName="text-primary-ink"
                  value={estCity}
                  onChange={(val) => setEstCity(val as CityHub)}
                  options={CITY_HUBS.map((hub) => ({
                    value: hub.id,
                    label: hub.label,
                    sublabel: hub.state,
                    badge: `${hub.count}`,
                    icon: 'location_city',
                    iconClassName: 'text-tertiary-ink',
                  }))}
                />
              </div>

              <div>
                <label
                  htmlFor="estimator-language"
                  className="block text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1.5"
                >
                  3. Partner Language
                </label>
                <SathiSelect
                  id="estimator-language"
                  ariaLabel="Preferred Indian language"
                  variant="lowest"
                  leadingIcon="translate"
                  leadingIconClassName="text-tertiary-ink"
                  value={estLanguage}
                  onChange={setEstLanguage}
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
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1.5">
                  4. Hangout Time
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {[2, 3, 4].map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => setEstHours(hrs)}
                      className={`py-2.5 rounded-xl text-xs font-bold border font-mono tabular-nums transition-colors ${
                        estHours === hrs
                          ? 'bg-tertiary text-white border-tertiary'
                          : 'bg-surface-container-lowest text-on-surface border-outline-variant/45'
                      }`}
                    >
                      {hrs}h
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {estimateQuote && primaryEstimateCompanion && (
              <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/45 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-on-surface-variant">
                  <span>
                    Companion Time ({estHours} hrs × ₹{primaryEstimateCompanion.hourlyRate})
                  </span>
                  <span className="font-mono font-bold text-on-surface tabular-nums">
                    ₹{estimateQuote.baseFee.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-on-surface-variant">
                  <span>Safety, Escrow &amp; GST ({paymentConfig.gstPercent}%)</span>
                  <span className="font-mono font-bold text-on-surface tabular-nums">
                    ₹{(estimateQuote.platformFee + estimateQuote.gstFee).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="pt-2 border-t border-outline-variant/35 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-on-surface">
                    Estimated Total Protected Escrow
                  </span>
                  <span className="font-mono text-lg font-extrabold text-primary-ink tabular-nums">
                    ₹{estimateQuote.totalEscrow.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                goExplore({
                  city: estCity,
                  companionStyle: estStyle,
                  activity: estMood === 'All' ? undefined : estMood,
                  language: estLanguage === 'All' ? undefined : estLanguage,
                })
              }
              className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold transition-colors flex items-center justify-center gap-2"
            >
              <span>
                Open {estCity} Matches (
                {estStyle === 'all'
                  ? 'All'
                  : estStyle === 'girlfriend'
                    ? 'Rent a Girlfriend'
                    : estStyle === 'boyfriend'
                      ? 'Rent a Boyfriend'
                      : 'LGBTQ+ Circle'}
                )
              </span>
              <Icon name="arrow_forward" className="text-[15px]" />
            </button>
          </div>

          {/* Top Matching Companions Right Now (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-on-surface">
                Top Verified Matches in {estCity}
              </span>
              <span className="text-on-surface-variant">
                Click any profile to check calendar slots
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {estimatorMatches.map((comp) => {
                const styleLabel =
                  inferCompanionStyle(comp) === 'girlfriend'
                    ? 'Female Companion'
                    : 'Male Companion';
                return (
                  <article
                    key={comp.id}
                    className="rounded-2xl bg-surface-container-low/75 border border-outline-variant/40 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[5/4] w-full bg-surface-container-high overflow-hidden">
                        <SafeImage
                          src={comp.avatar}
                          alt={comp.avatarAlt}
                          fallbackText={comp.name}
                          className="w-full h-full object-cover object-[50%_38%]"
                        />
                      </div>
                      <div className="p-3.5 space-y-1">
                        <div className="text-[11px] font-bold text-tertiary-ink">
                          Tier {comp.vettingTier} · {styleLabel}
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="text-sm font-extrabold text-on-surface truncate">
                            {comp.name}, {comp.age}
                          </h3>
                          <span className="font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300 tabular-nums shrink-0 inline-flex items-center gap-1">
                            <Icon name="star" filled className="text-amber-500 text-[12px]" />
                            {comp.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="text-[11px] text-on-surface-variant line-clamp-1">
                          {comp.neighborhood}
                        </p>
                      </div>
                    </div>
                    <div className="px-3.5 py-2.5 border-t border-outline-variant/30 flex items-center justify-between gap-2 bg-surface-container-lowest">
                      <span className="font-mono text-xs font-extrabold text-on-surface tabular-nums">
                        ₹{comp.hourlyRate}/hr
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenProfile(comp)}
                        className="px-2.5 py-1.5 rounded-lg bg-primary text-white text-[11px] font-bold whitespace-nowrap"
                      >
                        View &amp; Book
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Zero-Confusion Comparison Matrix (Yaarova vs Dating vs Matrimony) */}
      <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-8 shadow-xs space-y-5">
        <div className="max-w-2xl">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary-ink">
            Crystal-Clear Positioning
          </p>
          <h2 className="font-display text-2xl md:text-[28px] font-extrabold text-on-surface mt-1">
            Not a Dating App. Not a Matrimony Site.
          </h2>
          <p className="text-xs md:text-sm text-on-surface-variant mt-1">
            Know exactly what Yaarova is built for — respectful social hangouts with clear
            boundaries, public venues, and zero hidden expectations.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-outline-variant/45 text-xs uppercase tracking-wider text-on-surface-variant">
                <th className="py-3 pr-4 font-extrabold">What Matters</th>
                <th className="py-3 px-4 font-extrabold text-tertiary-ink">
                  Yaarova (Rent a Boyfriend / Girlfriend Hangout)
                </th>
                <th className="py-3 px-4 font-extrabold">Dating Apps</th>
                <th className="py-3 pl-4 font-extrabold">Matrimony Sites</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 text-xs">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.topic}>
                  <td className="py-3.5 pr-4 font-extrabold text-on-surface align-top">
                    {row.topic}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-on-surface align-top bg-tertiary-fixed/20">
                    <span className="inline-flex items-start gap-2">
                      <Icon
                        name="check_circle"
                        filled
                        className="text-tertiary-ink text-[15px] mt-0.5 shrink-0"
                      />
                      <span>{row.sathi}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-on-surface-variant align-top">
                    {row.dating}
                  </td>
                  <td className="py-3.5 pl-4 text-on-surface-variant align-top">
                    {row.matrimony}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4.5 Dedicated LGBTQ+ Community Safe Circle Section */}
      <LgbtqCommunityBanner
        companions={companions}
        savedIds={savedIds}
        onOpenLgbtqPage={() => onNavigate('lgbtq')}
        onOpenProfile={onOpenProfile}
        onToggleSave={onToggleSave}
      />

      {/* 5. Featured Approved Companions Grid (Respects Hero Style Selection) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              Moderated Profiles · Publish-Consented
            </p>
            <h2 className="font-display text-2xl md:text-[28px] font-extrabold text-on-surface mt-1">
              {heroStyle === 'girlfriend'
                ? 'Featured Rent a Girlfriend / Female Companions'
                : heroStyle === 'boyfriend'
                  ? 'Featured Rent a Boyfriend / Male Companions'
                  : heroStyle === 'lgbtq'
                    ? (
                      <>
                        Featured <span className="sathi-rainbow-text">LGBTQ+ Safe Circle</span> Companions
                      </>
                    )
                    : 'Featured Rent a Boyfriend & Girlfriend Companions'}
            </h2>
            <p className="text-xs md:text-sm text-on-surface-variant mt-1">
              ID-checked local hosts across Jaipur, Delhi NCR, Bengaluru, Mumbai, Pune &amp; Ahmedabad. Save ♥ favorites to compare vibes anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              heroStyle === 'lgbtq'
                ? onNavigate('lgbtq')
                : goExplore({ companionStyle: heroStyle })
            }
            className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold whitespace-nowrap self-start sm:self-auto"
          >
            View All Companions ({companions.length})
          </button>
        </div>

        <motion.div
          variants={getStaggerContainerVariants(prefersReducedMotion, 0.05)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {featuredCompanions.map((comp) => {
            const isSaved = savedIds.includes(comp.id);
            const roleTag = isLgbtqCompanion(comp)
              ? 'LGBTQ+ Safe Host'
              : inferCompanionStyle(comp) === 'girlfriend'
                ? 'Rent a Girlfriend Host'
                : 'Rent a Boyfriend Host';
            return (
              <motion.article
                key={comp.id}
                variants={getStaggerItemVariants(prefersReducedMotion)}
                whileHover={canHover && !prefersReducedMotion ? { y: -3 } : undefined}
                className="group bg-surface-container-lowest rounded-3xl border border-outline-variant/45 overflow-hidden shadow-xs hover:shadow-md hover:border-primary/45 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[5/4] w-full bg-surface-container-high overflow-hidden">
                    <SafeImage
                      src={comp.avatar}
                      alt={comp.avatarAlt}
                      fallbackText={comp.name}
                      className="w-full h-full object-cover object-[50%_38%] group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <HeartSaveButton
                      isSaved={isSaved}
                      ariaLabel={isSaved ? `Remove ${comp.name} from saved` : `Save ${comp.name}`}
                      onToggle={() => onToggleSave(comp.id)}
                      className="absolute top-3 right-3"
                    />
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-tertiary-ink">
                      <span>Tier {comp.vettingTier} ·</span>
                      {isLgbtqCompanion(comp) ? (
                        <span className="px-2 py-0.5 rounded-md sathi-rainbow-badge">
                          <span className="sathi-rainbow-text">🏳️‍🌈 {roleTag}</span>
                        </span>
                      ) : (
                        <span>{roleTag}</span>
                      )}
                      {comp.isSponsored ? ' · Sponsored' : ''}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-extrabold text-on-surface">
                        {comp.name}, {comp.age}
                      </h3>
                      <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums inline-flex items-center gap-1">
                        <Icon name="star" filled className="text-amber-500 text-[13px]" />
                        {comp.rating.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-primary-ink line-clamp-1">
                      {comp.tagline}
                    </p>
                    <p className="text-xs text-on-surface-variant line-clamp-2">
                      {comp.bio}
                    </p>
                    <p className="text-[11px] text-outline pt-0.5">
                      {comp.neighborhood} · {comp.languages.slice(0, 2).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 bg-surface-container-low/70 border-t border-outline-variant/30 flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-extrabold text-on-surface tabular-nums">
                    ₹{comp.hourlyRate}
                    <span className="font-sans text-[11px] font-medium text-on-surface-variant">/hr</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(comp)}
                    className="sathi-press px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold whitespace-nowrap min-h-[38px]"
                  >
                    View &amp; Book
                  </button>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </section>

      {/* 6. Visual Trust Strip + 4 Simple Steps */}
      <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xs">
        <div className="lg:col-span-5">
          <div className="rounded-2xl overflow-hidden border border-outline-variant/40 bg-surface-container-low aspect-[4/3] flex items-center justify-center">
            <SafeImage
              src={SATHI_VECTORS.safetyShield}
              alt="Flat vector illustration of verified safety shield, public cafe location pin, and secure booking lock"
              fallbackText="Yaarova Safety Protocol"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              Simple &amp; Transparent · Sirf 4 Steps
            </p>
            <h2 className="font-display text-2xl md:text-[28px] font-extrabold text-on-surface mt-1">
              How Your Yaarova Hangout Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                step: '01',
                title: 'Pick Companion Style & City',
                desc: 'Choose Girlfriend/Female or Boyfriend/Male companion by language, vibe, and hourly rate.',
                icon: 'users',
              },
              {
                step: '02',
                title: 'Select a Verified Public Spot',
                desc: 'Confirm a public café, mall, cinema, or wedding hall — private rooms never allowed.',
                icon: 'storefront',
              },
              {
                step: '03',
                title: 'Lock Escrow / UPI Payment',
                desc: 'Pay transparently inside Yaarova with GST receipt & 4-hour free cancellation window.',
                icon: 'lock',
              },
              {
                step: '04',
                title: 'Meet Safe & Check-In',
                desc: 'Masked chat, GPS arrival ping, and 1-tap SOS support keep both people comfortable.',
                icon: 'verified_user',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-surface-container-low/75 border border-outline-variant/35 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="font-mono text-primary-ink">STEP {item.step}</span>
                  <Icon name={item.icon} className="text-tertiary-ink text-[18px]" />
                </div>
                <h3 className="text-sm font-extrabold text-on-surface">{item.title}</h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6.5 Real Member Hangout Stories & Safe Venues CTA */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              Real Hangouts · Verified Experiences
            </p>
            <h2 className="font-display text-2xl md:text-[28px] font-extrabold text-on-surface mt-1">
              How Real Members Use Yaarova Across Indian Cities
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('venues')}
              className="sathi-press px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-xs font-bold text-on-surface hover:border-primary/50"
            >
              Safe Public Venues Directory →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="sathi-press px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-xs font-bold text-primary-ink hover:border-primary/50"
            >
              Read About Yaarova →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {VERIFIED_MEMBER_STORIES.map((story) => (
            <article
              key={story.id}
              className="sathi-card-interactive rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="text-tertiary-ink">{story.city}</span>
                  <span className="text-primary-ink">{story.hangoutType}</span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {story.beforeContext}
                </p>
                <p className="text-xs font-semibold text-on-surface leading-relaxed">
                  “{story.outcomeQuote}”
                </p>
              </div>
              <div className="pt-3 border-t border-outline-variant/30 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-extrabold text-on-surface">{story.name}</div>
                  <div className="text-[11px] text-on-surface-variant">{story.roleAndCompany}</div>
                </div>
                <span className="text-[11px] font-bold text-tertiary-ink shrink-0">
                  {story.companionBooked}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. All-India PIN Code Finder + 6 Metro Hubs */}
      <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              All-India PIN Code Lookup · 6 Live Metro Hubs
            </p>
            <h2 className="font-display text-2xl font-extrabold text-on-surface mt-1">
              Check Verified Companion Availability by Your PIN Code
            </h2>
          </div>
          <span className="text-xs text-on-surface-variant">
            Exact home coordinates are never collected or shared
          </span>
        </div>

        <div className="rounded-2xl bg-surface-container-low/80 border border-outline-variant/45 p-4 md:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 space-y-3">
            <form onSubmit={handlePinLookup} className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 focus-within:border-primary">
                <Icon name="location_on" className="text-primary-ink text-[18px]" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  aria-label="Enter 6-digit Indian PIN code"
                  value={pinInput}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setPinInput(digits);
                    if (digits.length === 6) {
                      setCheckedPin(digits);
                    }
                  }}
                  placeholder="Enter 6-digit Indian PIN (e.g. 302001 or 500001)"
                  className="w-full bg-transparent text-xs md:text-sm font-mono font-bold text-on-surface placeholder:font-sans placeholder:font-medium placeholder:text-outline focus:outline-none tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="sathi-press px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold whitespace-nowrap min-h-[42px]"
              >
                Check Coverage
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-bold text-on-surface-variant mr-1">Quick PINs:</span>
              {[
                { pin: '302001', label: 'Jaipur' },
                { pin: '110001', label: 'Delhi' },
                { pin: '560001', label: 'Bengaluru' },
                { pin: '500001', label: 'Hyderabad' },
                { pin: '403001', label: 'Goa' },
              ].map((sample) => (
                <button
                  key={sample.pin}
                  type="button"
                  onClick={() => {
                    setPinInput(sample.pin);
                    setCheckedPin(sample.pin);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                    checkedPin === sample.pin
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/40 hover:border-primary/40'
                  }`}
                >
                  <span className="font-mono tabular-nums">{sample.pin}</span> · {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            {pinResolution && pinResolution.valid ? (
              <div
                data-testid="pincode-result-card"
                className="rounded-2xl bg-surface-container-lowest border border-outline-variant/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink flex items-center gap-1.5">
                    <Icon name="check_circle" filled className="text-[14px]" />
                    <span>
                      {pinResolution.status === 'live-hub'
                        ? `Live Metro Hub · ${pinResolution.estimatedHosts} Verified Hosts`
                        : `Tier-2 Regional Desk via ${pinResolution.nearestHub}`}
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-on-surface">
                    PIN <span className="font-mono tabular-nums">{pinResolution.normalizedPin}</span> —{' '}
                    {pinResolution.districtLabel}
                  </div>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    {pinResolution.coverageNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goExplore({ city: pinResolution.nearestHub })}
                  className="sathi-press shrink-0 px-4 py-2.5 rounded-xl bg-tertiary text-white text-xs font-extrabold whitespace-nowrap"
                >
                  Open {pinResolution.nearestHub} Hosts →
                </button>
              </div>
            ) : (
              <div
                data-testid="pincode-error-card"
                className="rounded-2xl bg-surface-container-lowest border border-outline-variant/50 p-4 text-xs text-primary-ink font-semibold flex items-center gap-2.5"
              >
                <Icon name="info" className="text-[18px] shrink-0" />
                <span>{pinResolution?.error}</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {CITY_SEO_GUIDES.map((guide) => (
            <button
              key={guide.slug}
              type="button"
              onClick={() => onSelectCityPage(guide.city)}
              className="text-left p-4 rounded-2xl bg-surface-container-low/70 hover:bg-surface-container border border-outline-variant/35 transition-colors space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-on-surface">{guide.city}</span>
                <Icon name="location_on" className="text-primary-ink text-[17px]" />
              </div>
              <p className="text-xs text-on-surface-variant line-clamp-2">{guide.summary}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 7.5 Dual-Sided Host Earning Spotlight & Live Scannable QR Mobile Access */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-7 shadow-xs flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
                  For Verified Companion Hosts · Apni Marzi Ka Schedule
                </p>
                <h2 className="font-display text-2xl font-extrabold text-on-surface mt-1">
                  Earn ₹18,000 – ₹42,000/mo Part-Time Hosting Public Hangouts
                </h2>
              </div>
              <span className="font-mono text-xs font-extrabold text-primary-ink tabular-nums shrink-0">
                Host Keeps 88%–94%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'Hourly Honorarium', value: '₹500 – ₹2,500' },
                { label: 'Host Share Kept', value: '88% – 94%' },
                { label: 'Settlement Speed', value: 'T+1 UPI' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-surface-container-low/80 border border-outline-variant/35 p-3"
                >
                  <div className="text-[10px] font-bold uppercase text-on-surface-variant">
                    {stat.label}
                  </div>
                  <div className="font-mono text-sm md:text-base font-extrabold text-on-surface tabular-nums mt-0.5">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HOST_SUCCESS_STORIES.map((story) => (
                <article
                  key={story.id}
                  className="rounded-2xl bg-surface-container-low/60 border border-outline-variant/35 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-extrabold text-on-surface">
                      {story.name} · {story.city}
                    </span>
                    <span className="font-mono font-bold text-tertiary-ink tabular-nums">
                      {story.monthlyNetInr}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-primary-ink">
                    {story.specialty} · {story.weeklyHours}
                  </p>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    “{story.quote}”
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant/30">
            <p className="text-xs text-on-surface-variant">
              DigiLocker Aadhaar &amp; Zero-Romance pledge verified before going live.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('onboarding')}
              className="sathi-press px-5 py-2.5 rounded-xl bg-tertiary hover:opacity-95 text-white text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5"
            >
              <Icon name="person_add" className="text-[16px]" />
              <span>Apply &amp; Calculate Monthly Payout →</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-7 shadow-xs flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary-ink flex items-center gap-1.5">
              <Icon name="smartphone" className="text-[15px]" />
              <span>Mobile Web App · Instant Home-Screen Install</span>
            </p>
            <h2 className="font-display text-xl md:text-2xl font-extrabold text-on-surface">
              Take Yaarova Live Check-In &amp; SOS Safety On Your Phone
            </h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Scan this live QR code with your phone camera to open Yaarova directly on mobile
              and add it to your Home Screen — works on iOS Safari &amp; Android Chrome.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-surface-container-low/80 border border-outline-variant/40 p-4">
            <div className="w-32 h-32 rounded-2xl bg-white p-2 border border-outline-variant/30 shadow-xs flex items-center justify-center shrink-0">
              {mobileQrDataUrl ? (
                <img
                  src={mobileQrDataUrl}
                  alt="Scannable QR code to open Yaarova mobile web app on your phone"
                  className="w-full h-full object-contain"
                />
              ) : (
                <Icon name="qr_code_2" className="text-on-surface text-[40px]" />
              )}
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <div className="text-xs font-extrabold text-on-surface">
                Scan to Launch on Phone
              </div>
              <ul className="text-[11px] text-on-surface-variant space-y-1">
                <li>· GPS venue check-in at cafés &amp; malls</li>
                <li>· 1-tap SOS safety ping during meetups</li>
                <li>· Offline booking pass stored locally</li>
              </ul>
              <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
                <PWAInstallButton />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-outline-variant/30">
            <span className="text-on-surface-variant font-semibold">
              Looking for public meetup spots?
            </span>
            <button
              type="button"
              onClick={() => onNavigate('venues')}
              className="font-extrabold text-primary-ink hover:underline"
            >
              Browse Verified Public Venues →
            </button>
          </div>
        </div>
      </section>

      {/* 8. Plans Preview + Interactive FAQs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-on-surface">
              Membership Plans (INR)
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="text-xs font-bold text-primary-ink hover:underline whitespace-nowrap"
            >
              Compare All Plans →
            </button>
          </div>
          <div className="space-y-2.5">
            {plans
              .filter((p) => p.audience === 'customer' && p.active)
              .map((plan) => (
                <div
                  key={plan.key}
                  className="p-3.5 rounded-2xl bg-surface-container-low/70 border border-outline-variant/30 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-extrabold text-on-surface">
                      {plan.name}{' '}
                      <span className="text-[11px] font-semibold text-tertiary-ink">
                        · {plan.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-on-surface-variant mt-0.5">
                      {plan.features[0]}
                    </div>
                  </div>
                  <div className="font-mono text-sm font-extrabold text-primary-ink tabular-nums shrink-0">
                    ₹{plan.monthlyPriceInr}/mo
                  </div>
                </div>
              ))}
          </div>

          <div className="pt-2 border-t border-outline-variant/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-on-surface">
                Yaarova Culture Journal
              </span>
              <button
                type="button"
                onClick={() => onOpenBlog()}
                className="text-xs font-bold text-primary-ink hover:underline"
              >
                All Guides →
              </button>
            </div>
            {BLOG_ARTICLES.slice(0, 2).map((art) => (
              <button
                key={art.slug}
                type="button"
                onClick={() => onOpenBlog(art)}
                className="w-full text-left p-3 rounded-xl bg-surface-container-low/60 hover:bg-surface-container transition-colors"
              >
                <div className="text-[10px] font-bold uppercase text-tertiary-ink">
                  {art.category} · {art.readTime}
                </div>
                <div className="text-xs font-extrabold text-on-surface mt-0.5 line-clamp-1">
                  {art.title}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-on-surface">
                Quick Answers — Koi Confusion Nahi
              </h2>
              <p className="text-xs text-on-surface-variant">
                Straight answers in plain English &amp; Hinglish before you book
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('faq')}
              className="text-xs font-bold text-primary-ink hover:underline whitespace-nowrap"
            >
              Safety &amp; FAQ Hub →
            </button>
          </div>

          <div className="space-y-2.5">
            {SUPPORT_FAQS.slice(0, 5).map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-surface-container-low/75 border border-outline-variant/35 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-xs font-extrabold text-on-surface hover:bg-surface-container transition-colors"
                  >
                    <span>{faq.q}</span>
                    <Icon
                      name="expand_more"
                      className={`text-[18px] text-primary-ink transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: MOTION_DURATION.small, ease: MOTION_EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-3.5 text-xs text-on-surface-variant leading-relaxed">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
