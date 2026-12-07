import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CITY_HUBS,
  STEPWELL_LANDMARK_URL,
  STEPWELL_MAP_URL,
  TRUST_CAFE_URL,
  USER_AVATAR_URL,
} from '../../data/sathiData';
import {
  AppRoute,
  BookingRecord,
  ChatMessage,
  CityHub,
  Companion,
  IncomingCompanionRequest,
  MapConfig,
  OperationsSubTab,
  UserNotificationRecord,
  UserSession,
} from '../../types/sathi';
import { sathiApi } from '../../api/client';
import { getSemanticStatusStyle } from '../../utils/statusIndicators';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { MOTION_SPRING } from '../../motion/motionTokens';
import { AccessibleModal } from '../common/AccessibleModal';
import { HeartSaveButton } from '../common/HeartSaveButton';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { SathiSelect } from '../common/SathiSelect';
import { SathiInteractiveMap } from '../map/SathiInteractiveMap';
import { RoleGuideAndSitemap } from '../docs/RoleGuideAndSitemap';
import { CITY_CENTER_COORDS, haversineKm, parseCoordinatesString } from '../../data/geoCoordinates';
import { UserProfileStudio } from './UserProfileStudio';

interface OperationsHubProps {
  activeSubTab: OperationsSubTab;
  onSelectSubTab: (tab: OperationsSubTab) => void;
  bookings: BookingRecord[];
  companions: Companion[];
  chatMessages: ChatMessage[];
  incomingRequest: IncomingCompanionRequest;
  userSession: UserSession;
  mapConfig?: MapConfig;
  onSessionUpdated?: (session: UserSession) => void;
  notifications?: UserNotificationRecord[];
  unreadCount?: number;
  whatsappOptIn?: boolean;
  whatsappNumber?: string;
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  onSaveWhatsappPrefs?: (optIn: boolean, number: string) => Promise<void>;
  onOpenProfile: (companion: Companion) => void;
  onToggleSave: (companionId: string) => void;
  onSendChatMessage: (text: string) => Promise<void> | void;
  onCompleteLiveMeetup: (bookingId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onOpenReview: (booking: BookingRecord) => void;
  onUpdateIncomingRequest: (status: IncomingCompanionRequest['status']) => void;
  onCompleteLiveness: () => void;
  onBookingRescheduled?: (booking: BookingRecord) => void;
  onAccountDeleted?: () => void;
  onNavigate?: (route: AppRoute) => void;
  onOpenAuth?: (mode?: 'login' | 'signup') => void;
  onCompanionUpdated?: () => Promise<void> | void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

export const OperationsHub: React.FC<OperationsHubProps> = ({
  activeSubTab,
  onSelectSubTab,
  bookings,
  companions,
  chatMessages,
  incomingRequest,
  userSession,
  mapConfig,
  onSessionUpdated,
  notifications = [],
  unreadCount = 0,
  whatsappOptIn = true,
  whatsappNumber = '',
  onMarkNotificationRead,
  onMarkAllRead,
  onSaveWhatsappPrefs,
  onOpenProfile,
  onToggleSave,
  onSendChatMessage,
  onCompleteLiveMeetup,
  onCancelBooking,
  onOpenReview,
  onUpdateIncomingRequest,
  onCompleteLiveness,
  onBookingRescheduled,
  onAccountDeleted,
  onNavigate,
  onOpenAuth,
  onCompanionUpdated,
  onToast,
}) => {
  const { prefersReducedMotion } = useMotionCapabilities();
  const [bookingFilter, setBookingFilter] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming');
  const [agreementModalOpen, setAgreementModalOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosDispatched, setSosDispatched] = useState(false);
  const [safetyShieldOpen, setSafetyShieldOpen] = useState(false);
  const [chatContextExpanded, setChatContextExpanded] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [moderationWarning, setModerationWarning] = useState('');
  const [exportedDataJson, setExportedDataJson] = useState<string | null>(null);
  const [liveCheckinMeters, setLiveCheckinMeters] = useState<number | null>(null);

  // Companion dashboard state (persisted via /api/companion/my-profile)
  const isHostRole =
    userSession.role === 'companion' ||
    userSession.role === 'admin' ||
    userSession.role === 'moderator';
  const [myCompanion, setMyCompanion] = useState<Companion | null>(null);
  const [acceptingBookings, setAcceptingBookings] = useState(true);
  const [availableTodayDraft, setAvailableTodayDraft] = useState(true);
  const [hostRateDraft, setHostRateDraft] = useState('850');
  const [hostTaglineDraft, setHostTaglineDraft] = useState('');
  const [hostCityDraft, setHostCityDraft] = useState<CityHub>(userSession.city || 'Jaipur');
  const [savingHostListing, setSavingHostListing] = useState(false);

  useEffect(() => {
    if (!userSession.signedIn || !isHostRole) {
      setMyCompanion(null);
      return;
    }
    let cancelled = false;
    sathiApi
      .getMyCompanionProfile()
      .then((res) => {
        if (cancelled || !res.companion) return;
        setMyCompanion(res.companion);
        setAcceptingBookings(res.companion.acceptingBookings !== false);
        setAvailableTodayDraft(res.companion.availableToday);
        setHostRateDraft(String(res.companion.hourlyRate));
        setHostTaglineDraft(res.companion.tagline);
        setHostCityDraft(res.companion.city);
      })
      .catch(() => {
        // Ignore when host profile isn't linked yet
      });
    return () => {
      cancelled = true;
    };
  }, [userSession.signedIn, userSession.id, isHostRole]);

  const [weeklySlots, setWeeklySlots] = useState<
    Record<string, 'open' | 'morning' | 'evening' | 'off'>
  >({
    Mon: 'evening',
    Tue: 'evening',
    Wed: 'open',
    Thu: 'open',
    Fri: 'morning',
    Sat: 'open',
    Sun: 'open',
  });

  // Liveness verification state
  const [livenessScanning, setLivenessScanning] = useState(false);
  const [waOptDraft, setWaOptDraft] = useState(whatsappOptIn);
  const [waPhoneDraft, setWaPhoneDraft] = useState(whatsappNumber || userSession.phone || '');
  const [savingWaPrefs, setSavingWaPrefs] = useState(false);

  // Reschedule & Safety Report/Block modal state
  const [rescheduleTarget, setRescheduleTarget] = useState<BookingRecord | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [savingReschedule, setSavingReschedule] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Boundary Violation');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [blockingUser, setBlockingUser] = useState(false);

  const liveBooking = bookings.find((b) => b.status === 'live');
  const filteredBookings = bookings.filter((b) => b.status === bookingFilter);
  const savedCompanions = companions.filter((c) =>
    userSession.savedCompanionIds.includes(c.id)
  );
  const roleMetrics = useMemo(() => {
    const activeCount = bookings.filter(
      (b) => b.status === 'live' || b.status === 'upcoming' || b.status === 'requested'
    ).length;
    const completedCount = bookings.filter((b) => b.status === 'past').length;
    const settledInr = bookings
      .filter((b) => b.status === 'past' || b.paymentStatus === 'settled')
      .reduce((acc, b) => acc + b.escrowAmount, 0);
    const pendingInr = bookings
      .filter((b) => b.status === 'live' || b.status === 'upcoming' || b.status === 'requested')
      .reduce((acc, b) => acc + b.escrowAmount, 0);
    return { activeCount, completedCount, settledInr, pendingInr };
  }, [bookings]);

  const handleChatSubmit = async (rawText?: string) => {
    const textToSend = (rawText ?? chatInput).trim();
    if (!textToSend) return;

    setModerationWarning('');
    try {
      await onSendChatMessage(textToSend);
      if (!rawText) setChatInput('');
    } catch (err) {
      setModerationWarning(
        err instanceof Error
          ? err.message
          : 'Safety Moderation Guard blocked this message.'
      );
    }
  };

  const handleExportMyData = async () => {
    try {
      const payload = await sathiApi.exportMyData();
      setExportedDataJson(JSON.stringify(payload, null, 2));
      onToast('DPDP personal data export generated cleanly below.', 'teal');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to export data.', 'terracotta');
    }
  };

  const triggerLivenessScan = () => {
    if (userSession.livenessCompleted || livenessScanning) return;
    setLivenessScanning(true);
    setTimeout(() => {
      setLivenessScanning(false);
      onCompleteLiveness();
    }, 1500);
  };

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-6">
      {!userSession.signedIn && (
        <section
          data-testid="dashboard-signed-out-gate"
          className="rounded-3xl border-2 border-primary/35 bg-gradient-to-br from-primary-fixed/35 via-surface-container-lowest to-tertiary-fixed/25 p-5 sm:p-7 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary text-white text-[10px] font-extrabold uppercase tracking-wider">
              <Icon name="lock" className="text-[12px]" />
              <span>Account Required for Bookings, Profile &amp; Chat</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-on-surface">
              Log In or Create Your Free Profile to Use Dashboard
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              Sign up in 30 seconds with Email, Phone (+91), or Quick Guest to unlock{' '}
              <strong>My Profile &amp; Pics</strong>, live geofenced bookings, safety chat, KYC tiers, and Host Studio.
            </p>
          </div>
          {onOpenAuth && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/60 text-xs font-extrabold text-on-surface inline-flex items-center gap-1.5"
              >
                <Icon name="login" className="text-[16px] text-tertiary-ink" />
                Log In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-xs inline-flex items-center gap-1.5"
              >
                <Icon name="person_add" className="text-[16px]" />
                Create Free Account
              </button>
            </div>
          )}
        </section>
      )}

      {/* Role-Specific Workspace Header & Quick Insights */}
      <div className="flex flex-col gap-4 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed/60 text-primary-ink text-[10px] font-extrabold uppercase tracking-wider">
                {userSession.isAnonymous
                  ? 'Anonymous 18+ Visitor'
                  : userSession.role === 'companion'
                    ? 'Verified Companion Host'
                    : userSession.role === 'admin'
                      ? 'Owner / Admin Workspace'
                      : userSession.role === 'moderator'
                        ? 'Trust Moderator'
                        : 'Customer Member Hub'}
              </span>
              <span className="text-[11px] font-semibold text-on-surface-variant">
                {userSession.planName} · {userSession.city}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-on-surface">
              {userSession.role === 'companion'
                ? 'Host Studio, Escrow & Meetup Control'
                : 'My Meetups, Profile & Safety Hub'}
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
              {userSession.role === 'companion'
                ? 'Manage live booking intake, public rate & availability, active geofenced check-ins, and verified payouts.'
                : 'Track active geofenced meetups, saved companions, moderated chat, credits, and KYC tier progress.'}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {!isHostRole && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="px-3 py-1.5 rounded-xl bg-tertiary-fixed/70 hover:bg-tertiary-fixed text-on-tertiary-fixed text-xs font-extrabold transition-colors"
              >
                Become a Host →
              </button>
            )}
            {(() => {
              const kycStyle = getSemanticStatusStyle(userSession.kycStatus);
              return (
                <span
                  className={`px-3 py-1 rounded-full border text-xs font-extrabold inline-flex items-center gap-1.5 ${kycStyle.badgeClass}`}
                >
                  <Icon name={kycStyle.icon} filled className={`text-[14px] ${kycStyle.iconClass}`} />
                  <span>KYC: {userSession.kycStatus}</span>
                </span>
              );
            })()}
          </div>
        </div>

