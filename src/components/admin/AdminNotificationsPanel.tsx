import React, { useEffect, useState } from 'react';
import { sathiApi } from '../../api/client';
import { CITY_HUBS } from '../../data/sathiData';
import {
  CityHub,
  NotificationConfig,
  NotificationPriority,
  NotificationTypeKey,
  WhatsAppDispatchLog,
} from '../../types/sathi';
import { DEFAULT_NOTIFICATION_CONFIG } from '../../utils/marketplaceConfig';
import { Icon } from '../common/Icon';

interface AdminNotificationsPanelProps {
  onConfigUpdated: () => Promise<void> | void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

export const AdminNotificationsPanel: React.FC<AdminNotificationsPanelProps> = ({
  onConfigUpdated,
  onToast,
}) => {
  const [config, setConfig] = useState<NotificationConfig>(DEFAULT_NOTIFICATION_CONFIG);
  const [dispatchLogs, setDispatchLogs] = useState<WhatsAppDispatchLog[]>([]);
  const [cloudConfigured, setCloudConfigured] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  const [broadcast, setBroadcast] = useState({
    type: 'admin_broadcast' as NotificationTypeKey,
    title: '',
    body: '',
    priority: 'important' as NotificationPriority,
    targetAudience: 'all' as 'all' | 'customers' | 'companions' | 'city' | 'direct',
    targetCity: 'Jaipur' as CityHub,
    directPhoneOrEmail: '',
    ctaLabel: 'Open Sathi Marketplace',
    ctaRoute: '/companions',
    sendInApp: true,
    sendWhatsapp: true,
  });

  const loadCenter = async () => {
    try {
      const res = await sathiApi.getAdminNotificationsCenter();
      setConfig(res.config);
      setDispatchLogs(res.dispatchLogs);
      setCloudConfigured(res.whatsappCloudConfigured);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadCenter();
  }, []);

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const res = await sathiApi.saveAdminNotificationConfig(config);
      setConfig(res.config);
      await onConfigUpdated();
      onToast('Notification rules & WhatsApp gateway settings saved!', 'teal');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save notification config.', 'terracotta');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingBroadcast(true);
    try {
      const res = await sathiApi.broadcastAdminNotification({
        ...broadcast,
        targetCity: broadcast.targetAudience === 'city' ? broadcast.targetCity : undefined,
        directPhoneOrEmail:
          broadcast.targetAudience === 'direct' ? broadcast.directPhoneOrEmail : undefined,
      });
      await loadCenter();
      await onConfigUpdated();
      setBroadcast((prev) => ({ ...prev, title: '', body: '' }));
      onToast(
        `Sent to ${res.deliveredInApp} In-App inbox(es) & ${res.whatsappDispatched} WhatsApp target(s)!`,
        'teal'
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Broadcast failed.', 'terracotta');
    } finally {
      setSendingBroadcast(false);
    }
  };

  const updateRule = (
    type: NotificationTypeKey,
    patch: Partial<NotificationConfig['rules'][number]>
  ) => {
    setConfig((prev) => ({
      ...prev,
      rules: prev.rules.map((r) => (r.type === type ? { ...r, ...patch } : r)),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Grid: WhatsApp & Notification Rules + Broadcast Composer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveRules}
          className="xl:col-span-7 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-on-surface flex items-center gap-2">
                <Icon name="notifications_active" className="text-primary-ink text-[20px]" />
                WhatsApp Gateway & Notification Types Control
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Configure per-event In-App & WhatsApp delivery, templates, and Meta Cloud API / Webhook routing.
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase ${
                cloudConfigured
                  ? 'bg-tertiary text-white'
                  : 'bg-tertiary-fixed text-on-tertiary-fixed'
              }`}
            >
              {cloudConfigured ? 'Meta Cloud API Active' : 'Click-to-WA / Webhook Ready'}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-extrabold text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.whatsappEnabled}
                  onChange={(e) => setConfig({ ...config, whatsappEnabled: e.target.checked })}
                  className="rounded text-tertiary"
                />
                Enable Global WhatsApp User Notifications
              </label>

              <select
                value={config.whatsappProvider}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    whatsappProvider: e.target.value as NotificationConfig['whatsappProvider'],
                  })
                }
                className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs font-bold"
              >
                <option value="click_to_whatsapp">Direct WhatsApp Links + Log</option>
                <option value="cloud_api">Meta WhatsApp Cloud API (env)</option>
                <option value="webhook">Custom HTTPS Webhook Bridge</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Sender WhatsApp No.
                </label>
                <input
                  type="text"
                  value={config.whatsappBusinessNumber}
                  onChange={(e) =>
                    setConfig({ ...config, whatsappBusinessNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-semibold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Default Country Code
                </label>
                <input
                  type="text"
                  value={config.whatsappDefaultCountryCode}
                  onChange={(e) =>
                    setConfig({ ...config, whatsappDefaultCountryCode: e.target.value })
                  }
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-semibold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Custom Webhook URL (HTTPS)
                </label>
                <input
                  type="url"
                  value={config.whatsappWebhookUrl}
                  onChange={(e) =>
                    setConfig({ ...config, whatsappWebhookUrl: e.target.value })
                  }
                  placeholder="https://hooks.example.com/wa"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {config.rules.map((rule) => (
              <div
                key={rule.type}
                className="p-4 rounded-2xl bg-surface-container-low/65 border border-outline-variant/35 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-on-surface">{rule.label}</div>
                    <div className="text-[11px] text-on-surface-variant">{rule.description}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <label className="flex items-center gap-1 font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={(e) => updateRule(rule.type, { enabled: e.target.checked })}
                      />
                      Active
                    </label>
                    <label className="flex items-center gap-1 font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rule.inAppEnabled}
                        onChange={(e) => updateRule(rule.type, { inAppEnabled: e.target.checked })}
                      />
                      In-App
                    </label>
                    <label className="flex items-center gap-1 font-bold text-tertiary-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rule.whatsappEnabled}
                        onChange={(e) =>
                          updateRule(rule.type, { whatsappEnabled: e.target.checked })
                        }
                      />
                      WhatsApp
                    </label>
                    <select
                      value={rule.priority}
                      onChange={(e) =>
                        updateRule(rule.type, {
                          priority: e.target.value as NotificationPriority,
                        })
                      }
                      className="rounded-lg border border-outline-variant/50 bg-surface-container-lowest px-2 py-1 text-[10px] font-bold"
                    >
                      <option value="normal">Normal</option>
                      <option value="important">Important</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={rule.titleTemplate}
                    onChange={(e) => updateRule(rule.type, { titleTemplate: e.target.value })}
                    className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold"
                    placeholder="Title template"
                  />
                  <input
                    type="text"
                    value={rule.bodyTemplate}
                    onChange={(e) => updateRule(rule.type, { bodyTemplate: e.target.value })}
                    className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs"
                    placeholder="Message template"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={savingConfig}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-sm disabled:opacity-60"
          >
            {savingConfig ? 'Saving Rules...' : 'Save Notification Types & WhatsApp Rules'}
          </button>
        </form>

        {/* Instant Broadcast Composer */}
        <form
          onSubmit={handleBroadcast}
          className="xl:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-3.5 shadow-xs"
        >
          <div>
            <h2 className="text-base font-extrabold text-on-surface flex items-center gap-2">
              <Icon name="send" className="text-tertiary-ink text-[20px]" />
              Send Instant Notification + WhatsApp Blast
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Push real-time updates to user notification bells & WhatsApp recipients immediately.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Notification Type
              </label>
              <select
                value={broadcast.type}
                onChange={(e) =>
                  setBroadcast({ ...broadcast, type: e.target.value as NotificationTypeKey })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 text-xs font-semibold"
              >
                {config.rules.map((r) => (
                  <option key={r.type} value={r.type}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Target Audience
              </label>
              <select
                value={broadcast.targetAudience}
                onChange={(e) =>
                  setBroadcast({
                    ...broadcast,
                    targetAudience: e.target.value as typeof broadcast.targetAudience,
                  })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 text-xs font-semibold"
              >
                <option value="all">All Users</option>
                <option value="customers">Customers Only</option>
                <option value="companions">Companions Only</option>
                <option value="city">Specific City Hub</option>
                <option value="direct">Direct Phone / Email</option>
              </select>
            </div>
          </div>

          {broadcast.targetAudience === 'city' && (
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                City Hub
              </label>
              <select
                value={broadcast.targetCity}
                onChange={(e) =>
                  setBroadcast({ ...broadcast, targetCity: e.target.value as CityHub })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              >
                {CITY_HUBS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {broadcast.targetAudience === 'direct' && (
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Direct WhatsApp Phone (+91...) or User Email
              </label>
              <input
                type="text"
                required
                value={broadcast.directPhoneOrEmail}
                onChange={(e) =>
                  setBroadcast({ ...broadcast, directPhoneOrEmail: e.target.value })
                }
                placeholder="+91 98290 44120"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Notification Headline
            </label>
            <input
              type="text"
              required
              value={broadcast.title}
              onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })}
              placeholder="e.g., Weekend Heritage Walk Slots Open!"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Message Body (supports {'{{userName}}'})
            </label>
            <textarea
              rows={3}
              required
              value={broadcast.body}
              onChange={(e) => setBroadcast({ ...broadcast, body: e.target.value })}
              placeholder="Hi {{userName}}, new verified companions have joined Jaipur & Bengaluru hubs today."
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                CTA Route
              </label>
              <input
                type="text"
                value={broadcast.ctaRoute}
                onChange={(e) => setBroadcast({ ...broadcast, ctaRoute: e.target.value })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Priority
              </label>
              <select
                value={broadcast.priority}
                onChange={(e) =>
                  setBroadcast({
                    ...broadcast,
                    priority: e.target.value as NotificationPriority,
                  })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 text-xs font-semibold"
              >
                <option value="normal">Normal</option>
                <option value="important">Important</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs pt-1">
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={broadcast.sendInApp}
                onChange={(e) => setBroadcast({ ...broadcast, sendInApp: e.target.checked })}
                className="rounded text-primary"
              />
              In-App Bell Inbox
            </label>
            <label className="flex items-center gap-2 font-bold text-tertiary-ink cursor-pointer">
              <input
                type="checkbox"
                checked={broadcast.sendWhatsapp}
                onChange={(e) => setBroadcast({ ...broadcast, sendWhatsapp: e.target.checked })}
                className="rounded text-tertiary"
              />
              Send via WhatsApp
            </label>
          </div>

          <button
            type="submit"
            disabled={sendingBroadcast}
            className="w-full py-3 rounded-xl bg-tertiary hover:bg-tertiary-container text-white text-xs font-extrabold shadow-sm disabled:opacity-60"
          >
            {sendingBroadcast ? 'Dispatching...' : 'Send Notification & WhatsApp Alert Now'}
          </button>
        </form>
      </div>

      {/* Live WhatsApp Dispatch Ledger */}
      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-on-surface">
              WhatsApp Notification Dispatch Ledger ({dispatchLogs.length})
            </h3>
            <p className="text-xs text-on-surface-variant">
              Real-time log of Cloud API dispatches, webhook deliveries, and one-click `wa.me` user handoffs.
            </p>
          </div>
          <button
            type="button"
            onClick={loadCenter}
            className="px-3 py-1.5 rounded-xl bg-surface-container text-xs font-bold"
          >
            Refresh Log
          </button>
        </div>

        {dispatchLogs.length === 0 ? (
          <p className="text-xs text-on-surface-variant">
            No WhatsApp dispatches logged yet. Send a test broadcast above or create a booking.
          </p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {dispatchLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-on-surface">
                      {log.recipientName || 'Member'} ({log.recipientPhone || 'N/A'})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold uppercase">
                      {log.status}
                    </span>
                    <span className="text-[10px] text-outline uppercase">{log.type}</span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant truncate mt-0.5">
                    {log.messageText} — {log.detail}
                  </p>
                </div>
                {log.whatsappLink && (
                  <a
                    href={log.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-tertiary text-white text-[11px] font-bold shrink-0"
                  >
                    Open WhatsApp ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
