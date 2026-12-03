import React, { useEffect, useState } from 'react';
import { setAuthToken, sathiApi } from '../../api/client';
import {
  AdminAuditLog,
  AdminSubTab,
  AdminUserRecord,
  AppRoute,
  Companion,
  OperationsSubTab,
  PaymentOrderRecord,
  RefundRecord,
  RuntimeHealthDiagnostics,
  SubscriptionPlan,
  SupportTicketRecord,
  UserReportRecord,
  UserSession,
} from '../../types/sathi';
import { getSemanticStatusStyle } from '../../utils/statusIndicators';
import { Icon } from '../common/Icon';
import { BrandLogo, SathiInlineLoader } from '../common/BrandLogo';
import { PasswordInput } from '../common/PasswordInput';
import { AdminCompanionsPanel } from './AdminCompanionsPanel';
import { AdminAnalyticsPanel } from './AdminAnalyticsPanel';
import { AdminMapPanel } from './AdminMapPanel';
import { AdminNotificationsPanel } from './AdminNotificationsPanel';
import { AdminPaymentsPanel } from './AdminPaymentsPanel';
import { AdminPlansPanel } from './AdminPlansPanel';
import { AdminPopupsPanel } from './AdminPopupsPanel';
import { AdminUsersPanel } from './AdminUsersPanel';
import { RoleGuideAndSitemap } from '../docs/RoleGuideAndSitemap';

interface AdminDashboardProps {
  userSession: UserSession;
  gateUnlocked?: boolean;
  onReturnHome?: () => void;
  onNavigate?: (route: AppRoute, opsTab?: OperationsSubTab) => void;
  onAdminAuthenticated: (session: UserSession) => void;
  onSignOut: () => Promise<void> | void;
  onModerationUpdated: () => void;
  onConfigUpdated?: () => Promise<void> | void;
  onPlansUpdated?: () => Promise<void> | void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  userSession,
  gateUnlocked = false,
  onReturnHome,
  onNavigate,
  onAdminAuthenticated,
  onSignOut,
  onModerationUpdated,
  onConfigUpdated,
  onPlansUpdated,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<AdminSubTab>('analytics');
  const [adminStatus, setAdminStatus] = useState<'loading' | 'unclaimed' | 'claimed' | 'error'>('loading');
  const [adminStatusError, setAdminStatusError] = useState('');
  const [useExistingLogin, setUseExistingLogin] = useState(false);
  const [claimEmail, setClaimEmail] = useState('admin@sathisarthi.com');
  const [claimPassword, setClaimPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('admin@sathisarthi.com');
  const [loginPasscode, setLoginPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [metrics, setMetrics] = useState<{
    totalUsers: number;
    customersCount?: number;
    approvedCompanions: number;
    pendingCompanions: number;
    totalBookings: number;
    pendingPayments?: number;
    capturedRevenueInr?: number;
    refundCount?: number;
    openReports?: number;
    openTickets: number;
  }>({
    totalUsers: 0,
    approvedCompanions: 0,
    pendingCompanions: 0,
    totalBookings: 0,
    openTickets: 0,
  });
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [bookings, setBookings] = useState<Record<string, unknown>[]>([]);
  const [paymentOrders, setPaymentOrders] = useState<PaymentOrderRecord[]>([]);
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);
  const [reports, setReports] = useState<UserReportRecord[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [healthDiag, setHealthDiag] = useState<RuntimeHealthDiagnostics | null>(null);
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [reasonNote, setReasonNote] = useState('Verified profile meets SathiSarthi platonic & public-venue standards.');
  const [busyActionId, setBusyActionId] = useState<string | null>(null);

  const isAdmin = userSession.role === 'admin' || userSession.role === 'moderator';
  const isStrictAdmin = userSession.role === 'admin';

  const loadAdminOverview = async () => {
    try {
      const [data, plansRes, diagRes] = await Promise.all([
        sathiApi.getAdminOverview(),
        sathiApi.getAdminPlans().catch(() => ({ plans: [] as SubscriptionPlan[] })),
        sathiApi.getHealthDiagnostics().catch(() => null),
      ]);
      setMetrics(data.metrics);
      setUsers(data.users || []);
      setBookings(data.bookings || []);
      setPaymentOrders(data.paymentOrders || []);
      setRefunds(data.refunds || []);
      setReports(data.reports || []);
      setCompanions(data.companions);
      setTickets(data.tickets);
      setAuditLogs(data.auditLogs);
      if (plansRes?.plans) setPlans(plansRes.plans);
      if (diagRes) setHealthDiag(diagRes);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load admin metrics.', 'terracotta');
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminOverview();
      return;
    }
    if (!gateUnlocked) return;
    sathiApi
      .getAdminStatus()
      .then((res) => {
        setAdminStatusError('');
        setAdminStatus(res.adminConfigured ? 'claimed' : 'unclaimed');
      })
      .catch((err) => {
        setAdminStatusError(
          err instanceof Error
            ? err.message
            : 'Unable to check server admin status. Verify Supabase & Vercel environment configuration.'
        );
        setAdminStatus('error');
      });
  }, [isAdmin, gateUnlocked]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await sathiApi.claimAdmin(claimEmail, claimPassword);
      setAuthToken(res.session.token);
      onAdminAuthenticated(res.session);
      onToast('Admin password claimed securely in server database.', 'teal');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Claim failed.');
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await sathiApi.loginAdmin(loginPasscode, loginEmail.trim() || undefined);
      setAuthToken(res.session.token);
      onAdminAuthenticated(res.session);
      onToast('Signed in to Trust & Moderation Control Center.', 'teal');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid passcode or admin password.');
    }
  };