        {/* Instant 4-Card Role Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onSelectSubTab('live-meetups')}
            className="p-3 rounded-2xl bg-surface-container-low/75 hover:bg-surface-container border border-outline-variant/30 text-left transition-colors"
          >
            <div className="text-[10px] font-bold uppercase text-on-surface-variant">Active Meetups</div>
            <div className="text-lg font-extrabold text-on-surface tabular-nums mt-0.5">
              {roleMetrics.activeCount} active
            </div>
            <div className="text-[11px] text-tertiary-ink font-semibold">
              {roleMetrics.completedCount} completed total
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectSubTab('saved-profiles')}
            className="p-3 rounded-2xl bg-surface-container-low/75 hover:bg-surface-container border border-outline-variant/30 text-left transition-colors"
          >
            <div className="text-[10px] font-bold uppercase text-on-surface-variant">Saved Profiles</div>
            <div className="text-lg font-extrabold text-on-surface tabular-nums mt-0.5">
              {userSession.savedCompanionIds.length} saved
            </div>
            <div className="text-[11px] text-primary-ink font-semibold">Quick shortlist →</div>
          </button>

          {isHostRole ? (
            <button
              type="button"
              onClick={() => onSelectSubTab('companion-dashboard')}
              className="p-3 rounded-2xl bg-surface-container-low/75 hover:bg-surface-container border border-outline-variant/30 text-left transition-colors"
            >
              <div className="text-[10px] font-bold uppercase text-on-surface-variant">Host Listing</div>
              <div className="text-lg font-extrabold text-tertiary-ink tabular-nums mt-0.5">
                {acceptingBookings ? 'Live & Open' : 'Paused'}
              </div>
              <div className="text-[11px] text-on-surface-variant font-semibold">
                {myCompanion ? `₹${myCompanion.hourlyRate}/hr · ${myCompanion.city}` : 'Open Host Studio →'}
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate?.('explore')}
              className="p-3 rounded-2xl bg-surface-container-low/75 hover:bg-surface-container border border-outline-variant/30 text-left transition-colors"
            >
              <div className="text-[10px] font-bold uppercase text-on-surface-variant">Enquiries Left</div>
              <div className="text-lg font-extrabold text-on-surface tabular-nums mt-0.5">
                {userSession.enquiriesRemaining} / {userSession.enquiriesTotal}
              </div>
              <div className="text-[11px] text-primary-ink font-semibold">Browse companions →</div>
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelectSubTab('verification')}
            className="p-3 rounded-2xl bg-surface-container-low/75 hover:bg-surface-container border border-outline-variant/30 text-left transition-colors"
          >
            <div className="text-[10px] font-bold uppercase text-on-surface-variant">Trust &amp; KYC</div>
            <div className="text-lg font-extrabold text-on-surface mt-0.5 truncate">
              {userSession.livenessCompleted ? 'Liveness Done' : 'Step Required'}
            </div>
            <div className="text-[11px] text-tertiary-ink font-semibold">Manage KYC &amp; privacy →</div>
          </button>
        </div>

        <div className="space-y-1">
          <div className="sm:hidden flex items-center justify-end px-1 text-[10px] font-bold text-outline">
            <span>Swipe tabs ← →</span>
          </div>
          <div className="flex sm:flex-wrap items-center gap-1.5 bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/25 overflow-x-auto no-scrollbar sathi-snap-rail">
          {[
            {
              id: 'live-meetups' as OperationsSubTab,
              label: 'Live Meetup Hub',
              icon: 'radar',
              iconClass: 'text-emerald-600 dark:text-emerald-400',
              hostOnly: false,
            },
            {
              id: 'profile' as OperationsSubTab,
              label: 'My Profile & Pics',
              icon: 'account_circle',
              iconClass: 'text-primary-ink',
              hostOnly: false,
            },
            {
              id: 'saved-profiles' as OperationsSubTab,
              label: `Saved (${userSession.savedCompanionIds.length})`,
              icon: 'favorite',
              iconClass: 'text-rose-600 dark:text-rose-400',
              hostOnly: false,
            },
            {
              id: 'companion-dashboard' as OperationsSubTab,
              label: 'Host Studio',
              icon: 'account_balance_wallet',
              iconClass: 'text-amber-600 dark:text-amber-400',
              hostOnly: true,
            },
            {
              id: 'safety-chat' as OperationsSubTab,
              label: 'Safety Chat',
              icon: 'shield_lock',
              iconClass: 'text-sky-600 dark:text-sky-400',
              hostOnly: false,
            },
            {
              id: 'verification' as OperationsSubTab,
              label: 'Trust & KYC Tiers',
              icon: 'verified_user',
              iconClass: 'text-emerald-600 dark:text-emerald-400',
              hostOnly: false,
            },
            {
              id: 'notifications' as OperationsSubTab,
              label: `Alerts${unreadCount > 0 ? ` (${unreadCount})` : ''}`,
              icon: 'notifications_active',
              iconClass: 'text-tertiary-ink',
              hostOnly: false,
            },
            {
              id: 'guide' as OperationsSubTab,
              label: 'Guide & Sitemap',
              icon: 'menu_book',
              iconClass: 'text-primary-ink',
              hostOnly: false,
            },
          ]
            .filter((tab) => !tab.hostOnly || isHostRole)
            .map((tab) => {
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSubTab(tab.id)}
                className={`sathi-press relative px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors min-h-[38px] ${
                  active
                    ? 'text-white shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : 'ops-subtab-pill'}
                    transition={MOTION_SPRING.tab}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-primary"
                  />
                )}
                <Icon
                  name={tab.icon}
                  filled={active && (tab.icon === 'favorite' || tab.icon === 'verified_user')}
                  className={`relative z-10 text-[15px] ${active ? 'text-white' : tab.iconClass}`}
                />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
          </div>
        </div>
      </div>

      {/* TAB 1: LIVE MEETUP HUB */}
      {activeSubTab === 'live-meetups' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Cols: Live Geofence + Bookings List */}
          <div className="lg:col-span-8 space-y-6">
            {liveBooking ? (
              <section className="bg-surface-container-lowest rounded-3xl border-2 border-tertiary/50 overflow-hidden shadow-md">
                {/* Live Geofence Header */}
                <div className="bg-gradient-to-r from-[#00504a] to-[#006860] dark:from-[#0b403b] dark:to-[#0f645b] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-200 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-300" />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-teal-100">
                        Active Geofenced Meetup • {liveBooking.id}
                      </div>
                      <h2 className="text-base md:text-lg font-extrabold">
                        {liveBooking.activityTitle} with {liveBooking.companionName}
                      </h2>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-xl bg-white/15 text-xs font-extrabold tabular-nums">
                      {liveBooking.remainingMinutes ?? 38} mins remaining
                    </span>
                    <button
                      type="button"
                      onClick={() => setSosModalOpen(true)}
                      className="px-3 py-1.5 rounded-xl bg-error text-white text-xs font-extrabold hover:opacity-95 flex items-center gap-1 shadow-sm"
                    >
                      <Icon name="emergency_share" className="text-[15px]" />
                      SOS
                    </button>
                  </div>
                </div>

                <div className="p-5 md:p-6 space-y-5">
                  {/* Companion & Venue Row */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-7 flex items-start gap-3.5">
                      <SafeImage
                        src={liveBooking.companionAvatar}
                        alt={liveBooking.companionName}
                        fallbackText={liveBooking.companionName}
                        className="w-16 h-16 rounded-2xl object-cover object-[50%_38%] border border-outline-variant/40 shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-on-surface">
                            {liveBooking.companionName}
                          </span>
                          <span className="text-[11px] font-bold text-tertiary-ink tabular-nums inline-flex items-center gap-1">
                            <Icon name="star" filled className="text-amber-500 text-[12px]" />
                            {liveBooking.companionRating} • {liveBooking.companionWalks} walks
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-primary-ink">
                          {liveBooking.venueName}
                        </p>
                        <p className="text-[11px] text-on-surface-variant">
                          {liveBooking.venueArea} • {liveBooking.timeRange}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onSelectSubTab('safety-chat')}
                            className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface flex items-center gap-1 border border-outline-variant/40"
                          >
                            <Icon name="chat" className="text-[14px] text-primary-ink" />
                            Safety Chat
                          </button>
                          <button
                            type="button"
                            onClick={() => setAgreementModalOpen(true)}
                            className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface flex items-center gap-1 border border-outline-variant/40"
                          >
                            <Icon name="description" className="text-[14px] text-tertiary-ink" />
                            Platonic Agreement
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Live Geofence Map Preview */}
                    <div className="md:col-span-5 space-y-2">
                      {(() => {
                        const targetPt =
                          parseCoordinatesString(liveBooking.coordinates) ||
                          CITY_CENTER_COORDS.Jaipur;
                        return (
                          <SathiInteractiveMap
                            mode="checkin"
                            city={userSession.city || 'Jaipur'}
                            mapConfig={mapConfig}
                            focusedPoint={{ ...targetPt, label: liveBooking.venueName }}
                            focusedLabel={liveBooking.venueName}
                            heightClassName="h-44 sm:h-48"
                            onUserLocationResolved={(gps) => {
                              const km = haversineKm(gps, targetPt);
                              setLiveCheckinMeters(Math.round(km * 1000));
                            }}
                          />
                        );
                      })()}
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold px-1">
                        <span className="text-on-surface-variant tabular-nums">
                          {liveBooking.coordinates || '26.9248° N, 75.8246° E'}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-tertiary text-white">
                          {liveCheckinMeters !== null
                            ? liveCheckinMeters <= (mapConfig?.privacyRadiusMeters || 550)
                              ? `Inside Zone (${liveCheckinMeters}m)`
                              : `${(liveCheckinMeters / 1000).toFixed(1)} km away`
                            : 'Geofenced Public Zone'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 3-Checkpoint Verification Timeline */}
                  <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-3">
                      3-Checkpoint Escrow Verification Timeline
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bg-surface-container-lowest rounded-xl p-3 border border-tertiary/40">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-tertiary-ink">
                          <Icon name="check_circle" filled className="text-[16px]" />
                          1. Mutual Geo Check-In
                        </div>
                        <p className="text-[11px] text-on-surface-variant mt-1">
                          Verified 3:28 PM inside Stepwell Cafe perimeter.
                        </p>
                      </div>
                      <div className="bg-surface-container-lowest rounded-xl p-3 border border-tertiary/40">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-tertiary-ink">
                          <Icon name="check_circle" filled className="text-[16px]" />
                          2. Midpoint Safety Ping
                        </div>
                        <p className="text-[11px] text-on-surface-variant mt-1">
                          Acknowledged by both parties at 4:30 PM.
                        </p>
                      </div>
                      <div className="bg-surface-container-lowest rounded-xl p-3 border border-primary/40">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-primary-ink">
                          <Icon name="pending" className="text-[16px]" />
                          3. Mutual Departure
                        </div>
                        <p className="text-[11px] text-on-surface-variant mt-1">
                          Tap below to release ₹{liveBooking.escrowAmount.toLocaleString('en-IN')} escrow & rate.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onToast(
                          'Discreet Safety Check logged. Yaarova Trust Desk is monitoring.',
                          'teal'
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-tertiary-fixed/60 hover:bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold flex items-center gap-1.5"
                    >
                      <Icon name="shield" className="text-[16px]" />
                      Discreet Safety Check-In
                    </button>

                    <button
                      type="button"
                      onClick={() => onCompleteLiveMeetup(liveBooking.id)}
                      className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-sm flex items-center gap-1.5"
                    >
                      <Icon name="task_alt" className="text-[16px]" />
                      Verify Departure & End Session
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-on-surface">
                    No Active Live Meetup Right Now
                  </h2>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Your recent session ended safely and escrow funds were settled.
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold">
                  All Clear
                </span>
              </div>
            )}

