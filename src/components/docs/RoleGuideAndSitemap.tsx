import React, { useMemo, useState } from 'react';
import { ACTIVITY_SEO_GUIDES, BLOG_ARTICLES, CITY_SEO_GUIDES } from '../../data/cmsContent';
import {
  AdminSubTab,
  AppRoute,
  BlogArticle,
  CityHub,
  LegalDocKey,
  OperationsSubTab,
  UserRole,
} from '../../types/sathi';
import { Icon } from '../common/Icon';

type GuideRoleKey = 'visitor' | 'customer' | 'companion' | 'moderator' | 'admin';

interface RoleGuideAndSitemapProps {
  mode: 'page' | 'embedded';
  initialTab?: 'guide' | 'sitemap';
  activeRole?: UserRole;
  isAnonymous?: boolean;
  includeOperatorDocs?: boolean;
  onBackHome?: () => void;
  onNavigate?: (route: AppRoute, opsTab?: OperationsSubTab) => void;
  onSelectCityPage?: (city: CityHub) => void;
  onSelectActivityPage?: (slug: string) => void;
  onSelectBlog?: (article?: BlogArticle) => void;
  onSelectLegal?: (legal: LegalDocKey) => void;
  onJumpOpsTab?: (tab: OperationsSubTab) => void;
  onJumpAdminTab?: (tab: AdminSubTab) => void;
}

interface RoleDocConfig {
  key: GuideRoleKey;
  badge: string;
  title: string;
  subtitle: string;
  accentClass: string;
  flowSteps: {
    step: string;
    icon: string;
    title: string;
    detail: string;
  }[];
  canDo: string[];
  guardrails: string[];
  quickLinks: {
    label: string;
    path: string;
    route?: AppRoute;
    opsTab?: OperationsSubTab;
    adminTab?: AdminSubTab;
    desc: string;
    icon: string;
  }[];
}

