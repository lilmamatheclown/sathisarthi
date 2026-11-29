import React, { useEffect, useState } from 'react';
import { setAuthToken, sathiApi } from '../../api/client';
import {
  AdminAuditLog,
  AdminSubTab,
  Companion,
  SupportTicketRecord,
  UserSession,
} from '../../types/sathi';
import { Icon } from '../common/Icon';

interface AdminDashboardProps {
  userSession: UserSession;
  onAdminAuthenticated: (session: UserSession) => void;
  onModerationUpdated: () => void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  userSession,
  onAdminAuthenticated,
  onModerationUpdated,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<AdminSubTab>('moderation');
  const [adminStatus, setAdminStatus] = useState<'loading' | 'unclaimed' | 'claimed'>('loading');
  const [claimEmail, setClaimEmail] = useState('admin@sathi.in');
  const [claimPassword, setClaimPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPasscode, setLoginPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    approvedCompanions: 0,
    pendingCompanions: 0,
    totalBookings: 0,
    openTickets: 0,
  });
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [reasonNote, setReasonNote] = useState('Verified profile meets Sathi platonic & public-venue standards.');

  const isAdmin = userSession.role === 'admin' || userSession.role === 'moderator';

  const loadAdminOverview = async () => {
    try {
      const data = await sathiApi.getAdminOverview();
      setMetrics(data.metrics);
      setCompanions(data.companions);
      setTickets(data.tickets);
      setAuditLogs(data.auditLogs);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load admin metrics.', 'terracotta');
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminOverview();
      return;
    }
    sathiApi
      .getAdminStatus()
      .then((res) => setAdminStatus(res.adminConfigured ? 'claimed' : 'unclaimed'))
      .catch(() => setAdminStatus('unclaimed'));
  }, [isAdmin]);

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
    return (
      <div className="max-w-md mx-auto px-4 pt-10 pb-24">
        <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-7 shadow-md space-y-5">
          <div className="flex items-center gap-2.5 text-primary">
            <Icon name="admin_panel_settings" className="text-[26px]" />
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
            <p className="text-xs text-on-surface-variant">Checking server admin configuration...</p>
          ) : adminStatus === 'unclaimed' ? (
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
                <input
                  type="password"
                  required
                  minLength={8}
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
                  placeholder="admin@sathi.in"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Enter Admin Password / Passcode
                </label>
                <input
                  type="password"
                  required
                  value={loginPasscode}
                  onChange={(e) => setLoginPasscode(e.target.value)}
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
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-6 pb-24 md:pb-16 space-y-6">
      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary">
            Admin RBAC Active • {userSession.email}
          </span>
          <h1 className="text-xl font-extrabold text-on-surface">
            Sathi Platform Operations & Moderation Center
          </h1>
        </div>
        <div className="flex flex-wrap gap-1.5 bg-surface-container-low p-1.5 rounded-2xl">
          {[
            { id: 'moderation' as AdminSubTab, label: 'Profile Approvals' },
            { id: 'reports' as AdminSubTab, label: 'Support & Reports' },
            { id: 'audit' as AdminSubTab, label: 'Audit Logs' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                subTab === tab.id ? 'bg-primary text-white' : 'text-on-surface-variant'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Total Users', value: metrics.totalUsers },
          { label: 'Approved Profiles', value: metrics.approvedCompanions },
          { label: 'Pending Review', value: metrics.pendingCompanions },
          { label: 'Total Bookings', value: metrics.totalBookings },
          { label: 'Open Tickets', value: metrics.openTickets },
        ].map((m) => (
          <div
            key={m.label}
            className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-4"
          >
            <div className="text-[11px] font-bold text-on-surface-variant">{m.label}</div>
            <div className="text-2xl font-extrabold text-on-surface tabular-nums mt-1">
              {m.value}
            </div>
          </div>
        ))}
      </div>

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
                            ? 'bg-amber-100 text-amber-900'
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
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4">
          <h2 className="text-base font-extrabold text-on-surface">
            Support Tickets & Safety Reports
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
    </div>
  );
};
