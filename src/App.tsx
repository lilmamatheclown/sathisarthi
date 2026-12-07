import React, { Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  getAuthToken,
  getCachedUserSession,
  markSignedOut,
  sathiApi,
  setAuthToken,
  setCachedUserSession,
} from './api/client';
import { AuthEligibilityModal } from './components/auth/AuthEligibilityModal';
import { AdminPopupHost } from './components/common/AdminPopupHost';
import { SathiInlineLoader } from './components/common/BrandLogo';
import { Icon } from './components/common/Icon';
import { KeyboardShortcutsModal } from './components/common/KeyboardShortcutsModal';
import { RouteErrorBoundary } from './components/common/RouteErrorBoundary';
import { SathiSplashLoader } from './components/common/SathiSplashLoader';
import { useMotionCapabilities } from './motion/MotionProvider';
import { getRouteVariants } from './motion/motionVariants';
import { useKeyboardShortcuts } from './motion/useKeyboardShortcuts';
import { triggerHaptic } from './motion/haptics';
import { MOTION_DURATION, MOTION_EASE_OUT } from './motion/motionTokens';
import { AboutSathiPage } from './components/about/AboutSathiPage';
import { BookingCheckout } from './components/checkout/BookingCheckout';
import { RoleGuideAndSitemap } from './components/docs/RoleGuideAndSitemap';
import { MarketplaceDiscovery } from './components/discovery/MarketplaceDiscovery';
import { HomePage } from './components/home/HomePage';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { LegalTrustCenter } from './components/legal/LegalTrustCenter';
import { LgbtqCommunityPage } from './components/lgbtq/LgbtqCommunityPage';
import { CompanionOnboardingWizard } from './components/onboarding/CompanionOnboardingWizard';
import { OperationsHub } from './components/operations/OperationsHub';
import { MembershipPricing } from './components/pricing/MembershipPricing';
import { CompanionProfile } from './components/profile/CompanionProfile';
import { OfflineIndicator } from './components/pwa/PWAControls';
import { PostMeetupReview } from './components/review/PostMeetupReview';
import { UniversalSearchModal } from './components/search/UniversalSearchModal';
import {
  BlogAndLegalView,
  LocalActivityPage,
  LocalCityPage,
} from './components/seo/LocalSeoPages';
import { SafetyAndSupportHub } from './components/support/SafetyAndSupportHub';
import { SafeVenuesDirectory } from './components/venues/SafeVenuesDirectory';
import { initCapacitorBridge } from './lib/capacitorBridge';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { openRazorpayModal } from './utils/razorpayCheckout';

const AdminDashboard = lazyWithRetry(
  () => import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })),
  'admin-dashboard'
);
import {
  ACTIVITY_SEO_GUIDES,
  BLOG_ARTICLES,
  CITY_SEO_GUIDES,
  INITIAL_SUBSCRIPTION_PLANS,
} from './data/cmsContent';
import {
  GUEST_USER_SESSION,
  INITIAL_BOOKINGS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_COMPANIONS,
  INITIAL_INCOMING_REQUEST,
  INITIAL_USER_SESSION,
} from './data/sathiData';
import { CompanionStylePreference } from './domain/marketplaceRules';
import {
  AppRoute,
  BlogArticle,
  BookingDraft,
  BookingRecord,
  ChatMessage,
  CityHub,
  Companion,
  IncomingCompanionRequest,
  LegalDocKey,
  MarketplacePublicConfig,
  OperationsSubTab,
  SubscriptionPlan,
  UserNotificationRecord,
  UserSession,
} from './types/sathi';
import { DEFAULT_MAP_CONFIG, DEFAULT_PAYMENT_CONFIG } from './utils/marketplaceConfig';
import { applySeoMetadata, buildRoutePath, parseLocationToRoute } from './utils/seoManager';
import { useTheme } from './utils/themeManager';
import { ensureSupabaseClient, getSupabaseClient } from './lib/supabase';

