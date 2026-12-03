import React, { useState } from 'react';
import { sathiApi } from '../../api/client';
import { ACTIVITY_FORMATS, CITY_HUBS, JAIPUR_VENUES } from '../../data/sathiData';
import { getPublicVenuesForCity } from '../../data/venuesData';
import { CityHub, Companion } from '../../types/sathi';
import { fileToCompressedDataUrl } from '../../utils/marketplaceConfig';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';

interface AdminCompanionsPanelProps {
  companions: Companion[];
  onRefresh: () => Promise<void> | void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

interface CompanionFormDraft {
  name: string;
  age: number;
  tagline: string;
  city: CityHub;
  neighborhood: string;
  hourlyRate: number;
  minHours: number;
  vettingTier: number;
  verificationLabel: string;
  bio: string;
  extendedBio: string;
  interestsText: string;
  preferredVenuesText: string;
  activities: string[];
  languagesText: string;
  avatar: string;
  status: Companion['status'];
  isSponsored: boolean;
  acceptingBookings: boolean;
  availableToday: boolean;
  weekendOnly: boolean;
}

const DEFAULT_DRAFT: CompanionFormDraft = {
  name: '',
  age: 26,
  tagline: 'Heritage Walks, Artisan Coffee & Bookshop Conversations',
  city: 'Jaipur',
  neighborhood: 'C-Scheme',
  hourlyRate: 1400,
  minHours: 2,
  vettingTier: 3,
  verificationLabel: '',
  bio: 'Warm, articulate conversationalist offering strictly platonic cultural walks, cafe dialogues, and museum visits across verified public hubs.',
  extendedBio: '',
  interestsText: '☕ Artisan Coffee, 🏛️ Local Architecture, 📚 Bookstores',
  preferredVenuesText: '',
  activities: ['Cafe Chats', 'Heritage Walks'],
  languagesText: 'English, Hindi',
  avatar: JAIPUR_VENUES[0].image,
  status: 'approved',
  isSponsored: false,
  acceptingBookings: true,
  availableToday: true,
  weekendOnly: false,
};

export const AdminCompanionsPanel: React.FC<AdminCompanionsPanelProps> = ({
  companions,
  onRefresh,
  onToast,
}) => {
  const [form, setForm] = useState<CompanionFormDraft>(DEFAULT_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [batchQueue, setBatchQueue] = useState<CompanionFormDraft[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleActivity = (act: string) => {
    setForm((prev) => {
      const exists = prev.activities.includes(act);
      if (exists && prev.activities.length === 1) return prev;
      return {
        ...prev,
        activities: exists
          ? prev.activities.filter((a) => a !== act)
          : [...prev.activities, act],
      };
    });
  };

  const toPayload = (d: CompanionFormDraft) => ({
    name: d.name.trim(),
    age: Number(d.age) || 26,
    tagline: d.tagline.trim(),
    city: d.city,
    neighborhood: d.neighborhood.trim(),
    hourlyRate: Number(d.hourlyRate) || 1200,
    minHours: Number(d.minHours) || 2,
    vettingTier: Number(d.vettingTier) || 3,
    verificationLabel: d.verificationLabel.trim() || undefined,
    bio: d.bio.trim(),
    extendedBio: d.extendedBio.trim() || undefined,
    interests: d.interestsText
      ? d.interestsText.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined,
    preferredVenues: d.preferredVenuesText
      ? d.preferredVenuesText.split(',').map((s) => s.trim()).filter(Boolean)
      : getPublicVenuesForCity(d.city).map((v) => v.name),
    activities: d.activities,
    languages: d.languagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    avatar: d.avatar.trim() || undefined,
    status: d.status,
    isSponsored: d.isSponsored,
    acceptingBookings: d.acceptingBookings,
    availableToday: d.availableToday,
    weekendOnly: d.weekendOnly,
  });

  const handleQueueCurrent = () => {
    if (!form.name.trim() || form.bio.trim().length < 15) {
      onToast('Enter companion name and bio (min 15 chars) before adding to batch.', 'terracotta');
      return;
    }
    setBatchQueue((prev) => [...prev, form]);
    setForm({ ...DEFAULT_DRAFT, city: form.city });
    onToast(`Queued ${form.name} for multi-profile publish (${batchQueue.length + 1} ready).`, 'teal');
  };

  const handleSubmitSingleOrEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await sathiApi.updateAdminCompanion(editingId, toPayload(form));
        onToast(`Updated profile for ${form.name} and synced live.`, 'teal');
        setEditingId(null);
        setForm(DEFAULT_DRAFT);
      } else if (batchQueue.length > 0) {
        const items = form.name.trim() ? [...batchQueue, form] : batchQueue;
        await sathiApi.createAdminCompanions(items.map(toPayload));
        onToast(`Published ${items.length} companion profile(s) to marketplace!`, 'teal');
        setBatchQueue([]);
        setForm(DEFAULT_DRAFT);
      } else {
        await sathiApi.createAdminCompanions([toPayload(form)]);
        onToast(`Created ${form.name} (${form.status}) and synced live!`, 'teal');
        setForm(DEFAULT_DRAFT);
      }
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save profile.', 'terracotta');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (comp: Companion) => {
    setEditingId(comp.id);
    setForm({
      name: comp.name,
      age: comp.age,
      tagline: comp.tagline,
      city: comp.city,
      neighborhood: comp.neighborhood.split(',')[0]?.trim() || comp.neighborhood,
      hourlyRate: comp.hourlyRate,
      minHours: comp.minHours,
      vettingTier: comp.vettingTier,
      verificationLabel: comp.verificationLabel,
      bio: comp.bio,
      extendedBio: comp.extendedBio || '',
      interestsText: comp.interests?.join(', ') || '',
      preferredVenuesText: comp.preferredVenues?.join(', ') || '',
      activities: comp.activities.length > 0 ? comp.activities : ['Cafe Chats'],
      languagesText: comp.languages.join(', '),
      avatar: comp.avatar,
      status: comp.status,
      isSponsored: Boolean(comp.isSponsored),
      acceptingBookings: comp.acceptingBookings !== false,
      availableToday: comp.availableToday,
      weekendOnly: comp.weekendOnly,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Create / Batch / Edit Form */}
      <section className="xl:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-on-surface flex items-center gap-2">
              <Icon name="person_add" className="text-primary-ink text-[20px]" />
              {editingId ? 'Edit Companion Profile' : 'Create Multiple Person Profiles'}
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Publish 1 profile immediately or queue multiple profiles in batch.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(DEFAULT_DRAFT);
              }}
              className="px-2.5 py-1 rounded-lg bg-surface-container text-xs font-bold"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitSingleOrEdit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Full Name
              </label>
              <input
                type="text"
                required={!batchQueue.length}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Meera Rathore"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Age (18+)
              </label>
              <input
                type="number"
                min={18}
                max={80}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Tagline / Specialty
            </label>
            <input
              type="text"
              required={!batchQueue.length}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                City Hub
              </label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value as CityHub })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              >
                {CITY_HUBS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Neighborhood
              </label>
              <input
                type="text"
                required={!batchQueue.length}
                value={form.neighborhood}
                onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                placeholder="C-Scheme"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Rate ₹/hr
              </label>
              <input
                type="number"
                min={500}
                max={5000}
                value={form.hourlyRate}
                onChange={(e) => setForm({ ...form, hourlyRate: Number(e.target.value) })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Min Hours
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={form.minHours}
                onChange={(e) => setForm({ ...form, minHours: Number(e.target.value) })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Vetting Tier
              </label>
              <select
                value={form.vettingTier}
                onChange={(e) => setForm({ ...form, vettingTier: Number(e.target.value) })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              >
                <option value={1}>Tier 1 (Phone)</option>
                <option value={2}>Tier 2 (Govt ID)</option>
                <option value={3}>Tier 3 (Liveness)</option>
                <option value={4}>Tier 4 (Police)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Publish Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Companion['status'] })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              >
                <option value="approved">Approved (Live Now)</option>
                <option value="pending_review">Pending Review</option>
                <option value="draft">Draft</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Languages
              </label>
              <input
                type="text"
                value={form.languagesText}
                onChange={(e) => setForm({ ...form, languagesText: e.target.value })}
                placeholder="English, Hindi"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant">
                Portrait Avatar (URL or Upload Image)
              </label>
              <label className="text-[11px] font-extrabold text-primary-ink cursor-pointer hover:underline">
                Upload File
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const dataUrl = await fileToCompressedDataUrl(file, 640);
                      setForm((prev) => ({ ...prev, avatar: dataUrl }));
                      onToast('Portrait photo attached cleanly.', 'teal');
                    } catch (err) {
                      onToast(err instanceof Error ? err.message : 'Unable to read image.', 'terracotta');
                    }
                  }}
                />
              </label>
            </div>
            <input
              type="text"
              value={form.avatar}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              placeholder="https://... or upload image"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1.5">
              Permitted Activities
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ACTIVITY_FORMATS.map((act) => {
                const active = form.activities.includes(act.id);
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => toggleActivity(act.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                      active
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40'
                    }`}
                  >
                    {act.emoji} {act.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              About & Background (min 15 chars)
            </label>
            <textarea
              rows={3}
              required={!batchQueue.length}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Interests Tags (comma-separated)
              </label>
              <input
                type="text"
                value={form.interestsText}
                onChange={(e) => setForm({ ...form, interestsText: e.target.value })}
                placeholder="☕ Coffee, 📚 Books, 🎨 Museums"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Preferred Public Venues (optional)
              </label>
              <input
                type="text"
                value={form.preferredVenuesText}
                onChange={(e) => setForm({ ...form, preferredVenuesText: e.target.value })}
                placeholder={`Auto: ${getPublicVenuesForCity(form.city)[0]?.name || 'City Venues'}`}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Extended Host Narrative (Optional)
            </label>
            <textarea
              rows={2}
              value={form.extendedBio}
              onChange={(e) => setForm({ ...form, extendedBio: e.target.value })}
              placeholder="Additional story displayed on full profile page..."
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
            {[
              { key: 'acceptingBookings' as const, label: 'Accepting Bookings' },
              { key: 'availableToday' as const, label: 'Available Today' },
              { key: 'isSponsored' as const, label: 'Featured / Sponsored' },
              { key: 'weekendOnly' as const, label: 'Weekends Only' },
            ].map((flag) => (
              <label key={flag.key} className="flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form[flag.key]}
                  onChange={(e) => setForm({ ...form, [flag.key]: e.target.checked })}
                  className="rounded text-primary"
                />
                {flag.label}
              </label>
            ))}
          </div>

          {batchQueue.length > 0 && !editingId && (
            <div className="p-3 rounded-2xl bg-tertiary-fixed/40 border border-tertiary/30 space-y-2">
              <div className="text-xs font-extrabold text-on-tertiary-fixed">
                Queued Profiles ({batchQueue.length})
              </div>
              <div className="space-y-1">
                {batchQueue.map((q, idx) => (
                  <div key={`${q.name}-${idx}`} className="flex items-center justify-between text-[11px]">
                    <span className="font-bold">
                      {idx + 1}. {q.name} • {q.city} (₹{q.hourlyRate}/hr)
                    </span>
                    <button
                      type="button"
                      onClick={() => setBatchQueue((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-error-ink font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            {!editingId && (
              <button
                type="button"
                onClick={handleQueueCurrent}
                className="px-4 py-2.5 rounded-xl bg-surface-container border border-outline-variant/50 text-xs font-extrabold text-on-surface hover:bg-surface-container-high"
              >
                + Queue Another Person
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-sm disabled:opacity-60"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Save Profile Updates'
                  : batchQueue.length > 0
                    ? `Publish ${batchQueue.length + (form.name.trim() ? 1 : 0)} Profiles Live`
                    : 'Create & Publish Profile'}
            </button>
          </div>
        </form>
      </section>

      {/* Live Profiles Directory */}
      <section className="xl:col-span-7 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-on-surface">
              All Companion Profiles ({companions.length})
            </h2>
            <p className="text-xs text-on-surface-variant">
              Edit rates, toggle visibility, promote Featured status, or remove any listing.
            </p>
          </div>
        </div>

        <div className="space-y-3 max-h-[780px] overflow-y-auto sathi-scrollbar pr-1">
          {companions.map((comp) => (
            <div
              key={comp.id}
              className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <SafeImage
                  src={comp.avatar}
                  alt={comp.name}
                  fallbackText={comp.name}
                  className="w-14 h-14 rounded-2xl object-cover object-[50%_38%] shrink-0 border border-outline-variant/40"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-on-surface truncate">
                      {comp.name}, {comp.age}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        comp.status === 'approved'
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : comp.status === 'pending_review'
                            ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200'
                            : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {comp.status.replace('_', ' ')}
                    </span>
                    {comp.isSponsored && (
                      <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-[10px] font-extrabold">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant truncate mt-0.5">
                    {comp.city} • {comp.neighborhood} • ₹{comp.hourlyRate}/hr
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(comp)}
                  className="px-3 py-1.5 rounded-xl bg-surface-container border border-outline-variant/50 text-xs font-bold text-on-surface hover:border-primary"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const nextStatus = comp.status === 'approved' ? 'suspended' : 'approved';
                    await sathiApi.updateAdminCompanion(comp.id, { status: nextStatus });
                    await onRefresh();
                    onToast(`${comp.name} set to ${nextStatus}.`, 'teal');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-tertiary-fixed/70 text-on-tertiary-fixed text-xs font-bold"
                >
                  {comp.status === 'approved' ? 'Pause' : 'Approve'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await sathiApi.deleteAdminCompanion(comp.id);
                    await onRefresh();
                    onToast(`Deleted ${comp.name}.`, 'teal');
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-error-container/70 text-on-error-container text-xs font-bold"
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
