import React, { useMemo } from 'react';
import { CITY_HUBS } from '../../data/sathiData';
import {
  AdminSubTab,
  AdminUserRecord,
  Companion,
  PaymentOrderRecord,
  RefundRecord,
  SubscriptionPlan,
  SupportTicketRecord,
  UserReportRecord,
  UserRole,
} from '../../types/sathi';
import { Icon } from '../common/Icon';

interface AdminAnalyticsPanelProps {
  role: UserRole;
  users: AdminUserRecord[];
  companions: Companion[];
  bookings: Record<string, unknown>[];
  paymentOrders: PaymentOrderRecord[];
  refunds: RefundRecord[];
  reports: UserReportRecord[];
  tickets: SupportTicketRecord[];
  plans: SubscriptionPlan[];
  onJumpTab: (tab: AdminSubTab) => void;
  onRefresh: () => Promise<void> | void;
}

export const AdminAnalyticsPanel: React.FC<AdminAnalyticsPanelProps> = ({
  role,
  users,
  companions,
  bookings,
  paymentOrders,
  refunds,
  reports,
  tickets,
  plans,
  onJumpTab,
  onRefresh,
}) => {
  const isOwner = role === 'admin';

  const stats = useMemo(() => {
    const activeUsers = users.filter((u) => !u.isDeleted);
    const customers = activeUsers.filter((u) => u.role === 'customer' && !u.isAnonymous).length;
    const visitors = activeUsers.filter((u) => u.isAnonymous).length;
    const companionUsers = activeUsers.filter((u) => u.role === 'companion').length;
    const moderators = activeUsers.filter((u) => u.role === 'moderator').length;
    const admins = activeUsers.filter((u) => u.role === 'admin').length;

    const kycVerified = activeUsers.filter((u) => u.kycStatus === 'KYC Verified').length;
    const kycPending = activeUsers.filter(
      (u) =>
        u.kycStatus === 'Pending' ||
        u.kycStatus === 'Under Review' ||
        u.kycStatus === 'Liveness Pending'
    ).length;
    const restricted = users.filter((u) => u.isDeleted || u.restrictedBooking).length;

    const approvedComps = companions.filter((c) => c.status === 'approved').length;
    const pendingComps = companions.filter((c) => c.status === 'pending_review').length;

    const liveBookings = bookings.filter((b) => String(b.status) === 'live').length;
    const upcomingBookings = bookings.filter(
      (b) => String(b.status) === 'upcoming' || String(b.status) === 'requested'
    ).length;
    const pastBookings = bookings.filter((b) => String(b.status) === 'past').length;
    const cancelledBookings = bookings.filter(
      (b) => String(b.status) === 'cancelled' || String(b.status) === 'declined'
    ).length;

    const capturedInr = paymentOrders
      .filter((o) => o.status === 'captured' || o.status === 'settled')
      .reduce((sum, o) => sum + o.amountInr, 0);
    const pendingOrders = paymentOrders.filter(
      (o) => o.status === 'pending_verification' || o.status === 'pending' || o.status === 'created'
    );
    const pendingInr = pendingOrders.reduce((sum, o) => sum + o.amountInr, 0);
    const refundedInr = refunds.reduce((sum, r) => sum + r.amountInr, 0);

    const openReports = reports.filter(
      (r) => r.status === 'open' || r.status === 'under_review'
    ).length;
    const openTickets = tickets.filter((t) => t.status !== 'resolved').length;

    const cityRows = CITY_HUBS.map((hub) => {
      const hubComps = companions.filter((c) => c.city === hub.id && c.status === 'approved').length;
      const hubUsers = activeUsers.filter((u) => u.city === hub.id).length;
      const hubBookings = bookings.filter((b) => {
        const compId = String(b.companion_id || '');
        const match = companions.find((c) => c.id === compId);
        return match?.city === hub.id;
      }).length;
      return { city: hub.label, companions: hubComps, users: hubUsers, bookings: hubBookings };
    });

    const maxCityLoad = Math.max(
      1,
      ...cityRows.map((c) => Math.max(c.companions, c.users, c.bookings))
    );

    return {
      totalActiveUsers: activeUsers.length,
      customers,
      visitors,
      companionUsers,
      moderators,
      admins,
      kycVerified,
      kycPending,
      restricted,
      approvedComps,
      pendingComps,
      liveBookings,
      upcomingBookings,
      pastBookings,
      cancelledBookings,
      capturedInr,
      pendingOrdersCount: pendingOrders.length,
      pendingInr,
      refundedInr,
      openReports,
      openTickets,
      cityRows,
      maxCityLoad,
    };
  }, [users, companions, bookings, paymentOrders, refunds, reports, tickets]);

  const pct = (part: number, total: number) =>
    total <= 0 ? 0 : Math.min(100, Math.round((part / total) * 100));

  return (
    <div className="space-y-6">
      {/* Executive Role Scope & Instant Queue Actions */}
      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-primary-ink">
              <Icon name={isOwner ? 'admin_panel_settings' : 'verified_user'} className="text-[15px]" />
              <span>
                {isOwner
                  ? 'Owner & Super Admin Workspace — Full Platform Control'
                  : 'Moderator Workspace — Trust, KYC & Safety Operations'}
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-on-surface">
              Executive Marketplace Analytics &amp; Priority Queues
            </h2>
            <p className="text-xs text-on-surface-variant max-w-2xl">
              {isOwner
                ? 'Live breakdown of users, city supply, KYC trust, bookings, and INR revenue with 1-click access to Map Service, Payment QR, Popups, and Pricing control.'
                : 'Clear operational overview of companion approvals, KYC queues, safety reports, and support tickets. Financial & gateway infra remains Owner-locked.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/45 text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <Icon name="rotate_ccw" className="text-[15px]" />
            Refresh Live Data
          </button>
        </div>

        {/* Action Queue Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onJumpTab('moderation')}
            className="p-3.5 rounded-2xl border border-outline-variant/40 bg-surface-container-low/70 hover:bg-surface-container text-left transition-all flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-[11px] font-bold text-on-surface-variant">Companion Review Queue</div>
              <div className="text-lg font-extrabold text-on-surface tabular-nums">
                {stats.pendingComps} pending
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 text-[11px] font-extrabold">
              Review →
            </span>
          </button>

          <button
            type="button"
            onClick={() => onJumpTab('users')}
            className="p-3.5 rounded-2xl border border-outline-variant/40 bg-surface-container-low/70 hover:bg-surface-container text-left transition-all flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-[11px] font-bold text-on-surface-variant">Member KYC Queue</div>
              <div className="text-lg font-extrabold text-on-surface tabular-nums">
                {stats.kycPending} awaiting
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-primary-fixed/60 text-primary-ink text-[11px] font-extrabold">
              Verify →
            </span>
          </button>

          <button
            type="button"
            onClick={() => onJumpTab('reports')}
            className="p-3.5 rounded-2xl border border-outline-variant/40 bg-surface-container-low/70 hover:bg-surface-container text-left transition-all flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-[11px] font-bold text-on-surface-variant">Safety Reports &amp; Tickets</div>
              <div className="text-lg font-extrabold text-on-surface tabular-nums">
                {stats.openReports + stats.openTickets} open
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-error-container text-on-error-container text-[11px] font-extrabold">
              Triage →
            </span>
          </button>

          <button
            type="button"
            onClick={() => onJumpTab(isOwner ? 'bookings' : 'companions')}
            className="p-3.5 rounded-2xl border border-outline-variant/40 bg-surface-container-low/70 hover:bg-surface-container text-left transition-all flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-[11px] font-bold text-on-surface-variant">
                {isOwner ? 'UPI Verification Queue' : 'Active Companions Studio'}
              </div>
              <div className="text-lg font-extrabold text-on-surface tabular-nums">
                {isOwner ? `${stats.pendingOrdersCount} waiting` : `${stats.approvedComps} live`}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-extrabold">
              Open →
            </span>
          </button>
        </div>
      </section>

      {/* 2x2 Visual Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. City Supply & Demand */}
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-on-surface flex items-center gap-1.5">
                <Icon name="location_city" className="text-[16px] text-primary-ink" />
                Metro City Supply &amp; Demand
              </h3>
              <p className="text-[11px] text-on-surface-variant">
                Approved hosts vs registered members &amp; bookings across all 6 hubs
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpTab('companions')}
              className="text-xs font-bold text-primary-ink hover:underline"
            >
              Manage Hosts →
            </button>
          </div>

          <div className="space-y-3">
            {stats.cityRows.map((row) => (
              <div key={row.city} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-on-surface">{row.city}</span>
                  <span className="text-[11px] text-on-surface-variant tabular-nums">
                    {row.companions} hosts · {row.users} users · {row.bookings} bookings
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-surface-container-low overflow-hidden flex gap-0.5 p-0.5">
                  <div
                    title={`Approved Hosts: ${row.companions}`}
                    style={{ width: `${Math.max(4, pct(row.companions, stats.maxCityLoad))}%` }}
                    className="h-full rounded-full bg-tertiary transition-all duration-300"
                  />
                  <div
                    title={`Users: ${row.users}`}
                    style={{ width: `${pct(row.users, stats.maxCityLoad)}%` }}
                    className="h-full rounded-full bg-primary/80 transition-all duration-300"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-on-surface-variant pt-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-tertiary inline-block" /> Approved Hosts
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-primary/80 inline-block" /> Member Base
            </span>
          </div>
        </section>

        {/* 2. Roles & KYC Trust Funnel */}
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-on-surface flex items-center gap-1.5">
                <Icon name="users" className="text-[16px] text-tertiary-ink" />
                Roles &amp; KYC Trust Distribution
              </h3>
              <p className="text-[11px] text-on-surface-variant">
                Breakdown of active identities ({stats.totalActiveUsers} active) &amp; verification funnel
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpTab('users')}
              className="text-xs font-bold text-primary-ink hover:underline"
            >
              User Directory →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { label: 'Customers', val: stats.customers, tone: 'bg-secondary-container/50 text-on-secondary-container' },
              { label: 'Companions', val: stats.companionUsers, tone: 'bg-tertiary-fixed/50 text-on-tertiary-fixed' },
              { label: 'Visitors (Anon)', val: stats.visitors, tone: 'bg-surface-container text-on-surface' },
              { label: 'KYC Verified', val: stats.kycVerified, tone: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200' },
              { label: 'Moderators', val: stats.moderators, tone: 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200' },
              { label: 'Owner / Admin', val: stats.admins, tone: 'bg-primary-fixed/60 text-primary-ink' },
            ].map((item) => (
              <div key={item.label} className={`rounded-2xl p-3 ${item.tone}`}>
                <div className="text-[10px] font-bold uppercase tracking-wider opacity-85">{item.label}</div>
                <div className="text-lg font-extrabold tabular-nums mt-0.5">{item.val}</div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-[11px] font-bold text-on-surface-variant">
              <span>KYC Completion Rate</span>
              <span className="tabular-nums text-on-surface">
                {pct(stats.kycVerified, Math.max(1, stats.totalActiveUsers))}% verified ({stats.restricted} restricted/deleted)
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-surface-container-low overflow-hidden">
              <div
                style={{ width: `${pct(stats.kycVerified, Math.max(1, stats.totalActiveUsers))}%` }}
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              />
            </div>
          </div>
        </section>

        {/* 3. Bookings & Escrow Health */}
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-on-surface flex items-center gap-1.5">
                <Icon name="payments" className="text-[16px] text-emerald-600 dark:text-emerald-400" />
                Bookings &amp; Escrow Cashflow
              </h3>
              <p className="text-[11px] text-on-surface-variant">
                Meetup pipeline &amp; payment order ledger ({paymentOrders.length} orders tracked)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpTab('bookings')}
              className="text-xs font-bold text-primary-ink hover:underline"
            >
              Ledger →
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40">
              <div className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase">Captured</div>
              <div className="text-base font-extrabold tabular-nums text-on-surface mt-0.5">
                ₹{stats.capturedInr.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/40">
              <div className="text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase">Pending UPI</div>
              <div className="text-base font-extrabold tabular-nums text-on-surface mt-0.5">
                ₹{stats.pendingInr.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-surface-container-low border border-outline-variant/35">
              <div className="text-[10px] font-bold text-on-surface-variant uppercase">Refunded</div>
              <div className="text-base font-extrabold tabular-nums text-on-surface mt-0.5">
                ₹{stats.refundedInr.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
            {[
              { label: 'Live Now', count: stats.liveBookings, accent: 'text-emerald-600 dark:text-emerald-400' },
              { label: 'Upcoming', count: stats.upcomingBookings, accent: 'text-primary-ink' },
              { label: 'Completed', count: stats.pastBookings, accent: 'text-tertiary-ink' },
              { label: 'Cancelled', count: stats.cancelledBookings, accent: 'text-on-surface-variant' },
            ].map((b) => (
              <div key={b.label} className="p-2.5 rounded-xl bg-surface-container-low/80 border border-outline-variant/25">
                <div className={`text-base font-extrabold tabular-nums ${b.accent}`}>{b.count}</div>
                <div className="text-[10px] font-semibold text-on-surface-variant">{b.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Owner Control Shortcuts */}
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-on-surface flex items-center gap-1.5">
              <Icon name="tune" className="text-[16px] text-primary-ink" />
              {isOwner ? 'Owner Platform Controls & Quick Switchboard' : 'Moderation Quick Switchboard'}
            </h3>
            <p className="text-[11px] text-on-surface-variant">
              Jump directly to configure live platform modules ({plans.length} pricing plans configured)
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {(isOwner
              ? [
                  { tab: 'map' as AdminSubTab, icon: 'map', title: 'Map Service Control', desc: 'Switch Google, Mapbox, Carto, OSM & geofence' },
                  { tab: 'payments' as AdminSubTab, icon: 'qr_code_2', title: 'Payment QR & Fees', desc: 'UPI merchant ID, platform fee ₹ & GST %' },
                  { tab: 'plans' as AdminSubTab, icon: 'gem', title: `Pricing Plans (${plans.length})`, desc: 'Edit customer & host monthly/annual tiers' },
                  { tab: 'notifications' as AdminSubTab, icon: 'notifications_active', title: 'Broadcast & WhatsApp', desc: 'Push alerts, templates & WhatsApp gateway' },
                  { tab: 'popups' as AdminSubTab, icon: 'campaign', title: 'Custom Popups', desc: 'Targeted announcements, promos & notices' },
                  { tab: 'audit' as AdminSubTab, icon: 'scroll', title: 'Immutable Audit Trail', desc: 'Inspect every admin & moderator mutation' },
                ]
              : [
                  { tab: 'moderation' as AdminSubTab, icon: 'check_circle', title: 'Host Approvals', desc: 'Approve, suspend, or request profile changes' },
                  { tab: 'companions' as AdminSubTab, icon: 'sparkles', title: 'Profiles Studio', desc: 'Edit companion directory details & tiers' },
                  { tab: 'popups' as AdminSubTab, icon: 'campaign', title: 'Custom Popups', desc: 'Manage announcements & safety notices' },
                  { tab: 'audit' as AdminSubTab, icon: 'scroll', title: 'Audit Logs', desc: 'Review recent moderation audit events' },
                ]
            ).map((tile) => (
              <button
                key={tile.tab}
                type="button"
                onClick={() => onJumpTab(tile.tab)}
                className="p-3 rounded-2xl border border-outline-variant/40 bg-surface-container-low/65 hover:bg-surface-container text-left transition-all flex items-start gap-2.5"
              >
                <Icon name={tile.icon} className="text-[18px] text-primary-ink mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-extrabold text-on-surface truncate">{tile.title}</div>
                  <div className="text-[11px] text-on-surface-variant line-clamp-1">{tile.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
