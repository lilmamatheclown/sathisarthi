import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CITY_HUBS, USER_AVATAR_URL } from '../../data/sathiData';
import {
  AppRoute,
  CityHub,
  OperationsSubTab,
  UserNotificationRecord,
  UserSession,
} from '../../types/sathi';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { MOTION_SPRING } from '../../motion/motionTokens';
import { getDropdownVariants } from '../../motion/motionVariants';
import { useOverlayRegistration } from '../../motion/overlayRegistry';
import { DraggableBottomSheet } from '../common/DraggableBottomSheet';
import { Icon } from '../common/Icon';
import { BrandLogo } from '../common/BrandLogo';
import { SafeImage } from '../common/SafeImage';
import { PWAInstallButton } from '../pwa/PWAControls';
import { useTheme } from '../../utils/themeManager';

interface NavbarProps {
  activeRoute: AppRoute;
  activeOpsTab: OperationsSubTab;
  selectedCity: CityHub;
  searchQuery: string;
  userSession: UserSession;
  liveBookingCount: number;
  notifications?: UserNotificationRecord[];
  unreadCount?: number;
  whatsappOptIn?: boolean;
  onSelectCity: (city: CityHub) => void;
  onNavigate: (route: AppRoute, opsTab?: OperationsSubTab) => void;
  onSearchChange: (q: string) => void;
  onOpenSearch?: () => void;
  onOpenShortcutsHelp?: () => void;
  onOpenAuth: (mode?: 'login' | 'signup') => void;
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  onToggleWhatsappOptIn?: (next: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeRoute,
  activeOpsTab,
  selectedCity,
  searchQuery,
  userSession,
  liveBookingCount,
  notifications = [],
  unreadCount = 0,
  whatsappOptIn = true,
  onSelectCity,
  onNavigate,
  onSearchChange,
  onOpenSearch,
  onOpenShortcutsHelp,
  onOpenAuth,
  onMarkNotificationRead,
  onMarkAllRead,
  onToggleWhatsappOptIn,
}) => {
  const { prefersReducedMotion, isMacOS, hasFinePointer, hasTouch, isNativeAndroid } =
    useMotionCapabilities();
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [desktopMoreOpen, setDesktopMoreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCityPickerOpen, setMobileCityPickerOpen] = useState(false);
  const [mobileCitySearch, setMobileCitySearch] = useState('');
  const [touchGesturesOpen, setTouchGesturesOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const desktopMoreRef = useRef<HTMLDivElement>(null);
  const { isDark, toggleTheme } = useTheme();

  useOverlayRegistration(cityMenuOpen, () => setCityMenuOpen(false), { kind: 'dropdown', lockScroll: false });
  useOverlayRegistration(notifOpen, () => setNotifOpen(false), { kind: 'dropdown', lockScroll: false });
  useOverlayRegistration(desktopMoreOpen, () => setDesktopMoreOpen(false), { kind: 'dropdown', lockScroll: false });

  const mobilePageTitles: Partial<Record<AppRoute, string>> = {
    explore: 'Explore Companions',
    city: `${selectedCity} Guide`,
    activity: 'Hangout Guide',
    about: 'About Yaarova',
    venues: 'Safe Public Venues',
    lgbtq: 'LGBTQ+ Safe Circle',
    docs: 'Role Handbook',
    sitemap: 'Visual Sitemap',
    profile: 'Companion Profile',
    checkout: 'Escrow Checkout',
    operations: 'My Bookings & Safety',
    onboarding: 'Earn as a Host',
    pricing: 'Membership Plans',
    'how-it-works': 'How It Works',
    'safety-support': 'Safety & Support',
    faq: 'Quick Answers & FAQ',
    'delete-account': 'Delete Account (DPDP)',
    blog: 'Yaarova Journal',
    legal: 'Policies & Legal',
    admin: 'Admin Control Center',
    review: 'Meetup Review',
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        setCityMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (desktopMoreRef.current && !desktopMoreRef.current.contains(e.target as Node)) {
        setDesktopMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 pt-safe bg-surface-container-lowest/92 dark:bg-[#181615]/92 backdrop-blur-xl border-b border-outline-variant/40 dark:border-outline-variant/55 shadow-[0_4px_24px_-8px_rgba(27,28,26,0.08)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.5)] transition-colors">
        <div
          aria-hidden="true"
          className="h-[2.5px] w-full bg-gradient-to-r from-primary via-amber-500 to-tertiary opacity-85"
        />
        <div className="w-full max-w-[1680px] mx-auto px-3 sm:px-5 lg:px-6 xl:px-8 h-14 sm:h-16 lg:h-[70px] flex items-center justify-between gap-2 lg:gap-3 xl:gap-4">
          {/* Left Zone: Back (mobile subpages) + Brand + City Hub (sm+) */}
          <div className="flex items-center gap-2 lg:gap-2.5 min-w-0 shrink-0">
            {activeRoute !== 'home' && (
              <button
                type="button"
                aria-label="Back to Home"
                onClick={() => onNavigate(activeRoute === 'profile' ? 'explore' : 'home')}
                className="md:hidden w-8 h-8 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center justify-center text-on-surface sathi-press shrink-0"
              >
                <Icon name="arrow_back" className="text-[17px]" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-left group min-w-0 shrink-0 sathi-press"
            >
              <BrandLogo size="md" animated />
              <div className="flex flex-col min-w-0 leading-none">
                <span className="font-display text-[15px] sm:text-[17px] lg:text-[19px] font-extrabold tracking-tight text-primary-ink leading-none truncate max-w-[38vw] sm:max-w-none whitespace-nowrap">
                  {activeRoute !== 'home' && mobilePageTitles[activeRoute] ? (
                    <>
                      <span className="sm:hidden">{mobilePageTitles[activeRoute]}</span>
                      <span className="hidden sm:inline">Yaarova</span>
                    </>
                  ) : (
                    'Yaarova'
                  )}
                </span>
                <span className="hidden 2xl:flex items-center gap-1 text-[10px] font-semibold text-on-surface-variant whitespace-nowrap mt-1">
                  <span>Apni Vibe. Apne Log.</span>
                  <span className="text-tertiary-ink font-extrabold uppercase tracking-wider text-[9px]">
                    · Platonic
                  </span>
                </span>
              </div>
            </button>

            <div ref={cityRef} className="hidden sm:block relative shrink-0">
              <button
                type="button"
                aria-label={`Active city hub: ${selectedCity}`}
                aria-expanded={cityMenuOpen}
                onClick={() => setCityMenuOpen((prev) => !prev)}
                className="flex items-center gap-1 lg:gap-1.5 px-2.5 lg:px-3 py-1.5 bg-surface-container-low hover:bg-surface-container rounded-xl border border-outline-variant/45 text-xs font-bold text-on-surface transition-colors min-h-[36px] sm:min-h-[38px] whitespace-nowrap"
              >
                <Icon name="location_on" className="text-primary-ink text-[15px] shrink-0" />
                <span className="truncate max-w-[78px] sm:max-w-[90px] xl:max-w-[112px]">{selectedCity}</span>
                <Icon
                  name="expand_more"
                  className={`text-on-surface-variant text-[15px] shrink-0 transition-transform duration-200 ${
                    cityMenuOpen ? 'rotate-180 text-primary-ink' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {cityMenuOpen && (
                  <motion.div
                    variants={getDropdownVariants(prefersReducedMotion, 'bottom')}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    style={{ transformOrigin: 'top left' }}
                    className="absolute left-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] bg-surface-container-lowest/98 dark:bg-[#1e1b19]/98 backdrop-blur-xl rounded-2xl border border-outline-variant/65 shadow-[0_16px_42px_-8px_rgba(27,28,26,0.22)] dark:shadow-[0_20px_48px_-8px_rgba(0,0,0,0.75)] p-1.5 z-50 overflow-x-hidden space-y-1.5"
                  >
                  <div className="px-2.5 pt-1 text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant flex items-center justify-between">
                    <span>Active City Hub</span>
                    <span>{CITY_HUBS.length} Indian Cities</span>
                  </div>
                  <div className="relative px-1">
                    <Icon
                      name="search"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[15px] pointer-events-none"
                    />
                    <input
                      type="text"
                      aria-label="Filter cities"
                      value={mobileCitySearch}
                      onChange={(e) => setMobileCitySearch(e.target.value)}
                      placeholder="Search city or state..."
                      className="w-full h-8 pl-8 pr-2.5 rounded-xl bg-surface-container-low border border-outline-variant/45 text-[11px] font-semibold text-on-surface placeholder:text-outline"
                    />
                  </div>
                  <div className="space-y-0.5 max-h-64 overflow-y-auto overflow-x-hidden sathi-scrollbar">
                    {CITY_HUBS.filter((hub) => {
                      const q = mobileCitySearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        hub.id.toLowerCase().includes(q) ||
                        hub.label.toLowerCase().includes(q) ||
                        hub.state.toLowerCase().includes(q)
                      );
                    }).map((hub) => {
                      const active = hub.id === selectedCity;
                      return (
                        <button
                          key={hub.id}
                          type="button"
                          onClick={() => {
                            onSelectCity(hub.id);
                            setMobileCitySearch('');
                            setCityMenuOpen(false);
                          }}
                          className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold transition-colors duration-150 ${
                            active
                              ? 'bg-primary-fixed/60 text-primary-ink font-extrabold'
                              : 'text-on-surface hover:bg-surface-container-low'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon
                              name={active ? 'check_circle' : 'location_city'}
                              filled={active}
                              className="text-[16px] shrink-0"
                            />
                            <span className="truncate">{hub.label}</span>
                          </span>
                          <span className="tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-surface-container text-on-surface-variant shrink-0">
                            {hub.state}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Center Zone (Desktop lg+: Responsive Floating Pill + More Menu Popover) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1 bg-surface-container-low/90 p-1 rounded-2xl border border-outline-variant/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] min-w-0"
          >
            {[
              {
                id: 'explore' as AppRoute,
                label: 'Explore Companions',
                midLabel: 'Explore',
                compactLabel: 'Explore',
                icon: 'explore',
                iconClass: 'text-primary-ink',
                showClass: 'inline-flex',
              },
              {
                id: 'lgbtq' as AppRoute,
                label: 'LGBTQ+ Circle',
                midLabel: 'LGBTQ+',
                compactLabel: 'LGBTQ+',
                icon: 'sparkles',
                iconClass: 'text-violet-600 dark:text-violet-400',
                showClass: 'inline-flex',
              },
              {
                id: 'how-it-works' as AppRoute,
                label: 'How It Works',
                midLabel: 'How It Works',
                compactLabel: 'How It Works',
                icon: 'tour',
                iconClass: 'text-tertiary-ink',
                showClass: 'hidden xl:inline-flex',
              },
              {
                id: 'pricing' as AppRoute,
                label: 'Pricing Plans',
                midLabel: 'Pricing',
                compactLabel: 'Pricing',
                icon: 'gem',
                iconClass: 'text-amber-600 dark:text-amber-400',
                showClass: 'inline-flex',
              },
              {
                id: 'onboarding' as AppRoute,
                label: 'Become a Host',
                midLabel: 'Become a Host',
                compactLabel: 'Host',
                icon: 'heart_handshake',
                iconClass: 'text-rose-600 dark:text-rose-400',
                showClass: 'inline-flex',
              },
            ].map((item) => {
              const isActive =
                activeRoute === item.id ||
                (item.id === 'explore' &&
                  (activeRoute === 'profile' || activeRoute === 'checkout'));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`${item.showClass} relative px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap items-center gap-1.5 shrink-0 ${
                    isActive
                      ? item.id === 'lgbtq'
                        ? 'text-white font-bold'
                        : 'text-primary-ink font-bold'
                      : item.id === 'lgbtq'
                        ? 'text-violet-700 dark:text-violet-300 hover:bg-violet-500/10'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'desktop-nav-active-pill'}
                      transition={MOTION_SPRING.tab}
                      aria-hidden="true"
                      className={`absolute inset-0 rounded-xl ${
                        item.id === 'lgbtq'
                          ? 'bg-gradient-to-r from-rose-600 via-amber-500 via-emerald-500 to-violet-600 shadow-sm'
                          : 'bg-surface-container-lowest shadow-xs border border-outline-variant/35'
                      }`}
                    />
                  )}
                  <Icon
                    name={item.icon}
                    filled={isActive}
                    className={`relative z-10 text-[15px] shrink-0 ${
                      isActive ? (item.id === 'lgbtq' ? 'text-white' : 'text-primary-ink') : item.iconClass
                    }`}
                  />
                  <span className={`relative z-10 hidden 2xl:inline ${!isActive && item.id === 'lgbtq' ? 'sathi-rainbow-text' : ''}`}>
                    {item.label}
                  </span>
                  <span className={`relative z-10 hidden xl:inline 2xl:hidden ${!isActive && item.id === 'lgbtq' ? 'sathi-rainbow-text' : ''}`}>
                    {item.midLabel}
                  </span>
                  <span className={`relative z-10 xl:hidden ${!isActive && item.id === 'lgbtq' ? 'sathi-rainbow-text' : ''}`}>
                    {item.compactLabel}
                  </span>
                </button>
              );
            })}

            {/* Desktop More Dropdown (includes Quick Search, Login/Account & all Trust/Docs links) */}
            <div ref={desktopMoreRef} className="relative">
              <button
                type="button"
                data-testid="desktop-more-menu-btn"
                aria-expanded={desktopMoreOpen}
                onClick={() => setDesktopMoreOpen((p) => !p)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap inline-flex items-center gap-1 ${
                  desktopMoreOpen ||
                  activeRoute === 'venues' ||
                  activeRoute === 'safety-support' ||
                  activeRoute === 'blog' ||
                  activeRoute === 'legal' ||
                  activeRoute === 'docs' ||
                  activeRoute === 'sitemap' ||
                  activeRoute === 'about'
                    ? 'bg-surface-container-lowest text-primary-ink font-bold shadow-xs border border-outline-variant/35'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <span>More</span>
                <Icon
                  name="expand_more"
                  className={`text-[15px] transition-transform duration-150 ${
                    desktopMoreOpen ? 'rotate-180 text-primary-ink' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {desktopMoreOpen && (
                  <motion.div
                    data-testid="desktop-more-dropdown"
                    variants={getDropdownVariants(prefersReducedMotion, 'bottom')}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    style={{ transformOrigin: 'top right' }}
                    className="absolute right-0 mt-2.5 w-[min(460px,calc(100vw-2rem))] bg-surface-container-lowest/98 dark:bg-[#1e1b19]/98 backdrop-blur-xl rounded-3xl border border-outline-variant/65 shadow-[0_20px_52px_-10px_rgba(27,28,26,0.28)] dark:shadow-[0_24px_56px_-10px_rgba(0,0,0,0.8)] p-4 z-50 space-y-3.5 overflow-x-hidden"
                  >
                  {/* Account / Login Strip inside Desktop Menu */}
                  <div className="rounded-2xl bg-primary-fixed/20 border border-primary/25 p-3 flex items-center justify-between gap-3">
                    {userSession.signedIn ? (
                      <>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-on-surface truncate">
                            {userSession.name} · {userSession.role}
                          </div>
                          <div className="text-[10px] text-on-surface-variant">
                            {userSession.planName} · {userSession.city}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setDesktopMoreOpen(false);
                              onNavigate('operations', 'profile');
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-tertiary text-white text-[11px] font-bold"
                          >
                            My Profile
                          </button>
                          <button
                            type="button"
                            data-testid="desktop-menu-account-btn"
                            onClick={() => {
                              setDesktopMoreOpen(false);
                              onOpenAuth('login');
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-[11px] font-bold text-on-surface"
                          >
                            Account
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-xs text-on-surface-variant">
                          <strong className="text-on-surface block">Member &amp; Host Access</strong>
                          <span className="text-[10px]">Log in or create your free 18+ profile</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            data-testid="desktop-menu-login-btn"
                            onClick={() => {
                              setDesktopMoreOpen(false);
                              onOpenAuth('login');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/65 text-xs font-extrabold text-on-surface inline-flex items-center gap-1"
                          >
                            <Icon name="login" className="text-[14px] text-tertiary-ink" />
                            Log In
                          </button>
                          <button
                            type="button"
                            data-testid="desktop-menu-signup-btn"
                            onClick={() => {
                              setDesktopMoreOpen(false);
                              onOpenAuth('signup');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-extrabold inline-flex items-center gap-1"
                          >
                            <Icon name="person_add" className="text-[14px]" />
                            Sign Up
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Quick Search inside Desktop More Menu */}
                  <div className="relative">
                    <Icon
                      name="search"
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[16px] pointer-events-none"
                    />
                    <input
                      ref={searchInputRef}
                      type="text"
                      aria-label="Search companions by city, topic, or name"
                      value={searchQuery}
                      onChange={(e) => {
                        onSearchChange(e.target.value);
                        if (activeRoute !== 'explore') {
                          onNavigate('explore');
                        }
                      }}
                      placeholder="Search companions, vibes, or neighbourhoods..."
                      className="w-full h-9 pl-8 pr-10 bg-surface-container-low border border-outline-variant/45 rounded-xl text-xs font-medium text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:border-primary"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-outline bg-surface-container px-1.5 py-0.5 rounded border border-outline-variant/40">
                      {isMacOS ? '⌘K' : 'Ctrl+K'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { route: 'how-it-works' as AppRoute, label: 'How It Works', desc: '4-step public meetup flow', icon: 'tour' },
                      { route: 'venues' as AppRoute, label: 'Safe Public Venues', desc: '50 Indian city safe spots', icon: 'storefront' },
                      { route: 'safety-support' as AppRoute, label: 'Safety & Support Desk', desc: '24/7 helplines & tickets', icon: 'support_agent' },
                      { route: 'about' as AppRoute, label: 'About Yaarova', desc: 'Platonic charter & trust', icon: 'verified_user' },
                      { route: 'blog' as AppRoute, label: 'Yaarova Journal', desc: 'City & etiquette guides', icon: 'menu_book' },
                      { route: 'sitemap' as AppRoute, label: 'Role Guide & Sitemap', desc: 'Diagrams & all routes', icon: 'apps' },
                      { route: 'legal' as AppRoute, label: 'Legal & Trust Center', desc: 'Terms, Privacy & Refund', icon: 'policy' },
                      { route: 'faq' as AppRoute, label: 'Quick Help & FAQ', desc: 'Answers, safety & billing', icon: 'help' },
                    ].map((link) => (
                      <button
                        key={link.route}
                        type="button"
                        onClick={() => {
                          setDesktopMoreOpen(false);
                          onNavigate(link.route);
                        }}
                        className={`p-2.5 rounded-2xl border text-left flex items-start gap-2 transition-colors ${
                          activeRoute === link.route
                            ? 'bg-primary-fixed/40 border-primary/45 text-primary-ink'
                            : 'bg-surface-container-low border-outline-variant/35 hover:bg-surface-container'
                        }`}
                      >
                        <Icon name={link.icon} className="text-[16px] text-primary-ink mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold truncate">{link.label}</div>
                          <div className="text-[10px] text-on-surface-variant truncate">{link.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-outline-variant/25">
                    <div className="flex items-center gap-2">
                      <PWAInstallButton variant="menu" />
                      {hasFinePointer && onOpenShortcutsHelp && (
                        <button
                          type="button"
                          onClick={() => {
                            setDesktopMoreOpen(false);
                            onOpenShortcutsHelp();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-[11px] font-bold text-on-surface-variant hover:text-on-surface transition-colors"
                        >
                          <Icon name="key" className="text-[14px]" />
                          <span>Shortcuts</span>
                          <kbd className="px-1 py-0.2 rounded bg-surface-container text-[10px] font-mono">?</kbd>
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDesktopMoreOpen(false);
                        onNavigate('faq');
                      }}
                      className="text-xs font-bold text-primary-ink hover:underline"
                    >
                      Quick Answers &amp; FAQ →
                    </button>
                  </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right Zone: Always-Visible Search + Theme + Notifications + Auth Buttons */}
          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            <button
              type="button"
              data-testid="navbar-search-btn"
              aria-label="Search companions, cities, venues, or pages"
              title={`Universal Search (${isMacOS ? '⌘K' : 'Ctrl+K'} or /)`}
              onClick={() => (onOpenSearch ? onOpenSearch() : onNavigate('explore'))}
              className="w-8 h-8 sm:w-9 sm:h-[38px] xl:w-auto xl:px-2.5 2xl:px-3 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/50 flex items-center justify-center gap-1.5 text-on-surface transition-colors shrink-0"
            >
              <Icon name="search" className="text-[17px] text-primary-ink" />
              <span className="hidden 2xl:inline text-xs font-bold whitespace-nowrap">Search</span>
              {hasFinePointer && (
                <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/45 text-[10px] font-mono font-bold text-on-surface-variant">
                  {isMacOS ? '⌘K' : 'Ctrl K'}
                </kbd>
              )}
            </button>

            {hasFinePointer && onOpenShortcutsHelp && (
              <button
                type="button"
                data-testid="navbar-shortcuts-btn"
                aria-label="Open keyboard shortcuts guide"
                title="Keyboard Shortcuts (?)"
                onClick={onOpenShortcutsHelp}
                className="hidden lg:flex w-9 h-[38px] rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/45 items-center justify-center text-xs font-mono font-extrabold text-on-surface-variant hover:text-primary-ink transition-colors shrink-0"
              >
                ?
              </button>
            )}

            <button
              type="button"
              data-testid="theme-toggle"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={`${isDark ? 'Light Mode' : 'Dark Mode'}${hasFinePointer ? ' (T)' : ''}`}
              onClick={toggleTheme}
              className="hidden min-[400px]:flex w-8 h-8 sm:w-9 sm:h-[38px] rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/45 items-center justify-center text-on-surface transition-colors shrink-0"
            >
              <Icon
                name={isDark ? 'light_mode' : 'dark_mode'}
                filled={isDark}
                className={`text-[17px] transition-colors ${
                  isDark ? 'text-amber-300' : 'text-on-surface-variant'
                }`}
              />
            </button>

            {userSession.signedIn && (
              <button
                type="button"
                onClick={() => onNavigate('operations', 'live-meetups')}
                className={`hidden sm:flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-xl text-xs font-bold border transition-all min-h-[38px] whitespace-nowrap ${
                  activeRoute === 'operations'
                    ? 'bg-tertiary text-on-tertiary border-tertiary shadow-sm'
                    : 'bg-tertiary-fixed/50 text-on-tertiary-fixed border-tertiary/35 hover:bg-tertiary-fixed/80'
                }`}
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary-ink opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-tertiary-ink" />
                </span>
                <span className="hidden xl:inline">Dashboard</span>
                <span className="xl:hidden">Hub</span>
                {liveBookingCount > 0 && (
                  <span className="tabular-nums px-1.5 py-0.5 rounded-md bg-white/85 dark:bg-surface-container-highest text-on-tertiary-fixed text-[10px] font-extrabold">
                    {liveBookingCount}
                  </span>
                )}
              </button>
            )}

            <div ref={notifRef} className="relative">
              <button
                type="button"
                data-testid="navbar-notifications-btn"
                aria-label="Safety and booking notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((p) => !p)}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 flex items-center justify-center text-on-surface-variant relative transition-colors"
              >
                <Icon name="notifications" className="text-[18px] sm:text-[19px]" />
                {unreadCount > 0 ? (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums shadow-xs">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                ) : (
                  <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-2 h-2 rounded-full bg-tertiary-ink/70" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    variants={getDropdownVariants(prefersReducedMotion, 'bottom')}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    style={{ transformOrigin: 'top right' }}
                    className="fixed inset-x-3 top-[calc(64px+env(safe-area-inset-top,0px))] w-auto sm:inset-x-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-[368px] sm:max-w-[calc(100vw-2rem)] bg-surface-container-lowest/98 dark:bg-[#1e1b19]/98 backdrop-blur-xl rounded-2xl border border-outline-variant/65 shadow-[0_16px_42px_-8px_rgba(27,28,26,0.22)] dark:shadow-[0_20px_48px_-8px_rgba(0,0,0,0.75)] p-3.5 z-[70] space-y-2.5 overflow-x-hidden"
                  >
                  <div className="flex items-center justify-between pb-2 border-b border-outline-variant/30">
                    <div>
                      <span className="text-xs font-extrabold text-on-surface block">
                        Notifications & WhatsApp Alerts
                      </span>
                      <span className="text-[10px] text-on-surface-variant">
                        {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
                      </span>
                    </div>
                    {unreadCount > 0 && onMarkAllRead && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="text-[10px] font-bold px-2 py-1 rounded-lg bg-primary-fixed/50 text-primary-ink hover:bg-primary-fixed"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {userSession.signedIn && onToggleWhatsappOptIn && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30">
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon name="chat" className="text-tertiary-ink text-[16px] shrink-0" />
                        <div className="truncate">
                          <div className="text-[11px] font-bold text-on-surface">
                            WhatsApp Delivery
                          </div>
                          <div className="text-[10px] text-on-surface-variant truncate">
                            {userSession.whatsappNumber || userSession.phone || 'Connected mobile'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleWhatsappOptIn(!whatsappOptIn)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-colors shrink-0 ${
                          whatsappOptIn
                            ? 'bg-tertiary text-white'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {whatsappOptIn ? 'WA ON' : 'WA OFF'}
                      </button>
                    </div>
                  )}

                  <div className="max-h-[65dvh] sm:max-h-72 overflow-y-auto overflow-x-hidden sathi-scrollbar divide-y divide-outline-variant/25">
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`py-2.5 px-2 rounded-xl transition-colors ${
                            !n.read ? 'bg-primary-fixed/20' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onMarkNotificationRead?.(n.id);
                                if (n.ctaRoute) {
                                  setNotifOpen(false);
                                  if (n.ctaRoute === '/dashboard') {
                                    onNavigate('operations', 'live-meetups');
                                  } else if (n.ctaRoute === '/notifications' || n.ctaRoute === '/dashboard/notifications') {
                                    onNavigate('operations', 'notifications');
                                  } else if (n.ctaRoute === '/companions') {
                                    onNavigate('explore');
                                  } else if (n.ctaRoute === '/pricing') {
                                    onNavigate('pricing');
                                  } else if (n.ctaRoute === '/safety') {
                                    onNavigate('safety-support');
                                  }
                                }
                              }}
                              className="text-left flex-1 min-w-0"
                            >
                              <div className="flex items-center gap-1.5">
                                {!n.read && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                )}
                                <p className="text-xs font-bold text-on-surface truncate">
                                  {n.title}
                                </p>
                              </div>
                              <p className="text-[11px] text-on-surface-variant mt-0.5 leading-snug">
                                {n.body}
                              </p>
                            </button>
                            {n.whatsappLink && (
                              <a
                                href={n.whatsappLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open alert in WhatsApp"
                                className="px-2 py-1 rounded-lg bg-tertiary-fixed/70 text-on-tertiary-fixed text-[10px] font-extrabold shrink-0 hover:bg-tertiary-fixed"
                              >
                                WhatsApp ↗
                              </a>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onNavigate('operations', 'live-meetups');
                          }}
                          className="w-full text-left py-2.5 flex items-start gap-2.5 hover:bg-surface-container-low rounded-lg px-1.5 transition-colors"
                        >
                          <Icon
                            name="verified_user"
                            filled
                            className="text-tertiary-ink text-[18px] mt-0.5 shrink-0"
                          />
                          <div>
                            <p className="text-xs font-semibold text-on-surface">
                              Live Meetup Dashboard
                            </p>
                            <p className="text-[11px] text-on-surface-variant mt-0.5">
                              Track check-ins, safety chat, and booking receipts.
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onNavigate('operations', 'verification');
                          }}
                          className="w-full text-left py-2.5 flex items-start gap-2.5 hover:bg-surface-container-low rounded-lg px-1.5 transition-colors"
                        >
                          <Icon
                            name="shield_lock"
                            className="text-primary-ink text-[18px] mt-0.5 shrink-0"
                          />
                          <div>
                            <p className="text-xs font-semibold text-on-surface">
                              Trust &amp; KYC Verification
                            </p>
                            <p className="text-[11px] text-on-surface-variant mt-0.5">
                              Manage profile verification, privacy export &amp; preferences.
                            </p>
                          </div>
                        </button>
                      </>
                    )}
                  </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {userSession.signedIn ? (
              <button
                type="button"
                aria-label="Open account settings and profile"
                onClick={() => onOpenAuth('login')}
                className="flex items-center gap-1.5 p-1 lg:pl-1.5 lg:pr-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 transition-colors min-h-[34px] sm:min-h-[38px]"
              >
                <SafeImage
                  src={userSession.avatar || USER_AVATAR_URL}
                  alt={userSession.name}
                  fallbackText={userSession.name}
                  className="w-7 h-7 rounded-lg object-cover object-[50%_38%] shrink-0"
                />
                <div className="hidden xl:flex flex-col text-left leading-tight min-w-0">
                  <span className="text-xs font-bold text-on-surface whitespace-nowrap truncate max-w-[100px]">
                    {userSession.name}
                  </span>
                  <span className="text-[10px] font-semibold text-tertiary-ink capitalize whitespace-nowrap">
                    {userSession.role}
                  </span>
                </div>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-testid="navbar-login-btn"
                  aria-label="Log in to existing Yaarova account"
                  onClick={() => onOpenAuth('login')}
                  className="sathi-press px-2.5 sm:px-3 py-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/65 text-[11px] sm:text-xs font-extrabold text-on-surface inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-[38px] whitespace-nowrap transition-colors"
                >
                  <Icon name="login" className="text-[15px] text-tertiary-ink" />
                  <span>Log In</span>
                </button>
                <button
                  type="button"
                  data-testid="navbar-signup-btn"
                  aria-label="Create free Yaarova account"
                  onClick={() => onOpenAuth('signup')}
                  className="sathi-press hidden min-[360px]:inline-flex px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary-container text-white text-[11px] sm:text-xs font-extrabold shadow-xs items-center gap-1.5 min-h-[34px] sm:min-h-[38px] whitespace-nowrap transition-colors"
                >
                  <Icon name="person_add" className="text-[15px]" />
                  <span className="hidden xl:inline">Create Account</span>
                  <span className="xl:hidden">Sign Up</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tablet quick nav (md to lg) — crisp scrollable strip with More Menu trigger */}
        <div className="hidden md:flex lg:hidden items-center justify-center gap-1.5 px-4 py-1.5 bg-surface-container-low/95 border-t border-outline-variant/25 overflow-x-auto no-scrollbar">
          {[
            { id: 'home' as AppRoute, label: 'Home' },
            { id: 'explore' as AppRoute, label: 'Explore' },
            { id: 'lgbtq' as AppRoute, label: 'LGBTQ+' },
            { id: 'venues' as AppRoute, label: 'Venues' },
            ...(userSession.signedIn
              ? [{ id: 'operations' as AppRoute, label: 'Dashboard', sub: 'live-meetups' as OperationsSubTab }]
              : []),
            { id: 'how-it-works' as AppRoute, label: 'How It Works' },
            { id: 'onboarding' as AppRoute, label: 'Become a Host' },
            { id: 'pricing' as AppRoute, label: 'Pricing' },
            { id: 'safety-support' as AppRoute, label: 'Safety' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id, 'sub' in item ? item.sub : undefined)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                activeRoute === item.id
                  ? item.id === 'lgbtq'
                    ? 'bg-gradient-to-r from-rose-600 via-amber-500 via-emerald-500 to-violet-600 text-white font-bold'
                    : 'bg-primary text-white'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span className={activeRoute === item.id || item.id !== 'lgbtq' ? '' : 'sathi-rainbow-text'}>
                {item.label}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="px-3 py-1 rounded-lg text-xs font-bold text-primary-ink hover:bg-surface-container whitespace-nowrap inline-flex items-center gap-1"
          >
            <span>More</span>
            <Icon name="expand_more" className="text-[14px]" />
          </button>
        </div>
      </header>

      {/* Mobile Bottom App Dock (58px compact thumb navigation) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest/95 dark:bg-[#1a1817]/95 backdrop-blur-xl border-t border-outline-variant/40 dark:border-outline-variant/60 px-1.5 pt-1 pb-safe shadow-[0_-6px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_-8px_28px_rgba(0,0,0,0.55)]"
      >
        <div className="grid grid-cols-5 gap-0.5 max-w-md mx-auto">
          {[
            {
              key: 'home',
              label: 'Home',
              icon: 'storefront',
              active: activeRoute === 'home',
              onClick: () => {
                setMobileMenuOpen(false);
                onNavigate('home');
              },
            },
            {
              key: 'explore',
              label: 'Explore',
              icon: 'explore',
              active:
                activeRoute === 'explore' ||
                activeRoute === 'profile' ||
                activeRoute === 'checkout' ||
                activeRoute === 'city' ||
                activeRoute === 'activity',
              onClick: () => {
                setMobileMenuOpen(false);
                onNavigate('explore');
              },
            },
            userSession.signedIn
              ? {
                  key: 'operations',
                  label: 'Bookings',
                  icon: 'event_available',
                  badge: liveBookingCount,
                  active: activeRoute === 'operations',
                  onClick: () => {
                    setMobileMenuOpen(false);
                    onNavigate('operations', 'live-meetups');
                  },
                }
              : {
                  key: 'account',
                  label: 'Log In / Join',
                  icon: 'login',
                  active: false,
                  onClick: () => {
                    setMobileMenuOpen(false);
                    onOpenAuth('signup');
                  },
                },
            {
              key: 'onboarding',
              label: 'Host',
              icon: 'person_add',
              active: activeRoute === 'onboarding',
              onClick: () => {
                setMobileMenuOpen(false);
                onNavigate('onboarding');
              },
            },
            {
              key: 'menu',
              label: 'More',
              icon: 'apps',
              active:
                mobileMenuOpen ||
                activeRoute === 'venues' ||
                activeRoute === 'about' ||
                activeRoute === 'pricing' ||
                activeRoute === 'how-it-works' ||
                activeRoute === 'safety-support' ||
                activeRoute === 'faq' ||
                activeRoute === 'blog' ||
                activeRoute === 'legal' ||
                activeRoute === 'admin',
              onClick: () => setMobileMenuOpen((prev) => !prev),
            },
          ].map((tab) => (
            <motion.button
              key={tab.key}
              type="button"
              data-testid={`mobile-tab-${tab.key}`}
              onClick={tab.onClick}
              whileTap={!prefersReducedMotion ? { scale: 0.94 } : undefined}
              transition={MOTION_SPRING.tactile}
              className={`relative flex flex-col items-center justify-center py-1 rounded-xl min-h-[48px] transition-colors ${
                tab.active
                  ? 'text-primary-ink bg-primary-fixed/40 font-bold'
                  : 'text-on-surface-variant font-medium'
              }`}
            >
              {tab.active && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : 'mobile-dock-active-bar'}
                  transition={MOTION_SPRING.tab}
                  aria-hidden="true"
                  className="absolute top-0.5 w-6 h-0.5 rounded-full bg-primary-ink"
                />
              )}
              <div className="relative">
                <Icon name={tab.icon} filled={tab.active} className="text-[19px]" />
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="absolute -top-1 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-tertiary text-white text-[9px] font-extrabold flex items-center justify-center tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap">
                {tab.label}
              </span>
            </motion.button>
          ))}
        </div>
      </nav>

      {/* Universal Responsive App Menu (Mobile Draggable Sheet + Tablet/Desktop Right Drawer) */}
      <DraggableBottomSheet
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        ariaLabel="Yaarova Navigation and Account Menu"
        desktopVariant="drawer"
        maxWidthClassName="max-w-md"
        testId="mobile-app-sheet"
        className="px-4 sm:px-5 pt-0 md:pt-5"
      >
        <div className="pb-6 space-y-4">
            <div className="md:hidden flex items-center justify-between pt-1 pb-0.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant">
                Yaarova Menu
              </span>
              <button
                type="button"
                aria-label="Close mobile menu"
                onClick={() => setMobileMenuOpen(false)}
                className="w-9 h-9 rounded-xl bg-surface-container-low border border-outline-variant/45 flex items-center justify-center text-on-surface"
              >
                <Icon name="close" className="text-[17px]" />
              </button>
            </div>

            <div className="hidden md:flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/30">
              <div className="flex items-center gap-2">
                <BrandLogo size="sm" />
                <div>
                  <div className="text-sm font-extrabold text-primary-ink leading-none">
                    Yaarova Menu
                  </div>
                  <div className="text-[10px] font-semibold text-on-surface-variant mt-0.5">
                    Account, Cities &amp; Platform Pages
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 flex items-center justify-center text-on-surface"
              >
                <Icon name="close" className="text-[17px]" />
              </button>
            </div>

            {userSession.signedIn ? (
              <div className="space-y-2.5 pb-3 border-b border-outline-variant/30">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('operations', 'profile');
                    }}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                  >
                    <SafeImage
                      src={userSession.avatar || USER_AVATAR_URL}
                      alt={userSession.name}
                      fallbackText={userSession.name}
                      className="w-10 h-10 rounded-xl object-cover object-[50%_38%] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-on-surface truncate">
                        {userSession.name}
                      </div>
                      <div className="text-[11px] font-semibold text-tertiary-ink">
                        {userSession.planName} · {userSession.role} · Edit Profile →
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="sathi-press px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/45 text-xs font-bold flex items-center gap-1.5 shrink-0 min-h-[40px]"
                  >
                    <Icon
                      name={isDark ? 'light_mode' : 'dark_mode'}
                      filled={isDark}
                      className={isDark ? 'text-amber-300 text-[16px]' : 'text-on-surface text-[16px]'}
                    />
                    <span>{isDark ? 'Light' : 'Dark'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('operations', 'live-meetups');
                    }}
                    className="py-2 px-3 rounded-xl bg-tertiary text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Icon name="radar" className="text-[15px]" />
                    My Dashboard
                  </button>
                  <button
                    type="button"
                    data-testid="menu-account-btn"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('login');
                    }}
                    className="py-2 px-3 rounded-xl bg-surface-container-low border border-outline-variant/60 text-xs font-bold text-on-surface flex items-center justify-center gap-1.5"
                  >
                    <Icon name="logout" className="text-[15px]" />
                    Account / Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 pb-3 border-b border-outline-variant/30 rounded-2xl bg-primary-fixed/20 p-3 border border-primary/25">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-on-surface">
                      Log In or Create Profile
                    </div>
                    <div className="text-[11px] text-on-surface-variant">
                      Sign up in 30s to book companions or become a Host
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="sathi-press px-2.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-xs font-bold flex items-center gap-1 shrink-0 min-h-[38px]"
                  >
                    <Icon
                      name={isDark ? 'light_mode' : 'dark_mode'}
                      filled={isDark}
                      className={isDark ? 'text-amber-300 text-[15px]' : 'text-on-surface text-[15px]'}
                    />
                    <span>{isDark ? 'Light' : 'Dark'}</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="menu-login-btn"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('login');
                    }}
                    className="py-2.5 px-3 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/65 text-xs font-extrabold text-on-surface flex items-center justify-center gap-1.5"
                  >
                    <Icon name="login" className="text-[15px] text-tertiary-ink" />
                    Log In
                  </button>
                  <button
                    type="button"
                    data-testid="menu-signup-btn"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('signup');
                    }}
                    className="py-2.5 px-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Icon name="person_add" className="text-[15px]" />
                    Create Account
                  </button>
                </div>
              </div>
            )}

            {/* Quick Search + City Hub Switcher inside Menu (available on ALL devices) */}
            <div className="space-y-2.5">
              <div className="relative">
                <Icon
                  name="search"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[16px] pointer-events-none"
                />
                <input
                  type="text"
                  aria-label="Quick search companions inside menu"
                  value={searchQuery}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    if (activeRoute !== 'explore') {
                      onNavigate('explore');
                    }
                  }}
                  placeholder="Search companions, vibes, or cities..."
                  className="w-full h-9 pl-8 pr-3 bg-surface-container-low border border-outline-variant/45 rounded-xl text-xs font-medium text-on-surface placeholder:text-outline"
                />
              </div>

              <div className="rounded-2xl border border-outline-variant/45 bg-surface-container-low/75 p-2.5 space-y-2">
                <button
                  type="button"
                  aria-expanded={mobileCityPickerOpen}
                  onClick={() => setMobileCityPickerOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 text-left"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-primary-fixed/60 text-primary-ink flex items-center justify-center shrink-0">
                      <Icon name="location_on" className="text-[17px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant">
                        Active City Hub ({CITY_HUBS.length} Cities)
                      </span>
                      <span className="block text-xs font-extrabold text-on-surface truncate">
                        {selectedCity}
                      </span>
                    </span>
                  </span>
                  <span className="px-2.5 py-1 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-[11px] font-bold text-primary-ink inline-flex items-center gap-1 shrink-0">
                    <span>{mobileCityPickerOpen ? 'Hide' : 'Change'}</span>
                    <Icon
                      name="expand_more"
                      className={`text-[15px] transition-transform duration-150 ${
                        mobileCityPickerOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {mobileCityPickerOpen && (
                  <div className="pt-2 border-t border-outline-variant/30 space-y-2">
                    <div className="relative">
                      <Icon
                        name="search"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-outline text-[15px] pointer-events-none"
                      />
                      <input
                        type="text"
                        aria-label="Filter Indian cities"
                        value={mobileCitySearch}
                        onChange={(e) => setMobileCitySearch(e.target.value)}
                        placeholder="Type city or state (e.g. Mumbai, Kerala)..."
                        className="w-full h-8 pl-8 pr-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-[11px] font-semibold text-on-surface placeholder:text-outline"
                      />
                    </div>
                    <div className="max-h-44 overflow-y-auto overflow-x-hidden sathi-scrollbar grid grid-cols-2 gap-1.5 pr-0.5">
                      {CITY_HUBS.filter((hub) => {
                        const q = mobileCitySearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          hub.id.toLowerCase().includes(q) ||
                          hub.label.toLowerCase().includes(q) ||
                          hub.state.toLowerCase().includes(q)
                        );
                      }).map((hub) => {
                        const active = hub.id === selectedCity;
                        return (
                          <button
                            key={hub.id}
                            type="button"
                            onClick={() => {
                              onSelectCity(hub.id);
                              setMobileCityPickerOpen(false);
                              setMobileCitySearch('');
                              setMobileMenuOpen(false);
                            }}
                            className={`px-2.5 py-2 rounded-xl text-left border transition-colors ${
                              active
                                ? 'bg-primary text-white border-primary'
                                : 'bg-surface-container-lowest text-on-surface border-outline-variant/40 hover:bg-surface-container'
                            }`}
                          >
                            <div className="text-[11px] font-extrabold truncate">{hub.id}</div>
                            <div
                              className={`text-[9px] truncate ${
                                active ? 'text-white/85' : 'text-on-surface-variant'
                              }`}
                            >
                              {hub.state}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { route: 'explore' as AppRoute, label: 'Explore Companions', desc: 'Filter all hosts', icon: 'explore' },
                { route: 'onboarding' as AppRoute, label: 'Become a Host', desc: 'Create host profile', icon: 'heart_handshake' },
                { route: 'lgbtq' as AppRoute, label: 'LGBTQ+ Safe Circle', desc: 'Gay, Lesbian & Ally', icon: 'sparkles' },
                { route: 'venues' as AppRoute, label: 'Safe Public Venues', desc: '50 Indian cities', icon: 'storefront' },
                { route: 'how-it-works' as AppRoute, label: 'How Yaarova Works', desc: '4 simple steps', icon: 'tour' },
                { route: 'pricing' as AppRoute, label: 'Membership Plans', desc: 'INR plans & zero fees', icon: 'payments' },
                { route: 'about' as AppRoute, label: 'About Yaarova', desc: 'Our story & vetting', icon: 'verified_user' },
                { route: 'safety-support' as AppRoute, label: 'Safety & Support', desc: '24/7 SOS & grievance', icon: 'support_agent' },
                { route: 'blog' as AppRoute, label: 'Yaarova Journal', desc: 'City & etiquette guides', icon: 'menu_book' },
                { route: 'sitemap' as AppRoute, label: 'Visual Sitemap & Docs', desc: 'Role flowcharts', icon: 'apps' },
                { route: 'legal' as AppRoute, label: 'Legal & Trust Center', desc: 'Terms, Privacy, Refund', icon: 'policy' },
                { route: 'delete-account' as AppRoute, label: 'Delete Account', desc: 'DPDP data erasure', icon: 'delete_forever' },
              ].map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate(item.route);
                  }}
                  className={`sathi-press p-2.5 rounded-2xl border text-left flex items-start gap-2 min-h-[54px] ${
                    item.route === 'lgbtq'
                      ? 'sathi-rainbow-badge'
                      : activeRoute === item.route
                        ? 'bg-primary-fixed/40 border-primary/50 text-primary-ink'
                        : 'bg-surface-container-low border-outline-variant/35 text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <Icon
                    name={item.icon}
                    className={`text-[17px] mt-0.5 shrink-0 ${
                      item.route === 'lgbtq' ? 'text-violet-600 dark:text-violet-400' : 'text-primary-ink'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className={`text-xs font-extrabold truncate ${item.route === 'lgbtq' ? 'sathi-rainbow-text' : ''}`}>
                      {item.label}
                    </div>
                    <div className="text-[10px] text-on-surface-variant truncate">{item.desc}</div>
                  </div>
                </button>
              ))}
            </div>

            {hasTouch && (
              <div className="rounded-2xl border border-outline-variant/40 bg-surface-container-low/75 p-2.5 space-y-2">
                <button
                  type="button"
                  aria-expanded={touchGesturesOpen}
                  onClick={() => setTouchGesturesOpen((p) => !p)}
                  className="w-full flex items-center justify-between gap-2 text-left"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-tertiary-fixed/70 text-on-tertiary-fixed flex items-center justify-center shrink-0">
                      <Icon name="smartphone" className="text-[15px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-extrabold text-on-surface">
                        Touch &amp; {isNativeAndroid ? 'Android' : isMacOS ? 'iOS' : 'Mobile'} Gestures
                      </span>
                      <span className="block text-[10px] text-on-surface-variant truncate">
                        Swipe sheets down · Swipe rails ← →
                      </span>
                    </span>
                  </span>
                  <Icon
                    name="expand_more"
                    className={`text-[16px] text-primary-ink transition-transform duration-150 ${
                      touchGesturesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {touchGesturesOpen && (
                  <ul className="pt-2 border-t border-outline-variant/30 space-y-1.5 text-[11px] text-on-surface-variant">
                    <li>
                      <strong className="text-on-surface">Swipe down on sheets:</strong> Pull down from the top bar of Menu, Filters, Auth, Search, or Booking sheets to close.
                    </li>
                    <li>
                      <strong className="text-on-surface">Swipe ← → on rails:</strong> Flick sideways on quick-action chips, activity filters, and venue cards.
                    </li>
                    <li>
                      <strong className="text-on-surface">Swipe alerts:</strong> Flick toast banners sideways to dismiss instantly.
                    </li>
                    <li>
                      <strong className="text-on-surface">{isNativeAndroid ? 'Android Back button:' : 'Native Edge Swipe:'}</strong>{' '}
                      {isNativeAndroid
                        ? 'Closes the topmost sheet or modal first before stepping back through pages.'
                        : 'Browser & iOS back edge-swipe remains untouched for smooth page back.'}
                    </li>
                  </ul>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <PWAInstallButton variant="menu" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-surface-container text-xs font-bold text-on-surface min-h-[42px]"
              >
                Close Menu
              </button>
            </div>
        </div>
      </DraggableBottomSheet>
    </>
  );
};