export default function App() {
  const initialParsed = parseLocationToRoute(
    window.location.pathname,
    INITIAL_COMPANIONS,
    window.location.search
  );

  const [activeRoute, setActiveRoute] = useState<AppRoute>(initialParsed.route);
  const [activeOpsTab, setActiveOpsTab] = useState<OperationsSubTab>(
    initialParsed.opsTab || 'live-meetups'
  );
  const [selectedCity, setSelectedCity] = useState<CityHub>(initialParsed.city || 'Jaipur');
  const [selectedActivitySlug, setSelectedActivitySlug] = useState<string>(
    initialParsed.activitySlug || 'heritage-walks'
  );
  const [selectedBlogArticle, setSelectedBlogArticle] = useState<BlogArticle | undefined>(
    initialParsed.blogSlug
      ? BLOG_ARTICLES.find((a) => a.slug === initialParsed.blogSlug)
      : undefined
  );
  const [selectedLegalKey, setSelectedLegalKey] = useState<LegalDocKey>(
    initialParsed.legalKey || 'privacy'
  );
  const [searchQuery, setSearchQuery] = useState(initialParsed.searchQuery || '');
  const [discoveryStyle, setDiscoveryStyle] = useState<CompanionStylePreference>('all');
  const [discoveryActivity, setDiscoveryActivity] = useState<string>('All');
  const [discoveryLanguage, setDiscoveryLanguage] = useState<string>('All');

  const [companions, setCompanions] = useState<Companion[]>(INITIAL_COMPANIONS);
  const [plans, setPlans] = useState<SubscriptionPlan[]>(INITIAL_SUBSCRIPTION_PLANS);
  const [selectedCompanion, setSelectedCompanion] = useState<Companion>(
    (initialParsed.companionSlug &&
      INITIAL_COMPANIONS.find(
        (c) =>
          c.slug === initialParsed.companionSlug || c.id === initialParsed.companionSlug
      )) ||
      INITIAL_COMPANIONS[0]
  );
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [incomingRequest, setIncomingRequest] = useState<IncomingCompanionRequest>(
    INITIAL_INCOMING_REQUEST
  );
  const [userSession, setUserSession] = useState<UserSession>(
    () => getCachedUserSession() || GUEST_USER_SESSION
  );
  const initialCleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const [authModalMode, setAuthModalMode] = useState<'signup' | 'login'>(
    initialCleanPath === '/login' || initialCleanPath === '/signin' ? 'login' : 'signup'
  );
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(
    initialCleanPath === '/login' ||
      initialCleanPath === '/signin' ||
      initialCleanPath === '/signup' ||
      initialCleanPath === '/register'
  );
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [shortcutsHelpOpen, setShortcutsHelpOpen] = useState(false);
  const [goChordPending, setGoChordPending] = useState(false);
  const { prefersReducedMotion, hasFinePointer, deviceClass, hasTouch } = useMotionCapabilities();
  const { toggleTheme } = useTheme();
  const savingIdsRef = useRef<Set<string>>(new Set());
  const scrollPositionsRef = useRef<Map<string, number>>(new Map());
  const currentScrollKeyRef = useRef<string>(
    (window.history.state && typeof window.history.state.__sathiScrollKey === 'string'
      ? window.history.state.__sathiScrollKey
      : `entry-${Date.now()}`)
  );

  useKeyboardShortcuts({
    onOpenSearch: () => setSearchModalOpen(true),
    onToggleHelp: () => setShortcutsHelpOpen((prev) => !prev),
    onToggleTheme: toggleTheme,
    onNavigateRoute: (route) => navigate(route, route === 'operations' ? 'live-meetups' : undefined),
    onChordPendingChange: setGoChordPending,
    enableHelpShortcut: hasFinePointer || deviceClass === 'desktop',
  });
  const openAuthModal = (mode: 'login' | 'signup' = 'signup') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };
  const [reviewTarget, setReviewTarget] = useState<BookingRecord | null>(null);
  const [adminGateUnlocked, setAdminGateUnlocked] = useState<boolean>(
    () => window.location.pathname.replace(/\/+$/, '') === '/__ops-portal'
  );
  const [marketplaceConfig, setMarketplaceConfig] = useState<MarketplacePublicConfig>({
    paymentConfig: DEFAULT_PAYMENT_CONFIG,
    mapConfig: DEFAULT_MAP_CONFIG,
    activePopups: [],
    whatsappBusinessNumber: '+91 80412 27788',
    whatsappAlertsEnabled: true,
    version: '1.0.0',
  });
  const [notifications, setNotifications] = useState<UserNotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState('');

  const [toast, setToast] = useState<{
    message: string;
    tone: 'teal' | 'terracotta';
  } | null>(null);

  const showToast = (message: string, tone: 'teal' | 'terracotta' = 'teal') => {
    setToast({ message, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshMarketplaceConfig = async () => {
    try {
      const cfg = await sathiApi.getPublicMarketplaceConfig();
      setMarketplaceConfig(cfg);
    } catch {
      // keep existing defaults
    }
  };

  const refreshPlans = async () => {
    try {
      const plansRes = await sathiApi.getPlans();
      if (plansRes.plans.length > 0) setPlans(plansRes.plans);
    } catch {
      // keep existing plans
    }
  };

  const refreshNotifications = async () => {
    try {
      const nRes = await sathiApi.getNotifications();
      setNotifications(nRes.notifications);
      setUnreadCount(nRes.unreadCount);
      setWhatsappOptIn(nRes.whatsappOptIn);
      setWhatsappNumber(nRes.whatsappNumber);
    } catch {
      // signed out or unavailable
    }
  };

  const hydrateProtectedData = async () => {
    try {
      const [bkRes, msgRes, incRes] = await Promise.all([
        sathiApi.getBookings(),
        sathiApi.getMessages(),
        sathiApi.getIncomingRequest(),
      ]);
      setBookings(bkRes.bookings);
      if (msgRes.messages.length > 0) setChatMessages(msgRes.messages);
      if (incRes.incomingRequest) setIncomingRequest(incRes.incomingRequest);
      await refreshNotifications();
    } catch {
      // keep preview defaults if user is signed out
    }
  };

  const refreshPublicCompanions = async () => {
    try {
      const res = await sathiApi.getCompanions();
      if (res.companions.length > 0) {
        setCompanions(res.companions);
        setSelectedCompanion((prev) => {
          const updated = res.companions.find((c) => c.id === prev.id || c.slug === prev.slug);
          return updated || res.companions[0];
        });
      }
    } catch {
      // ignore fallback
    }
  };

  // Sync non-sensitive display session cache whenever signed-in session updates
  useEffect(() => {
    if (userSession.signedIn) {
      setCachedUserSession(userSession);
    } else {
      setCachedUserSession(undefined);
    }
  }, [userSession]);

  // Boot public catalog & restore existing session IN PARALLEL for instant zero-lag auth hydration
  useEffect(() => {
    let cancelled = false;
    let authUnsubscribe: (() => void) | undefined;

    const resolveInitialAuth = async () => {
      let activeSession: UserSession | undefined;

      if (getAuthToken()) {
        try {
          const meRes = await sathiApi.getMe();
          if (meRes.session) {
            activeSession = meRes.session;
          } else {
            setAuthToken(undefined);
          }
        } catch {
          setAuthToken(undefined);
        }
      }

      if (cancelled) return;

      if (activeSession) {
        if (activeSession.token) setAuthToken(activeSession.token);
        setCachedUserSession(activeSession);
        setUserSession(activeSession);
        void hydrateProtectedData();
      }

      const sb = await ensureSupabaseClient();
      if (cancelled) return;

      if (!activeSession && sb) {
        const { data } = await sb.auth.getSession();
        const token = data.session?.access_token;
        if (token) {
          try {
            const exchanged = await sathiApi.exchangeSupabaseSession({ accessToken: token });
            activeSession = exchanged.session;
            if (!cancelled && activeSession) {
              if (activeSession.token) setAuthToken(activeSession.token);
              setCachedUserSession(activeSession);
              setUserSession(activeSession);
              void hydrateProtectedData();
            }
          } catch {
            // ignore stale Supabase token and fall back
          }
        }
      }

      if (!cancelled && !activeSession) {
        setUserSession(GUEST_USER_SESSION);
        setBookings([]);
      }

      if (sb && !cancelled) {
        const { data: authSub } = sb.auth.onAuthStateChange(async (event, sbSession) => {
          if (cancelled) return;
          if ((event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY') && sbSession?.access_token) {
            try {
              const exchanged = await sathiApi.exchangeSupabaseSession({
                accessToken: sbSession.access_token,
              });
              if (exchanged.session.token) setAuthToken(exchanged.session.token);
              setCachedUserSession(exchanged.session);
              setUserSession(exchanged.session);
              await hydrateProtectedData();
              if (event === 'PASSWORD_RECOVERY') {
                navigate('operations', 'profile');
                showToast('Password recovery verified. Set a new password in Security settings.', 'teal');
              }
            } catch {
              // ignore if backend token already supersedes
            }
          }
        });
        authUnsubscribe = () => authSub.subscription.unsubscribe();
      }
    };

    const loadPublicBootstrap = async () => {
      try {
        const [compRes, plansRes, marketCfgRes] = await Promise.all([
          sathiApi.getCompanions(),
          sathiApi.getPlans(),
          sathiApi.getPublicMarketplaceConfig().catch(() => null),
        ]);
        if (cancelled) return;

        if (compRes.companions.length > 0) {
          setCompanions(compRes.companions);
          if (initialParsed.companionSlug) {
            const match = compRes.companions.find(
              (c) =>
                c.slug === initialParsed.companionSlug ||
                c.id === initialParsed.companionSlug
            );
            if (match) setSelectedCompanion(match);
          } else {
            setSelectedCompanion(compRes.companions[0]);
          }
        }
        if (plansRes.plans.length > 0) setPlans(plansRes.plans);
        if (marketCfgRes) setMarketplaceConfig(marketCfgRes);
      } catch {
        // Offline / fallback mode retains local data
      }
    };

    void Promise.all([resolveInitialAuth(), loadPublicBootstrap()]);

    return () => {
      cancelled = true;
      authUnsubscribe?.();
    };
  }, []);

  // Native Capacitor Android lifecycle bridge (back button, status bar, deep links)
  useEffect(() => {
    return initCapacitorBridge({
      onNavigatePath: (pathname) => {
        const parsed = parseLocationToRoute(pathname, companions);
        setActiveRoute(parsed.route);
        if (parsed.city) setSelectedCity(parsed.city);
        window.history.pushState({}, '', pathname);
      },
    });
  }, []);

  // Stealth operator hotkey (Ctrl + Shift + Alt + A) reveals Admin Gate only for operators
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminGateUnlocked(true);
        setActiveRoute('admin');
        if (window.location.pathname !== '/__ops-portal') {
          window.history.pushState({}, '', '/__ops-portal');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Browser back/forward sync with per-entry scroll restoration
  useEffect(() => {
    if (typeof window !== 'undefined' && (!window.history.state || !window.history.state.__sathiScrollKey)) {
      window.history.replaceState(
        { ...(window.history.state || {}), __sathiScrollKey: currentScrollKeyRef.current },
        '',
        window.location.pathname + window.location.search
      );
    }

    const handlePopState = (e: PopStateEvent) => {
      // Save scroll of outgoing entry before restoring incoming entry
      scrollPositionsRef.current.set(currentScrollKeyRef.current, window.scrollY);
      const nextKey =
        e.state && typeof e.state.__sathiScrollKey === 'string'
          ? e.state.__sathiScrollKey
          : window.location.pathname + window.location.search;
      currentScrollKeyRef.current = nextKey;

      const clean = window.location.pathname.replace(/\/+$/, '') || '/';
      if (clean === '/__ops-portal') {
        setAdminGateUnlocked(true);
      }
      const parsed = parseLocationToRoute(
        window.location.pathname,
        companions,
        window.location.search
      );
      setActiveRoute(parsed.route);
      if (parsed.opsTab) setActiveOpsTab(parsed.opsTab);
      if (parsed.searchQuery !== undefined) setSearchQuery(parsed.searchQuery);
      if (parsed.city) setSelectedCity(parsed.city);
      if (parsed.activitySlug) setSelectedActivitySlug(parsed.activitySlug);
      if (parsed.legalKey) setSelectedLegalKey(parsed.legalKey);
      if (parsed.blogSlug) {
        setSelectedBlogArticle(BLOG_ARTICLES.find((b) => b.slug === parsed.blogSlug));
      } else {
        setSelectedBlogArticle(undefined);
      }
      if (parsed.companionSlug) {
        const match = companions.find(
          (c) => c.slug === parsed.companionSlug || c.id === parsed.companionSlug
        );
        if (match) setSelectedCompanion(match);
      }

      const savedY = scrollPositionsRef.current.get(nextKey);
      if (typeof savedY === 'number') {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, behavior: 'auto' });
        });
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [companions]);

  // Dynamic SEO / GEO / AIO meta + JSON-LD updater
  useEffect(() => {
    applySeoMetadata({
      route: activeRoute,
      city: selectedCity,
      companion: selectedCompanion,
      activitySlug: selectedActivitySlug,
      blogArticle: selectedBlogArticle,
      legalKey: selectedLegalKey,
    });
  }, [
    activeRoute,
    selectedCity,
    selectedCompanion,
    selectedActivitySlug,
    selectedBlogArticle,
    selectedLegalKey,
  ]);

  const navigate = (
    route: AppRoute,
    opsTab?: OperationsSubTab,
    overrides?: {
      city?: CityHub;
      companion?: Companion;
      activitySlug?: string;
      blogArticle?: BlogArticle;
      legalKey?: LegalDocKey;
    }
  ) => {
    const nextCity = overrides?.city || selectedCity;
    const nextComp = overrides?.companion || selectedCompanion;
    const nextActSlug = overrides?.activitySlug || selectedActivitySlug;
    const nextBlog = overrides && 'blogArticle' in overrides ? overrides.blogArticle : selectedBlogArticle;
    const nextLegal = overrides?.legalKey || selectedLegalKey;

    setSearchModalOpen(false);
    setAuthModalOpen(false);
    setActiveRoute(route);
    if (opsTab) setActiveOpsTab(opsTab);
    if (overrides?.city) setSelectedCity(overrides.city);
    if (overrides?.companion) setSelectedCompanion(overrides.companion);
    if (overrides?.activitySlug) setSelectedActivitySlug(overrides.activitySlug);
    if (overrides && 'blogArticle' in overrides) setSelectedBlogArticle(overrides.blogArticle);
    if (overrides?.legalKey) setSelectedLegalKey(overrides.legalKey);

    const nextPath = buildRoutePath({
      route,
      city: nextCity,
      companion: nextComp,
      activitySlug: nextActSlug,
      blogArticle: nextBlog,
      legalKey: nextLegal,
    });
    if (window.location.pathname !== nextPath) {
      scrollPositionsRef.current.set(currentScrollKeyRef.current, window.scrollY);
      const nextScrollKey = `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      currentScrollKeyRef.current = nextScrollKey;
      window.history.pushState({ __sathiScrollKey: nextScrollKey }, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenProfile = (companion: Companion) => {
    navigate('profile', undefined, { companion });
  };

  const handleProceedToCheckout = (draft: BookingDraft) => {
    setBookingDraft(draft);
    navigate('checkout');
  };

  const handleToggleSave = async (companionId: string) => {
    if (!userSession.signedIn) {
      triggerHaptic('warning');
      setAuthModalOpen(true);
      showToast('Sign in to save companions to your shortlist.', 'terracotta');
      return;
    }
    if (savingIdsRef.current.has(companionId)) return;
    savingIdsRef.current.add(companionId);
    try {
      const res = await sathiApi.toggleSaveCompanion(companionId);
      setUserSession((prev) => ({ ...prev, savedCompanionIds: res.savedCompanionIds }));
      const isNowSaved = res.savedCompanionIds.includes(companionId);
      triggerHaptic(isNowSaved ? 'success' : 'selection');
      showToast(
        isNowSaved
          ? 'Companion saved to your shortlist.'
          : 'Removed companion from shortlist.',
        'teal'
      );
    } catch (err) {
      triggerHaptic('warning');
      showToast(err instanceof Error ? err.message : 'Unable to update shortlist.', 'terracotta');
    } finally {
      savingIdsRef.current.delete(companionId);
    }
  };

  const handleCompleteEscrow = async (
    draft: BookingDraft,
    paymentMethodLabel: string,
    paymentProofRef?: string,
    receiptUrl?: string
  ) => {
    if (!userSession.signedIn) {
      setAuthModalOpen(true);
      throw new Error('Please sign in first to create a booking.');
    }
    const res = await sathiApi.createBooking({
      companionId: draft.companion.id,
      activityTitle: draft.activityTitle,
      dateLabel: draft.date,
      startTime: draft.startTime,
      durationHours: draft.durationHours,
      venueName: draft.venueName,
      paymentMethod: paymentMethodLabel,
      paymentProofRef,
      receiptUrl,
      platonicConsent: true,
      publicVenueConsent: true,
      idempotencyKey: `bk-${draft.companion.id}-${draft.date}-${draft.startTime}-${Date.now()}`,
    });

    let disclosureMessage = res.paymentDisclosure;
    const isPayAtVenue = paymentMethodLabel.toLowerCase().includes('pay at public venue');

    if (paymentProofRef) {
      disclosureMessage = 'Manual UPI UTR submitted (Pending Verification by Admin)';
    } else if (!isPayAtVenue) {
      const orderRes = await sathiApi
        .createGatewayOrder({
          productType: 'physical_meetup',
          bookingId: res.booking.id,
        })
        .catch(() => null);

      if (
        orderRes?.mode === 'live' &&
        orderRes.razorpayKeyId &&
        orderRes.order.providerOrderId
      ) {
        const rpResult = await openRazorpayModal({
          keyId: orderRes.razorpayKeyId,
          orderId: orderRes.order.providerOrderId,
          amountPaise: Math.round(orderRes.order.amountInr * 100),
          currency: orderRes.order.currency || 'INR',
          description: `${draft.companion.name} — ${draft.activityTitle}`,
          prefillEmail: userSession.email || undefined,
          prefillPhone: userSession.phone || undefined,
        });
        await sathiApi.verifyRazorpayPayment({
          orderId: orderRes.order.orderId,
          razorpayOrderId: rpResult.razorpay_order_id,
          razorpayPaymentId: rpResult.razorpay_payment_id,
          razorpaySignature: rpResult.razorpay_signature,
        });
        disclosureMessage = 'Razorpay Payment Verified & Captured';
      }
    }

    setBookings((prev) => [res.booking, ...prev]);
    setUserSession((prev) => ({
      ...prev,
      enquiriesRemaining: Math.max(0, prev.enquiriesRemaining - 1),
    }));
    void refreshNotifications();
    navigate('operations', 'live-meetups');
    showToast(
      `Booking ${res.booking.id} saved (${disclosureMessage}).`,
      'teal'
    );
  };

  const handleSendChatMessage = async (text: string) => {
    const activeBookingId =
      bookings.find((b) => b.status === 'live' || b.status === 'upcoming')?.id || 'STH-JP-8842';
    const res = await sathiApi.sendMessage(activeBookingId, text);
    setChatMessages((prev) => [...prev, res.message]);
  };

  const handleCompleteLiveMeetup = async (bookingId: string) => {
    try {
      await sathiApi.transitionBooking(bookingId, 'past');
      const target = bookings.find((b) => b.id === bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'past', remainingMinutes: 0, reviewed: false }
            : b
        )
      );
      if (target) {
        setReviewTarget({ ...target, status: 'past', reviewed: false });
        navigate('review');
        showToast(
          `Departure verified for ${bookingId}! Sandbox settlement finalized.`,
          'teal'
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to complete session.', 'terracotta');
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await sathiApi.transitionBooking(bookingId, 'cancelled');
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
      showToast(
        `Booking ${bookingId} cancelled. Refund marked in sandbox ledger.`,
        'teal'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to cancel booking.', 'terracotta');
    }
  };

  const handleSubmitReview = async (
    bookingId: string,
    rating: number,
    comment: string,
    tags: string[],
    boundaryFlagged: boolean
  ) => {
    try {
      await sathiApi.submitReview({
        bookingId,
        rating,
        tags,
        comment,
        boundaryFlagged,
      });
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, reviewed: true } : b))
      );
      await refreshPublicCompanions();
      setReviewTarget(null);
      navigate('operations', 'live-meetups');
      showToast('Verified post-meetup review published.', 'teal');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to publish review.', 'terracotta');
    }
  };

  const handleSubmitCompanionApplication = async (payload: {
    name: string;
    age: number;
    tagline: string;
    city: CityHub;
    neighborhood: string;
    hourlyRate: number;
    bio: string;
    activities: string[];
    languages: string[];
    availableToday: boolean;
    zeroRomanceOath: true;
    publicVenuesOath: true;
  }) => {
    if (!userSession.signedIn) {
      setAuthModalOpen(true);
      throw new Error('Sign in before submitting a companion application.');
    }
    const res = await sathiApi.submitCompanionApplication(payload);
    showToast(
      `Application for ${res.companion.name} queued for Admin Moderation.`,
      'teal'
    );
    return res.companion;
  };

  const handleSelectPlan = async (planKey: string, billingCycle: 'monthly' | 'annual') => {
    if (!userSession.signedIn) {
      setAuthModalOpen(true);
      showToast('Sign in to switch your membership plan.', 'terracotta');
      return;
    }
    try {
      const selected = plans.find((p) => p.key === planKey);
      const isPaid = selected
        ? (billingCycle === 'annual' ? selected.annualPriceInr : selected.monthlyPriceInr) > 0
        : false;
      if (isPaid) {
        const orderRes = await sathiApi.createGatewayOrder({
          productType: 'digital_subscription',
          planKey,
          billingCycle,
        });
        if (
          orderRes.mode === 'live' &&
          orderRes.razorpayKeyId &&
          orderRes.order.providerOrderId
        ) {
          const rpResult = await openRazorpayModal({
            keyId: orderRes.razorpayKeyId,
            orderId: orderRes.order.providerOrderId,
            amountPaise: Math.round(orderRes.order.amountInr * 100),
            currency: orderRes.order.currency || 'INR',
            description: `${selected?.name || planKey} (${billingCycle})`,
            prefillEmail: userSession.email || undefined,
            prefillPhone: userSession.phone || undefined,
          });
          await sathiApi.verifyRazorpayPayment({
            orderId: orderRes.order.orderId,
            razorpayOrderId: rpResult.razorpay_order_id,
            razorpayPaymentId: rpResult.razorpay_payment_id,
            razorpaySignature: rpResult.razorpay_signature,
          });
          const refreshed = await sathiApi.getMe();
          if (refreshed.session) setUserSession(refreshed.session);
          showToast(`Membership activated via Razorpay (${planKey}).`, 'teal');
          return;
        }
      }
      const res = await sathiApi.switchPlan(planKey, billingCycle);
      setUserSession((prev) => ({
        ...prev,
        planName: res.planName,
        enquiriesRemaining: res.enquiriesRemaining,
        enquiriesTotal: res.enquiriesTotal,
      }));
      showToast(`Membership updated to ${res.planName} (${billingCycle}).`, 'teal');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update plan.', 'terracotta');
    }
  };

  const liveCount = bookings.filter((b) => b.status === 'live').length;

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SathiSplashLoader />
      <Navbar
        activeRoute={activeRoute}
        activeOpsTab={activeOpsTab}
        selectedCity={selectedCity}
        searchQuery={searchQuery}
        userSession={userSession}
        liveBookingCount={liveCount}
        notifications={notifications}
        unreadCount={unreadCount}
        whatsappOptIn={whatsappOptIn}
        onSelectCity={(city) => {
          setSelectedCity(city);
          if (activeRoute !== 'explore' && activeRoute !== 'city') {
            navigate('explore', undefined, { city });
          }
        }}
        onNavigate={(route, opsTab) => {
          navigate(route, opsTab);
          void refreshMarketplaceConfig();
          if (userSession.signedIn) void refreshNotifications();
        }}
        onSearchChange={setSearchQuery}
        onOpenSearch={() => setSearchModalOpen(true)}
        onOpenShortcutsHelp={() => setShortcutsHelpOpen(true)}
        onOpenAuth={openAuthModal}
        onMarkNotificationRead={async (id) => {
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          );
          setUnreadCount((c) => Math.max(0, c - 1));
          try {
            await sathiApi.markNotificationRead(id);
          } catch {
            // ignore
          }
        }}
        onMarkAllRead={async () => {
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
          setUnreadCount(0);
          try {
            await sathiApi.markAllNotificationsRead();
          } catch {
            // ignore
          }
        }}
        onToggleWhatsappOptIn={async (next) => {
          setWhatsappOptIn(next);
          try {
            const res = await sathiApi.updateNotificationPreferences(
              next,
              whatsappNumber || userSession.phone || undefined
            );
            setWhatsappOptIn(res.whatsappOptIn);
            setWhatsappNumber(res.whatsappNumber);
            showToast(
              next
                ? 'WhatsApp booking & safety notifications enabled.'
                : 'WhatsApp alerts paused (In-App notifications remain active).',
              'teal'
            );
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Unable to update WhatsApp preference.', 'terracotta');
          }
        }}
      />

      <OfflineIndicator />

      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeRoute}
          variants={getRouteVariants(prefersReducedMotion)}
          initial="initial"
          animate="animate"
          exit="exit"
        >
        <RouteErrorBoundary routeKey={activeRoute} onResetHome={() => navigate('home')}>
        <Suspense fallback={<SathiInlineLoader label="Loading Yaarova..." />}>
        {activeRoute === 'home' && (
          <HomePage
            companions={companions}
            plans={plans}
            savedIds={userSession.savedCompanionIds}
            paymentConfig={marketplaceConfig.paymentConfig}
            userSession={userSession}
            onOpenAuth={openAuthModal}
            onNavigate={(route, opsTab) => navigate(route, opsTab)}
            onExploreWithFilters={(opts) => {
              if (opts.companionStyle) setDiscoveryStyle(opts.companionStyle);
              if (opts.activity) setDiscoveryActivity(opts.activity);
              else setDiscoveryActivity('All');
              setDiscoveryLanguage(opts.language || 'All');
              navigate('explore', undefined, opts.city ? { city: opts.city } : undefined);
            }}
            onSelectCityPage={(city) => navigate('city', undefined, { city })}
            onSelectActivityPage={(slug) => navigate('activity', undefined, { activitySlug: slug })}
            onOpenProfile={handleOpenProfile}
            onToggleSave={handleToggleSave}
            onOpenBlog={(article) => navigate('blog', undefined, { blogArticle: article })}
          />
        )}

        {activeRoute === 'explore' && (
          <MarketplaceDiscovery
            companions={companions}
            savedIds={userSession.savedCompanionIds}
            selectedCity={selectedCity}
            searchQuery={searchQuery}
            mapConfig={marketplaceConfig.mapConfig}
            initialCompanionStyle={discoveryStyle}
            initialActivity={discoveryActivity}
            initialLanguage={discoveryLanguage}
            onSelectCity={setSelectedCity}
            onSearchChange={setSearchQuery}
            onOpenProfile={handleOpenProfile}
            onToggleSave={handleToggleSave}
            onToast={showToast}
          />
        )}

        {activeRoute === 'city' && (
          <LocalCityPage
            city={selectedCity}
            companions={companions}
            onBackHome={() => navigate('home')}
            onExploreCity={(city) => navigate('explore', undefined, { city })}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeRoute === 'activity' && (
          <LocalActivityPage
            activitySlug={selectedActivitySlug}
            companions={companions}
            onBackHome={() => navigate('home')}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeRoute === 'about' && (
          <AboutSathiPage
            onNavigate={(route, opsTab) => navigate(route, opsTab)}
          />
        )}

        {activeRoute === 'venues' && (
          <SafeVenuesDirectory
            companions={companions}
            initialCity={selectedCity}
            mapConfig={marketplaceConfig.mapConfig}
            onBookInCityAndActivity={(city, activity) => {
              setDiscoveryActivity(activity);
              navigate('explore', undefined, { city });
            }}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeRoute === 'profile' && (
          <CompanionProfile
            companion={selectedCompanion}
            isSaved={userSession.savedCompanionIds.includes(selectedCompanion.id)}
            paymentConfig={marketplaceConfig.paymentConfig}
            mapConfig={marketplaceConfig.mapConfig}
            onBack={() => navigate('explore')}
            onToggleSave={handleToggleSave}
            onProceedToCheckout={handleProceedToCheckout}
            onToast={showToast}
          />
        )}

        {activeRoute === 'checkout' && (
          bookingDraft ? (
            <BookingCheckout
              draft={bookingDraft}
              paymentConfig={marketplaceConfig.paymentConfig}
              onBackToProfile={() => navigate('profile')}
              onCompleteEscrow={handleCompleteEscrow}
            />
          ) : (
            <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
              <h1 className="text-xl font-extrabold text-on-surface">
                Select a Companion Slot Before Checkout
              </h1>
              <p className="text-xs text-on-surface-variant">
                Choose a verified companion and public venue window to review your booking
                breakdown.
              </p>
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold"
              >
                Explore Companions
              </button>
            </div>
          )
        )}

        {activeRoute === 'operations' && (
          <OperationsHub
            activeSubTab={activeOpsTab}
            onSelectSubTab={setActiveOpsTab}
            bookings={bookings}
            companions={companions}
            chatMessages={chatMessages}
            incomingRequest={incomingRequest}
            userSession={userSession}
            mapConfig={marketplaceConfig.mapConfig}
            onSessionUpdated={(updated) => setUserSession(updated)}
            notifications={notifications}
            unreadCount={unreadCount}
            whatsappOptIn={whatsappOptIn}
            whatsappNumber={whatsappNumber}
            onMarkNotificationRead={async (id) => {
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n))
              );
              setUnreadCount((c) => Math.max(0, c - 1));
              try {
                await sathiApi.markNotificationRead(id);
              } catch {
                // ignore
              }
            }}
            onMarkAllRead={async () => {
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
              setUnreadCount(0);
              try {
                await sathiApi.markAllNotificationsRead();
              } catch {
                // ignore
              }
            }}
            onSaveWhatsappPrefs={async (optIn, num) => {
              const res = await sathiApi.updateNotificationPreferences(optIn, num);
              setWhatsappOptIn(res.whatsappOptIn);
              setWhatsappNumber(res.whatsappNumber);
              showToast('WhatsApp alert preferences saved.', 'teal');
            }}
            onOpenProfile={handleOpenProfile}
            onToggleSave={handleToggleSave}
            onSendChatMessage={handleSendChatMessage}
            onCompleteLiveMeetup={handleCompleteLiveMeetup}
            onCancelBooking={handleCancelBooking}
            onOpenReview={(bk) => {
              setReviewTarget(bk);
              navigate('review');
            }}
            onUpdateIncomingRequest={async (status) => {
              try {
                await sathiApi.decideIncomingRequest(incomingRequest.id, status);
                setIncomingRequest((prev) => ({ ...prev, status }));
                showToast(
                  status === 'accepted'
                    ? 'Booking request accepted into active schedule.'
                    : 'Alternative slot suggestion sent.',
                  'teal'
                );
              } catch (err) {
                showToast(err instanceof Error ? err.message : 'Action failed.', 'terracotta');
              }
            }}
            onCompleteLiveness={async () => {
              try {
                await sathiApi.completeLiveness();
                setUserSession((prev) => ({
                  ...prev,
                  livenessCompleted: true,
                  kycStatus: prev.kycStatus === 'KYC Verified' ? 'KYC Verified' : 'Under Review',
                }));
                showToast('Selfie submitted for moderator verification review.', 'teal');
              } catch (err) {
                showToast(err instanceof Error ? err.message : 'Unable to record liveness.', 'terracotta');
              }
            }}
            onBookingRescheduled={(updated) => {
              setBookings((prev) =>
                prev.map((b) => (b.id === updated.id ? { ...b, ...updated } : b))
              );
            }}
            onAccountDeleted={() => {
              markSignedOut();
              setAdminGateUnlocked(false);
              setUserSession({
                ...INITIAL_USER_SESSION,
                signedIn: false,
                id: '',
                name: 'Guest Explorer',
                email: '',
                phone: '',
                role: 'customer',
                savedCompanionIds: [],
              });
              setBookings([]);
              navigate('home');
            }}
            onNavigate={navigate}
            onOpenAuth={openAuthModal}
            onCompanionUpdated={async () => {
              try {
                const res = await sathiApi.getCompanions();
                if (res.companions.length > 0) setCompanions(res.companions);
              } catch {
                // ignore refresh failure
              }
            }}
            onToast={showToast}
          />
        )}

        {activeRoute === 'onboarding' && (
          <CompanionOnboardingWizard
            selectedCity={selectedCity}
            isSignedIn={userSession.signedIn}
            onOpenAuth={openAuthModal}
            onSubmitApplication={handleSubmitCompanionApplication}
            onToast={showToast}
          />
        )}

        {activeRoute === 'pricing' && (
          <MembershipPricing
            plans={plans}
            currentPlan={userSession.planName}
            planPaymentsEnabled={marketplaceConfig.paymentConfig.planPaymentsEnabled}
            onSelectPlan={handleSelectPlan}
          />
        )}

        {(activeRoute === 'how-it-works' ||
          activeRoute === 'safety-support' ||
          activeRoute === 'faq' ||
          activeRoute === 'delete-account') && (
          <SafetyAndSupportHub
            mode={activeRoute}
            legalIdentity={marketplaceConfig.legalIdentity}
            onNavigate={(route, opsTab) => navigate(route, opsTab)}
            onToast={showToast}
          />
        )}

        {activeRoute === 'blog' && (
          <BlogAndLegalView
            mode="blog"
            article={selectedBlogArticle}
            legalKey={selectedLegalKey}
            onSelectArticle={(art) => navigate('blog', undefined, { blogArticle: art })}
            onSelectLegal={(key) => navigate('legal', undefined, { legalKey: key })}
            onNavigate={(route) => navigate(route)}
          />
        )}

        {activeRoute === 'legal' && (
          <LegalTrustCenter
            activeDoc={selectedLegalKey}
            legalIdentity={marketplaceConfig.legalIdentity}
            paymentConfig={marketplaceConfig.paymentConfig}
            paymentMode={marketplaceConfig.paymentMode}
            onSelectDoc={(key) => navigate('legal', undefined, { legalKey: key })}
            onNavigate={(route) => navigate(route)}
            onToast={showToast}
          />
        )}

        {activeRoute === 'lgbtq' && (
          <LgbtqCommunityPage
            companions={companions}
            savedIds={userSession.savedCompanionIds}
            selectedCity={selectedCity}
            onBackHome={() => navigate('home')}
            onNavigate={(route) => navigate(route)}
            onOpenProfile={handleOpenProfile}
            onToggleSave={handleToggleSave}
          />
        )}

        {(activeRoute === 'docs' || activeRoute === 'sitemap') && (
          <RoleGuideAndSitemap
            mode="page"
            initialTab={activeRoute === 'sitemap' ? 'sitemap' : 'guide'}
            activeRole={userSession.role}
            isAnonymous={userSession.isAnonymous}
            includeOperatorDocs={userSession.role === 'admin' || userSession.role === 'moderator'}
            onBackHome={() => navigate('home')}
            onNavigate={(route, opsTab) => navigate(route, opsTab)}
            onSelectCityPage={(city) => navigate('city', undefined, { city })}
            onSelectActivityPage={(slug) => navigate('activity', undefined, { activitySlug: slug })}
            onSelectBlog={(art) => navigate('blog', undefined, { blogArticle: art })}
            onSelectLegal={(key) => navigate('legal', undefined, { legalKey: key })}
          />
        )}

        {activeRoute === 'admin' && (
          <AdminDashboard
            userSession={userSession}
            gateUnlocked={adminGateUnlocked}
            onReturnHome={() => navigate('home')}
            onNavigate={(route, opsTab) => navigate(route, opsTab)}
            onAdminAuthenticated={async (session) => {
              if (session.token) setAuthToken(session.token);
              setUserSession(session);
              await hydrateProtectedData();
              showToast('Signed in to Yaarova Admin & Moderation Center.', 'teal');
            }}
            onSignOut={async () => {
              try {
                const sb = getSupabaseClient();
                if (sb) await sb.auth.signOut();
                await sathiApi.logout();
              } catch {
                // ignore
              } finally {
                markSignedOut();
                setAdminGateUnlocked(false);
                setUserSession({
                  ...INITIAL_USER_SESSION,
                  signedIn: false,
                  id: '',
                  name: 'Guest Explorer',
                  email: '',
                  phone: '',
                  role: 'customer',
                  savedCompanionIds: [],
                });
                setBookings([]);
                navigate('home');
                showToast('Signed out of Admin Center.', 'teal');
              }
            }}
            onModerationUpdated={refreshPublicCompanions}
            onConfigUpdated={async () => {
              await Promise.all([refreshMarketplaceConfig(), refreshNotifications()]);
            }}
            onPlansUpdated={refreshPlans}
            onToast={showToast}
          />
        )}

        {activeRoute === 'review' && (
          (reviewTarget || bookings[0]) ? (
            <PostMeetupReview
              booking={reviewTarget || bookings[0]}
              onCancel={() => navigate('operations', 'live-meetups')}
              onSubmitReview={handleSubmitReview}
            />
          ) : (
            <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
              <h1 className="text-xl font-extrabold text-on-surface">
                Select a Completed Meetup to Review
              </h1>
              <p className="text-xs text-on-surface-variant">
                Sign in and open your Meetup Dashboard to submit verified post-meetup feedback.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('operations', 'live-meetups')}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold"
                >
                  Open Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => navigate('explore')}
                  className="px-5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/50 text-xs font-extrabold text-on-surface"
                >
                  Explore Companions
                </button>
              </div>
            </div>
          )
        )}
        </Suspense>
        </RouteErrorBoundary>
        </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        legalIdentity={marketplaceConfig.legalIdentity}
        onNavigate={(route, opsTab) => navigate(route, opsTab)}
        onSelectCityPage={(city) => navigate('city', undefined, { city })}
        onSelectLegal={(legalKey) => navigate('legal', undefined, { legalKey })}
        onOpenShortcutsHelp={() => setShortcutsHelpOpen(true)}
      />

      <AdminPopupHost
        popups={marketplaceConfig.activePopups}
        activeRoute={activeRoute}
        selectedCity={selectedCity}
        userSession={userSession}
        whatsappBusinessNumber={marketplaceConfig.whatsappBusinessNumber}
        onNavigate={(route) => navigate(route)}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <UniversalSearchModal
        open={searchModalOpen}
        query={searchQuery}
        companions={companions}
        onQueryChange={setSearchQuery}
        onClose={() => setSearchModalOpen(false)}
        onOpenCompanion={handleOpenProfile}
        onExploreWithQuery={(q) => {
          setSearchQuery(q);
          navigate('explore');
        }}
        onNavigate={(route, opsTab, overrides) => navigate(route, opsTab, overrides)}
        onOpenAuth={openAuthModal}
      />

      <AuthEligibilityModal
        open={authModalOpen}
        initialTab={authModalMode}
        userSession={userSession}
        whatsappOptIn={whatsappOptIn}
        whatsappNumber={whatsappNumber}
        onSaveWhatsappPrefs={async (optIn, num) => {
          const res = await sathiApi.updateNotificationPreferences(optIn, num);
          setWhatsappOptIn(res.whatsappOptIn);
          setWhatsappNumber(res.whatsappNumber);
          showToast('WhatsApp alert preferences saved.', 'teal');
        }}
        onClose={() => setAuthModalOpen(false)}
        onAfterSignupIntent={(intent) => {
          if (intent === 'host') navigate('onboarding');
          else if (intent === 'profile') navigate('operations', 'profile');
          else if (activeRoute === 'home') navigate('explore');
        }}
        onSessionChange={async (session, message) => {
          if (session.token) setAuthToken(session.token);
          setUserSession(session);
          await hydrateProtectedData();
          showToast(message, 'teal');
        }}
        onSignedOut={() => {
          markSignedOut();
          setUserSession({
            ...INITIAL_USER_SESSION,
            signedIn: false,
            id: '',
            name: 'Guest Explorer',
            email: '',
            phone: '',
            role: 'customer',
            savedCompanionIds: [],
          });
          setBookings([]);
          setNotifications([]);
          setUnreadCount(0);
          showToast('Signed out securely.', 'teal');
        }}
      />

      {/* Keyboard Shortcuts Help Dialog (Desktop / Fine Pointer) */}
      <KeyboardShortcutsModal
        open={shortcutsHelpOpen}
        onClose={() => setShortcutsHelpOpen(false)}
      />

      {/* Desktop G-Chord Quick Jump Hint Pill */}
      <AnimatePresence>
        {goChordPending && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE_OUT }}
            role="status"
            aria-live="polite"
            className="hidden lg:flex fixed bottom-6 left-6 z-50 items-center gap-2 rounded-2xl bg-surface-container-lowest/95 dark:bg-[#1e1b19]/95 backdrop-blur-xl border border-outline-variant/65 shadow-xl px-3.5 py-2 text-[11px] font-bold text-on-surface"
          >
            <span className="text-primary-ink font-extrabold">Go to:</span>
            <span className="inline-flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">H</kbd> Home</span>
            <span className="inline-flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">E</kbd> Explore</span>
            <span className="inline-flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">V</kbd> Venues</span>
            <span className="inline-flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">D</kbd> Hub</span>
            <span className="inline-flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/50 font-mono text-[10px]">L</kbd> LGBTQ+</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Non-blocking In-App Toast Banner (swipe sideways to dismiss on touch) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.message}
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: MOTION_DURATION.small, ease: MOTION_EASE_OUT }}
            drag={prefersReducedMotion ? false : 'x'}
            dragConstraints={{ left: -140, right: 200 }}
            dragElastic={0.35}
            onDragEnd={(_e, info) => {
              if (Math.abs(info.offset.x) > 64 || Math.abs(info.velocity.x) > 380) {
                triggerHaptic('selection');
                setToast(null);
              }
            }}
            className={`fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 max-w-sm rounded-2xl px-4 py-3 shadow-xl border flex items-center gap-2.5 text-xs font-bold cursor-grab active:cursor-grabbing ${
              toast.tone === 'terracotta'
                ? 'bg-primary text-white border-primary-container'
                : 'bg-tertiary text-white border-tertiary-container'
            }`}
          >
            <Icon name="verified_user" filled className="text-[18px] shrink-0" />
            <div className="flex-1 min-w-0">
              <span>{toast.message}</span>
              {hasTouch && (
                <span className="block text-[9px] opacity-75 font-semibold mt-0.5">
                  Swipe sideways to dismiss
                </span>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss alert"
              onClick={() => setToast(null)}
              className="opacity-80 hover:opacity-100 p-0.5 rounded-lg shrink-0"
            >
              <Icon name="close" className="text-[16px]" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