  const handleModerate = async (
    id: string,
    status: 'approved' | 'changes_requested' | 'suspended'
  ) => {
    try {
      await sathiApi.moderateCompanion(id, status, reasonNote || `Status updated to ${status}`);
      await loadAdminOverview();
      onModerationUpdated();
      onToast(`Companion listing ${status.replace('_', ' ')} & logged to audit trail.`, 'teal');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Moderation failed.', 'terracotta');
    }
  };

  if (!isAdmin) {
    if (!gateUnlocked) {
      return (
        <div className="max-w-lg mx-auto px-4 pt-16 pb-28 text-center">
          <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-8 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-surface-container-low mx-auto flex items-center justify-center text-on-surface-variant">
              <Icon name="explore_off" className="text-[26px]" />
            </div>
            <h1 className="text-xl font-extrabold text-on-surface">
              404 — Page Not Found
            </h1>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              The page you requested does not exist or has moved. Continue exploring verified
              platonic meetups across Sathi.
            </p>
            <button
              type="button"
              onClick={() => onReturnHome?.()}
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold"
            >
              Return to Home
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-md mx-auto px-4 pt-10 pb-24">
        <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-7 shadow-md space-y-5">
          <div className="flex items-center gap-3 text-primary-ink">
            <BrandLogo size="sm" />
            <div>
              <h1 className="text-lg font-extrabold text-on-surface">
                Trust & Moderation Control Center
              </h1>
              <p className="text-[11px] text-on-surface-variant">
                Role-protected admin access with immutable audit logging
              </p>
            </div>
          </div>

          {adminStatus === 'loading' ? (
            <SathiInlineLoader label="Checking server admin configuration..." compact />
          ) : adminStatus === 'error' ? (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-error-container text-on-error-container text-xs font-bold leading-relaxed">
                <strong>Backend Configuration / Server Error:</strong> {adminStatusError}
              </div>
              <button
                type="button"
                onClick={() => {
                  setAdminStatus('loading');
                  setAdminStatusError('');
                  sathiApi
                    .getAdminStatus()
                    .then((res) => setAdminStatus(res.adminConfigured ? 'claimed' : 'unclaimed'))
                    .catch((err) => {
                      setAdminStatusError(err instanceof Error ? err.message : 'Unable to reach API.');
                      setAdminStatus('error');
                    });
                }}
                className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold"
              >
                Retry Server Connection Check
              </button>
            </div>
          ) : adminStatus === 'unclaimed' && !useExistingLogin ? (
            <form onSubmit={handleClaim} className="space-y-3.5">
              <div className="p-3 rounded-2xl bg-tertiary-fixed/40 text-on-tertiary-fixed text-xs leading-relaxed">
                <strong>First-Run Admin Setup:</strong> No `ADMIN_PASSCODE` secret is
                configured yet. Claim your workspace administrator password below (hashed on
                the server with `scrypt`).
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={claimEmail}
                  onChange={(e) => setClaimEmail(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Choose Admin Password (min 8 chars)
                </label>
                <PasswordInput
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={claimPassword}
                  onChange={(e) => setClaimPassword(e.target.value)}
                  placeholder="Enter strong admin password"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                />
              </div>
              {authError && (
                <div className="p-2.5 rounded-xl bg-error-container text-on-error-container text-xs font-bold">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary text-white text-xs font-extrabold"
              >
                Claim Admin Workspace Access
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setUseExistingLogin(true);
                }}
                className="w-full text-center text-[11px] font-bold text-primary-ink hover:underline pt-1"
              >
                Already promoted an account via SQL (`role = &apos;admin&apos;`)? Sign in instead
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Admin Email (Optional if using Passcode)
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@sathisarthi.com"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Enter Admin Password / Passcode
                </label>
                <PasswordInput
                  required
                  autoComplete="current-password"
                  value={loginPasscode}
                  onChange={(e) => setLoginPasscode(e.target.value)}
                  placeholder="Enter admin passcode or account password"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                />
              </div>
              {authError && (
                <div className="p-2.5 rounded-xl bg-error-container text-on-error-container text-xs font-bold">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary text-white text-xs font-extrabold"
              >
                Unlock Admin Control Center
              </button>
              {adminStatus === 'unclaimed' && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setUseExistingLogin(false);
                  }}
                  className="w-full text-center text-[11px] font-bold text-on-surface-variant hover:text-primary-ink pt-1"
                >
                  ← Back to First-Run Admin Setup
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-6">
      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo size="md" />
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
                <Icon name="shield_lock" filled className="text-[14px] text-emerald-600 dark:text-emerald-400" />
                <span>Admin RBAC Active · {userSession.role.toUpperCase()} · {userSession.email}</span>
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface">
                SathiSarthi Platform Operations &amp; Moderation Center
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSignOut()}
            className="px-4 py-2.5 rounded-xl bg-error-container/80 text-on-error-container text-xs font-extrabold hover:bg-error-container transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Icon name="logout" className="text-[16px]" />
            Sign Out
          </button>
        </div>

        <div className="flex sm:flex-wrap items-center gap-1.5 bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/30 overflow-x-auto no-scrollbar">
          {[
            { id: 'analytics' as AdminSubTab, label: 'Analytics & Hub', icon: 'trending_up', iconClass: 'text-primary-ink', ownerOnly: false },
            { id: 'moderation' as AdminSubTab, label: 'Approvals', icon: 'check_circle', iconClass: 'text-emerald-600 dark:text-emerald-400', ownerOnly: false },
            { id: 'users' as AdminSubTab, label: 'Users & Visitors', icon: 'users', iconClass: 'text-primary-ink', ownerOnly: false },
            { id: 'companions' as AdminSubTab, label: 'Profiles Studio', icon: 'sparkles', iconClass: 'text-amber-600 dark:text-amber-400', ownerOnly: false },
            { id: 'bookings' as AdminSubTab, label: isStrictAdmin ? 'Bookings & Payments' : 'Bookings Ledger', icon: 'calendar_today', iconClass: 'text-tertiary-ink', ownerOnly: false },
            { id: 'payments' as AdminSubTab, label: 'Payment QR', icon: 'qr_code_2', iconClass: 'text-sky-600 dark:text-sky-400', ownerOnly: true },
            { id: 'map' as AdminSubTab, label: 'Map Control', icon: 'map', iconClass: 'text-tertiary-ink', ownerOnly: true },
            { id: 'popups' as AdminSubTab, label: 'Custom Popups', icon: 'campaign', iconClass: 'text-rose-600 dark:text-rose-400', ownerOnly: false },
            { id: 'plans' as AdminSubTab, label: 'Pricing Plans', icon: 'gem', iconClass: 'text-amber-600 dark:text-amber-400', ownerOnly: true },
            { id: 'notifications' as AdminSubTab, label: 'Notifications & WA', icon: 'notifications_active', iconClass: 'text-emerald-600 dark:text-emerald-400', ownerOnly: true },
            { id: 'reports' as AdminSubTab, label: 'Reports & Tickets', icon: 'flag', iconClass: 'text-error-ink', ownerOnly: false },
            { id: 'audit' as AdminSubTab, label: 'Audit Logs', icon: 'scroll', iconClass: 'text-on-surface-variant', ownerOnly: false },
            { id: 'docs' as AdminSubTab, label: 'Docs & Sitemap', icon: 'menu_book', iconClass: 'text-primary-ink', ownerOnly: false },
          ]
            .filter((tab) => !tab.ownerOnly || isStrictAdmin)
            .map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`admin-tab-${tab.id}`}
                onClick={() => setSubTab(tab.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <Icon name={tab.icon} className={`text-[14px] ${active ? 'text-white' : tab.iconClass}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3.5">
        {[
          { label: 'Total Users', value: metrics.totalUsers, tone: 'border-l-primary', icon: 'users', iconClass: 'text-primary-ink' },
          { label: 'Customers', value: metrics.customersCount ?? metrics.totalUsers, tone: 'border-l-secondary', icon: 'explore', iconClass: 'text-secondary' },
          { label: 'Approved Hosts', value: metrics.approvedCompanions, tone: 'border-l-emerald-600', icon: 'check_circle', iconClass: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Pending Review', value: metrics.pendingCompanions, tone: 'border-l-amber-500', icon: 'hourglass_top', iconClass: 'text-amber-600 dark:text-amber-400' },
          { label: 'Bookings', value: metrics.totalBookings, tone: 'border-l-tertiary', icon: 'calendar_today', iconClass: 'text-tertiary-ink' },
          { label: 'Pending UPI', value: metrics.pendingPayments ?? 0, tone: 'border-l-amber-600', icon: 'credit_card', iconClass: 'text-amber-600 dark:text-amber-400' },
          { label: 'Captured INR', value: `₹${(metrics.capturedRevenueInr ?? 0).toLocaleString('en-IN')}`, tone: 'border-l-emerald-700', icon: 'payments', iconClass: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Open Safety', value: (metrics.openReports ?? 0) + metrics.openTickets, tone: 'border-l-error', icon: 'flag', iconClass: 'text-error-ink' },
        ].map((m) => (
          <div
            key={m.label}
            className={`bg-surface-container-lowest rounded-2xl border border-outline-variant/40 border-l-4 ${m.tone} p-4 shadow-xs`}
          >
            <div className="text-[11px] font-bold text-on-surface-variant flex items-center gap-1.5 truncate">
              <Icon name={m.icon} className={`text-[14px] shrink-0 ${m.iconClass}`} />
              <span className="truncate">{m.label}</span>
            </div>
            <div className="text-xl font-extrabold text-on-surface tabular-nums mt-1.5">
              {m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Live Database & Supabase Diagnostics Strip */}
      {healthDiag && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 ${
            healthDiag.database === 'supabase-postgres' && healthDiag.schema0002Ready
              ? 'bg-tertiary-fixed/30 border-tertiary/30 text-on-surface'
              : healthDiag.database === 'sqlite-local' && !healthDiag.secretKeyLooksPublishable
                ? 'bg-surface-container-low border-outline-variant/40 text-on-surface'
                : 'bg-secondary-fixed/50 border-secondary/30 text-on-secondary-fixed'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Icon name="database" className="text-[18px] text-tertiary" />
            <span>
              <strong>Active Storage:</strong>{' '}
              <code className="font-mono font-bold">{healthDiag.database}</code>
            </span>
            <span>•</span>
            <span>
              Supabase URL:{' '}
              <strong>{healthDiag.supabaseUrlConfigured ? 'Set' : 'Not set'}</strong>
            </span>
            <span>•</span>
            <span>
              Server Secret Key:{' '}
              <strong>
                {healthDiag.secretKeyLooksPublishable
                  ? 'Publishable Key (Needs Secret Key)'
                  : healthDiag.secretKeyConfigured
                    ? 'Configured'
                    : 'Not set'}
              </strong>
            </span>
            <span>•</span>
            <span>
              Schema Ready:{' '}
              <strong>
                {healthDiag.schema0002Ready
                  ? healthDiag.database === 'supabase-postgres' && healthDiag.schema0005Ready === false
                    ? '0002 OK (Run 0005 SQL)'
                    : 'All Migrations Ready'
                  : 'Pending / SQLite fallback'}
              </strong>
            </span>
          </div>
          <span className="text-[11px] font-semibold opacity-90">
            {healthDiag.supabaseDiagnostic}
          </span>
        </div>
      )}

      {healthDiag && healthDiag.legalIdentityConfigured === false && (
        <div
          data-testid="admin-legal-identity-warning"
          className="rounded-2xl border border-amber-400/50 bg-amber-50/90 dark:bg-amber-950/35 px-4 py-3 text-xs text-amber-950 dark:text-amber-100 space-y-1.5"
        >
          <div className="flex items-center gap-2 font-extrabold">
            <Icon name="policy" className="text-[17px] text-amber-700 dark:text-amber-300" />
            <span>
              Legal &amp; Business Identity Configuration Incomplete ({healthDiag.missingLegalFields?.length || 0} fields missing)
            </span>
          </div>
          <p className="text-[11px] leading-relaxed opacity-90">
            Set the following environment variables in Vercel / <code className="font-mono font-bold">.env</code> before commercial launch so Terms, Privacy, Refund, and Contact pages display verified operator details instead of pending-configuration notices:{' '}
            <code className="font-mono font-bold">
              {(healthDiag.missingLegalFields || []).join(', ')}
            </code>
          </p>
        </div>
      )}

      {subTab === 'analytics' && (
        <AdminAnalyticsPanel
          role={userSession.role}
          users={users}
          companions={companions}
          bookings={bookings}
          paymentOrders={paymentOrders}
          refunds={refunds}
          reports={reports}
          tickets={tickets}
          plans={plans}
          onJumpTab={setSubTab}
          onRefresh={loadAdminOverview}
        />
      )}

      {subTab === 'users' && (
        <AdminUsersPanel
          users={users}
          plans={plans}
          currentUserId={userSession.id}
          canManageRoles={isStrictAdmin}
          onUsersUpdated={loadAdminOverview}
          onToast={onToast}
        />
      )}

      {subTab === 'bookings' && (
        <div className="space-y-6">
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-on-surface">
                  Payment Orders &amp; Manual UPI Verification ({paymentOrders.length})
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Approve or reject Manual UPI references and trigger Razorpay / escrow refunds.
                  {!isStrictAdmin && ' (Read-only for moderator role)'}
                </p>
              </div>
              <button
                type="button"
                onClick={loadAdminOverview}
                className="px-3 py-1.5 rounded-xl bg-surface-container-low text-xs font-bold"
              >
                Refresh
              </button>
            </div>
            {paymentOrders.length === 0 ? (
              <p className="text-xs text-on-surface-variant">No payment orders recorded yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto sathi-scrollbar">
                {paymentOrders.map((po) => (
                  <div
                    key={po.orderId}
                    className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/35 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-on-surface tabular-nums">
                          {po.orderId} • ₹{po.amountInr.toLocaleString('en-IN')}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold uppercase inline-flex items-center gap-1 ${
                            getSemanticStatusStyle(po.status).badgeClass
                          }`}
                        >
                          <span aria-hidden="true">{getSemanticStatusStyle(po.status).emoji}</span>
                          <span>{po.status.replace(/_/g, ' ')}</span>
                        </span>
                        <span className="text-[10px] font-bold uppercase text-outline">
                          {po.provider} · {po.productType}
                        </span>
                      </div>
                      <div className="text-[11px] text-on-surface-variant">
                        {po.planKey ? `Plan: ${po.planKey} • ` : ''}
                        {po.bookingId ? `Booking: ${po.bookingId}` : ''}
                        {po.upiRef ? ` • UTR: ${po.upiRef}` : ''}
                        {po.providerOrderId ? ` • Gateway Order: ${po.providerOrderId}` : ''}
                      </div>
                      {po.receiptUrl && (
                        <a
                          href={po.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-[11px] font-bold text-primary-ink underline"
                        >
                          View Uploaded UPI Receipt ↗
                        </a>
                      )}
                    </div>
                    {isStrictAdmin && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {po.status === 'pending_verification' && (
                          <>
                            <button
                              type="button"
                              disabled={busyActionId === po.orderId}
                              onClick={async () => {
                                setBusyActionId(po.orderId);
                                try {
                                  await sathiApi.decideAdminPayment(po.orderId, 'captured', 'Verified UTR in bank ledger');
                                  onToast(`Order ${po.orderId} approved and captured.`, 'teal');
                                  await loadAdminOverview();
                                } catch (err) {
                                  onToast(err instanceof Error ? err.message : 'Approval failed.', 'terracotta');
                                } finally {
                                  setBusyActionId(null);
                                }
                              }}
                              className="px-3 py-1.5 rounded-xl bg-tertiary text-white font-bold"
                            >
                              Approve Payment
                            </button>
                            <button
                              type="button"
                              disabled={busyActionId === po.orderId}
                              onClick={async () => {
                                setBusyActionId(po.orderId);
                                try {
                                  await sathiApi.decideAdminPayment(po.orderId, 'failed', 'UTR mismatch / not received');
                                  onToast(`Order ${po.orderId} rejected.`, 'teal');
                                  await loadAdminOverview();
                                } catch (err) {
                                  onToast(err instanceof Error ? err.message : 'Reject failed.', 'terracotta');
                                } finally {
                                  setBusyActionId(null);
                                }
                              }}
                              className="px-3 py-1.5 rounded-xl bg-error-container text-on-error-container font-bold"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {po.status === 'captured' && (
                          <button
                            type="button"
                            disabled={busyActionId === po.orderId}
                            onClick={async () => {
                              setBusyActionId(po.orderId);
                              try {
                                await sathiApi.refundAdminPayment(po.orderId, 'Admin escrow / policy refund');
                                onToast(`Refund processed for ${po.orderId}.`, 'teal');
                                await loadAdminOverview();
                              } catch (err) {
                                onToast(err instanceof Error ? err.message : 'Refund failed.', 'terracotta');
                              } finally {
                                setBusyActionId(null);
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl bg-surface-container border border-error/40 text-error-ink font-bold"
                          >
                            Issue Refund
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {refunds.length > 0 && (
              <div className="pt-3 border-t border-outline-variant/30 space-y-2">
                <div className="text-xs font-extrabold text-on-surface">
                  Recent Refund Ledger ({refunds.length})
                </div>
                {refunds.slice(0, 10).map((rf) => (
                  <div
                    key={rf.id}
                    className="p-2.5 rounded-xl bg-surface-container-low/60 text-[11px] flex flex-wrap justify-between gap-2"
                  >
                    <span>
                      <strong>{rf.id}</strong> (Order {rf.orderId}) • ₹{rf.amountInr} • {rf.reason}
                    </span>
                    <span className="font-bold uppercase text-tertiary-ink">{rf.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-on-surface">
                  Platform Bookings &amp; Escrow Ledger ({bookings.length})
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Live view of all customer meetups saved in the database.
                </p>
              </div>
            </div>
            {bookings.length === 0 ? (
              <p className="text-xs text-on-surface-variant">No bookings persisted yet.</p>
            ) : (
              <div className="space-y-2.5">
                {bookings.map((b) => {
                  const amount = Number(b.escrow_amount_inr ?? b.escrow_amount ?? 0);
                  return (
                    <div
                      key={String(b.id)}
                      className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="font-extrabold text-on-surface">
                          {String(b.id)} • {String(b.activity_title || 'Platonic Meetup')}
                        </div>
                        <div className="text-on-surface-variant">
                          Customer: <strong>{String(b.customer_id || 'Unknown')}</strong> → Companion:{' '}
                          <strong>{String(b.companion_name || b.companion_id)}</strong> • Venue:{' '}
                          <strong>{String(b.venue_name || 'Verified Public Venue')}</strong>
                        </div>
                        <div className="text-on-surface-variant">
                          Slot: {String(b.date_label || '')} {String(b.start_time || '')} (
                          {String(b.duration_hours || 2)}h) • Escrow:{' '}
                          <strong className="tabular-nums">₹{amount}</strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-primary/15 text-primary-ink font-extrabold uppercase text-[10px]">
                          {String(b.status || 'upcoming')}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-bold text-[10px]">
                          {String(b.payment_status || 'escrowed')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {subTab === 'moderation' && (
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-on-surface">
              Companion Profile Moderation Queue
            </h2>
            <input
              type="text"
              value={reasonNote}
              onChange={(e) => setReasonNote(e.target.value)}
              placeholder="Moderation reason note for audit trail..."
              className="md:w-96 rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-3">
            {companions.map((comp) => (
              <div
                key={comp.id}
                className="p-4 rounded-2xl bg-surface-container-low/60 border border-outline-variant/35 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-on-surface">
                      {comp.name} ({comp.city})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        comp.status === 'approved'
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : comp.status === 'pending_review'
                            ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/75 dark:text-amber-200 dark:border dark:border-amber-700/40'
                            : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {comp.status.replace('_', ' ')}
                    </span>
                    {comp.isDemo && (
                      <span className="px-2 py-0.5 rounded bg-surface-container text-[10px] font-bold">
                        Demo Seed
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    {comp.tagline} • ₹{comp.hourlyRate}/hr
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleModerate(comp.id, 'approved')}
                    className="px-3 py-1.5 rounded-xl bg-tertiary text-white text-xs font-bold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModerate(comp.id, 'changes_requested')}
                    className="px-3 py-1.5 rounded-xl bg-surface-container text-on-surface text-xs font-bold"
                  >
                    Request Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModerate(comp.id, 'suspended')}
                    className="px-3 py-1.5 rounded-xl bg-error-container text-on-error-container text-xs font-bold"
                  >
                    Suspend
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {subTab === 'reports' && (
        <div className="space-y-6">
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-on-surface">
              Safety &amp; Member Moderation Reports ({reports.length})
            </h2>
            {reports.length === 0 ? (
              <p className="text-xs text-on-surface-variant">No member safety reports filed yet.</p>
            ) : (
              <div className="space-y-3">
                {reports.map((rp) => (
                  <div
                    key={rp.id}
                    className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 flex flex-wrap items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="font-extrabold text-on-surface flex items-center gap-2 flex-wrap">
                        <span>{rp.id} • {rp.reason}</span>
                        <span className="px-2 py-0.5 rounded bg-surface-container text-[10px] uppercase">
                          {rp.status}
                        </span>
                      </div>
                      <p className="text-on-surface-variant">
                        Reporter: {rp.reporterUserId}
                        {rp.targetUserId ? ` • Target User: ${rp.targetUserId}` : ''}
                        {rp.targetCompanionId ? ` • Companion: ${rp.targetCompanionId}` : ''}
                        {` • Scope: ${rp.targetType}`}
                      </p>
                      {rp.details && <p className="text-on-surface">{rp.details}</p>}
                    </div>
                    {rp.status !== 'resolved' && rp.status !== 'dismissed' && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busyActionId === rp.id}
                          onClick={async () => {
                            setBusyActionId(rp.id);
                            try {
                              await sathiApi.decideAdminReport(
                                rp.id,
                                'resolved',
                                'Reviewed & resolved by Trust Desk',
                                false
                              );
                              onToast(`Report ${rp.id} marked resolved.`, 'teal');
                              await loadAdminOverview();
                            } catch (err) {
                              onToast(err instanceof Error ? err.message : 'Action failed.', 'terracotta');
                            } finally {
                              setBusyActionId(null);
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-tertiary text-white font-bold"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          disabled={busyActionId === rp.id}
                          onClick={async () => {
                            setBusyActionId(rp.id);
                            try {
                              await sathiApi.decideAdminReport(
                                rp.id,
                                'resolved',
                                'Target restricted/suspended following safety report',
                                true
                              );
                              onToast(`Report ${rp.id} resolved & target suspended/restricted.`, 'teal');
                              await loadAdminOverview();
                            } catch (err) {
                              onToast(err instanceof Error ? err.message : 'Action failed.', 'terracotta');
                            } finally {
                              setBusyActionId(null);
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-error text-white font-bold"
                        >
                          Suspend Target
                        </button>
                        <button
                          type="button"
                          disabled={busyActionId === rp.id}
                          onClick={async () => {
                            setBusyActionId(rp.id);
                            try {
                              await sathiApi.decideAdminReport(
                                rp.id,
                                'dismissed',
                                'Insufficient evidence / dismissed',
                                false
                              );
                              onToast(`Report ${rp.id} dismissed.`, 'teal');
                              await loadAdminOverview();
                            } catch (err) {
                              onToast(err instanceof Error ? err.message : 'Action failed.', 'terracotta');
                            } finally {
                              setBusyActionId(null);
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-surface-container text-on-surface font-bold"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-on-surface">
              Support Tickets ({tickets.length})
            </h2>
            {tickets.length === 0 ? (
              <p className="text-xs text-on-surface-variant">No support tickets filed yet.</p>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-on-surface">
                        {t.id} • {t.category} ({t.status})
                      </div>
                      <p className="text-xs text-on-surface-variant mt-0.5">{t.description}</p>
                    </div>
                    {t.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await sathiApi.resolveTicket(t.id);
                          await loadAdminOverview();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-tertiary text-white text-xs font-bold shrink-0"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {subTab === 'companions' && (
        <AdminCompanionsPanel
          companions={companions}
          onRefresh={async () => {
            await loadAdminOverview();
            onModerationUpdated();
          }}
          onToast={onToast}
        />
      )}

      {subTab === 'payments' && (
        <AdminPaymentsPanel
          onConfigSaved={async () => {
            await loadAdminOverview();
            await onConfigUpdated?.();
          }}
          onToast={onToast}
        />
      )}

      {subTab === 'map' && (
        <AdminMapPanel
          companions={companions}
          onConfigSaved={async () => {
            await loadAdminOverview();
            await onConfigUpdated?.();
          }}
          onToast={onToast}
        />
      )}

      {subTab === 'popups' && (
        <AdminPopupsPanel
          onPopupsUpdated={async () => {
            await loadAdminOverview();
            await onConfigUpdated?.();
          }}
          onToast={onToast}
        />
      )}

      {subTab === 'plans' && (
        <AdminPlansPanel
          onPlansUpdated={async () => {
            await loadAdminOverview();
            await onPlansUpdated?.();
          }}
          onToast={onToast}
        />
      )}

      {subTab === 'notifications' && (
        <AdminNotificationsPanel
          onConfigUpdated={async () => {
            await loadAdminOverview();
            await onConfigUpdated?.();
          }}
          onToast={onToast}
        />
      )}

      {subTab === 'audit' && (
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-3">
          <h2 className="text-base font-extrabold text-on-surface">
            Immutable Admin Audit Trail
          </h2>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-on-surface-variant">No audit actions logged yet.</p>
          ) : (
            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-surface-container-low text-xs flex flex-wrap justify-between gap-2"
                >
                  <span>
                    <strong>{log.actorName}</strong> → {log.action} ({log.targetType}:{' '}
                    {log.targetId}) — {log.reason}
                  </span>
                  <span className="text-outline tabular-nums">
                    {log.createdAt.slice(0, 19).replace('T', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {subTab === 'docs' && (
        <RoleGuideAndSitemap
          mode="embedded"
          activeRole={userSession.role}
          includeOperatorDocs={true}
          onNavigate={onNavigate}
          onJumpAdminTab={setSubTab}
        />
      )}
    </div>
  );
};
