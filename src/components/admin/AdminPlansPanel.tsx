import React, { useEffect, useState } from 'react';
import { sathiApi } from '../../api/client';
import { SubscriptionPlan } from '../../types/sathi';
import { Icon } from '../common/Icon';

interface AdminPlansPanelProps {
  onPlansUpdated: () => Promise<void> | void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

interface PlanDraft {
  key?: string;
  name: string;
  audience: 'customer' | 'companion';
  monthlyPriceInr: number;
  annualPriceInr: number;
  badge: string;
  highlighted: boolean;
  enquiriesLimit: number;
  featuresText: string;
  description: string;
  commissionNote: string;
  sortOrder: number;
  active: boolean;
}

const DEFAULT_PLAN_DRAFT: PlanDraft = {
  name: '',
  audience: 'customer',
  monthlyPriceInr: 499,
  annualPriceInr: 399,
  badge: 'Value Pass',
  highlighted: false,
  enquiriesLimit: 12,
  featuresText:
    '12 priority meetup enquiries per month\nVerified Tier 3 profile priority\n24/7 Live Safety Check-In Desk & WhatsApp Alerts',
  description: '',
  commissionNote: '',
  sortOrder: 100,
  active: true,
};

export const AdminPlansPanel: React.FC<AdminPlansPanelProps> = ({
  onPlansUpdated,
  onToast,
}) => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [draft, setDraft] = useState<PlanDraft>(DEFAULT_PLAN_DRAFT);
  const [saving, setSaving] = useState(false);

