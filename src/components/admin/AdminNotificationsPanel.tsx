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
import { PasswordInput } from '../common/PasswordInput';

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
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);
  const [newRuleOpen, setNewRuleOpen] = useState(false);
  const [newRule, setNewRule] = useState({
    type: '',
    label: '',
    description: '',
    priority: 'important' as NotificationPriority,
    titleTemplate: '{{title}}',
    bodyTemplate: 'Namaste {{userName}}, {{detail}}',
    ctaLabel: 'Open Marketplace',
    ctaRoute: '/companions',
  });

  const [broadcast, setBroadcast] = useState({
    type: 'admin_broadcast' as NotificationTypeKey,
    title: '',
    body: '',
    priority: 'important' as NotificationPriority,
    targetAudience: 'all' as 'all' | 'customers' | 'companions' | 'city' | 'direct' | 'selected',
    targetCity: 'Jaipur' as CityHub,
    targetUserIdsText: '',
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
      const { targetUserIdsText, ...restBroadcast } = broadcast;
      const parsedIds = targetUserIdsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await sathiApi.broadcastAdminNotification({
        ...restBroadcast,
        targetCity: broadcast.targetAudience === 'city' ? broadcast.targetCity : undefined,
        targetUserIds:
          broadcast.targetAudience === 'selected' && parsedIds.length > 0 ? parsedIds : undefined,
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

            {config.whatsappProvider === 'webhook' && (
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Webhook Authorization Header (Optional Bearer / Secret)
                </label>
                <PasswordInput
                  autoComplete="off"
                  value={config.whatsappWebhookAuth || ''}
                  onChange={(e) =>
                    setConfig({ ...config, whatsappWebhookAuth: e.target.value })
                  }
                  placeholder="Bearer your_webhook_token"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-semibold"
                />
              </div>
            )}
          </div>

          {/* Custom Notification Type Builder */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs font-extrabold text-on-surface">
              Notification Event Rules ({config.rules.length})
            </span>
            <button
              type="button"
              onClick={() => setNewRuleOpen((p) => !p)}
              className="px-3 py-1.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed text-xs font-extrabold hover:opacity-90"
            >
              {newRuleOpen ? 'Close Custom Rule Form' : '+ Add Custom Notification Type'}
            </button>
          </div>

          {newRuleOpen && (
            <div className="p-4 rounded-2xl bg-primary-fixed/20 border border-primary/35 space-y-2.5">
              <div className="text-xs font-extrabold text-primary-ink">
                New Custom Notification Event Type
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newRule.label}
                  onChange={(e) => setNewRule({ ...newRule, label: e.target.value })}
                  placeholder="Display Label (e.g., Diwali Meetup Bonus)"
                  className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={newRule.type}
                  onChange={(e) =>
                    setNewRule({
                      ...newRule,
                      type: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'),
                    })
                  }
                  placeholder="type_key (e.g., festival_promo)"
                  className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
                />
              </div>
              <input
                type="text"
                value={newRule.description}
                onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                placeholder="When should this notification type trigger?"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newRule.titleTemplate}
                  onChange={(e) => setNewRule({ ...newRule, titleTemplate: e.target.value })}
                  placeholder="Title template"
                  className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={newRule.bodyTemplate}
                  onChange={(e) => setNewRule({ ...newRule, bodyTemplate: e.target.value })}
                  placeholder="Body template"
                  className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newRule.ctaLabel}
                  onChange={(e) => setNewRule({ ...newRule, ctaLabel: e.target.value })}
                  placeholder="CTA Label"
                  className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={newRule.ctaRoute}
                  onChange={(e) => setNewRule({ ...newRule, ctaRoute: e.target.value })}
                  placeholder="/companions"
                  className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const cleanKey = newRule.type.trim().replace(/^_+|_+$/g, '');
                    if (cleanKey.length < 2 || !newRule.label.trim()) {
                      onToast('Provide both a type key and display label.', 'terracotta');
                      return;
                    }
                    if (config.rules.some((r) => r.type === cleanKey)) {
                      onToast(`Notification type "${cleanKey}" already exists.`, 'terracotta');
                      return;
                    }
                    setConfig((prev) => ({
                      ...prev,
                      rules: [
                        ...prev.rules,
                        {
                          type: cleanKey,
                          label: newRule.label.trim(),
                          description: newRule.description.trim() || 'Custom notification event',
                          enabled: true,
                          inAppEnabled: true,
                          whatsappEnabled: true,
                          priority: newRule.priority,
                          titleTemplate: newRule.titleTemplate.trim() || '{{title}}',
                          bodyTemplate: newRule.bodyTemplate.trim() || '{{body}}',
                          ctaLabel: newRule.ctaLabel.trim() || undefined,
                          ctaRoute: newRule.ctaRoute.trim() || undefined,
                          isCustom: true,
                        },
                      ],
                    }));
                    setNewRuleOpen(false);
                    setNewRule({
                      type: '',
                      label: '',
                      description: '',
                      priority: 'important',
                      titleTemplate: '{{title}}',
                      bodyTemplate: 'Namaste {{userName}}, {{detail}}',
                      ctaLabel: 'Open Marketplace',
                      ctaRoute: '/companions',
                    });
                    onToast(`Added custom type "${cleanKey}". Click Save Rules below to persist.`, 'teal');
                  }}
                  className="rounded-xl bg-primary text-white text-xs font-extrabold py-1.5"
                >
                  Add Type
                </button>
              </div>
            </div>
          )}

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
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={rule.ctaLabel || ''}
                    onChange={(e) => updateRule(rule.type, { ctaLabel: e.target.value })}
                    placeholder="CTA Label (optional)"
                    className="flex-1 min-w-[140px] rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-[11px]"
                  />
                  <input
                    type="text"
                    value={rule.ctaRoute || ''}
                    onChange={(e) => updateRule(rule.type, { ctaRoute: e.target.value })}
                    placeholder="CTA Route (e.g., /dashboard)"
                    className="flex-1 min-w-[140px] rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-[11px]"
                  />
                  {rule.isCustom && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          rules: prev.rules.filter((x) => x.type !== rule.type),
                        }))
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-error-container/75 text-on-error-container text-[11px] font-bold"
                    >
                      Remove
                    </button>
                  )}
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
                <option value="selected">Specific User IDs</option>
                <option value="direct">Direct Phone / Email</option>
              </select>
            </div>
          </div>

          {broadcast.targetAudience === 'selected' && (
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Target User IDs (comma-separated)
              </label>
              <input
                type="text"
                required
                value={broadcast.targetUserIdsText}
                onChange={(e) =>
                  setBroadcast({ ...broadcast, targetUserIdsText: e.target.value })
                }
                placeholder="usr-aarav-demo, usr-aanya-demo"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
          )}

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
              Genuine status log of Cloud API dispatches, webhook deliveries, failures, and manual `wa.me` links.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const headers = ['id', 'createdAt', 'recipientName', 'recipientPhone', 'type', 'provider', 'status', 'detail'];
                const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
                const csv = [
                  headers.join(','),
                  ...dispatchLogs.map((l) =>
                    [l.id, l.createdAt, l.recipientName, l.recipientPhone, l.type, l.provider, l.status, l.detail]
                      .map(escape)
                      .join(',')
                  ),
                ].join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `sathisarthi-wa-dispatch-${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
                URL.revokeObjectURL(url);
                onToast(`Exported ${dispatchLogs.length} WhatsApp dispatch logs to CSV.`, 'teal');
              }}
              className="px-3 py-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-xs font-bold"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={loadCenter}
              className="px-3 py-1.5 rounded-xl bg-surface-container text-xs font-bold"
            >
              Refresh Log
            </button>
          </div>
        </div>

        {dispatchLogs.length === 0 ? (
          <p className="text-xs text-on-surface-variant">
            No WhatsApp dispatches logged yet. Send a test broadcast above or create a booking.
          </p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto sathi-scrollbar">
            {dispatchLogs.map((log) => {
              const statusLabel =
                log.status === 'sent_cloud_api'
                  ? 'Cloud API Sent'
                  : log.status === 'sent_webhook'
                    ? 'Webhook Sent'
                    : log.status === 'failed'
                      ? 'Failed'
                      : log.status === 'manual_wa_link' || log.status === 'queued_wa_link'
                        ? 'Manual Link (Not Auto-Sent)'
                        : log.status;
              const statusBadgeClass =
                log.status === 'sent_cloud_api' || log.status === 'sent_webhook'
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                  : log.status === 'failed'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-amber-100 text-amber-900 dark:bg-amber-950/75 dark:text-amber-200';
              return (
                <div
                  key={log.id}
                  className="p-3 rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-on-surface">
                        {log.recipientName || 'Member'} ({log.recipientPhone || 'N/A'})
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${statusBadgeClass}`}>
                        {statusLabel}
                      </span>
                      <span className="text-[10px] text-outline uppercase">{log.type}</span>
                    </div>
                    <p className="text-[11px] text-on-surface-variant truncate mt-0.5">
                      {log.messageText} — {log.detail}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {(log.status === 'failed' || log.status === 'manual_wa_link' || log.status === 'queued_wa_link') && (
                      <button
                        type="button"
                        disabled={retryingLogId === log.id}
                        onClick={async () => {
                          setRetryingLogId(log.id);
                          try {
                            await sathiApi.retryWhatsappLog(log.id);
                            onToast('WhatsApp dispatch retry executed.', 'teal');
                            await loadCenter();
                          } catch (err) {
                            onToast(err instanceof Error ? err.message : 'Retry failed.', 'terracotta');
                          } finally {
                            setRetryingLogId(null);
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-surface-container border border-outline-variant/50 text-[11px] font-bold hover:border-primary disabled:opacity-50"
                      >
                        {retryingLogId === log.id ? 'Retrying...' : 'Retry'}
                      </button>
                    )}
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
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