const ROLE_DOCS: Record<GuideRoleKey, RoleDocConfig> = {
  visitor: {
    key: 'visitor',
    badge: 'Guest & Anonymous 18+ Explorer',
    title: 'Explore Freely Before Booking',
    subtitle:
      'Browse verified Rent a Boyfriend, Rent a Girlfriend & LGBTQ+ Safe Circle hosts, test the interactive INR cost estimator, and shortlist favorites with zero commitment.',
    accentClass: 'bg-secondary-container text-on-secondary-container',
    flowSteps: [
      { step: '01', icon: 'explore', title: 'Browse & Filter', detail: 'Pick Girlfriend, Boyfriend, or LGBTQ+ Circle by city & budget' },
      { step: '02', icon: 'favorite', title: 'Shortlist Vibes', detail: 'Heart ♥ profiles freely to compare hobbies & reviews' },
      { step: '03', icon: 'payments', title: 'Check Exact INR', detail: 'Use Hangout Estimator & PIN Finder across India' },
      { step: '04', icon: 'person_add', title: 'Instant Pass', detail: 'Sign up via Email, +91 Phone, or 1-click Anonymous 18+ Visitor' },
    ],
    canDo: [
      'Explore all verified companion profiles, neighborhood maps & safe public venues',
      'Calculate exact total INR escrow cost including GST before creating an account',
      'Switch cleanly between Guest Visitor Pass and full Email / Mobile login anytime',
    ],
    guardrails: [
      'Booking checkout & moderated chat require 18+ account affirmation',
      'Private contact numbers & home addresses stay hidden for everyone',
    ],
    quickLinks: [
      { label: 'Explore Companions', path: '/companions', route: 'explore', desc: 'Filter Girlfriend, Boyfriend & LGBTQ+ hosts', icon: 'explore' },
      { label: 'LGBTQ+ Safe Circle', path: '/lgbtq', route: 'lgbtq', desc: 'Gay, Lesbian, Queer & Ally safe circle', icon: 'sparkles' },
      { label: 'Safe Venues Directory', path: '/venues', route: 'venues', desc: 'Pre-vetted open cafés, malls & cinemas', icon: 'storefront' },
      { label: 'Membership Pricing', path: '/pricing', route: 'pricing', desc: 'Compare Sathi Free, Plus & Patron INR plans', icon: 'gem' },
    ],
  },
  customer: {
    key: 'customer',
    badge: 'Customer Member Workspace',
    title: 'Safe, Seamless Public Hangout Bookings',
    subtitle:
      'Book vetted hosts for coffee chats, weekend cinema, bazaar trails, or dignified event plus-ones with protected INR escrow and live GPS safety check-ins.',
    accentClass: 'bg-primary-fixed text-on-primary-fixed',
    flowSteps: [
      { step: '01', icon: 'search', title: 'Pick Host & Slot', detail: 'Select 2–4 hr daylight/evening slot & vetted venue' },
      { step: '02', icon: 'lock', title: 'Escrow Lock', detail: 'UPI QR or Razorpay holds payment safely in escrow' },
      { step: '03', icon: 'chat', title: 'Moderated Chat', detail: 'Coordinate meetup landmark without sharing phone numbers' },
      { step: '04', icon: 'radar', title: 'GPS Check-In', detail: 'Live safety timer, 1-tap SOS & departure confirmation' },
      { step: '05', icon: 'star', title: 'Rate & Review', detail: 'Leave verified feedback after meetup completion' },
    ],
    canDo: [
      'Book Rent a Girlfriend, Rent a Boyfriend, or LGBTQ+ Circle hosts with instant slot lock',
      'Verify KYC (DigiLocker + 3D Liveness) & update Profile Studio photos & preferences',
      'Reschedule, cancel (with 4+ hr refund rules), block/report, or export/delete DPDP data',
    ],
    guardrails: [
      'Meetups restricted 100% to open public venues — never private flats or hotel rooms',
      'Off-app handles, direct cash demands & boundary violations auto-blocked in chat',
    ],
    quickLinks: [
      { label: 'Live Meetup Hub', path: '/dashboard', route: 'operations', opsTab: 'live-meetups', desc: 'Track live geofenced check-ins & bookings', icon: 'radar' },
      { label: 'My Profile & Pics', path: '/dashboard', route: 'operations', opsTab: 'profile', desc: 'Edit bio, gallery photos & credentials', icon: 'account_circle' },
      { label: 'Safety Chat', path: '/dashboard', route: 'operations', opsTab: 'safety-chat', desc: 'Protected in-app coordination chat', icon: 'shield_lock' },
      { label: 'Trust & KYC Tiers', path: '/dashboard', route: 'operations', opsTab: 'verification', desc: 'Complete 3D Liveness & DPDP export', icon: 'verified_user' },
    ],
  },
  companion: {
    key: 'companion',
    badge: 'Verified Companion Host Studio',
    title: 'Host Public Hangouts on Your Own Schedule',
    subtitle:
      'Control your live public visibility, set fair INR hourly honorariums, choose vetted public cafés/malls you trust, and track settled payouts from one Host Studio.',
    accentClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
    flowSteps: [
      { step: '01', icon: 'badge_check', title: 'KYC & Approval', detail: 'Govt ID, 3D Liveness & Zero-Romance pledge verified' },
      { step: '02', icon: 'tune', title: 'Host Studio', detail: 'Toggle live booking intake, INR rate & city hub anytime' },
      { step: '03', icon: 'calendar_today', title: 'Accept Requests', detail: 'Accept verified client slots or propose alternate times' },
      { step: '04', icon: 'location_on', title: 'Public Meetup', detail: 'GPS check-in & safety shield active throughout session' },
      { step: '05', icon: 'payments', title: 'T+1 Payout', detail: 'Host keeps 88%–94% settled after verified departure' },
    ],
    canDo: [
      'Toggle Accepting Public Bookings (Live / Paused) directly into database',
      'Edit Hourly INR Rate, Headline Tagline, Available Today badge & Weekly Slots',
      'Accept, decline, or reschedule requests & use instant SOS / block controls',
    ],
    guardrails: [
      'Zero tolerance for off-platform cash, private-room meetups, or romantic solicitation',
      'New host listings enter pending_review until verified by a Moderator or Admin',
    ],
    quickLinks: [
      { label: 'Host Studio', path: '/dashboard', route: 'operations', opsTab: 'companion-dashboard', desc: 'Manage rate, live toggle & weekly slots', icon: 'account_balance_wallet' },
      { label: 'Live Meetup Hub', path: '/dashboard', route: 'operations', opsTab: 'live-meetups', desc: 'View upcoming bookings & GPS check-in', icon: 'radar' },
      { label: 'Alerts & WhatsApp', path: '/dashboard', route: 'operations', opsTab: 'notifications', desc: 'Configure instant booking alerts', icon: 'notifications_active' },
      { label: 'Apply / New Listing', path: '/become-a-companion', route: 'onboarding', desc: '3-step Companion Application Wizard', icon: 'person_add' },
    ],
  },
  moderator: {
    key: 'moderator',
    badge: 'Trust & Safety Moderator Console',
    title: 'Protect Community Standards & Review Queues',
    subtitle:
      'Keep SathiSarthi clean, vetted, and respectful by auditing KYC verification, companion onboarding approvals, member safety reports, and support tickets.',
    accentClass: 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200',
    flowSteps: [
      { step: '01', icon: 'trending_up', title: 'Analytics Hub', detail: 'Spot pending KYC, review & report backlogs immediately' },
      { step: '02', icon: 'check_circle', title: 'Approve Hosts', detail: 'Verify Tier 1–4 docs before listings go public' },
      { step: '03', icon: 'users', title: 'Audit KYC', detail: 'Update verification status or suspend abusive users' },
      { step: '04', icon: 'flag', title: 'Resolve Reports', detail: 'Review evidence, close tickets & restrict offenders' },
      { step: '05', icon: 'scroll', title: 'Audit Trail', detail: 'Every action logged permanently with actor & reason' },
    ],
    canDo: [
      'Review Companion Profiles (Approve / Request Changes / Suspend) with audit reason',
      'Verify user KYC status, manage Custom Popups, and resolve Safety Reports & Tickets',
      'Create standard Customer/Companion accounts without touching privileged roles',
    ],
    guardrails: [
      'Cannot alter Pricing Plans, Payment QR/Fees, Map Service APIs, or Notification Webhooks',
      'Cannot assign Admin/Moderator roles or permanently hard-delete database records',
    ],
    quickLinks: [
      { label: 'Executive Analytics', path: '/__ops-portal', adminTab: 'analytics', desc: 'Priority work queues & city breakdowns', icon: 'trending_up' },
      { label: 'Approvals Queue', path: '/__ops-portal', adminTab: 'moderation', desc: 'Approve or suspend companion profiles', icon: 'check_circle' },
      { label: 'Users & Visitors', path: '/__ops-portal', adminTab: 'users', desc: 'Audit KYC tiers & restrict bookings', icon: 'users' },
      { label: 'Reports & Tickets', path: '/__ops-portal', adminTab: 'reports', desc: 'Resolve safety reports & support desk', icon: 'flag' },
    ],
  },
  admin: {
    key: 'admin',
    badge: 'Owner & Super Admin Command Center',
    title: 'Total Platform Flexibility, Revenue & Infrastructure Control',
    subtitle:
      'Complete authority over INR pricing, UPI QR / Razorpay verification, Map Service providers, WhatsApp & Push broadcasts, Custom Popups, RBAC roles, and immutable audit logs.',
    accentClass: 'bg-primary text-white',
    flowSteps: [
      { step: '01', icon: 'trending_up', title: 'Analytics & KPI', detail: 'Real-time city supply/demand, KYC & revenue ledger' },
      { step: '02', icon: 'qr_code_2', title: 'Payments & QR', detail: 'Approve UTRs, process refunds & configure platform/GST %' },
      { step: '03', icon: 'map', title: 'Map Control', detail: 'Switch Google Maps, Mapbox, Carto, OSM & geofence radius' },
      { step: '04', icon: 'campaign', title: 'Growth & Comms', detail: 'Launch targeted Popups, edit Plans & send WhatsApp blasts' },
      { step: '05', icon: 'admin_panel_settings', title: 'RBAC & Audit', detail: 'Assign Moderator/Admin roles & monitor Supabase health' },
    ],
    canDo: [
      'Approve/Reject Manual UPI UTRs, trigger Razorpay refunds & edit Platform Fee / GST %',
      'Switch live Map Provider (Google Maps, Mapbox, Carto, OSM, Custom XYZ) with instant sync',
      'Manage Pricing Plans, WhatsApp Cloud/Webhook gateway, Admin Roles & Permanent Erasure',
    ],
    guardrails: [
      'Every mutation writes an immutable row in admin_audit_logs with timestamp & reason',
      'All admin endpoints require strict server RBAC (`requireStrictAdmin`) verification',
    ],
    quickLinks: [
      { label: 'Analytics Switchboard', path: '/__ops-portal', adminTab: 'analytics', desc: 'Executive overview & action shortcuts', icon: 'trending_up' },
      { label: 'Payment QR & Ledger', path: '/__ops-portal', adminTab: 'payments', desc: 'UPI merchant setup, fees & settlements', icon: 'qr_code_2' },
      { label: 'Map Service Control', path: '/__ops-portal', adminTab: 'map', desc: 'Live multi-provider map & geofence config', icon: 'map' },
      { label: 'Notifications & WA', path: '/__ops-portal', adminTab: 'notifications', desc: 'Custom rules, WhatsApp & broadcasts', icon: 'notifications_active' },
    ],
  },
};