  const loadPlans = async () => {
    try {
      const res = await sathiApi.getAdminPlans();
      setPlans(res.plans);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const features = draft.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (features.length === 0) {
      onToast('Include at least one feature line for this package.', 'terracotta');
      return;
    }

    setSaving(true);
    try {
      await sathiApi.upsertAdminPlan({
        key: draft.key,
        name: draft.name.trim(),
        audience: draft.audience,
        monthlyPriceInr: Number(draft.monthlyPriceInr),
        annualPriceInr: Number(draft.annualPriceInr),
        badge: draft.badge.trim() || 'Standard',
        highlighted: draft.highlighted,
        enquiriesLimit: Number(draft.enquiriesLimit) || 5,
        features,
        description: draft.description.trim() || undefined,
        commissionNote: draft.commissionNote.trim() || undefined,
        sortOrder: Number(draft.sortOrder) || 100,
        active: draft.active,
      });
      onToast(
        draft.key
          ? `Pricing plan "${draft.name}" updated live!`
          : `New pricing plan "${draft.name}" created & published!`,
        'teal'
      );
      setDraft(DEFAULT_PLAN_DRAFT);
      await loadPlans();
      await onPlansUpdated();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save pricing plan.', 'terracotta');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p: SubscriptionPlan) => {
    setDraft({
      key: p.key,
      name: p.name,
      audience: p.audience,
      monthlyPriceInr: p.monthlyPriceInr,
      annualPriceInr: p.annualPriceInr,
      badge: p.badge,
      highlighted: p.highlighted,
      enquiriesLimit: p.enquiriesLimit,
      featuresText: p.features.join('\n'),
      description: p.description || '',
      commissionNote: p.commissionNote || '',
      sortOrder: p.sortOrder ?? 100,
      active: p.active,
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <section className="xl:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-on-surface flex items-center gap-2">
              <Icon name="payments" className="text-primary-ink text-[20px]" />
              {draft.key ? `Edit Plan (${draft.key})` : 'Create Multiple Pricing Packages'}
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Packages appear live on Home & Pricing pages for customers and companions.
            </p>
          </div>
          {draft.key && (
            <button
              type="button"
              onClick={() => setDraft(DEFAULT_PLAN_DRAFT)}
              className="px-2.5 py-1 rounded-lg bg-surface-container text-xs font-bold"
            >
              New Plan
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Package Name
              </label>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g., Heritage Royal Circle"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Audience
              </label>
              <select
                value={draft.audience}
                onChange={(e) =>
                  setDraft({ ...draft, audience: e.target.value as 'customer' | 'companion' })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              >
                <option value="customer">Customer Membership</option>
                <option value="companion">Companion Host Tier</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Monthly (₹)
              </label>
              <input
                type="number"
                min={0}
                max={50000}
                value={draft.monthlyPriceInr}
                onChange={(e) => setDraft({ ...draft, monthlyPriceInr: Number(e.target.value) })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Annual /mo (₹)
              </label>
              <input
                type="number"
                min={0}
                max={500000}
                value={draft.annualPriceInr}
                onChange={(e) => setDraft({ ...draft, annualPriceInr: Number(e.target.value) })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Enquiries Limit
              </label>
              <input
                type="number"
                min={1}
                max={10000}
                value={draft.enquiriesLimit}
                onChange={(e) => setDraft({ ...draft, enquiriesLimit: Number(e.target.value) })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Badge Text
              </label>
              <input
                type="text"
                value={draft.badge}
                onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
                placeholder="Most Popular"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Commission / Tax Note
              </label>
              <input
                type="text"
                value={draft.commissionNote}
                onChange={(e) => setDraft({ ...draft, commissionNote: e.target.value })}
                placeholder="e.g., 0% booking fee"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Sort Order
              </label>
              <input
                type="number"
                min={0}
                max={1000}
                value={draft.sortOrder}
                onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Short Package Description (Optional)
            </label>
            <input
              type="text"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Ideal for frequent café & weekend event planners"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Package Features (one per line)
            </label>
            <textarea
              rows={4}
              required
              value={draft.featuresText}
              onChange={(e) => setDraft({ ...draft, featuresText: e.target.value })}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs pt-1">
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
                className="rounded text-tertiary"
              />
              Active on Pricing Page
            </label>
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.highlighted}
                onChange={(e) => setDraft({ ...draft, highlighted: e.target.checked })}
                className="rounded text-primary"
              />
              Highlight Featured Card
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-sm disabled:opacity-60"
          >
            {saving
              ? 'Saving Pricing Package...'
              : draft.key
                ? 'Update Pricing Package'
                : 'Create Pricing Package'}
          </button>
        </form>
      </section>

      <section className="xl:col-span-7 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 shadow-xs">
        <div>
          <h2 className="text-base font-extrabold text-on-surface">
            Active & Draft Pricing Plans ({plans.length})
          </h2>
          <p className="text-xs text-on-surface-variant">
            Full control over monthly/annual pricing, limits, and active visibility.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {plans.map((p) => (
            <div
              key={p.key}
              className={`p-4 rounded-2xl border space-y-2.5 ${
                p.highlighted
                  ? 'border-primary bg-primary-fixed/15'
                  : 'border-outline-variant/40 bg-surface-container-low/65'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-extrabold text-on-surface">{p.name}</span>
                    <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold">
                      {p.badge}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-primary-ink capitalize mt-0.5">
                    {p.audience} • {p.enquiriesLimit} enquiries
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                    p.active
                      ? 'bg-tertiary text-white'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {p.active ? 'Live' : 'Hidden'}
                </span>
              </div>

              <div className="text-lg font-extrabold text-on-surface tabular-nums">
                ₹{p.monthlyPriceInr}
                <span className="text-xs font-medium text-on-surface-variant">/mo</span>{' '}
                <span className="text-xs font-semibold text-tertiary-ink">
                  (₹{p.annualPriceInr}/mo annual)
                </span>
              </div>
              {p.description && (
                <p className="text-[11px] text-on-surface-variant">{p.description}</p>
              )}
              {p.commissionNote && (
                <div className="text-[10px] font-bold text-primary-ink">{p.commissionNote}</div>
              )}

              <ul className="space-y-1 text-[11px] text-on-surface-variant">
                {p.features.slice(0, 4).map((f) => (
                  <li key={f} className="truncate">
                    • {f}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="px-3 py-1.5 rounded-xl bg-surface-container border border-outline-variant/40 text-xs font-bold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await sathiApi.upsertAdminPlan({ ...p, active: !p.active });
                    await loadPlans();
                    await onPlansUpdated();
                    onToast(`Plan "${p.name}" ${p.active ? 'hidden' : 'activated'}.`, 'teal');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-tertiary-fixed/70 text-on-tertiary-fixed text-xs font-bold"
                >
                  {p.active ? 'Hide' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await sathiApi.deleteAdminPlan(p.key);
                    await loadPlans();
                    await onPlansUpdated();
                    onToast(`Deleted plan "${p.name}".`, 'teal');
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-error-container/75 text-on-error-container text-xs font-bold"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
