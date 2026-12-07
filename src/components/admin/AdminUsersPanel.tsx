import React, { useMemo, useState } from 'react';
import { sathiApi } from '../../api/client';
import { CITY_HUBS } from '../../data/sathiData';
import {
  AdminUserRecord,
  CityHub,
  KycStatus,
  SubscriptionPlan,
  UserGender,
  UserRole,
} from '../../types/sathi';
import { compressImageFileToDataUrl } from '../../utils/imageUpload';
import { getSemanticStatusStyle } from '../../utils/statusIndicators';
import { Icon } from '../common/Icon';
import { PasswordInput } from '../common/PasswordInput';

interface AdminUsersPanelProps {
  users: AdminUserRecord[];
  plans?: SubscriptionPlan[];
  currentUserId: string;
  canManageRoles?: boolean;
  onUsersUpdated: () => Promise<void> | void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

const DEFAULT_PLAN_KEYS = [
  'customer-free',
  'customer-plus',
  'customer-patron',
  'companion-free',
  'companion-pro',
];

export const AdminUsersPanel: React.FC<AdminUsersPanelProps> = ({
  users,
  plans = [],
  currentUserId,
  canManageRoles = true,
  onUsersUpdated,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'email' | 'phone' | 'anonymous'>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'suspended' | 'all'>('active');

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [editPassword, setEditPassword] = useState('');

  // Create form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('customer');
  const [newCity, setNewCity] = useState<CityHub>('Jaipur');
  const [newPlanKey, setNewPlanKey] = useState('customer-free');
  const [newCredits, setNewCredits] = useState(2);
  const [newKycStatus, setNewKycStatus] = useState<KycStatus>('Pending');
  const [newWhatsappOptIn, setNewWhatsappOptIn] = useState(true);
  const [newIsAnonymous, setNewIsAnonymous] = useState(false);
  const [newGender, setNewGender] = useState<UserGender>('');
  const [newAge, setNewAge] = useState('');
  const [newAvatar, setNewAvatar] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newNeighborhood, setNewNeighborhood] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [newProfession, setNewProfession] = useState('');
  const [newBio, setNewBio] = useState('');
  const [editPhotoUrlDraft, setEditPhotoUrlDraft] = useState('');

  const availablePlanKeys = useMemo(() => {
    const keys = new Set<string>(DEFAULT_PLAN_KEYS);
    for (const p of plans) {
      if (p.key) keys.add(p.key);
    }
    return Array.from(keys);
  }, [plans]);

  const counts = useMemo(() => {
    const active = users.filter((u) => !u.isDeleted);
    return {
      active: active.length,
      suspended: users.filter((u) => u.isDeleted).length,
      anonymous: active.filter((u) => u.isAnonymous).length,
      phone: active.filter((u) => Boolean(u.phone)).length,
      email: active.filter((u) => Boolean(u.email)).length,
      waOptIn: active.filter((u) => u.whatsappOptIn && Boolean(u.whatsappNumber || u.phone)).length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter === 'active' && u.isDeleted) return false;
      if (statusFilter === 'suspended' && !u.isDeleted) return false;
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (typeFilter === 'anonymous' && !u.isAnonymous) return false;
      if (typeFilter === 'email' && !u.email) return false;
      if (typeFilter === 'phone' && !u.phone) return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.whatsappNumber.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.planKey.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter, typeFilter, statusFilter]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId('creating');
    try {
      await sathiApi.createAdminUser({
        displayName: newName.trim(),
        email: newIsAnonymous ? '' : newEmail.trim(),
        phone: newIsAnonymous ? '' : newPhone.trim(),
        password: newPassword.trim() || undefined,
        role: newRole,
        city: newCity,
        gender: newGender,
        age: newAge.trim() ? Number(newAge.trim()) : null,
        avatar: newAvatar.trim(),
        photos: newAvatar.trim() ? [newAvatar.trim()] : [],
        address: newAddress.trim(),
        neighborhood: newNeighborhood.trim(),
        pincode: newPincode.trim(),
        profession: newProfession.trim(),
        bio: newBio.trim(),
        kycStatus: newKycStatus,
        livenessCompleted: newKycStatus === 'KYC Verified',
        planKey: newPlanKey,
        enquiriesRemaining: Number(newCredits) || 2,
        enquiriesTotal: Math.max(Number(newCredits) || 2, 2),
        whatsappOptIn: newIsAnonymous ? false : newWhatsappOptIn,
        whatsappNumber: newIsAnonymous ? '' : newPhone.trim(),
        isAnonymous: newIsAnonymous,
      });
      onToast(`User "${newName.trim()}" saved to database.`, 'teal');
      setShowCreateForm(false);
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewPassword('');
      setNewGender('');
      setNewAge('');
      setNewAvatar('');
      setNewAddress('');
      setNewNeighborhood('');
      setNewPincode('');
      setNewProfession('');
      setNewBio('');
      await onUsersUpdated();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to create user.', 'terracotta');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setBusyId(editingUser.id);
    try {
      await sathiApi.updateAdminUser(editingUser.id, {
        displayName: editingUser.displayName,
        email: editingUser.email,
        phone: editingUser.phone,
        role: editingUser.role,
        city: editingUser.city,
        gender: editingUser.gender,
        age: editingUser.age ?? null,
        avatar: editingUser.avatar,
        photos: editingUser.photos,
        address: editingUser.address,
        neighborhood: editingUser.neighborhood,
        pincode: editingUser.pincode,
        bio: editingUser.bio,
        profession: editingUser.profession,
        interests: editingUser.interests,
        languages: editingUser.languages,
        lookingFor: editingUser.lookingFor,
        emergencyContactName: editingUser.emergencyContactName,
        emergencyContactPhone: editingUser.emergencyContactPhone,
        kycStatus: editingUser.kycStatus,
        livenessCompleted: editingUser.livenessCompleted,
        restrictedBooking: Boolean(editingUser.restrictedBooking),
        moderationNote: editingUser.moderationNote || '',
        planKey: editingUser.planKey,
        enquiriesRemaining: Number(editingUser.enquiriesRemaining),
        enquiriesTotal: Number(editingUser.enquiriesTotal),
        whatsappOptIn: editingUser.whatsappOptIn,
        whatsappNumber: editingUser.whatsappNumber,
        isDeleted: editingUser.isDeleted,
        newPassword: editPassword.trim() || undefined,
      });
      onToast(`Updated "${editingUser.displayName}" in database.`, 'teal');
      setEditingUser(null);
      setEditPassword('');
      await onUsersUpdated();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to update user.', 'terracotta');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleSuspend = async (user: AdminUserRecord) => {
    if (user.id === currentUserId) {
      onToast('Cannot suspend your own active admin account.', 'terracotta');
      return;
    }
    setBusyId(user.id);
    try {
      await sathiApi.updateAdminUser(user.id, { isDeleted: !user.isDeleted });
      onToast(
        user.isDeleted
          ? `Restored account for ${user.displayName}.`
          : `Suspended account for ${user.displayName}.`,
        'teal'
      );
      await onUsersUpdated();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Status update failed.', 'terracotta');
    } finally {
      setBusyId(null);
    }
  };

  const handlePermanentDelete = async (user: AdminUserRecord) => {
    if (user.id === currentUserId) {
      onToast('Cannot delete your own active admin account.', 'terracotta');
      return;
    }
    if (
      !window.confirm(
        `Permanently remove "${user.displayName}" (${user.email || user.phone || user.id}) from database? This cannot be undone.`
      )
    ) {
      return;
    }
    setBusyId(user.id);
    try {
      await sathiApi.deleteAdminUser(user.id, true);
      onToast(`Permanently deleted ${user.displayName}.`, 'teal');
      await onUsersUpdated();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Delete failed.', 'terracotta');
    } finally {
      setBusyId(null);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(filteredUsers, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yaarova-users-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Exported ${filteredUsers.length} user records.`, 'teal');
  };

  return (
    <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-on-surface flex items-center gap-2">
            <Icon name="group" className="text-[20px] text-primary-ink" />
            Users, Visitors &amp; Customers Directory
          </h2>
          <p className="text-xs text-on-surface-variant">
            Full database visibility &amp; control across Email, Phone (+91), and Anonymous Visitor accounts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="px-3 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface flex items-center gap-1.5"
          >
            <Icon name="download" className="text-[16px]" />
            Export JSON ({filteredUsers.length})
          </button>
          <button
            type="button"
            onClick={() => onUsersUpdated()}
            className="px-3 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface flex items-center gap-1.5"
          >
            <Icon name="refresh" className="text-[16px]" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-extrabold flex items-center gap-1.5"
          >
            <Icon name={showCreateForm ? 'close' : 'person_add'} className="text-[16px]" />
            {showCreateForm ? 'Close Form' : 'Add User / Visitor'}
          </button>
        </div>
      </div>

      {/* Breakdown Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
        {[
          { label: 'Active Users', val: counts.active, tone: 'bg-tertiary-fixed/40 text-on-tertiary-fixed' },
          { label: 'Email Accounts', val: counts.email, tone: 'bg-surface-container-low text-on-surface' },
          { label: 'Phone (+91)', val: counts.phone, tone: 'bg-surface-container-low text-on-surface' },
          { label: 'Anonymous Visitors', val: counts.anonymous, tone: 'bg-secondary-fixed/50 text-on-secondary-fixed' },
          { label: 'WhatsApp Opt-In', val: counts.waOptIn, tone: 'bg-tertiary-fixed/30 text-tertiary' },
          { label: 'Suspended', val: counts.suspended, tone: 'bg-error-container/50 text-on-error-container' },
        ].map((stat) => (
          <div key={stat.label} className={`rounded-2xl p-3 ${stat.tone}`}>
            <div className="text-[11px] font-bold opacity-80">{stat.label}</div>
            <div className="text-lg font-extrabold tabular-nums">{stat.val}</div>
          </div>
        ))}
      </div>

      {/* Create User Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateUser}
          className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/40 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-on-surface">
              Create New Database Account (Email / Phone / Anonymous Visitor)
            </h3>
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={newIsAnonymous}
                onChange={(e) => setNewIsAnonymous(e.target.checked)}
                className="rounded text-primary"
              />
              Anonymous Visitor (No Email/Phone)
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Display Name *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Rohan Mehta"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            {!newIsAnonymous && (
              <>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="rohan@example.in"
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Phone (+91)
                  </label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 98290 12345"
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Password (min 6 chars)
                  </label>
                  <PasswordInput
                    minLength={6}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Optional random if blank"
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Role
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              >
                <option value="customer">Customer</option>
                <option value="companion">Companion</option>
                {canManageRoles && <option value="moderator">Moderator</option>}
                {canManageRoles && <option value="admin">Admin</option>}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                City Hub
              </label>
              <select
                value={newCity}
                onChange={(e) => setNewCity(e.target.value as CityHub)}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              >
                {CITY_HUBS.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Plan Key
              </label>
              <select
                value={newPlanKey}
                onChange={(e) => setNewPlanKey(e.target.value)}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              >
                {availablePlanKeys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Enquiry Credits &amp; KYC
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  max={5000}
                  value={newCredits}
                  onChange={(e) => setNewCredits(Number(e.target.value))}
                  className="w-20 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold tabular-nums"
                />
                <select
                  value={newKycStatus}
                  onChange={(e) => setNewKycStatus(e.target.value as KycStatus)}
                  className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold"
                >
                  <option value="Pending">Pending</option>
                  <option value="Under Review">Under Review</option>
                  <option value="KYC Verified">KYC Verified</option>
                  <option value="Liveness Pending">Liveness Pending</option>
                  <option value="Not Submitted">Not Submitted</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Expired">Expired</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Gender &amp; Age (18+)
              </label>
              <div className="flex gap-2">
                <select
                  value={newGender}
                  onChange={(e) => setNewGender(e.target.value as UserGender)}
                  className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold"
                >
                  <option value="">Gender</option>
                  <option value="Woman">Woman</option>
                  <option value="Man">Man</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
                <input
                  type="number"
                  min={18}
                  max={99}
                  value={newAge}
                  onChange={(e) => setNewAge(e.target.value)}
                  placeholder="Age"
                  className="w-20 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Area / Neighborhood
              </label>
              <input
                type="text"
                value={newNeighborhood}
                onChange={(e) => setNewNeighborhood(e.target.value)}
                placeholder="e.g., C-Scheme"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                PIN Code &amp; Profession
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={10}
                  value={newPincode}
                  onChange={(e) => setNewPincode(e.target.value)}
                  placeholder="PIN"
                  className="w-24 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold tabular-nums"
                />
                <input
                  type="text"
                  value={newProfession}
                  onChange={(e) => setNewProfession(e.target.value)}
                  placeholder="Profession"
                  className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Avatar Photo (Upload / URL)
              </label>
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={newAvatar}
                  onChange={(e) => setNewAvatar(e.target.value)}
                  placeholder="https://... or upload"
                  className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold"
                />
                <label className="px-2.5 py-2 rounded-xl bg-primary/15 text-primary-ink font-bold cursor-pointer shrink-0">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        setNewAvatar(await compressImageFileToDataUrl(f));
                      } catch (err) {
                        onToast(err instanceof Error ? err.message : 'Upload failed.', 'terracotta');
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Full Street Address
              </label>
              <input
                type="text"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="House / Street / Landmark"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Bio / Intro
              </label>
              <input
                type="text"
                value={newBio}
                onChange={(e) => setNewBio(e.target.value)}
                placeholder="About member..."
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {!newIsAnonymous && (
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={newWhatsappOptIn}
                  onChange={(e) => setNewWhatsappOptIn(e.target.checked)}
                  className="rounded text-tertiary"
                />
                WhatsApp Alerts Enabled
              </label>
            )}
            <button
              type="submit"
              disabled={busyId === 'creating'}
              className="px-5 py-2.5 rounded-xl bg-tertiary text-white text-xs font-extrabold ml-auto disabled:opacity-60"
            >
              {busyId === 'creating' ? 'Saving...' : 'Save Account to Database'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, +91 phone, city, or ID..."
          className="md:col-span-2 rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
          className="rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 font-semibold"
        >
          <option value="all">All Roles</option>
          <option value="customer">Customer</option>
          <option value="companion">Companion</option>
          <option value="moderator">Moderator</option>
          <option value="admin">Admin</option>
        </select>
        <div className="flex gap-2">
          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'all' | 'email' | 'phone' | 'anonymous')
            }
            className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 font-semibold"
          >
            <option value="all">All Auth Types</option>
            <option value="email">Has Email</option>
            <option value="phone">Has Phone</option>
            <option value="anonymous">Anonymous Visitor</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'active' | 'suspended' | 'all')}
            className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-low px-2.5 py-2 font-semibold"
          >
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="all">All</option>
          </select>
        </div>
      </div>

      {/* Inline Edit Drawer */}
      {editingUser && (
        <form
          onSubmit={handleSaveEdit}
          className="p-5 rounded-2xl bg-primary/5 border-2 border-primary/30 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-on-surface">
              Editing Account: {editingUser.displayName} ({editingUser.id})
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditingUser(null);
                setEditPassword('');
              }}
              className="px-3 py-1 rounded-lg bg-surface-container-lowest text-xs font-bold"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                value={editingUser.displayName}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, displayName: e.target.value })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Email
              </label>
              <input
                type="email"
                value={editingUser.email}
                onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                placeholder="Blank for anonymous/phone-only"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Phone (+91)
              </label>
              <input
                type="tel"
                value={editingUser.phone}
                onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                placeholder="+91..."
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                WhatsApp Number
              </label>
              <input
                type="tel"
                value={editingUser.whatsappNumber}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, whatsappNumber: e.target.value })
                }
                placeholder="+91..."
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Role
              </label>
              <select
                disabled={!canManageRoles}
                value={editingUser.role}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, role: e.target.value as UserRole })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold disabled:opacity-60"
              >
                <option value="customer">Customer</option>
                <option value="companion">Companion</option>
                <option value="moderator">Moderator</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                City Hub
              </label>
              <select
                value={editingUser.city}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, city: e.target.value as CityHub })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              >
                {CITY_HUBS.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Plan Key
              </label>
              <select
                value={editingUser.planKey}
                onChange={(e) => setEditingUser({ ...editingUser, planKey: e.target.value })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              >
                {availablePlanKeys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Credits (Rem / Total)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  max={5000}
                  value={editingUser.enquiriesRemaining}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      enquiriesRemaining: Number(e.target.value),
                    })
                  }
                  className="w-1/2 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold tabular-nums"
                />
                <input
                  type="number"
                  min={0}
                  max={5000}
                  value={editingUser.enquiriesTotal}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      enquiriesTotal: Number(e.target.value),
                    })
                  }
                  className="w-1/2 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                KYC Status
              </label>
              <select
                value={editingUser.kycStatus}
                onChange={(e) =>
                  setEditingUser({
                    ...editingUser,
                    kycStatus: e.target.value as KycStatus,
                  })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              >
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="KYC Verified">KYC Verified</option>
                <option value="Liveness Pending">Liveness Pending</option>
                <option value="Not Submitted">Not Submitted</option>
                <option value="Rejected">Rejected</option>
                <option value="Expired">Expired</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Reset Password (Optional)
              </label>
              <PasswordInput
                minLength={6}
                autoComplete="new-password"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                placeholder="Min 6 chars to change"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            <div className="flex flex-col justify-center gap-2 pt-2">
              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingUser.livenessCompleted}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, livenessCompleted: e.target.checked })
                  }
                  className="rounded text-tertiary"
                />
                Liveness Completed
              </label>
              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingUser.whatsappOptIn}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, whatsappOptIn: e.target.checked })
                  }
                  className="rounded text-tertiary"
                />
                WhatsApp Opt-In
              </label>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Gender &amp; Age (18+)
              </label>
              <div className="flex gap-2">
                <select
                  value={editingUser.gender}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, gender: e.target.value as UserGender })
                  }
                  className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold"
                >
                  <option value="">Unspecified</option>
                  <option value="Woman">Woman</option>
                  <option value="Man">Man</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
                <input
                  type="number"
                  min={18}
                  max={99}
                  value={editingUser.age ?? ''}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      age: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="Age"
                  className="w-20 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Profession / College
              </label>
              <input
                type="text"
                value={editingUser.profession}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, profession: e.target.value })
                }
                placeholder="Designer / Architect / Student"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Looking For / Hangout Vibe
              </label>
              <input
                type="text"
                value={editingUser.lookingFor}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, lookingFor: e.target.value })
                }
                placeholder="Coffee & Conversations"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Area / Neighborhood &amp; PIN
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingUser.neighborhood}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, neighborhood: e.target.value })
                  }
                  placeholder="Locality"
                  className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold"
                />
                <input
                  type="text"
                  maxLength={10}
                  value={editingUser.pincode}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, pincode: e.target.value })
                  }
                  placeholder="PIN"
                  className="w-24 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-2 font-semibold tabular-nums"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Full Private Address
              </label>
              <input
                type="text"
                value={editingUser.address}
                onChange={(e) => setEditingUser({ ...editingUser, address: e.target.value })}
                placeholder="Street address, flat/building, landmark"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Emergency Contact Name
              </label>
              <input
                type="text"
                value={editingUser.emergencyContactName}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, emergencyContactName: e.target.value })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Emergency Contact Phone
              </label>
              <input
                type="tel"
                value={editingUser.emergencyContactPhone}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, emergencyContactPhone: e.target.value })
                }
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Interests (comma-separated)
              </label>
              <input
                type="text"
                value={editingUser.interests.join(', ')}
                onChange={(e) =>
                  setEditingUser({
                    ...editingUser,
                    interests: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 12),
                  })
                }
                placeholder="Coffee, Heritage Walks, Cinema"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Languages (comma-separated)
              </label>
              <input
                type="text"
                value={editingUser.languages.join(', ')}
                onChange={(e) =>
                  setEditingUser({
                    ...editingUser,
                    languages: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 8),
                  })
                }
                placeholder="English, Hindi"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            <div className="sm:col-span-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center p-3 rounded-2xl bg-surface-container-lowest border border-outline-variant/40">
              <label className="flex items-center gap-2 font-bold text-error-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingUser.restrictedBooking)}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, restrictedBooking: e.target.checked })
                  }
                  className="rounded text-error"
                />
                Restrict New Bookings (Safety Hold)
              </label>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={editingUser.moderationNote || ''}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, moderationNote: e.target.value })
                  }
                  placeholder="Moderator / KYC review note..."
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-1.5 font-semibold"
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Bio / About Member
              </label>
              <textarea
                rows={2}
                value={editingUser.bio}
                onChange={(e) => setEditingUser({ ...editingUser, bio: e.target.value })}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>

            {/* Photos & Avatar Manager */}
            <div className="sm:col-span-4 p-3.5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase text-on-surface-variant">
                  User Photos &amp; Avatar ({editingUser.photos.length}/6)
                </span>
                <label className="px-3 py-1.5 rounded-xl bg-primary/15 text-primary-ink text-xs font-bold cursor-pointer">
                  + Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const dataUrl = await compressImageFileToDataUrl(f);
                        const nextPhotos = [...editingUser.photos, dataUrl].slice(0, 6);
                        setEditingUser({
                          ...editingUser,
                          avatar: editingUser.avatar || dataUrl,
                          photos: nextPhotos,
                        });
                      } catch (err) {
                        onToast(err instanceof Error ? err.message : 'Upload failed.', 'terracotta');
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {editingUser.photos.map((pic, idx) => (
                  <div
                    key={`${pic.slice(0, 24)}-${idx}`}
                    className={`relative w-16 h-20 rounded-xl overflow-hidden border-2 ${
                      editingUser.avatar === pic ? 'border-primary' : 'border-outline-variant/40'
                    }`}
                  >
                    <img
                      src={pic}
                      alt={`User upload ${idx + 1}`}
                      onClick={() => setEditingUser({ ...editingUser, avatar: pic })}
                      className="w-full h-full object-cover object-[50%_38%] cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const remaining = editingUser.photos.filter((_, i) => i !== idx);
                        setEditingUser({
                          ...editingUser,
                          photos: remaining,
                          avatar: editingUser.avatar === pic ? remaining[0] || '' : editingUser.avatar,
                        });
                      }}
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white text-[10px] font-bold"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={editPhotoUrlDraft}
                  onChange={(e) => setEditPhotoUrlDraft(e.target.value)}
                  placeholder="Add photo URL (https://...)"
                  className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-1.5 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = editPhotoUrlDraft.trim();
                    if (!clean || editingUser.photos.length >= 6) return;
                    const nextPhotos = [...editingUser.photos, clean];
                    setEditingUser({
                      ...editingUser,
                      photos: nextPhotos,
                      avatar: editingUser.avatar || clean,
                    });
                    setEditPhotoUrlDraft('');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-surface-container text-xs font-bold"
                >
                  Add URL
                </button>
              </div>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={busyId === editingUser.id}
                className="w-full py-2.5 rounded-xl bg-primary text-white font-extrabold disabled:opacity-60"
              >
                {busyId === editingUser.id ? 'Updating...' : 'Save Database Changes'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* User Records List */}
      {filteredUsers.length === 0 ? (
        <div className="p-8 rounded-2xl bg-surface-container-low text-center text-xs text-on-surface-variant">
          No users match the current search or filter criteria.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredUsers.map((u) => (
            <div
              key={u.id}
              className={`p-4 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                u.isDeleted
                  ? 'bg-error-container/15 border-error/30 opacity-80'
                  : 'bg-surface-container-low border-outline-variant/30'
              }`}
            >
              <div className="flex items-start gap-3">
                {u.avatar || u.photos[0] ? (
                  <img
                    src={u.avatar || u.photos[0]}
                    alt={u.displayName}
                    className="w-12 h-12 rounded-2xl object-cover object-[50%_38%] border border-outline-variant/40 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary-ink font-extrabold text-sm flex items-center justify-center shrink-0">
                    {u.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-sm text-on-surface">{u.displayName}</span>
                    {(u.gender || u.age) && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-surface-container text-on-surface">
                        {[u.gender, u.age ? `${u.age}y` : ''].filter(Boolean).join(', ')}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-primary/15 text-primary-ink">
                      {u.role}
                    </span>
                    {u.isAnonymous && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-secondary-fixed text-on-secondary-fixed">
                        Anonymous Visitor
                      </span>
                    )}
                    {u.photos.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary-ink">
                        {u.photos.length} pic{u.photos.length > 1 ? 's' : ''}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold inline-flex items-center gap-1 ${
                        getSemanticStatusStyle(u.kycStatus).badgeClass
                      }`}
                    >
                      <span aria-hidden="true">{getSemanticStatusStyle(u.kycStatus).emoji}</span>
                      <span>
                        {u.kycStatus}
                        {u.livenessCompleted ? ' + Selfie' : ''}
                      </span>
                    </span>
                    {u.restrictedBooking && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-900 dark:bg-amber-950/65 dark:text-amber-200">
                        🚫 Booking Restricted
                      </span>
                    )}
                    {u.isDeleted && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-error-container text-on-error-container">
                        Suspended
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-on-surface-variant flex flex-wrap gap-x-4 gap-y-1">
                    <span className="font-mono text-[11px]">{u.id}</span>
                    {u.email && (
                      <span className="flex items-center gap-1">
                        <Icon name="mail" className="text-[14px]" />
                        {u.email}
                      </span>
                    )}
                    {u.phone && (
                      <span className="flex items-center gap-1 tabular-nums">
                        <Icon name="smartphone" className="text-[14px]" />
                        {u.phone}
                      </span>
                    )}
                    <span>
                      Location:{' '}
                      <strong>
                        {[u.neighborhood, u.city, u.pincode].filter(Boolean).join(', ')}
                      </strong>
                    </span>
                    {u.address && (
                      <span>
                        Address: <strong>{u.address}</strong>
                      </span>
                    )}
                    {u.profession && (
                      <span>
                        Work: <strong>{u.profession}</strong>
                      </span>
                    )}
                    <span>
                      Plan: <strong>{u.planKey}</strong> ({u.enquiriesRemaining}/{u.enquiriesTotal} credits)
                    </span>
                    <span>
                      WA: <strong>{u.whatsappOptIn ? u.whatsappNumber || u.phone || 'On' : 'Opted out'}</strong>
                    </span>
                    <span className="tabular-nums">
                      Joined: {u.createdAt.slice(0, 10)}
                    </span>
                  </div>
                  {u.bio && (
                    <p className="text-[11px] text-on-surface-variant italic line-clamp-1">
                      &ldquo;{u.bio}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingUser(u);
                    setEditPassword('');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs font-bold hover:border-primary"
                >
                  Edit
                </button>
                {u.id !== currentUserId && (
                  <>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleToggleSuspend(u)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                        u.isDeleted
                          ? 'bg-tertiary text-white'
                          : 'bg-secondary-fixed text-on-secondary-fixed'
                      }`}
                    >
                      {u.isDeleted ? 'Restore' : 'Suspend'}
                    </button>
                    {canManageRoles && (
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => handlePermanentDelete(u)}
                        className="px-3 py-1.5 rounded-xl bg-error-container text-on-error-container text-xs font-bold"
                      >
                        Delete
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
