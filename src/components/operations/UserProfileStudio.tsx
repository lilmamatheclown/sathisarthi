import React, { useEffect, useState } from 'react';
import { sathiApi } from '../../api/client';
import { ALL_INDIAN_LANGUAGES, CITY_HUBS } from '../../data/sathiData';
import { CityHub, UserGender, UserSession } from '../../types/sathi';
import { compressImageFileToDataUrl } from '../../utils/imageUpload';
import { Icon } from '../common/Icon';
import { PasswordInput } from '../common/PasswordInput';
import { SathiSelect } from '../common/SathiSelect';

interface UserProfileStudioProps {
  userSession: UserSession;
  onSessionUpdated: (session: UserSession) => void;
  onAccountDeleted?: () => void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

const SUGGESTED_INTERESTS = [
  'Specialty Coffee',
  'Heritage Walks',
  'Indie Cinema',
  'Art Galleries',
  'Live Music',
  'Bookstores',
  'Food Trails',
  'Photography',
  'Fitness & Walks',
  'Board Games',
  'Comedy Shows',
  'Travel Stories',
];

const POPULAR_INDIAN_LANGUAGES = [
  'Hindi',
  'English',
  'Bengali',
  'Marathi',
  'Telugu',
  'Tamil',
  'Gujarati',
  'Urdu',
  'Kannada',
  'Malayalam',
  'Odia',
  'Punjabi',
  'Assamese',
  'Rajasthani',
];

const LOOKING_FOR_OPTIONS = [
  'Coffee & Conversations',
  'Weekend Explore Partner',
  'Event Plus-One',
  'Museum & Art Culture',
  'Fitness & Walk Buddy',
  'Flexible Platonic Hangouts',
];

export const UserProfileStudio: React.FC<UserProfileStudioProps> = ({
  userSession,
  onSessionUpdated,
  onAccountDeleted,
  onToast,
}) => {
  const [displayName, setDisplayName] = useState(userSession.name || '');
  const [legalName, setLegalName] = useState(userSession.legalName || '');
  const [pronouns, setPronouns] = useState(userSession.pronouns || '');
  const [dob, setDob] = useState(userSession.dob || '');
  const [city, setCity] = useState<CityHub>(userSession.city || 'Jaipur');
  const [stateName, setStateName] = useState(userSession.state || '');
  const [country, setCountry] = useState(userSession.country || 'India');
  const [gender, setGender] = useState<UserGender>(userSession.gender || '');
  const [ageInput, setAgeInput] = useState(userSession.age ? String(userSession.age) : '');
  const [avatar, setAvatar] = useState(userSession.avatar || '');
  const [photos, setPhotos] = useState<string[]>(userSession.photos || []);
  const [photoUrlDraft, setPhotoUrlDraft] = useState('');
  const [address, setAddress] = useState(userSession.address || '');
  const [neighborhood, setNeighborhood] = useState(userSession.neighborhood || '');
  const [pincode, setPincode] = useState(userSession.pincode || '');
  const [bio, setBio] = useState(userSession.bio || '');
  const [profession, setProfession] = useState(userSession.profession || '');
  const [interests, setInterests] = useState<string[]>(userSession.interests || []);
  const [customInterest, setCustomInterest] = useState('');
  const [languages, setLanguages] = useState<string[]>(userSession.languages || ['English', 'Hindi']);
  const [lookingFor, setLookingFor] = useState(userSession.lookingFor || '');
  const [emergencyContactName, setEmergencyContactName] = useState(
    userSession.emergencyContactName || ''
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    userSession.emergencyContactPhone || ''
  );
  const [whatsappOptIn, setWhatsappOptIn] = useState(userSession.whatsappOptIn ?? true);
  const [whatsappNumber, setWhatsappNumber] = useState(
    userSession.whatsappNumber || userSession.phone || ''
  );

  // Credentials state
  const [emailInput, setEmailInput] = useState(userSession.email || '');
  const [phoneInput, setPhoneInput] = useState(userSession.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingCreds, setSavingCreds] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    setDisplayName(userSession.name || '');
    setLegalName(userSession.legalName || '');
    setPronouns(userSession.pronouns || '');
    setDob(userSession.dob || '');
    setCity(userSession.city || 'Jaipur');
    setStateName(userSession.state || '');
    setCountry(userSession.country || 'India');
    setGender(userSession.gender || '');
    setAgeInput(userSession.age ? String(userSession.age) : '');
    setAvatar(userSession.avatar || '');
    setPhotos(userSession.photos || []);
    setAddress(userSession.address || '');
    setNeighborhood(userSession.neighborhood || '');
    setPincode(userSession.pincode || '');
    setBio(userSession.bio || '');
    setProfession(userSession.profession || '');
    setInterests(userSession.interests || []);
    setLanguages(userSession.languages && userSession.languages.length > 0 ? userSession.languages : ['English', 'Hindi']);
    setLookingFor(userSession.lookingFor || '');
    setEmergencyContactName(userSession.emergencyContactName || '');
    setEmergencyContactPhone(userSession.emergencyContactPhone || '');
    setWhatsappOptIn(userSession.whatsappOptIn ?? true);
    setWhatsappNumber(userSession.whatsappNumber || userSession.phone || '');
    setEmailInput(userSession.email || '');
    setPhoneInput(userSession.phone || '');
  }, [userSession]);

  if (!userSession.signedIn) {
    return (
      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-8 text-center space-y-2">
        <Icon name="person" className="text-[36px] text-primary-ink mx-auto" />
        <h3 className="text-base font-extrabold text-on-surface">Sign in to Manage Your Profile</h3>
        <p className="text-xs text-on-surface-variant">
          Create an Email, Phone (+91), or Anonymous Visitor account to save your photos, bio, gender, and address.
        </p>
      </div>
    );
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingPhoto(true);
    try {
      const nextPhotos = [...photos];
      for (const file of files) {
        if (nextPhotos.length >= 6) break;
        const dataUrl = await compressImageFileToDataUrl(file);
        nextPhotos.push(dataUrl);
      }
      setPhotos(nextPhotos);
      if (!avatar && nextPhotos[0]) setAvatar(nextPhotos[0]);
      onToast('Photo added. Click "Save Complete Profile" to persist to database.', 'teal');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to upload photo.', 'terracotta');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleAddPhotoUrl = () => {
    const clean = photoUrlDraft.trim();
    if (!clean) return;
    if (photos.length >= 6) {
      onToast('Maximum 6 gallery photos supported.', 'terracotta');
      return;
    }
    const next = [...photos, clean];
    setPhotos(next);
    if (!avatar) setAvatar(clean);
    setPhotoUrlDraft('');
  };

  const toggleChip = (list: string[], value: string, setter: (next: string[]) => void, max: number) => {
    if (list.includes(value)) {
      setter(list.filter((i) => i !== value));
    } else if (list.length < max) {
      setter([...list, value]);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAge = ageInput.trim() ? Number(ageInput.trim()) : null;
    if (parsedAge !== null && (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 99)) {
      onToast('Age must be between 18 and 99 years.', 'terracotta');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await sathiApi.updateMyProfile({
        displayName: displayName.trim(),
        legalName: legalName.trim() || undefined,
        pronouns: pronouns.trim() || undefined,
        dob: dob.trim() || undefined,
        city,
        state: stateName.trim() || undefined,
        country: country.trim() || undefined,
        gender,
        age: parsedAge,
        avatar: avatar || photos[0] || '',
        photos,
        address: address.trim(),
        neighborhood: neighborhood.trim(),
        pincode: pincode.trim(),
        bio: bio.trim(),
        profession: profession.trim(),
        interests,
        languages,
        lookingFor: lookingFor.trim(),
        emergencyContactName: emergencyContactName.trim(),
        emergencyContactPhone: emergencyContactPhone.trim(),
        whatsappOptIn,
        whatsappNumber: whatsappNumber.trim(),
      });
      onSessionUpdated(res.session);
      onToast('Your profile, photos, gender & address are saved in the database!', 'teal');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save profile.', 'terracotta');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCreds(true);
    try {
      const res = await sathiApi.updateMyCredentials({
        email: emailInput.trim(),
        phone: phoneInput.trim(),
        currentPassword: currentPassword || undefined,
        newPassword: newPassword.trim() || undefined,
      });
      onSessionUpdated(res.session);
      setCurrentPassword('');
      setNewPassword('');
      onToast('Login credentials updated and saved securely.', 'teal');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to update credentials.', 'terracotta');
    } finally {
      setSavingCreds(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 8 cols: Full Dating-Style Profile, Photos, Bio, Gender & Address */}
      <form
        onSubmit={handleSaveProfile}
        className="lg:col-span-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              Member Profile &amp; Photo Gallery
            </span>
            <h2 className="text-lg font-extrabold text-on-surface">
              Complete Profile Details (Stored in Database)
            </h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-surface-container-low text-[11px] font-bold text-on-surface-variant">
            ID: {userSession.id}
          </span>
        </div>

        {/* Multi-Photo Gallery */}
        <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/35 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-on-surface">
                Profile Photos ({photos.length}/6)
              </h3>
              <p className="text-[11px] text-on-surface-variant">
                Upload clear photos from your device or paste an image URL. Click any photo to set it as your main DP.
              </p>
            </div>
            <label className="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-extrabold cursor-pointer hover:bg-primary-container flex items-center gap-1.5">
              <Icon name="add_a_photo" className="text-[16px]" />
              {uploadingPhoto ? 'Uploading...' : 'Upload Photos'}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </label>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {photos.map((pic, idx) => {
              const isPrimary = avatar === pic || (!avatar && idx === 0);
              return (
                <div
                  key={`${pic.slice(0, 32)}-${idx}`}
                  className={`relative aspect-[4/5] rounded-2xl overflow-hidden border-2 group ${
                    isPrimary ? 'border-primary shadow-md' : 'border-outline-variant/40'
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`Set photo ${idx + 1} as main profile picture`}
                    aria-pressed={isPrimary}
                    onClick={() => setAvatar(pic)}
                    className="w-full h-full block focus-visible:outline-2 focus-visible:outline-primary-ink"
                  >
                    <img
                      src={pic}
                      alt={`Member photo ${idx + 1}`}
                      className="w-full h-full object-cover object-[50%_38%]"
                    />
                  </button>
                  {isPrimary && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-primary text-white text-[9px] font-extrabold">
                      Main
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Remove photo"
                    onClick={() => {
                      const remaining = photos.filter((_, i) => i !== idx);
                      setPhotos(remaining);
                      if (avatar === pic) setAvatar(remaining[0] || '');
                    }}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center opacity-90 hover:bg-error"
                  >
                    <Icon name="close" className="text-[14px]" />
                  </button>
                </div>
              );
            })}
            {photos.length === 0 && (
              <div className="col-span-3 sm:col-span-6 p-4 rounded-xl border border-dashed border-outline-variant text-center text-xs text-on-surface-variant">
                No photos uploaded yet — upload a selfie or add a photo URL below.
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={photoUrlDraft}
              onChange={(e) => setPhotoUrlDraft(e.target.value)}
              placeholder="Or paste https:// photo URL..."
              className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold"
            />
            <button
              type="button"
              onClick={handleAddPhotoUrl}
              className="px-3 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs font-bold hover:border-primary"
            >
              Add URL
            </button>
          </div>
        </div>

        {/* Identity & Personal Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Full Name / Display Name *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Gender
            </label>
            <SathiSelect
              ariaLabel="Gender"
              placeholder="Select gender"
              value={gender}
              onChange={(val) => setGender(val as UserGender)}
              options={[
                { value: '', label: 'Select gender', icon: 'user', iconClassName: 'text-on-surface-variant' },
                { value: 'Woman', label: 'Woman', icon: 'favorite', iconClassName: 'text-rose-600 dark:text-rose-400' },
                { value: 'Man', label: 'Man', icon: 'heart_handshake', iconClassName: 'text-sky-600 dark:text-sky-400' },
                { value: 'Non-binary', label: 'Non-binary', icon: 'sparkles', iconClassName: 'text-amber-600 dark:text-amber-400' },
                { value: 'Prefer not to say', label: 'Prefer not to say', icon: 'lock', iconClassName: 'text-on-surface-variant' },
              ]}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Age (18+)
            </label>
            <input
              type="number"
              min={18}
              max={99}
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
              placeholder="25"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold tabular-nums"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Legal Name (Private • Matches Aadhaar / ID)
            </label>
            <input
              type="text"
              value={legalName}
              onChange={(e) => setLegalName(e.target.value)}
              placeholder="Used only for KYC verification"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Pronouns
            </label>
            <input
              type="text"
              value={pronouns}
              onChange={(e) => setPronouns(e.target.value)}
              placeholder="e.g., she/her, he/him"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Date of Birth (18+)
            </label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 font-semibold tabular-nums"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Profession / College / Work
            </label>
            <input
              type="text"
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              placeholder="e.g., Product Designer at FinTech"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Ideal Hangout / Looking For
            </label>
            <SathiSelect
              ariaLabel="Ideal Hangout Style"
              placeholder="Choose hangout style..."
              value={lookingFor}
              onChange={setLookingFor}
              options={[
                { value: '', label: 'Choose hangout style...', icon: 'sparkles', iconClassName: 'text-primary-ink' },
                ...LOOKING_FOR_OPTIONS.map((opt) => ({
                  value: opt,
                  label: opt,
                  icon: 'heart_handshake',
                  iconClassName: 'text-tertiary-ink',
                })),
              ]}
            />
          </div>
        </div>

        {/* Bio */}
        <div className="text-xs">
          <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
            About Me / Bio ({bio.length}/600)
          </label>
          <textarea
            rows={3}
            maxLength={600}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your vibe, favorite cafes, books, or hobbies so companions know what conversations you enjoy..."
            className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
          />
        </div>

        {/* Interests & Languages */}
        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1.5">
              Interests ({interests.length}/12)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {SUGGESTED_INTERESTS.map((tag) => {
                const active = interests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleChip(interests, tag, setInterests, 12)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                      active
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customInterest}
                onChange={(e) => setCustomInterest(e.target.value)}
                placeholder="Add custom interest..."
                className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-1.5 font-semibold"
              />
              <button
                type="button"
                onClick={() => {
                  const t = customInterest.trim();
                  if (t && !interests.includes(t) && interests.length < 12) {
                    setInterests([...interests, t]);
                  }
                  setCustomInterest('');
                }}
                className="px-3 py-1.5 rounded-xl bg-surface-container border border-outline-variant/40 font-bold"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant">
                Languages Spoken ({languages.length}/10 — All Indian Languages)
              </label>
              <span className="text-[10px] font-semibold text-tertiary-ink">
                {ALL_INDIAN_LANGUAGES.length} languages supported
              </span>
            </div>
            <div className="mb-2 max-w-sm">
              <SathiSelect
                ariaLabel="Add spoken Indian language"
                size="sm"
                leadingIcon="translate"
                placeholder="Search & add any Indian language..."
                value=""
                onChange={(val) => {
                  if (val && !languages.includes(val) && languages.length < 10) {
                    setLanguages([...languages, val]);
                  }
                }}
                options={ALL_INDIAN_LANGUAGES.map((l) => ({
                  value: l.value,
                  label: l.label,
                  sublabel: l.nativeName,
                  badge: languages.includes(l.value)
                    ? 'Added'
                    : l.group.includes('Constitutional')
                      ? '8th Sched.'
                      : 'Regional',
                  icon: 'translate',
                  iconClassName: 'text-tertiary-ink',
                }))}
              />
            </div>
            {languages.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleChip(languages, lang, setLanguages, 10)}
                    className="px-3 py-1 rounded-full text-[11px] font-bold border bg-tertiary text-white border-tertiary inline-flex items-center gap-1"
                  >
                    <span>{lang}</span>
                    <Icon name="close" className="text-[12px]" />
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_INDIAN_LANGUAGES.map((lang) => {
                const active = languages.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleChip(languages, lang, setLanguages, 10)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                      active
                        ? 'bg-primary-fixed/70 text-primary-ink border-primary/40'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:border-primary/35'
                    }`}
                  >
                    {active ? `✓ ${lang}` : `+ ${lang}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Location & Address */}
        <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/35 space-y-3 text-xs">
          <div className="font-extrabold text-on-surface uppercase tracking-wider text-[11px]">
            Address, Locality &amp; Emergency Safety Contact (Private)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                City Hub
              </label>
              <SathiSelect
                ariaLabel="City Hub"
                variant="lowest"
                value={city}
                onChange={(val) => setCity(val as CityHub)}
                options={CITY_HUBS.map((h) => ({
                  value: h.id,
                  label: h.label,
                  icon: 'location_city',
                  iconClassName: 'text-tertiary-ink',
                }))}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                Area / Neighborhood
              </label>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="e.g., C-Scheme / Indiranagar"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                PIN Code
              </label>
              <input
                type="text"
                maxLength={10}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="302001"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
              Full Street Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Flat No., Street, Landmark"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                State / UT
              </label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g., Rajasthan, Karnataka"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="India"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                Emergency Contact Name
              </label>
              <input
                type="text"
                value={emergencyContactName}
                onChange={(e) => setEmergencyContactName(e.target.value)}
                placeholder="Trusted friend / family member"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                Emergency Contact Phone
              </label>
              <input
                type="tel"
                value={emergencyContactPhone}
                onChange={(e) => setEmergencyContactPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 font-semibold tabular-nums"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-outline-variant/30 grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappOptIn}
                onChange={(e) => setWhatsappOptIn(e.target.checked)}
                className="rounded text-tertiary"
              />
              Receive WhatsApp Notifications
            </label>
            <input
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="WhatsApp +91 number"
              className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 font-semibold tabular-nums"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="w-full py-3 rounded-2xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-xs disabled:opacity-60"
        >
          {savingProfile ? 'Saving Profile & Photos...' : 'Save Complete Profile & Details'}
        </button>
      </form>

      {/* Right 4 cols: Login Credentials & Visitor Account Upgrade */}
      <form
        onSubmit={handleSaveCredentials}
        className="lg:col-span-4 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 h-fit shadow-xs"
      >
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary-ink">
            Authentication &amp; Security
          </span>
          <h3 className="text-base font-extrabold text-on-surface">
            Login Credentials
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            {userSession.isAnonymous
              ? 'You are using an Anonymous Visitor session. Link an Email or +91 Phone and Password anytime to access your account from any device.'
              : 'Update your sign-in email, +91 phone number, or account password.'}
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Login Email Address
            </label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="you@example.in"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Login Mobile (+91)
            </label>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="+91 98290 44120"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold tabular-nums"
            />
          </div>

          {!userSession.isAnonymous && (
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Current Password (Required to change password)
              </label>
              <PasswordInput
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              {userSession.isAnonymous ? 'Set Password (min 6 chars)' : 'New Password (Optional)'}
            </label>
            <PasswordInput
              minLength={6}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 font-semibold"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingCreds}
          className="w-full py-2.5 rounded-xl bg-tertiary hover:bg-tertiary-container text-white text-xs font-extrabold disabled:opacity-60"
        >
          {savingCreds ? 'Updating Credentials...' : 'Save Login Credentials'}
        </button>

        <div className="pt-4 mt-4 border-t border-outline-variant/30 space-y-2.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-error-ink">
            DPDP Right to Erasure
          </div>
          <p className="text-[11px] text-on-surface-variant leading-relaxed">
            Permanently delete your account, profile photos, personal address, and session credentials. Financial escrow audit records may be anonymized per statutory rules.
          </p>
          <input
            type="text"
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder='Type "DELETE" to confirm'
            className="w-full rounded-xl border border-error/40 bg-error-container/15 px-3 py-2 text-xs font-bold"
          />
          <button
            type="button"
            disabled={deleteConfirm.trim().toUpperCase() !== 'DELETE' || deletingAccount}
            onClick={async () => {
              setDeletingAccount(true);
              try {
                await sathiApi.deleteMyAccount();
                setDeleteConfirm('');
                onToast('Your Yaarova account and personal data have been permanently deleted.', 'teal');
                onAccountDeleted?.();
              } catch (err) {
                onToast(err instanceof Error ? err.message : 'Unable to delete account.', 'terracotta');
              } finally {
                setDeletingAccount(false);
              }
            }}
            className="w-full py-2.5 rounded-xl bg-error text-white text-xs font-extrabold disabled:opacity-40"
          >
            {deletingAccount ? 'Deleting Account...' : 'Delete My Account Permanently'}
          </button>
        </div>
      </form>
    </div>
  );
};
