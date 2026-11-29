import React, { useEffect, useRef, useState } from 'react';
import { CITY_HUBS, USER_AVATAR_URL } from '../../data/sathiData';
import { AppRoute, CityHub, OperationsSubTab, UserSession } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { PWAInstallButton } from '../pwa/PWAControls';

interface NavbarProps {
  activeRoute: AppRoute;
  activeOpsTab: OperationsSubTab;
  selectedCity: CityHub;
  searchQuery: string;
  userSession: UserSession;
  liveBookingCount: number;
  onSelectCity: (city: CityHub) => void;
  onNavigate: (route: AppRoute, opsTab?: OperationsSubTab) => void;
  onSearchChange: (q: string) => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeRoute,
  activeOpsTab,
  selectedCity,
  searchQuery,
  userSession,
  liveBookingCount,
  onSelectCity,
  onNavigate,
  onSearchChange,
  onOpenAuth,
}) => {
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        setCityMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 md:h-20 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/40 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 md:px-6 h-full flex items-center justify-between gap-2">
          {/* Left: Brand + City Hub */}
          <div className="flex items-center gap-2 md:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-left group shrink-0"
            >
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-base md:text-lg shadow-sm group-hover:bg-primary-container transition-colors">
                स
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="text-[17px] md:text-[20px] font-extrabold tracking-tight text-primary leading-none">
                    Sathi
                  </span>
                  <span className="text-xs text-outline font-semibold hidden lg:inline">
                    सार्थी
                  </span>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-on-surface-variant hidden xl:inline mt-0.5">
                  Strictly Platonic
                </span>
              </div>
            </button>

            <div ref={cityRef} className="relative">
              <button
                type="button"
                aria-label={`Active city hub: ${selectedCity}`}
                aria-expanded={cityMenuOpen}
                onClick={() => setCityMenuOpen((prev) => !prev)}
                className="flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 bg-surface-container-low hover:bg-surface-container rounded-xl border border-outline-variant/40 text-[11px] sm:text-xs font-semibold text-on-surface transition-colors min-h-[36px] sm:min-h-[40px]"
              >
                <Icon name="location_on" className="text-primary text-[15px] sm:text-[16px]" />
                <span className="truncate max-w-[74px] sm:max-w-none">{selectedCity}</span>
                <Icon name="expand_more" className="text-on-surface-variant text-[15px]" />
              </button>

              {cityMenuOpen && (
                <div className="absolute left-0 mt-2 w-60 bg-surface-container-lowest rounded-2xl border border-outline-variant/40 shadow-xl py-2 z-50">
                  <div className="px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                    Select Active Metro Hub
                  </div>
                  {CITY_HUBS.map((hub) => {
                    const active = hub.id === selectedCity;
                    return (
                      <button
                        key={hub.id}
                        type="button"
                        onClick={() => {
                          onSelectCity(hub.id);
                          setCityMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-primary-fixed/40 text-primary'
                            : 'text-on-surface hover:bg-surface-container-low'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon
                            name={active ? 'check_circle' : 'location_city'}
                            filled={active}
                            className="text-[16px]"
                          />
                          {hub.label}
                        </span>
                        <span className="tabular-nums text-[11px] text-on-surface-variant">
                          {hub.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Center Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-0.5 bg-surface-container-low/70 p-1 rounded-2xl border border-outline-variant/25 shrink-0"
          >
            {[
              { id: 'explore' as AppRoute, label: 'Explore Companions' },
              { id: 'how-it-works' as AppRoute, label: 'How It Works' },
              { id: 'safety-support' as AppRoute, label: 'Safety & Support' },
              { id: 'pricing' as AppRoute, label: 'Pricing' },
              { id: 'onboarding' as AppRoute, label: 'Become a Companion' },
              { id: 'admin' as AppRoute, label: 'Admin' },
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
                  className={`px-2.5 py-2 rounded-xl text-[12px] font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-surface-container-lowest text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden 2xl:flex items-center relative w-44">
              <Icon
                name="search"
                className="absolute left-3 text-outline text-[17px] pointer-events-none"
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
                placeholder="Search..."
                className="w-full h-9 pl-8 pr-9 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:border-primary"
              />
              <span className="absolute right-2 text-[10px] font-bold text-outline bg-surface-container px-1 py-0.5 rounded border border-outline-variant/40">
                ⌘K
              </span>
            </div>

            <PWAInstallButton />

            <button
              type="button"
              onClick={() => onNavigate('operations', 'live-meetups')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold border transition-all min-h-[36px] sm:min-h-[40px] ${
                activeRoute === 'operations'
                  ? 'bg-tertiary text-on-tertiary border-tertiary shadow-sm'
                  : 'bg-tertiary-fixed/40 text-on-tertiary-fixed border-tertiary/30 hover:bg-tertiary-fixed/70'
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-tertiary" />
              </span>
              <span className="hidden sm:inline">Dashboard</span>
              {liveBookingCount > 0 && (
                <span className="tabular-nums px-1.5 py-0.5 rounded-md bg-white/80 text-on-tertiary-fixed text-[10px] font-extrabold">
                  {liveBookingCount}
                </span>
              )}
            </button>

            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-label="Safety and booking notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((p) => !p)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 flex items-center justify-center text-on-surface-variant relative transition-colors"
              >
                <Icon name="notifications" className="text-[19px]" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-2xl border border-outline-variant/40 shadow-xl p-3.5 z-50">
                  <div className="flex items-center justify-between pb-2.5 border-b border-outline-variant/30">
                    <span className="text-xs font-bold text-on-surface">
                      Account & Safety Updates
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed">
                      Moderated
                    </span>
                  </div>
                  <div className="divide-y divide-outline-variant/25 mt-1">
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
                        className="text-tertiary text-[18px] mt-0.5 shrink-0"
                      />
                      <div>
                        <p className="text-xs font-semibold text-on-surface">
                          Active Meetup Check-In
                        </p>
                        <p className="text-[11px] text-on-surface-variant mt-0.5">
                          Aanya S. • The Stepwell Cafe public courtyard active.
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate('admin');
                      }}
                      className="w-full text-left py-2.5 flex items-start gap-2.5 hover:bg-surface-container-low rounded-lg px-1.5 transition-colors"
                    >
                      <Icon
                        name="admin_panel_settings"
                        className="text-primary text-[18px] mt-0.5 shrink-0"
                      />
                      <div>
                        <p className="text-xs font-semibold text-on-surface">
                          Admin Moderation Console
                        </p>
                        <p className="text-[11px] text-on-surface-variant mt-0.5">
                          Review companion applications & support tickets.
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label="Open account and 18+ verification modal"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 p-1 md:pl-1.5 md:pr-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 transition-colors min-h-[36px] sm:min-h-[40px]"
            >
              <SafeImage
                src={USER_AVATAR_URL}
                alt={userSession.name}
                fallbackText={userSession.name}
                className="w-7 h-7 rounded-lg object-cover shrink-0"
              />
              <div className="hidden md:flex flex-col text-left leading-tight">
                <span className="text-xs font-bold text-on-surface whitespace-nowrap">
                  {userSession.signedIn ? userSession.name : 'Sign In'}
                </span>
                <span className="text-[10px] font-semibold text-tertiary capitalize">
                  {userSession.signedIn ? userSession.role : 'Verify 18+'}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Tablet quick nav */}
        <div className="hidden md:flex xl:hidden items-center justify-center gap-2 px-4 py-1.5 bg-surface-container-low/95 border-b border-outline-variant/30 overflow-x-auto no-scrollbar">
          {[
            { id: 'home' as AppRoute, label: 'Home' },
            { id: 'explore' as AppRoute, label: 'Explore' },
            { id: 'operations' as AppRoute, label: 'Dashboard', sub: 'live-meetups' as OperationsSubTab },
            { id: 'onboarding' as AppRoute, label: 'Become a Companion' },
            { id: 'pricing' as AppRoute, label: 'Pricing' },
            { id: 'safety-support' as AppRoute, label: 'Safety' },
            { id: 'admin' as AppRoute, label: 'Admin' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id, item.sub)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                activeRoute === item.id
                  ? 'bg-primary text-white'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant/40 px-2 pt-1.5 pb-safe shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {[
            {
              id: 'explore' as AppRoute,
              label: 'Discover',
              icon: 'explore',
              active:
                activeRoute === 'home' ||
                activeRoute === 'explore' ||
                activeRoute === 'profile' ||
                activeRoute === 'checkout',
            },
            {
              id: 'onboarding' as AppRoute,
              label: 'Host',
              icon: 'person_add',
              active: activeRoute === 'onboarding',
            },
            {
              id: 'operations' as AppRoute,
              label: 'Bookings',
              icon: 'event_available',
              sub: 'live-meetups' as OperationsSubTab,
              active: activeRoute === 'operations' && activeOpsTab !== 'verification',
            },
            {
              id: 'safety-support' as AppRoute,
              label: 'Safety',
              icon: 'verified_user',
              active:
                activeRoute === 'safety-support' ||
                activeRoute === 'how-it-works' ||
                activeRoute === 'pricing' ||
                activeRoute === 'admin',
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id, tab.sub)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl min-h-[44px] transition-colors ${
                tab.active
                  ? 'text-primary bg-primary-fixed/30 font-bold'
                  : 'text-on-surface-variant font-medium'
              }`}
            >
              <Icon name={tab.icon} filled={tab.active} className="text-[20px]" />
              <span className="text-[11px] leading-tight mt-0.5">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  );
};
