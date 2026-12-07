import React, { useEffect, useState } from 'react';
import { sathiApi } from '../../api/client';
import { CITY_HUBS } from '../../data/sathiData';
import {
  AdminPopup,
  PopupAudience,
  PopupCtaAction,
  PopupFrequency,
  PopupLayout,
  PopupThemeTone,
  PopupTriggerMode,
  PopupType,
} from '../../types/sathi';
import { fileToCompressedDataUrl } from '../../utils/marketplaceConfig';
import { Icon } from '../common/Icon';

interface AdminPopupsPanelProps {
  onPopupsUpdated: () => Promise<void> | void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

type PopupDraft = Omit<AdminPopup, 'id' | 'createdAt' | 'updatedAt'>;

const DEFAULT_POPUP_DRAFT: PopupDraft = {
  title: '',
  subtitle: '',
  body: '',
  badgeText: 'Yaarova Update',
  popupType: 'announcement',
  themeTone: 'terracotta',
  layout: 'center_modal',
  imageUrl: '',
  promoCode: '',
  accentColor: '',
  maxWidth: 'md',
  showBackdrop: true,
  ctaLabel: 'Explore Companions',
  ctaActionType: 'route',
  ctaTarget: '/companions',
  secondaryCtaLabel: 'Maybe Later',
  targetRoutes: ['all'],
  targetCity: 'All',
  targetAudience: 'all',
  triggerMode: 'immediate',
  delaySeconds: 0,
  frequency: 'once_per_session',
  dismissible: true,
  priority: 20,
  startsAt: '',
  endsAt: '',
  isActive: true,
};

const ROUTE_TARGETS = [
  { id: 'all', label: 'Every Page' },
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Discovery' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'profile', label: 'Profiles' },
  { id: 'checkout', label: 'Checkout' },
];

export const AdminPopupsPanel: React.FC<AdminPopupsPanelProps> = ({
  onPopupsUpdated,
  onToast,
}) => {
  const [popups, setPopups] = useState<AdminPopup[]>([]);
  const [draft, setDraft] = useState<PopupDraft>(DEFAULT_POPUP_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadPopups = async () => {
    try {
      const res = await sathiApi.getAdminPopups();
      setPopups(res.popups);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadPopups();
  }, []);

  const toggleRoute = (routeId: string) => {
    setDraft((prev) => {
      if (routeId === 'all') {
        return { ...prev, targetRoutes: ['all'] };
      }
      const filtered = prev.targetRoutes.filter((r) => r !== 'all');
      const exists = filtered.includes(routeId);
      const next = exists ? filtered.filter((r) => r !== routeId) : [...filtered, routeId];
      return { ...prev, targetRoutes: next.length > 0 ? next : ['all'] };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await sathiApi.updateAdminPopup(editingId, draft);
        onToast(`Popup "${draft.title}" updated and synced.`, 'teal');
        setEditingId(null);
      } else {
        await sathiApi.createAdminPopup(draft);
        onToast(`Popup "${draft.title}" published to storefront!`, 'teal');
      }
      setDraft(DEFAULT_POPUP_DRAFT);
      await loadPopups();
      await onPopupsUpdated();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save popup.', 'terracotta');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p: AdminPopup) => {
    setEditingId(p.id);
    setDraft({
      title: p.title,
      subtitle: p.subtitle,
      body: p.body,
      badgeText: p.badgeText,
      popupType: p.popupType,
      themeTone: p.themeTone,
      layout: p.layout,
      imageUrl: p.imageUrl,
      promoCode: p.promoCode || '',
      accentColor: p.accentColor || '',
      maxWidth: p.maxWidth || 'md',
      showBackdrop: p.showBackdrop !== false,
      ctaLabel: p.ctaLabel,
      ctaActionType: p.ctaActionType,
      ctaTarget: p.ctaTarget,
      secondaryCtaLabel: p.secondaryCtaLabel,
      targetRoutes: p.targetRoutes,
      targetCity: p.targetCity,
      targetAudience: p.targetAudience,
      triggerMode: p.triggerMode,
      delaySeconds: p.delaySeconds,
      frequency: p.frequency,
      dismissible: p.dismissible,
      priority: p.priority,
      startsAt: p.startsAt,
      endsAt: p.endsAt,
      isActive: p.isActive,
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Builder */}
      <section className="xl:col-span-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-on-surface flex items-center gap-2">
              <Icon name="web_asset" className="text-primary-ink text-[20px]" />
              {editingId ? 'Edit Custom Popup' : 'Custom Popup Control Studio'}
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Design modals, bottom sheets, top banners, or corner toasts with targeting & schedules.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setDraft(DEFAULT_POPUP_DRAFT);
              }}
              className="px-2.5 py-1 rounded-lg bg-surface-container text-xs font-bold"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Popup Title
              </label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g., Jaipur Heritage Weekend Pass"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Badge Chip
              </label>
              <input
                type="text"
                value={draft.badgeText}
                onChange={(e) => setDraft({ ...draft, badgeText: e.target.value })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Subtitle (Optional)
            </label>
            <input
              type="text"
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              placeholder="Zero platform fee on your first public meetup"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Popup Message Body
            </label>
            <textarea
              rows={3}
              required
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              placeholder="Write announcement, offer details, payment notice, or safety bulletin..."
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Popup Type
              </label>
              <select
                value={draft.popupType}
                onChange={(e) => setDraft({ ...draft, popupType: e.target.value as PopupType })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 text-xs font-semibold"
              >
                <option value="announcement">Announcement</option>
                <option value="promo">Promo Offer</option>
                <option value="safety_alert">Safety Alert</option>
                <option value="event">City Event</option>
                <option value="payment_notice">Payment Notice</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Layout
              </label>
              <select
                value={draft.layout}
                onChange={(e) => setDraft({ ...draft, layout: e.target.value as PopupLayout })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 text-xs font-semibold"
              >
                <option value="center_modal">Center Modal</option>
                <option value="bottom_sheet">Bottom Sheet</option>
                <option value="top_banner">Top Banner</option>
                <option value="corner_toast">Corner Toast</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Theme Tone
              </label>
              <select
                value={draft.themeTone}
                onChange={(e) => setDraft({ ...draft, themeTone: e.target.value as PopupThemeTone })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 text-xs font-semibold"
              >
                <option value="terracotta">Terracotta</option>
                <option value="teal">Verified Teal</option>
                <option value="obsidian">Obsidian Dark</option>
                <option value="amber">Warm Amber</option>
                <option value="glass">Glass Frost</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                CTA Button Label
              </label>
              <input
                type="text"
                value={draft.ctaLabel}
                onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                CTA Action
              </label>
              <select
                value={draft.ctaActionType}
                onChange={(e) =>
                  setDraft({ ...draft, ctaActionType: e.target.value as PopupCtaAction })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 text-xs font-semibold"
              >
                <option value="route">Navigate App Route</option>
                <option value="open_auth">Open Auth / KYC Modal</option>
                <option value="whatsapp">Launch WhatsApp Chat</option>
                <option value="external_url">Open External URL</option>
                <option value="dismiss">Dismiss Only</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Target Path / URL
              </label>
              <input
                type="text"
                value={draft.ctaTarget}
                onChange={(e) => setDraft({ ...draft, ctaTarget: e.target.value })}
                placeholder="/companions"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1.5">
              Show on Routes
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ROUTE_TARGETS.map((r) => {
                const active = draft.targetRoutes.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => toggleRoute(r.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                      active
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40'
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                City Filter
              </label>
              <select
                value={draft.targetCity}
                onChange={(e) =>
                  setDraft({ ...draft, targetCity: e.target.value as AdminPopup['targetCity'] })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2 py-2 text-xs font-semibold"
              >
                <option value="All">All Cities</option>
                {CITY_HUBS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Audience
              </label>
              <select
                value={draft.targetAudience}
                onChange={(e) =>
                  setDraft({ ...draft, targetAudience: e.target.value as PopupAudience })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2 py-2 text-xs font-semibold"
              >
                <option value="all">Everyone</option>
                <option value="guests">Guests Only</option>
                <option value="signed_in">Signed-In</option>
                <option value="customers">Customers</option>
                <option value="companions">Companions</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Trigger
              </label>
              <select
                value={draft.triggerMode}
                onChange={(e) =>
                  setDraft({ ...draft, triggerMode: e.target.value as PopupTriggerMode })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2 py-2 text-xs font-semibold"
              >
                <option value="immediate">Immediate</option>
                <option value="delay">Time Delay</option>
                <option value="scroll_50">Scroll 50%</option>
                <option value="exit_intent">Exit Intent</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Frequency
              </label>
              <select
                value={draft.frequency}
                onChange={(e) =>
                  setDraft({ ...draft, frequency: e.target.value as PopupFrequency })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2 py-2 text-xs font-semibold"
              >
                <option value="every_visit">Every Load</option>
                <option value="once_per_session">1× / Session</option>
                <option value="once_per_day">1× / Day</option>
                <option value="once_ever">Once Ever</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant">
                  Image URL / Upload
                </label>
                <label className="text-[10px] font-extrabold text-primary-ink cursor-pointer hover:underline">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await fileToCompressedDataUrl(file, 720);
                        setDraft((prev) => ({ ...prev, imageUrl: dataUrl }));
                        onToast('Popup banner image uploaded.', 'teal');
                      } catch (err) {
                        onToast(err instanceof Error ? err.message : 'Unable to upload image.', 'terracotta');
                      }
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={draft.imageUrl}
                onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                placeholder="https://... or upload"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Promo Code / Accent Hex
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={draft.promoCode || ''}
                  onChange={(e) => setDraft({ ...draft, promoCode: e.target.value })}
                  placeholder="SATHI100"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 text-xs font-semibold uppercase"
                />
                <input
                  type="text"
                  value={draft.accentColor || ''}
                  onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })}
                  placeholder="#a83223"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 text-xs font-semibold"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Max Width / Delay / Prio
              </label>
              <div className="grid grid-cols-3 gap-1">
                <select
                  value={draft.maxWidth || 'md'}
                  onChange={(e) =>
                    setDraft({ ...draft, maxWidth: e.target.value as 'sm' | 'md' | 'lg' })
                  }
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-1.5 py-2 text-xs font-semibold"
                >
                  <option value="sm">SM</option>
                  <option value="md">MD</option>
                  <option value="lg">LG</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={60}
                  title="Delay seconds"
                  value={draft.delaySeconds}
                  onChange={(e) => setDraft({ ...draft, delaySeconds: Number(e.target.value) })}
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2 py-2 text-xs font-semibold tabular-nums"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  title="Priority (higher shows first)"
                  value={draft.priority}
                  onChange={(e) => setDraft({ ...draft, priority: Number(e.target.value) })}
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-2 py-2 text-xs font-semibold tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1 text-xs">
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                className="rounded text-tertiary"
              />
              Live / Active
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.dismissible}
                onChange={(e) => setDraft({ ...draft, dismissible: e.target.checked })}
                className="rounded text-primary"
              />
              User Dismissible
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.showBackdrop !== false}
                onChange={(e) => setDraft({ ...draft, showBackdrop: e.target.checked })}
                className="rounded text-primary"
              />
              Dim Modal Backdrop
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-sm disabled:opacity-60"
          >
            {saving ? 'Saving Popup...' : editingId ? 'Update Live Popup' : 'Create & Launch Popup'}
          </button>
        </form>
      </section>

      {/* Active Popups List + Live Card Preview */}
      <section className="xl:col-span-6 space-y-5">
        <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 space-y-3 shadow-xs">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
            Live Popup Preview ({draft.layout.replace('_', ' ')} • {draft.themeTone})
          </div>
          <div className="rounded-2xl border border-outline-variant/50 p-4 bg-surface-container-low/70 space-y-2">
            <span className="inline-block px-2 py-0.5 rounded bg-primary text-white text-[10px] font-extrabold uppercase">
              {draft.badgeText || 'Update'}
            </span>
            <h3 className="text-base font-extrabold text-on-surface">
              {draft.title || 'Popup Headline Preview'}
            </h3>
            {draft.subtitle && (
              <p className="text-xs font-bold text-primary-ink">{draft.subtitle}</p>
            )}
            <p className="text-xs text-on-surface-variant">
              {draft.body || 'Your announcement, promotional offer, or safety bulletin appears here.'}
            </p>
            {draft.promoCode && (
              <span className="inline-block px-2.5 py-1 rounded-lg border border-dashed border-primary/60 bg-primary-fixed/30 text-[11px] font-extrabold text-primary-ink">
                Code: {draft.promoCode}
              </span>
            )}
            <div className="flex gap-2 pt-1">
              <span className="px-3 py-1.5 rounded-lg bg-primary text-white text-[11px] font-bold">
                {draft.ctaLabel || 'Explore'}
              </span>
              {draft.dismissible && (
                <span className="px-3 py-1.5 rounded-lg border border-outline-variant/50 text-[11px] font-bold">
                  {draft.secondaryCtaLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-3 shadow-xs">
          <h2 className="text-base font-extrabold text-on-surface">
            Configured Storefront Popups ({popups.length})
          </h2>
          {popups.length === 0 ? (
            <p className="text-xs text-on-surface-variant">
              No custom popups created yet. Launch one using the studio on the left.
            </p>
          ) : (
            <div className="space-y-3">
              {popups.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/40 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-on-surface">{p.title}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          p.isActive
                            ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {p.isActive ? 'Active' : 'Paused'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-surface-container text-[10px] font-bold">
                        {p.layout.replace('_', ' ')} • P{p.priority}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="px-2.5 py-1 rounded-lg bg-surface-container border border-outline-variant/40 text-xs font-bold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await sathiApi.updateAdminPopup(p.id, { isActive: !p.isActive });
                          await loadPopups();
                          await onPopupsUpdated();
                          onToast(`Popup "${p.title}" ${p.isActive ? 'paused' : 'activated'}.`, 'teal');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-tertiary-fixed/70 text-on-tertiary-fixed text-xs font-bold"
                      >
                        {p.isActive ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await sathiApi.deleteAdminPopup(p.id);
                          await loadPopups();
                          await onPopupsUpdated();
                          onToast(`Deleted popup "${p.title}".`, 'teal');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-error-container/75 text-on-error-container text-xs font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-on-surface-variant">{p.body}</p>
                  <div className="text-[11px] text-outline flex flex-wrap gap-3">
                    <span>Routes: {p.targetRoutes.join(', ')}</span>
                    <span>City: {p.targetCity}</span>
                    <span>Audience: {p.targetAudience}</span>
                    <span>Trigger: {p.triggerMode}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