export const RoleGuideAndSitemap: React.FC<RoleGuideAndSitemapProps> = ({
  mode,
  initialTab = 'guide',
  activeRole = 'customer',
  isAnonymous = false,
  includeOperatorDocs = false,
  onBackHome,
  onNavigate,
  onSelectCityPage,
  onSelectActivityPage,
  onSelectBlog,
  onSelectLegal,
  onJumpOpsTab,
  onJumpAdminTab,
}) => {
  const defaultRoleKey: GuideRoleKey = useMemo(() => {
    if (includeOperatorDocs && (activeRole === 'admin' || activeRole === 'moderator')) {
      return activeRole;
    }
    if (isAnonymous) return 'visitor';
    if (activeRole === 'companion') return 'companion';
    return 'customer';
  }, [activeRole, isAnonymous, includeOperatorDocs]);

  const [selectedRole, setSelectedRole] = useState<GuideRoleKey>(defaultRoleKey);
  const [sectionView, setSectionView] = useState<'all' | 'guide' | 'sitemap'>(
    initialTab === 'sitemap' ? 'sitemap' : 'all'
  );

  const visibleRoleKeys: GuideRoleKey[] = includeOperatorDocs
    ? ['visitor', 'customer', 'companion', 'moderator', 'admin']
    : ['visitor', 'customer', 'companion'];

  const doc = ROLE_DOCS[visibleRoleKeys.includes(selectedRole) ? selectedRole : defaultRoleKey];

  const handleLinkClick = (link: RoleDocConfig['quickLinks'][number]) => {
    if (link.adminTab && onJumpAdminTab) {
      onJumpAdminTab(link.adminTab);
      return;
    }
    if (link.opsTab && onJumpOpsTab) {
      onJumpOpsTab(link.opsTab);
      return;
    }
    if (link.route && onNavigate) {
      onNavigate(link.route, link.opsTab);
    }
  };

  return (
    <div
      className={
        mode === 'page'
          ? 'w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-6'
          : 'space-y-6'
      }
    >
      {mode === 'page' && onBackHome && (
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface hover:text-primary-ink"
        >
          <Icon name="arrow_back" className="text-[16px]" />
          Back to Home
        </button>
      )}

      {/* Header + Role Handbook Switcher */}
      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              <Icon name="menu_book" className="text-[15px]" />
              <span>Visual Platform Handbook · Workflow Diagrams &amp; Sitemap</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface">
              How Every Role Works on SathiSarthi — Visual Guide &amp; Interactive Sitemap
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              Easy visual flowcharts, step-by-step journeys, safety boundaries, and 1-click navigation links tailored for every role.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 bg-surface-container-low p-1 rounded-2xl border border-outline-variant/35 self-start">
            {[
              { id: 'all' as const, label: 'All (Guide + Sitemap)' },
              { id: 'guide' as const, label: 'Visual Flowcharts' },
              { id: 'sitemap' as const, label: 'Visual Sitemap' },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSectionView(v.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  sectionView === v.id
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {visibleRoleKeys.map((rKey) => {
            const r = ROLE_DOCS[rKey];
            const active = doc.key === rKey;
            return (
              <button
                key={rKey}
                type="button"
                onClick={() => setSelectedRole(rKey)}
                className={`px-4 py-2.5 rounded-2xl border text-xs font-extrabold whitespace-nowrap transition-all inline-flex items-center gap-2 ${
                  active
                    ? 'bg-on-surface text-surface border-on-surface shadow-sm'
                    : 'bg-surface-container-low border-outline-variant/45 text-on-surface-variant hover:border-primary/50 hover:text-on-surface'
                }`}
              >
                <span className="capitalize">{rKey === 'admin' ? 'Owner / Admin' : rKey === 'companion' ? 'Companion Host' : rKey}</span>
                {rKey === defaultRoleKey && (
                  <span className="px-1.5 py-0.5 rounded-md bg-tertiary text-white text-[9px] uppercase tracking-wider">
                    Your Role
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* GRAPHICAL WORKFLOW DIAGRAM & ROLE CAPABILITIES */}
      {sectionView !== 'sitemap' && (
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-5 sm:p-7 shadow-xs space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${doc.accentClass}`}>
                {doc.badge}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-on-surface pt-1">
                {doc.title}
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant max-w-3xl">{doc.subtitle}</p>
            </div>
          </div>

          {/* Visual Diagrammatical Step Pipeline */}
          <div className="rounded-3xl bg-surface-container-low/75 border border-outline-variant/40 p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              <span>Visual Workflow Diagram ({doc.flowSteps.length} Stages)</span>
              <span className="hidden sm:inline">Left → Right Execution Path</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-3 items-stretch relative">
              {doc.flowSteps.map((node, idx) => (
                <div key={node.step} className="relative flex flex-col">
                  <div className="flex-1 rounded-2xl bg-surface-container-lowest border border-outline-variant/45 p-4 shadow-xs flex flex-col justify-between gap-2.5 hover:border-primary/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-primary-fixed/65 text-primary-ink flex items-center justify-center">
                        <Icon name={node.icon} className="text-[18px]" />
                      </span>
                      <span className="font-mono text-xs font-extrabold text-outline tabular-nums">
                        STEP {node.step}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-on-surface">{node.title}</div>
                      <p className="text-[11px] text-on-surface-variant leading-relaxed mt-0.5">
                        {node.detail}
                      </p>
                    </div>
                  </div>
                  {idx < doc.flowSteps.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="hidden lg:flex absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 w-5 h-5 rounded-full bg-primary text-white items-center justify-center shadow-xs"
                    >
                      <Icon name="arrow_forward" size={12} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Graphical Verification Tiers & Booking Lifecycle Diagrams */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Diagram 1: Trust & KYC Tier Ladder */}
            <div className="rounded-2xl bg-surface-container-low/65 border border-outline-variant/35 p-4 sm:p-5 space-y-3">
              <div className="text-xs font-extrabold text-on-surface flex items-center gap-2">
                <Icon name="verified_user" className="text-emerald-600 dark:text-emerald-400 text-[17px]" />
                <span>4-Tier Trust &amp; Verification Architecture</span>
              </div>
              <svg
                viewBox="0 0 600 120"
                role="img"
                aria-label="Four-tier SathiSarthi verification progression from Tier 1 Phone/Email to Tier 4 Legal Platonic Oath"
                className="w-full h-auto rounded-xl bg-surface-container-lowest border border-outline-variant/30 p-2"
              >
                <line x1="75" y1="45" x2="525" y2="45" stroke="currentColor" strokeOpacity="0.22" strokeWidth="3" strokeDasharray="6 4" />
                {[
                  { x: 75, tier: 'Tier 1', label: 'Email / +91 OTP', color: '#545f73' },
                  { x: 225, tier: 'Tier 2', label: 'DigiLocker ID', color: '#006860' },
                  { x: 375, tier: 'Tier 3', label: '3D Liveness Check', color: '#a83223' },
                  { x: 525, tier: 'Tier 4', label: 'Platonic Oath', color: '#0f8377' },
                ].map((n) => (
                  <g key={n.tier}>
                    <circle cx={n.x} cy="45" r="20" fill={n.color} />
                    <text x={n.x} y="49" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">
                      {n.tier}
                    </text>
                    <text x={n.x} y="88" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="700">
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Diagram 2: Booking Escrow Lifecycle */}
            <div className="rounded-2xl bg-surface-container-low/65 border border-outline-variant/35 p-4 sm:p-5 space-y-3">
              <div className="text-xs font-extrabold text-on-surface flex items-center gap-2">
                <Icon name="radar" className="text-primary-ink text-[17px]" />
                <span>Protected Booking &amp; Escrow State Diagram</span>
              </div>
              <svg
                viewBox="0 0 600 120"
                role="img"
                aria-label="Booking escrow lifecycle from Requested to Upcoming, Live GPS Check-In, and Completed Settlement"
                className="w-full h-auto rounded-xl bg-surface-container-lowest border border-outline-variant/30 p-2"
              >
                <line x1="70" y1="46" x2="520" y2="46" stroke="currentColor" strokeOpacity="0.22" strokeWidth="3" />
                {[
                  { x: 75, state: 'REQUESTED', sub: 'Escrow Hold', fill: '#545f73' },
                  { x: 225, state: 'UPCOMING', sub: 'Slot Locked', fill: '#a83223' },
                  { x: 375, state: 'LIVE GPS', sub: 'SOS Armed', fill: '#006860' },
                  { x: 525, state: 'SETTLED', sub: 'T+1 Payout', fill: '#0f8377' },
                ].map((b) => (
                  <g key={b.state}>
                    <rect x={b.x - 52} y="24" width="104" height="44" rx="12" fill={b.fill} />
                    <text x={b.x} y="45" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">
                      {b.state}
                    </text>
                    <text x={b.x} y="59" textAnchor="middle" fill="#ffffff" fillOpacity="0.88" fontSize="9" fontWeight="600">
                      {b.sub}
                    </text>
                    <text x={b.x} y="92" textAnchor="middle" fill="currentColor" fontSize="10" fontWeight="600">
                      {b.state === 'REQUESTED' ? 'Free 4h+ Cancel' : b.state === 'LIVE GPS' ? 'Masked Chat' : b.state === 'UPCOMING' ? 'Venue Confirmed' : 'Verified Review'}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Capabilities vs Guardrails + Direct Shortcuts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-emerald-50/75 dark:bg-emerald-950/35 border border-emerald-200/70 dark:border-emerald-800/40 p-4 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <Icon name="check_circle" filled className="text-[15px]" />
                <span>What This Role Can Do</span>
              </div>
              <ul className="space-y-1.5 text-xs text-on-surface leading-relaxed">
                {doc.canDo.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Icon name="check" className="text-emerald-600 dark:text-emerald-400 text-[14px] mt-0.5 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-amber-50/75 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/40 p-4 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Icon name="shield_lock" className="text-[15px]" />
                <span>Rules &amp; Safety Guardrails</span>
              </div>
              <ul className="space-y-1.5 text-xs text-on-surface leading-relaxed">
                {doc.guardrails.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Icon name="lock" className="text-amber-700 dark:text-amber-400 text-[14px] mt-0.5 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/40 p-4 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-primary-ink flex items-center gap-1.5">
                <Icon name="open_in_new" className="text-[15px]" />
                <span>Direct Role Shortcuts</span>
              </div>
              <div className="space-y-1.5">
                {doc.quickLinks.map((ql) => (
                  <button
                    key={ql.label}
                    type="button"
                    onClick={() => handleLinkClick(ql)}
                    className="w-full p-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/35 text-left transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon name={ql.icon} className="text-primary-ink text-[15px] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-on-surface truncate">{ql.label}</div>
                        <div className="text-[10px] text-on-surface-variant truncate">{ql.desc}</div>
                      </div>
                    </div>
                    <Icon name="arrow_forward" className="text-[14px] text-on-surface-variant shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* INTERACTIVE VISUAL SITEMAP FOR ALL ROLES & USERS */}
      {sectionView !== 'guide' && (
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-5 sm:p-7 shadow-xs space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary-ink">
                Interactive Role-Mapped Directory
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-on-surface mt-0.5">
                Complete Visual Sitemap — Every Screen &amp; URL Organized Clearly
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Tap any node below to jump straight to that screen, city guide, activity guide, or dashboard workspace.
              </p>
            </div>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/45 text-xs font-bold text-on-surface inline-flex items-center gap-1.5"
            >
              <Icon name="open_in_new" className="text-[14px]" />
              View XML Sitemap
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 text-xs">
            {/* Branch 1: Core Public & Community */}
            <div className="rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 p-4 space-y-2.5">
              <div className="font-extrabold text-sm text-primary-ink flex items-center gap-1.5">
                <Icon name="explore" className="text-[16px]" />
                <span>1. Public &amp; Discovery</span>
              </div>
              <div className="space-y-1.5">
                {[
                  { label: 'Home & Mood Planner', path: '/', route: 'home' as AppRoute },
                  { label: 'Explore Girlfriend / Boyfriend', path: '/companions', route: 'explore' as AppRoute },
                  { label: 'LGBTQ+ Safe Circle', path: '/lgbtq', route: 'lgbtq' as AppRoute },
                  { label: 'Safe Public Venues Map', path: '/venues', route: 'venues' as AppRoute },
                  { label: 'Become a Companion Host', path: '/become-a-companion', route: 'onboarding' as AppRoute },
                  { label: 'INR Membership Plans', path: '/pricing', route: 'pricing' as AppRoute },
                  { label: 'How Sathi Works & Safety', path: '/how-it-works', route: 'how-it-works' as AppRoute },
                  { label: 'About SathiSarthi Charter', path: '/about', route: 'about' as AppRoute },
                ].map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => onNavigate?.(item.route)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/30 flex items-center justify-between gap-2 text-left transition-colors"
                  >
                    <span className="font-bold text-on-surface truncate">{item.label}</span>
                    <code className="font-mono text-[10px] text-tertiary-ink shrink-0">{item.path}</code>
                  </button>
                ))}
              </div>
            </div>

            {/* Branch 2: Cities & Hangout Guides */}
            <div className="rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 p-4 space-y-2.5">
              <div className="font-extrabold text-sm text-tertiary-ink flex items-center gap-1.5">
                <Icon name="location_city" className="text-[16px]" />
                <span>2. City &amp; Vibe Hubs</span>
              </div>
              <div className="space-y-1.5">
                {CITY_SEO_GUIDES.map((g) => (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => onSelectCityPage?.(g.city)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/30 flex items-center justify-between gap-2 text-left transition-colors"
                  >
                    <span className="font-bold text-on-surface truncate">{g.city} Guide</span>
                    <code className="font-mono text-[10px] text-outline shrink-0">/cities/{g.slug}</code>
                  </button>
                ))}
                {ACTIVITY_SEO_GUIDES.slice(0, 4).map((a) => (
                  <button
                    key={a.slug}
                    type="button"
                    onClick={() => onSelectActivityPage?.(a.slug)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/30 flex items-center justify-between gap-2 text-left transition-colors"
                  >
                    <span className="font-bold text-on-surface truncate">{a.title}</span>
                    <code className="font-mono text-[10px] text-outline shrink-0">/activities/{a.slug}</code>
                  </button>
                ))}
              </div>
            </div>

            {/* Branch 3: Member & Companion Workspaces */}
            <div className="rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 p-4 space-y-2.5">
              <div className="font-extrabold text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <Icon name="radar" className="text-[16px]" />
                <span>3. Member &amp; Host Panels</span>
              </div>
              <div className="space-y-1.5">
                {[
                  { label: 'Live Meetup & GPS Hub', tab: 'live-meetups' as OperationsSubTab, tag: 'All Signed-In' },
                  { label: 'My Profile & Pics Studio', tab: 'profile' as OperationsSubTab, tag: 'Member' },
                  { label: 'Saved Companion Profiles', tab: 'saved-profiles' as OperationsSubTab, tag: 'Shortlist' },
                  { label: 'Companion Host Studio', tab: 'companion-dashboard' as OperationsSubTab, tag: 'Host Role' },
                  { label: 'Moderated Safety Chat', tab: 'safety-chat' as OperationsSubTab, tag: 'Masked' },
                  { label: 'Trust, 3D KYC & DPDP', tab: 'verification' as OperationsSubTab, tag: 'KYC' },
                  { label: 'Alerts & WhatsApp Prefs', tab: 'notifications' as OperationsSubTab, tag: 'WhatsApp' },
                  { label: 'Role Guide & Diagram Hub', tab: 'guide' as OperationsSubTab, tag: 'Help' },
                ].map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => {
                      if (onJumpOpsTab) onJumpOpsTab(item.tab);
                      else onNavigate?.('operations', item.tab);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/30 flex items-center justify-between gap-2 text-left transition-colors"
                  >
                    <span className="font-bold text-on-surface truncate">{item.label}</span>
                    <span className="px-1.5 py-0.5 rounded bg-surface-container text-[9px] font-extrabold text-on-surface-variant shrink-0">
                      {item.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Branch 4: Trust, Legal, Journal & Ops */}
            <div className="rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 p-4 space-y-2.5">
              <div className="font-extrabold text-sm text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Icon name="policy" className="text-[16px]" />
                <span>4. Journal, Safety &amp; Legal</span>
              </div>
              <div className="space-y-1.5">
                {[
                  { label: 'Safety & Grievance Desk', path: '/safety', action: () => onNavigate?.('safety-support') },
                  { label: 'Quick Answers & FAQ', path: '/faq', action: () => onNavigate?.('faq') },
                  { label: 'Culture & Anime vs Real Blog', path: '/blog', action: () => onSelectBlog?.() },
                  { label: 'DPDP Delete Account', path: '/delete-account', action: () => onNavigate?.('delete-account') },
                  { label: 'Terms & Conditions', path: '/terms', action: () => onSelectLegal?.('terms') },
                  { label: 'Privacy Policy (DPDP)', path: '/privacy', action: () => onSelectLegal?.('privacy') },
                  { label: 'Cancellation & Refunds', path: '/cancellation-refund-policy', action: () => onSelectLegal?.('cancellation-refund-policy') },
                  { label: 'Platform Disclaimer', path: '/disclaimer', action: () => onSelectLegal?.('disclaimer') },
                  { label: 'Community Guidelines', path: '/community-guidelines', action: () => onSelectLegal?.('community-guidelines') },
                  { label: 'Contact & Grievance Desk', path: '/contact', action: () => onSelectLegal?.('contact') },
                  { label: 'Companion / Host Terms', path: '/companion-terms', action: () => onSelectLegal?.('companion-terms') },
                ].map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={item.action}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/30 flex items-center justify-between gap-2 text-left transition-colors"
                  >
                    <span className="font-bold text-on-surface truncate">{item.label}</span>
                    <code className="font-mono text-[10px] text-outline shrink-0">{item.path}</code>
                  </button>
                ))}

                {BLOG_ARTICLES.slice(3, 5).map((art) => (
                  <button
                    key={art.slug}
                    type="button"
                    onClick={() => onSelectBlog?.(art)}
                    className="w-full px-3 py-2 rounded-xl bg-primary-fixed/35 hover:bg-primary-fixed/60 border border-primary/25 flex items-center justify-between gap-2 text-left transition-colors"
                  >
                    <span className="font-bold text-primary-ink truncate">{art.title}</span>
                    <Icon name="arrow_forward" className="text-[13px] text-primary-ink shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Operator-only Sitemap Strip (Only visible inside Operator Console) */}
          {includeOperatorDocs && onJumpAdminTab && (
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-primary-ink flex items-center gap-1.5">
                  <Icon name="admin_panel_settings" className="text-[15px]" />
                  <span>Operator Control Center Sitemap ({activeRole === 'admin' ? 'Owner Full Scope' : 'Moderator Scope'})</span>
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  1-click switch to any admin module
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {[
                  { tab: 'analytics' as AdminSubTab, label: 'Analytics Hub', ownerOnly: false },
                  { tab: 'moderation' as AdminSubTab, label: 'Approvals', ownerOnly: false },
                  { tab: 'users' as AdminSubTab, label: 'Users & KYC', ownerOnly: false },
                  { tab: 'companions' as AdminSubTab, label: 'Profiles Studio', ownerOnly: false },
                  { tab: 'bookings' as AdminSubTab, label: 'Bookings Ledger', ownerOnly: false },
                  { tab: 'payments' as AdminSubTab, label: 'Payment QR', ownerOnly: true },
                  { tab: 'map' as AdminSubTab, label: 'Map Control', ownerOnly: true },
                  { tab: 'popups' as AdminSubTab, label: 'Custom Popups', ownerOnly: false },
                  { tab: 'plans' as AdminSubTab, label: 'Pricing Plans', ownerOnly: true },
                  { tab: 'notifications' as AdminSubTab, label: 'WhatsApp & Push', ownerOnly: true },
                  { tab: 'reports' as AdminSubTab, label: 'Reports & Tickets', ownerOnly: false },
                  { tab: 'audit' as AdminSubTab, label: 'Audit Logs', ownerOnly: false },
                ]
                  .filter((item) => !item.ownerOnly || activeRole === 'admin')
                  .map((item) => (
                    <button
                      key={item.tab}
                      type="button"
                      onClick={() => onJumpAdminTab(item.tab)}
                      className="px-3 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/35 text-xs font-bold text-on-surface text-left transition-colors flex items-center justify-between gap-1"
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="text-primary-ink">→</span>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