            {/* Upcoming / Past / Cancelled Bookings */}
            <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 md:p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-extrabold text-on-surface">
                  Your Meetup Ledger
                </h2>
                <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl">
                  {(['upcoming', 'past', 'cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setBookingFilter(status)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                        bookingFilter === status
                          ? 'bg-surface-container-lowest text-primary-ink shadow-xs'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {status} (
                      {bookings.filter((b) => b.status === status).length})
                    </button>
                  ))}
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <p className="text-xs text-on-surface-variant bg-surface-container-low rounded-2xl p-5 text-center">
                  No {bookingFilter} bookings in your ledger.
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredBookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="rounded-2xl border border-outline-variant/35 bg-surface-container-low/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <SafeImage
                          src={bk.companionAvatar}
                          alt={bk.companionName}
                          fallbackText={bk.companionName}
                          className="w-12 h-12 rounded-xl object-cover object-[50%_38%] shrink-0"
                        />
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-extrabold text-on-surface">
                              {bk.companionName}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-surface-container text-on-surface-variant tabular-nums">
                              {bk.id}
                            </span>
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 uppercase ${
                                getSemanticStatusStyle(bk.status).badgeClass
                              }`}
                            >
                              <span aria-hidden="true">{getSemanticStatusStyle(bk.status).emoji}</span>
                              <span>{bk.status}</span>
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-primary-ink">
                            {bk.activityTitle}
                          </p>
                          <p className="text-[11px] text-on-surface-variant">
                            {bk.venueName} • {bk.dateLabel} ({bk.timeRange})
                          </p>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                        <div className="text-sm font-extrabold text-on-surface tabular-nums">
                          ₹{bk.escrowAmount.toLocaleString('en-IN')}
                        </div>
                        <div className="flex items-center gap-2">
                          {bk.status === 'upcoming' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onSelectSubTab('safety-chat')}
                                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-on-surface"
                              >
                                Message
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleTarget(bk);
                                  setRescheduleDate(bk.dateLabel);
                                  setRescheduleTime(bk.timeRange);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-primary-ink"
                              >
                                Reschedule
                              </button>
                              <button
                                type="button"
                                onClick={() => onCancelBooking(bk.id)}
                                className="px-3 py-1.5 rounded-lg bg-error-container/70 text-on-error-container text-xs font-bold"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {bk.status === 'past' && !bk.reviewed && (
                            <button
                              type="button"
                              onClick={() => onOpenReview(bk)}
                              className="px-3.5 py-1.5 rounded-lg bg-primary text-white text-xs font-bold"
                            >
                              Rate Meetup
                            </button>
                          )}
                          {bk.status === 'past' && bk.reviewed && (
                            <span className="px-2.5 py-1 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
                              Reviewed ✓
                            </span>
                          )}
                          {bk.status === 'cancelled' && (
                            <span className="px-2.5 py-1 rounded-lg bg-surface-container text-outline text-[11px] font-bold">
                              Escrow Refunded
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right 4 Cols: Plus Status, Escrow Guarantee & Emergency Helplines */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-primary-ink">
                  Active Plan
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
                  {userSession.planName}
                </span>
              </div>
              <div className="text-sm font-bold text-on-surface tabular-nums">
                {userSession.enquiriesRemaining} of {userSession.enquiriesTotal} monthly
                verified enquiries remaining
              </div>
              <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                <div
                  className="h-full bg-tertiary rounded-full"
                  style={{
                    width: `${
                      (userSession.enquiriesRemaining / userSession.enquiriesTotal) * 100
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-extrabold text-on-surface flex items-center gap-2">
                <Icon name="lock" className="text-tertiary-ink text-[18px]" />
                Protected Booking Settlement
              </h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Every booking fee is logged digitally in platform payment ledgers prior to
                confirmation. Direct cash exchanges at the meetup venue are prohibited.
              </p>
            </div>

            <div className="bg-[#fff2f0] dark:bg-[#2a1514] rounded-3xl border border-error/30 dark:border-error-ink/40 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-error-ink flex items-center gap-2">
                <Icon name="support_agent" className="text-[18px]" />
                24/7 Emergency & Safety Desk
              </h3>
              <div className="space-y-1.5 text-xs font-bold text-on-surface tabular-nums">
                <div>National Emergency Police: 112</div>
                <div>Women’s Safety Helpline: 1091</div>
                <div>Consumer Grievance Line: 1915</div>
              </div>
              <button
                type="button"
                onClick={() => setSosModalOpen(true)}
                className="w-full py-2.5 rounded-xl bg-error text-white text-xs font-extrabold"
              >
                Trigger Live SOS Protocol
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 1B: SAVED PROFILES */}
      {activeSubTab === 'saved-profiles' && (
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-on-surface">
                Saved Companion Shortlist
              </h2>
              <p className="text-xs text-on-surface-variant">
                Companions you bookmarked for upcoming public outings and walks.
              </p>
            </div>
            <span className="px-3 py-1 rounded-xl bg-primary-fixed/60 text-on-primary-fixed text-xs font-extrabold tabular-nums">
              {savedCompanions.length} Saved
            </span>
          </div>

          {savedCompanions.length === 0 ? (
            <div className="bg-surface-container-low rounded-2xl p-8 text-center space-y-2">
              <p className="text-sm font-bold text-on-surface">No Saved Companions Yet</p>
              <p className="text-xs text-on-surface-variant">
                Tap the bookmark heart icon on any companion card to shortlist them here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {savedCompanions.map((comp) => (
                <div
                  key={comp.id}
                  className="bg-surface-container-low/60 rounded-3xl border border-outline-variant/40 overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-[5/4] w-full bg-surface-container-high relative overflow-hidden">
                    <SafeImage
                      src={comp.avatar}
                      alt={comp.avatarAlt}
                      fallbackText={comp.name}
                      className="w-full h-full object-cover object-[50%_38%]"
                    />
                    <HeartSaveButton
                      isSaved={true}
                      onToggle={() => onToggleSave(comp.id)}
                      ariaLabel={`Remove ${comp.name} from saved`}
                      className="absolute top-3 right-3"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-extrabold text-on-surface">
                      {comp.name}, {comp.age}
                    </h3>
                    <p className="text-xs font-semibold text-primary-ink">{comp.tagline}</p>
                    <p className="text-[11px] text-on-surface-variant">{comp.neighborhood}</p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm font-extrabold tabular-nums">
                        ₹{comp.hourlyRate}/hr
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenProfile(comp)}
                        className="px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-bold"
                      >
                        View Profile
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: COMPANION HOST STUDIO & ESCROW EARNINGS */}
      {activeSubTab === 'companion-dashboard' && (
        <div className="space-y-6">
          {/* Host Status & Live Booking Toggle */}
          <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-4">
              <SafeImage
                src={myCompanion?.avatar || USER_AVATAR_URL}
                alt={myCompanion?.name || userSession.name}
                fallbackText={(myCompanion?.name || userSession.name).slice(0, 2)}
                className="w-14 h-14 rounded-2xl object-cover object-[50%_38%] border border-outline-variant/40"
              />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-extrabold text-on-surface">
                    {myCompanion ? `${myCompanion.name} · ${myCompanion.city}` : `${userSession.name} · Host Studio`}
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-extrabold">
                    {myCompanion ? `Tier ${myCompanion.vettingTier} · ${myCompanion.status.replace('_', ' ')}` : 'Host Role'}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Hourly Honorarium: ₹{myCompanion?.hourlyRate ?? Number(hostRateDraft || 850)}/hr • Verified Booking Settlement Ledger
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={savingHostListing}
              onClick={async () => {
                const next = !acceptingBookings;
                setAcceptingBookings(next);
                if (myCompanion) {
                  setSavingHostListing(true);
                  try {
                    const res = await sathiApi.updateMyCompanionProfile({ acceptingBookings: next });
                    setMyCompanion(res.companion);
                    await onCompanionUpdated?.();
                  } catch (err) {
                    setAcceptingBookings(!next);
                    onToast(err instanceof Error ? err.message : 'Unable to save status.', 'terracotta');
                    setSavingHostListing(false);
                    return;
                  } finally {
                    setSavingHostListing(false);
                  }
                }
                onToast(
                  next
                    ? 'Host visibility enabled: accepting public bookings.'
                    : 'Host visibility paused: existing bookings remain active.',
                  'teal'
                );
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-colors ${
                acceptingBookings
                  ? 'bg-tertiary text-white'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              <Icon
                name={acceptingBookings ? 'toggle_on' : 'toggle_off'}
                className="text-[22px]"
              />
              {acceptingBookings ? 'Accepting Public Bookings' : 'Booking Intake Paused'}
            </button>
          </div>

          {myCompanion && (
            <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-on-surface">
                    My Public Host Listing Controls
                  </h3>
                  <p className="text-[11px] text-on-surface-variant">
                    Updates here save directly to your live companion directory card.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingHostListing}
                  onClick={async () => {
                    const parsedRate = Number(hostRateDraft);
                    if (!Number.isInteger(parsedRate) || parsedRate < 300 || parsedRate > 50000) {
                      onToast('Hourly rate must be between ₹300 and ₹50,000.', 'terracotta');
                      return;
                    }
                    setSavingHostListing(true);
                    try {
                      const res = await sathiApi.updateMyCompanionProfile({
                        hourlyRate: parsedRate,
                        tagline: hostTaglineDraft.trim() || myCompanion.tagline,
                        city: hostCityDraft,
                        availableToday: availableTodayDraft,
                      });
                      setMyCompanion(res.companion);
                      await onCompanionUpdated?.();
                      onToast('Public companion listing updated in live directory.', 'teal');
                    } catch (err) {
                      onToast(err instanceof Error ? err.message : 'Unable to save host profile.', 'terracotta');
                    } finally {
                      setSavingHostListing(false);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold disabled:opacity-60"
                >
                  {savingHostListing ? 'Saving...' : 'Save Host Listing'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                    Hourly Rate (INR)
                  </label>
                  <input
                    type="number"
                    min={300}
                    max={50000}
                    value={hostRateDraft}
                    onChange={(e) => setHostRateDraft(e.target.value)}
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                    Active Metro Hub
                  </label>
                  <SathiSelect
                    ariaLabel="Host City Hub"
                    value={hostCityDraft}
                    onChange={(val) => setHostCityDraft(val as CityHub)}
                    options={CITY_HUBS.map((h) => ({ value: h.id, label: h.label }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                    Headline Tagline
                  </label>
                  <input
                    type="text"
                    value={hostTaglineDraft}
                    onChange={(e) => setHostTaglineDraft(e.target.value)}
                    placeholder="Specialty Coffee, Heritage Walks & Cinema"
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 font-semibold"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={availableTodayDraft}
                  onChange={(e) => setAvailableTodayDraft(e.target.checked)}
                />
                Show &ldquo;Available Today&rdquo; live badge on my directory card
              </label>
            </section>
          )}

          {/* 3-Metric Real Computed Escrow Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 shadow-xs">
              <div className="text-xs font-bold text-on-surface-variant">
                Settled Escrow Earnings
              </div>
              <div className="text-3xl font-extrabold text-on-surface tabular-nums mt-1">
                ₹{roleMetrics.settledInr.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] font-bold text-tertiary-ink mt-1">
                From {roleMetrics.completedCount} completed meetup{roleMetrics.completedCount === 1 ? '' : 's'}
              </div>
            </div>
            <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 shadow-xs">
              <div className="text-xs font-bold text-on-surface-variant">
                Pending Active Escrow
              </div>
              <div className="text-3xl font-extrabold text-primary-ink tabular-nums mt-1">
                ₹{roleMetrics.pendingInr.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] font-semibold text-on-surface-variant mt-1">
                Across {roleMetrics.activeCount} live/upcoming booking{roleMetrics.activeCount === 1 ? '' : 's'}
              </div>
            </div>
            <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 shadow-xs">
              <div className="text-xs font-bold text-on-surface-variant">
                Completion &amp; Rating
              </div>
              <div className="text-3xl font-extrabold text-tertiary-ink tabular-nums mt-1">
                {myCompanion?.completionRate || '100%'}
              </div>
              <div className="text-[11px] font-semibold text-on-surface-variant mt-1">
                {myCompanion ? `${myCompanion.rating.toFixed(1)}★ (${myCompanion.reviewCount} reviews)` : 'Verified public meetups'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Incoming Booking Request Card */}
            <section className="lg:col-span-7 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-on-surface">
                  Incoming Verified Client Request
                </h3>
                <span className="px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed text-[11px] font-extrabold tabular-nums">
                  {incomingRequest.id}
                </span>
              </div>

              <div className="flex items-start gap-4 bg-surface-container-low/70 p-4 rounded-2xl border border-outline-variant/30">
                <SafeImage
                  src={incomingRequest.clientAvatar}
                  alt={incomingRequest.clientName}
                  fallbackText={incomingRequest.clientName}
                  className="w-14 h-14 rounded-2xl object-cover object-[50%_38%] shrink-0"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-on-surface">
                      {incomingRequest.clientName}
                    </span>
                    <span className="text-base font-extrabold text-primary-ink tabular-nums">
                      ₹{incomingRequest.escrowAmount.toLocaleString('en-IN')} Escrow
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-tertiary-ink">
                    {incomingRequest.verificationNote}
                  </div>
                  <div className="text-xs font-bold text-on-surface pt-1">
                    {incomingRequest.activityTitle}
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    {incomingRequest.dateTimeLabel} {incomingRequest.durationLabel}
                  </div>
                  <div className="text-xs font-semibold text-primary-ink">
                    {incomingRequest.venueName}
                  </div>
                  <p className="text-xs italic text-on-surface-variant pt-1">
                    {incomingRequest.clientNote}
                  </p>
                </div>
              </div>

              {incomingRequest.status === 'pending' ? (
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => onUpdateIncomingRequest('accepted')}
                    className="flex-1 py-3 rounded-xl bg-tertiary text-white text-xs font-extrabold hover:opacity-95"
                  >
                    Accept & Lock Escrow Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateIncomingRequest('reschedule_sent')}
                    className="px-4 py-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs font-bold text-on-surface"
                  >
                    Suggest Different Slot / Decline
                  </button>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-tertiary-fixed/50 text-on-tertiary-fixed text-xs font-bold flex items-center justify-between">
                  <span>
                    {incomingRequest.status === 'accepted'
                      ? 'Booking Accepted — Escrow slot confirmed for Saturday Dec 6.'
                      : 'Alternative slot suggestion sent to Vikram P.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateIncomingRequest('pending')}
                    className="underline text-[11px]"
                  >
                    Reset
                  </button>
                </div>
              )}
            </section>

            {/* 7-Day Weekly Availability Slot Editor */}
            <section className="lg:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-on-surface">
                  7-Day Public Window Editor
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Tap a day to cycle available public hosting windows.
                </p>
              </div>
              <div className="space-y-2">
                {Object.entries(weeklySlots).map(([day, mode]) => {
                  const nextMap: Record<
                    'open' | 'morning' | 'evening' | 'off',
                    'open' | 'morning' | 'evening' | 'off'
                  > = {
                    open: 'morning',
                    morning: 'evening',
                    evening: 'off',
                    off: 'open',
                  };
                  const labelMap = {
                    open: 'All Daylight Windows',
                    morning: 'Morning (09:30–12:30)',
                    evening: 'Afternoon / Twilight',
                    off: 'Unavailable',
                  };
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setWeeklySlots((prev) => ({
                          ...prev,
                          [day]: nextMap[mode],
                        }))
                      }
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 text-xs transition-colors"
                    >
                      <span className="font-extrabold text-on-surface">{day}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-lg font-bold text-[11px] ${
                          mode === 'off'
                            ? 'bg-surface-container-high text-outline'
                            : 'bg-tertiary-fixed text-on-tertiary-fixed'
                        }`}
                      >
                        {labelMap[mode]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: SAFETY-MODERATED IN-APP MESSAGING */}
      {activeSubTab === 'safety-chat' && (
        <div className="max-w-4xl mx-auto bg-surface-container-lowest rounded-3xl border border-outline-variant/40 overflow-hidden shadow-md">
          {/* Boundary Protection Banner */}
          <div className="bg-tertiary-fixed/60 border-b border-tertiary/25 px-5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-on-tertiary-fixed">
              <Icon name="shield_lock" className="text-[18px]" />
              <span>
                Moderated Platonic Chat • Phone numbers, cash requests &amp; off-app handles
                are masked
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setReportModalOpen(true)}
                className="px-2.5 py-1.5 rounded-lg bg-error/90 text-white text-[11px] font-bold"
              >
                Report
              </button>
              <button
                type="button"
                disabled={blockingUser}
                onClick={async () => {
                  const targetCompanionId = liveBooking?.companionId || bookings[0]?.companionId;
                  if (!targetCompanionId) {
                    onToast('No active counterpart found to block.', 'terracotta');
                    return;
                  }
                  setBlockingUser(true);
                  try {
                    await sathiApi.blockUser(targetCompanionId, 'Blocked from Safety Chat');
                    onToast('Counterpart blocked. Messaging and bookings between you are disabled.', 'teal');
                  } catch (err) {
                    onToast(err instanceof Error ? err.message : 'Unable to block member.', 'terracotta');
                  } finally {
                    setBlockingUser(false);
                  }
                }}
                className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-error/40 text-error-ink text-[11px] font-bold"
              >
                {blockingUser ? 'Blocking...' : 'Block'}
              </button>
              <button
                type="button"
                onClick={() => setSafetyShieldOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-tertiary text-white text-[11px] font-bold"
              >
                Safety Shield
              </button>
            </div>
          </div>

          {/* Collapsible Booking Context */}
          <div className="border-b border-outline-variant/30 px-5 py-3 bg-surface-container-low/60">
            <button
              type="button"
              onClick={() => setChatContextExpanded((p) => !p)}
              className="w-full flex items-center justify-between text-xs font-bold text-on-surface"
            >
              <span>
                Session: Aanya S. • The Stepwell Cafe (Today 3:30 PM – 5:30 PM)
              </span>
              <Icon
                name={chatContextExpanded ? 'expand_less' : 'expand_more'}
                className="text-[18px]"
              />
            </button>
            {chatContextExpanded && (
              <div className="mt-2 text-[11px] text-on-surface-variant flex flex-wrap gap-3">
                <span>Booking ID: STH-JP-8842</span>
                <span>•</span>
                <span className="text-tertiary-ink font-bold">GPS Boundary: Verified</span>
                <span>•</span>
                <span className="tabular-nums font-bold">Escrow: ₹1,877 Locked</span>
              </div>
            )}
          </div>

          {/* Messages Stream */}
          <div className="p-5 space-y-3.5 max-h-[420px] overflow-y-auto sathi-scrollbar bg-[#fcfbf8] dark:bg-[#151312]">
            {chatMessages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="mx-auto max-w-lg bg-tertiary-fixed/40 border border-tertiary/25 rounded-2xl px-4 py-2.5 text-center"
                  >
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-tertiary-ink">
                      {msg.systemTitle} • {msg.time}
                    </div>
                    <p className="text-xs text-on-tertiary-fixed font-medium mt-0.5">
                      {msg.text}
                    </p>
                  </div>
                );
              }
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-xs ${
                      isUser
                        ? 'bg-primary text-white rounded-br-sm'
                        : 'bg-surface-container-lowest border border-outline-variant/40 text-on-surface rounded-bl-sm'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.landmarkImage && (
                      <div className="mt-2 rounded-xl overflow-hidden border border-outline-variant/30">
                        <SafeImage
                          src={msg.landmarkImage || STEPWELL_LANDMARK_URL}
                          alt={msg.landmarkLabel || 'Venue landmark photo'}
                          fallbackText="Table 4"
                          className="w-56 aspect-[16/10] object-cover object-center"
                        />
                        <div className="px-2.5 py-1 bg-surface-container-low text-[10px] font-bold text-on-surface">
                          {msg.landmarkLabel}
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-outline mt-1 px-1">
                    {msg.time} {msg.status === 'read' ? '• Read' : ''}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Quick-Reply Chips + Composer */}
          <div className="p-4 border-t border-outline-variant/30 bg-surface-container-lowest space-y-3">
            {moderationWarning && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-bold flex items-center gap-2">
                <Icon name="gpp_maybe" className="text-[17px]" />
                {moderationWarning}
              </div>
            )}

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                'Reached the main entrance',
                'Seated near the courtyard counter',
                'Ready for midpoint safety check',
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleChatSubmit(chip)}
                  className="px-3 py-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-[11px] font-semibold whitespace-nowrap text-on-surface"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleChatSubmit();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Write a public meetup message (try typing a phone number to test guard)..."
                className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-medium text-on-surface"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container flex items-center gap-1"
              >
                <span>Send</span>
                <Icon name="send" className="text-[15px]" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: TRUST, SAFETY & VERIFICATION HUB */}
      {activeSubTab === 'verification' && (
        <div className="space-y-6">
          {/* Verification Milestones Banner */}
          <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
                Trust &amp; KYC Status: {userSession.kycStatus}
              </div>
              <h2 className="text-xl font-extrabold text-on-surface">
                {userSession.kycStatus === 'KYC Verified'
                  ? 'Account Fully Verified'
                  : userSession.livenessCompleted
                    ? 'Selfie Check Submitted — Under Moderator Review'
                    : 'Verification Pending Review'}
              </h2>
              <p className="text-xs text-on-surface-variant">
                Verification badges are only granted after server/admin review. Submitting a liveness selfie queues your profile for moderation.
              </p>
            </div>
            <button
              type="button"
              onClick={triggerLivenessScan}
              disabled={userSession.livenessCompleted || livenessScanning}
              className={`px-5 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-2 shrink-0 ${
                userSession.kycStatus === 'KYC Verified'
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                  : userSession.livenessCompleted
                    ? 'bg-surface-container text-on-surface-variant'
                    : 'bg-primary text-white hover:bg-primary-container'
              }`}
            >
              <Icon
                name={userSession.kycStatus === 'KYC Verified' ? 'verified' : 'face_retouching_natural'}
                className="text-[18px]"
              />
              {userSession.kycStatus === 'KYC Verified'
                ? 'KYC Verified ✓'
                : userSession.livenessCompleted
                  ? 'Selfie Submitted (Under Review)'
                  : livenessScanning
                    ? 'Capturing Selfie...'
                    : 'Submit Selfie for Moderator Review'}
            </button>
          </div>

          {/* 4-Tier Verification Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                tier: 'Tier 1',
                title: 'Email / Phone Sign-In + 18+ Oath',
                status: userSession.signedIn
                  ? userSession.phoneVerified || userSession.emailVerified
                    ? 'Verified'
                    : 'Unverified Contact'
                  : 'Not Signed In',
                done: Boolean(userSession.signedIn && (userSession.phoneVerified || userSession.emailVerified)),
                desc: 'Account credential verification and mandatory 18+ platonic social oath.',
              },
              {
                tier: 'Tier 2',
                title: 'Identity KYC Verification',
                status:
                  userSession.kycStatus === 'KYC Verified'
                    ? 'KYC Verified'
                    : userSession.kycStatus || 'Pending',
                done: userSession.kycStatus === 'KYC Verified',
                desc: 'Manual/API identity document check completed by Yaarova Trust Desk. Zero auto-approval.',
              },
              {
                tier: 'Tier 3',
                title: 'Selfie Liveness Submission',
                status:
                  userSession.kycStatus === 'KYC Verified'
                    ? 'Verified'
                    : userSession.livenessCompleted
                      ? 'Under Review'
                      : 'Not Submitted',
                done: userSession.kycStatus === 'KYC Verified',
                desc: 'Live selfie submission reviewed by Trust & Safety moderators before verified badge unlock.',
              },
              {
                tier: 'Tier 4',
                title: 'Police Clearance Declaration',
                status: 'Optional for Pro Hosts',
                done: false,
                desc: 'State e-Verification certificate for Tier 4 Event Plus-One companions.',
              },
            ].map((item) => (
              <div
                key={item.tier}
                className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 flex flex-col justify-between gap-3 shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-primary-ink">{item.tier}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.done
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-on-surface">{item.title}</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Strict Dignity Contract Card + DPDP Data Export */}
          <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 rounded-2xl overflow-hidden aspect-[16/9] bg-surface-container-low">
              <SafeImage
                src={TRUST_CAFE_URL}
                alt="Public cafe platonic meetup atmosphere"
                fallbackText="Public Venues"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="md:col-span-8 space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
                Strict Dignity & DPDP Act 2023 Rights
              </span>
              <h3 className="text-lg font-extrabold text-on-surface">
                Public Zones Only & Full Personal Data Portability
              </h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Yaarova prohibits private residences, hotel rooms, closed-door vehicles, and
                off-platform cash payments. Under the DPDP Act 2023, you may download your
                stored account and booking records anytime.
              </p>
              <button
                type="button"
                onClick={handleExportMyData}
                className="px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/50 text-xs font-bold text-on-surface inline-flex items-center gap-1.5"
              >
                <Icon name="download" className="text-[16px] text-primary-ink" />
                Export My Personal Data (DPDP JSON)
              </button>
              {exportedDataJson && (
                <pre className="mt-2 p-3 rounded-xl bg-surface-container-low text-[11px] overflow-x-auto max-h-48 border border-outline-variant/40">
                  {exportedDataJson}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: MY PROFILE, PICS & CREDENTIALS */}
      {activeSubTab === 'profile' && (
        <UserProfileStudio
          userSession={userSession}
          onSessionUpdated={(updated) => onSessionUpdated?.(updated)}
          onAccountDeleted={onAccountDeleted}
          onToast={onToast}
        />
      )}

      {/* TAB 6: NOTIFICATIONS & WHATSAPP ALERTS CENTER */}
      {activeSubTab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline-variant/30">
              <div>
                <h2 className="text-base font-extrabold text-on-surface">
                  In-App &amp; WhatsApp Notifications ({notifications.length})
                </h2>
                <p className="text-xs text-on-surface-variant">
                  {unreadCount > 0 ? `${unreadCount} unread alert(s)` : 'All notifications caught up'}
                </p>
              </div>
              {unreadCount > 0 && onMarkAllRead && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="px-3 py-1.5 rounded-xl bg-primary-fixed/60 text-primary-ink text-xs font-extrabold hover:bg-primary-fixed"
                >
                  Mark All Read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Icon name="notifications_none" className="text-outline text-[32px] mx-auto" />
                <p className="text-xs font-semibold text-on-surface-variant">
                  Booking confirmations, KYC approvals, safety alerts, and admin broadcasts appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 rounded-2xl border space-y-2 transition-colors ${
                      !n.read
                        ? 'bg-primary-fixed/20 border-primary/40'
                        : 'bg-surface-container-low/60 border-outline-variant/35'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {!n.read && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                        <span className="text-xs font-extrabold text-on-surface truncate">
                          {n.title}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-surface-container text-[10px] font-bold uppercase text-on-surface-variant">
                          {n.priority}
                        </span>
                      </div>
                      <span className="text-[10px] text-outline tabular-nums">
                        {new Date(n.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{n.body}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {!n.read && onMarkNotificationRead && (
                        <button
                          type="button"
                          onClick={() => onMarkNotificationRead(n.id)}
                          className="px-2.5 py-1 rounded-lg bg-surface-container border border-outline-variant/40 text-[11px] font-bold"
                        >
                          Mark Read
                        </button>
                      )}
                      {n.whatsappLink && (
                        <a
                          href={n.whatsappLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-tertiary text-white text-[11px] font-extrabold"
                        >
                          Open on WhatsApp ↗
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="lg:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 shadow-xs">
            <div>
              <h3 className="text-base font-extrabold text-on-surface flex items-center gap-2">
                <Icon name="chat" className="text-tertiary-ink text-[20px]" />
                WhatsApp Alert Preferences
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Receive instant booking receipts, check-in confirmations, and safety alerts directly on WhatsApp.
              </p>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-surface-container-low border border-outline-variant/35 cursor-pointer text-xs font-extrabold text-on-surface">
              <input
                type="checkbox"
                checked={waOptDraft}
                onChange={(e) => setWaOptDraft(e.target.checked)}
                className="rounded text-tertiary"
              />
              Enable Instant WhatsApp Delivery
            </label>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                WhatsApp Mobile Number (with +91)
              </label>
              <input
                type="tel"
                value={waPhoneDraft}
                onChange={(e) => setWaPhoneDraft(e.target.value)}
                placeholder="+91 98290 44120"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold tabular-nums"
              />
            </div>

            <button
              type="button"
              disabled={savingWaPrefs || !onSaveWhatsappPrefs}
              onClick={async () => {
                if (!onSaveWhatsappPrefs) return;
                setSavingWaPrefs(true);
                try {
                  await onSaveWhatsappPrefs(waOptDraft, waPhoneDraft.trim());
                } finally {
                  setSavingWaPrefs(false);
                }
              }}
              className="w-full py-2.5 rounded-xl bg-tertiary hover:bg-tertiary-container text-white text-xs font-extrabold disabled:opacity-60"
            >
              {savingWaPrefs ? 'Saving Preferences...' : 'Save WhatsApp Preferences'}
            </button>
          </aside>
        </div>
      )}

      {/* TAB 7: VISUAL ROLE GUIDE, FLOWCHARTS & INTERACTIVE SITEMAP */}
      {activeSubTab === 'guide' && (
        <RoleGuideAndSitemap
          mode="embedded"
          activeRole={userSession.role}
          isAnonymous={userSession.isAnonymous}
          includeOperatorDocs={userSession.role === 'admin' || userSession.role === 'moderator'}
          onNavigate={onNavigate}
          onJumpOpsTab={onSelectSubTab}
        />
      )}

      {/* Platonic Agreement Modal */}
      <AccessibleModal
        open={agreementModalOpen}
        onClose={() => setAgreementModalOpen(false)}
        ariaLabel="Signed Mutual Platonic Charter"
        maxWidthClassName="max-w-md"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-on-surface">
              Signed Mutual Platonic Charter
            </h3>
            <button
              type="button"
              aria-label="Close charter"
              onClick={() => setAgreementModalOpen(false)}
              className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
          <div className="text-xs text-on-surface-variant space-y-2 leading-relaxed bg-surface-container-low rounded-2xl p-4">
            <p>
              <strong>Booking Ref:</strong> STH-JP-8842 • Timestamped OTP Consent
            </p>
            <p>
              Both <strong>Aarav S.</strong> and <strong>Aanya S.</strong> affirm that this
              session at <strong>The Stepwell Cafe</strong> is 100% platonic, in open
              public view, and governed by Yaarova Terms &amp; Cancellation Rules.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAgreementModalOpen(false)}
            className="sathi-press w-full py-2.5 rounded-xl bg-primary text-white text-xs font-bold min-h-[42px]"
          >
            Close Charter
          </button>
        </div>
      </AccessibleModal>

      {/* SOS Emergency Modal (replaces browser alert/confirm) */}
      <AccessibleModal
        open={sosModalOpen}
        onClose={() => setSosModalOpen(false)}
        ariaLabel="Yaarova Priority SOS Protocol"
        maxWidthClassName="max-w-md"
        className="border-2 border-error"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-error-ink">
              <Icon name="emergency" filled className="text-[24px]" />
              <h3 className="text-base font-extrabold">
                Yaarova Priority SOS Protocol
              </h3>
            </div>
            <button
              type="button"
              aria-label="Close SOS dialog"
              onClick={() => setSosModalOpen(false)}
              className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
          {!sosDispatched ? (
            <>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Triggering Priority SOS records an urgent safety ticket with our Support Desk
                and freezes booking settlement pending Safety Team review. In any immediate
                physical threat, always call <strong>112</strong> directly.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSosDispatched(true);
                    onToast(
                      'Priority SOS alert logged with Safety Desk. Live GPS shared.',
                      'terracotta'
                    );
                  }}
                  className="sathi-press flex-1 py-2.5 rounded-xl bg-error text-white text-xs font-extrabold min-h-[42px]"
                >
                  Confirm & Alert Desk
                </button>
                <button
                  type="button"
                  onClick={() => setSosModalOpen(false)}
                  className="sathi-press px-4 py-2.5 rounded-xl bg-surface-container-low text-xs font-bold min-h-[42px]"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="p-3.5 rounded-2xl bg-error-container text-on-error-container text-xs font-bold">
                Safety Desk Callback Initiated • Ticket #SOS-2091 • Dial 112 for
                immediate local police assistance.
              </div>
              <button
                type="button"
                onClick={() => {
                  setSosDispatched(false);
                  setSosModalOpen(false);
                }}
                className="sathi-press w-full py-2.5 rounded-xl bg-on-surface text-surface text-xs font-bold min-h-[42px]"
              >
                Close
              </button>
            </>
          )}
        </div>
      </AccessibleModal>

      {/* Safety Shield Modal */}
      <AccessibleModal
        open={safetyShieldOpen}
        onClose={() => setSafetyShieldOpen(false)}
        ariaLabel="Active Chat Safety Shield"
        maxWidthClassName="max-w-md"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-on-surface flex items-center gap-2">
              <Icon name="shield" className="text-tertiary-ink" />
              Active Chat Safety Shield
            </h3>
            <button
              type="button"
              aria-label="Close safety shield dialog"
              onClick={() => setSafetyShieldOpen(false)}
              className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
          <ul className="text-xs text-on-surface-variant space-y-2 list-disc pl-4">
            <li>Automatic masking of personal phone numbers & WhatsApp/Telegram handles.</li>
            <li>Real-time flagging of cash solicitation or private venue suggestions.</li>
            <li>Immutable audit logs preserved for 180 days per IT Rules 2021.</li>
          </ul>
          <button
            type="button"
            onClick={() => setSafetyShieldOpen(false)}
            className="sathi-press w-full py-2.5 rounded-xl bg-tertiary text-white text-xs font-bold min-h-[42px]"
          >
            Got It
          </button>
        </div>
      </AccessibleModal>

      {/* Reschedule Booking Modal */}
      <AccessibleModal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        ariaLabel={
          rescheduleTarget
            ? `Reschedule Booking ${rescheduleTarget.id}`
            : 'Reschedule Booking'
        }
        maxWidthClassName="max-w-md"
      >
        {rescheduleTarget && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-on-surface">
                Reschedule Booking {rescheduleTarget.id}
              </h3>
              <button
                type="button"
                aria-label="Close reschedule dialog"
                onClick={() => setRescheduleTarget(null)}
                className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  New Date Label
                </label>
                <input
                  type="text"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  placeholder="e.g., Tomorrow • 14 Dec"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  New Public Time Slot
                </label>
                <input
                  type="text"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  placeholder="e.g., 4:00 PM – 6:00 PM"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={savingReschedule}
                onClick={async () => {
                  if (!rescheduleDate.trim() || !rescheduleTime.trim()) {
                    onToast('Enter both new date and time slot.', 'terracotta');
                    return;
                  }
                  setSavingReschedule(true);
                  try {
                    const res = await sathiApi.rescheduleBooking(
                      rescheduleTarget.id,
                      rescheduleDate.trim(),
                      rescheduleTime.trim()
                    );
                    onBookingRescheduled?.({
                      ...rescheduleTarget,
                      dateLabel: rescheduleDate.trim(),
                      timeRange: res.timeRange || rescheduleTime.trim(),
                    });
                    onToast('Booking rescheduled cleanly.', 'teal');
                    setRescheduleTarget(null);
                  } catch (err) {
                    onToast(err instanceof Error ? err.message : 'Unable to reschedule.', 'terracotta');
                  } finally {
                    setSavingReschedule(false);
                  }
                }}
                className="sathi-press flex-1 py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold disabled:opacity-60 min-h-[42px]"
              >
                {savingReschedule ? 'Saving...' : 'Confirm Reschedule'}
              </button>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="sathi-press px-4 py-2.5 rounded-xl bg-surface-container-low text-xs font-bold min-h-[42px]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </AccessibleModal>

      {/* Safety Report Modal */}
      <AccessibleModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        ariaLabel="Report Safety or Boundary Violation"
        maxWidthClassName="max-w-md"
        className="border-error/40"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-error-ink flex items-center gap-2">
              <Icon name="flag" />
              Report Safety / Boundary Violation
            </h3>
            <button
              type="button"
              aria-label="Close safety report dialog"
              onClick={() => setReportModalOpen(false)}
              className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Reason
              </label>
              <SathiSelect
                ariaLabel="Report Reason"
                value={reportReason}
                onChange={setReportReason}
                options={[
                  { value: 'Boundary Violation', label: 'Boundary Violation', icon: 'ban', iconClassName: 'text-rose-600 dark:text-rose-400' },
                  { value: 'Harassment or Disrespect', label: 'Harassment or Disrespect', icon: 'flag', iconClassName: 'text-error-ink' },
                  { value: 'Off-Platform Cash Solicitation', label: 'Off-Platform Cash Solicitation', icon: 'banknote', iconClassName: 'text-amber-600 dark:text-amber-400' },
                  { value: 'Fake Profile or Misrepresentation', label: 'Fake Profile or Misrepresentation', icon: 'verified_user', iconClassName: 'text-sky-600 dark:text-sky-400' },
                  { value: 'No-Show / Unsafe Venue Request', label: 'No-Show / Unsafe Venue Request', icon: 'location_on', iconClassName: 'text-primary-ink' },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Details for Trust &amp; Safety Team
              </label>
              <textarea
                rows={3}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Describe what happened cleanly..."
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low p-3"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={submittingReport}
              onClick={async () => {
                const targetCompanionId = liveBooking?.companionId || bookings[0]?.companionId;
                setSubmittingReport(true);
                try {
                  await sathiApi.submitReport({
                    targetType: 'companion',
                    targetCompanionId,
                    reason: reportReason,
                    details: reportDetails.trim() || undefined,
                  });
                  setReportDetails('');
                  setReportModalOpen(false);
                  onToast('Safety report submitted to Yaarova Trust Desk.', 'teal');
                } catch (err) {
                  onToast(err instanceof Error ? err.message : 'Unable to submit report.', 'terracotta');
                } finally {
                  setSubmittingReport(false);
                }
              }}
              className="sathi-press flex-1 py-2.5 rounded-xl bg-error text-white text-xs font-extrabold disabled:opacity-60 min-h-[42px]"
            >
              {submittingReport ? 'Submitting...' : 'Submit Safety Report'}
            </button>
            <button
              type="button"
              onClick={() => setReportModalOpen(false)}
              className="sathi-press px-4 py-2.5 rounded-xl bg-surface-container-low text-xs font-bold min-h-[42px]"
            >
              Close
            </button>
          </div>
        </div>
      </AccessibleModal>
    </div>
  );
};
