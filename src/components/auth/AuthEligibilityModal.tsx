import React, { useEffect, useState } from 'react';
import { sathiApi, setAuthToken } from '../../api/client';
import { AUTH_HERO_URL, CITY_HUBS } from '../../data/sathiData';
import {
  ensureSupabaseClient,
  getSupabaseClient,
  hasSupabaseClient,
  normalizeIndianPhone,
} from '../../lib/supabase';
import { CityHub, UserGender, UserSession } from '../../types/sathi';
import { compressImageFileToDataUrl } from '../../utils/imageUpload';
import { Icon } from '../common/Icon';
import { BrandLogo } from '../common/BrandLogo';
import { PasswordInput } from '../common/PasswordInput';
import { SafeImage } from '../common/SafeImage';
import { SathiSelect } from '../common/SathiSelect';

interface AuthEligibilityModalProps {
  open: boolean;
  initialTab?: 'signup' | 'login';
  userSession: UserSession;
  whatsappOptIn?: boolean;
  whatsappNumber?: string;
  onSaveWhatsappPrefs?: (optIn: boolean, number: string) => Promise<void>;
  onClose: () => void;
  onAfterSignupIntent?: (intent: 'book' | 'profile' | 'host') => void;
  onSessionChange: (session: UserSession, message: string) => void;
  onSignedOut: () => void;
}

export const AuthEligibilityModal: React.FC<AuthEligibilityModalProps> = ({
  open,
  initialTab = 'signup',
  userSession,
  whatsappOptIn = true,
  whatsappNumber = '',
  onSaveWhatsappPrefs,
  onClose,
  onAfterSignupIntent,
  onSessionChange,
  onSignedOut,
}) => {
  const [authTab, setAuthTab] = useState<'signup' | 'login'>(initialTab);
  const [signupIntent, setSignupIntent] = useState<'book' | 'profile' | 'host'>('book');
  const [authMethod, setAuthMethod] = useState<'email' | 'phone' | 'anonymous'>('email');
  const [phoneFlow, setPhoneFlow] = useState<'otp' | 'password'>('password');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [countryCode, setCountryCode] = useState('+91');

  const [displayName, setDisplayName] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [signupWhatsappOptIn, setSignupWhatsappOptIn] = useState(true);
  const [city, setCity] = useState<CityHub>(userSession.city || 'Jaipur');
  const [gender, setGender] = useState<UserGender>('');
  const [ageInput, setAgeInput] = useState<string>('');
  const [avatarDraft, setAvatarDraft] = useState<string>('');
  const [addressInput, setAddressInput] = useState<string>('');
  const [neighborhoodInput, setNeighborhoodInput] = useState<string>('');
  const [pincodeInput, setPincodeInput] = useState<string>('');
  const [bioInput, setBioInput] = useState<string>('');
  const [showExtendedProfile, setShowExtendedProfile] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [platonicConfirmed, setPlatonicConfirmed] = useState(true);
  const [waOptInDraft, setWaOptInDraft] = useState(whatsappOptIn);
  const [waNumDraft, setWaNumDraft] = useState(
    whatsappNumber || userSession.phone || '+91 98290 44120'
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const t = setTimeout(() => setOtpCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [otpCooldown]);

  useEffect(() => {
    if (!open) return;
    setAuthTab(initialTab);
    if (initialTab === 'login') {
      setAuthMethod((prev) => (prev === 'anonymous' ? 'email' : prev));
    }
    setErrorMsg('');
    setInfoMsg('');
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const formatPhoneE164 = (raw: string): string => {
    const cleaned = raw.trim().replace(/[\s\-().]/g, '');
    if (!cleaned) return '';
    if (cleaned.startsWith('+')) return cleaned;
    const digits = cleaned.replace(/\D/g, '');
    if (!digits) return '';
    if (countryCode === '+91') return normalizeIndianPhone(digits);
    return `${countryCode}${digits}`;
  };

  const validateEligibility = () => {
    if (!ageConfirmed || !platonicConfirmed) {
      setErrorMsg(
        'You must confirm both 18+ Legal Eligibility and the Strictly Platonic Code of Conduct.'
      );
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const resetMessages = () => {
    setErrorMsg('');
    setInfoMsg('');
  };

  const handleSendPhoneOtp = async () => {
    if (!validateEligibility()) return;
    const sb = await ensureSupabaseClient();
    if (!sb) {
      setErrorMsg('Supabase SMS OTP is not configured yet. Use Phone + Password below.');
      return;
    }
    const e164 = formatPhoneE164(phoneInput);
    if (e164.length < 10) {
      setErrorMsg('Please enter a valid mobile number with country code.');
      return;
    }

    setLoading(true);
    resetMessages();
    try {
      const { error } = await sb.auth.signInWithOtp({
        phone: e164,
        options: {
          data: {
            display_name: displayName.trim() || undefined,
            city,
          },
        },
      });
      if (error) throw error;
      setOtpSent(true);
      setOtpCooldown(30);
      setInfoMsg(`6-digit OTP sent to ${e164}. Enter it below to verify.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to send SMS OTP. Check Supabase Phone provider settings or switch to Password mode.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    if (!validateEligibility()) return;
    const sb = getSupabaseClient();
    if (!sb) return;
    const e164 = normalizeIndianPhone(phoneInput);

    setLoading(true);
    resetMessages();
    try {
      const { data, error } = await sb.auth.verifyOtp({
        phone: e164,
        token: otpCode.trim(),
        type: 'sms',
      });
      if (error) throw error;
      const accessToken = data.session?.access_token;
      if (!accessToken) {
        throw new Error('Verification succeeded, please sign in again.');
      }
      const res = await sathiApi.exchangeSupabaseSession({
        accessToken,
        displayName: displayName.trim() || undefined,
        city,
      });
      if (res.session.token) setAuthToken(res.session.token);
      onSessionChange(res.session, `Mobile verified! Welcome ${res.session.name}.`);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid or expired OTP code.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEligibility()) return;

    if (authMethod === 'phone' && phoneFlow === 'otp') {
      if (!otpSent) {
        await handleSendPhoneOtp();
      } else {
        await handleVerifyPhoneOtp();
      }
      return;
    }

    setLoading(true);
    resetMessages();
    const sb = await ensureSupabaseClient();

    const parsedAge = ageInput.trim() ? Number(ageInput.trim()) : undefined;
    if (parsedAge !== undefined && (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 99)) {
      setErrorMsg('Age must be between 18 and 99 years.');
      setLoading(false);
      return;
    }

    try {
      if (authMethod === 'anonymous') {
        const res = await sathiApi.registerAnonymous({
          name: displayName.trim() || undefined,
          city,
          gender: gender || undefined,
          age: parsedAge,
          ageConfirmed: true,
          platonicConfirmed: true,
        });
        if (res.session.token) setAuthToken(res.session.token);
        onSessionChange(
          res.session,
          `Welcome ${res.session.name}! Anonymous 18+ visitor session saved.`
        );
        onAfterSignupIntent?.(signupIntent);
        onClose();
        return;
      }

      if (authTab === 'signup') {
        if (passwordInput !== confirmPasswordInput) {
          setErrorMsg('Passwords do not match. Please re-enter matching passwords.');
          setLoading(false);
          return;
        }
        if (authMethod === 'email') {
          const normalizedPhone = phoneInput.trim() ? formatPhoneE164(phoneInput) : undefined;
          const res = await sathiApi.register({
            name: displayName.trim(),
            email: emailInput.trim(),
            phone: normalizedPhone,
            password: passwordInput,
            city,
            gender: gender || undefined,
            age: parsedAge,
            avatar: avatarDraft || undefined,
            address: addressInput.trim() || undefined,
            neighborhood: neighborhoodInput.trim() || undefined,
            pincode: pincodeInput.trim() || undefined,
            bio: bioInput.trim() || undefined,
            whatsappOptIn: Boolean(normalizedPhone && signupWhatsappOptIn),
            whatsappNumber: normalizedPhone,
            ageConfirmed: true,
            platonicConfirmed: true,
          });
          if (res.session.token) setAuthToken(res.session.token);
          onSessionChange(res.session, `Welcome ${res.session.name}! 18+ account created.`);
          onAfterSignupIntent?.(signupIntent);
          onClose();
        } else {
          // Instant $0 Phone + Password registration (persisted directly to database)
          const normalizedPhone = formatPhoneE164(phoneInput);
          const res = await sathiApi.register({
            name: displayName.trim(),
            phone: normalizedPhone,
            email: emailInput.trim() || undefined,
            password: passwordInput,
            city,
            gender: gender || undefined,
            age: parsedAge,
            avatar: avatarDraft || undefined,
            address: addressInput.trim() || undefined,
            neighborhood: neighborhoodInput.trim() || undefined,
            pincode: pincodeInput.trim() || undefined,
            bio: bioInput.trim() || undefined,
            whatsappOptIn: signupWhatsappOptIn,
            whatsappNumber: normalizedPhone,
            ageConfirmed: true,
            platonicConfirmed: true,
          });
          if (res.session.token) setAuthToken(res.session.token);
          onSessionChange(res.session, `Welcome ${res.session.name}! 18+ mobile account created.`);
          onAfterSignupIntent?.(signupIntent);
          onClose();
        }
      } else {
        // Sign In (backend users table first, plus Supabase password sync fallback)
        const identifier =
          authMethod === 'phone' ? formatPhoneE164(phoneInput) : emailInput.trim();

        try {
          const res = await sathiApi.login(identifier, passwordInput);
          if (res.session.token) setAuthToken(res.session.token);
          onSessionChange(res.session, `Signed in as ${res.session.name}.`);
          onClose();
          return;
        } catch (localErr) {
          if (authMethod === 'email' && sb) {
            const { data, error } = await sb.auth.signInWithPassword({
              email: emailInput.trim(),
              password: passwordInput,
            });
            if (!error && data.session?.access_token) {
              const res = await sathiApi.exchangeSupabaseSession({
                accessToken: data.session.access_token,
              });
              if (res.session.token) setAuthToken(res.session.token);
              onSessionChange(res.session, `Signed in as ${res.session.name}.`);
              onClose();
              return;
            }
          }
          throw localErr;
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoPreset = async (preset: 'customer' | 'companion') => {
    setLoading(true);
    resetMessages();
    try {
      const res = await sathiApi.switchDemoSession(preset);
      if (res.session.token) setAuthToken(res.session.token);
      onSessionChange(
        res.session,
        `Switched sandbox session to ${res.session.name} (${res.session.role}).`
      );
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to switch demo account.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      const sb = getSupabaseClient();
      if (sb) await sb.auth.signOut();
      await sathiApi.logout();
    } catch {
      // ignore if token already cleared
    } finally {
      setAuthToken(undefined);
      onSignedOut();
      setLoading(false);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto sathi-backdrop-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Account Authentication"
        onClick={(e) => e.stopPropagation()}
        className="bg-surface-container-lowest w-full max-w-3xl rounded-t-3xl sm:rounded-3xl border border-outline-variant/40 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 my-0 sm:my-auto max-h-[92dvh] overflow-y-auto sathi-scrollbar sathi-sheet-up sm:animate-none"
      >
        {/* Left Editorial Column */}
        <div className="hidden md:flex md:col-span-5 flex-col justify-between bg-[#fff5f2] dark:bg-[#221614] p-6 border-r border-outline-variant/30">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BrandLogo size="sm" />
              <div>
                <span className="font-extrabold text-primary-ink text-lg block leading-none">
                  SathiSarthi
                </span>
                <span className="text-[10px] font-bold text-tertiary-ink tracking-wide">
                  Apni Vibe. Apne Log.
                </span>
              </div>
            </div>
            <h2 className="text-lg font-extrabold text-on-surface leading-snug">
              18+ Verified Platonic Community
            </h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Sign up or sign in securely with Email or Mobile (+91). Every member affirms
              18+ eligibility and signs our strictly platonic charter.
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden h-40 border border-outline-variant/30 my-3">
            <SafeImage
              src={AUTH_HERO_URL}
              alt="Platonic cafe companions in warm sunlit setting"
              fallbackText="Sathi"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              Quick Sandbox Accounts
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoPreset('customer')}
                className="px-2.5 py-2 rounded-xl bg-white dark:bg-surface-container border border-outline-variant/40 text-[11px] font-bold text-on-surface hover:border-primary"
              >
                Demo Customer
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoPreset('companion')}
                className="px-2.5 py-2 rounded-xl bg-white dark:bg-surface-container border border-outline-variant/40 text-[11px] font-bold text-on-surface hover:border-primary"
              >
                Demo Companion
              </button>
            </div>
          </div>
        </div>

        {/* Right Interactive Auth Form */}
        <div className="md:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="bg-surface-container-low p-1 rounded-xl flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signup');
                  setOtpSent(false);
                  resetMessages();
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                  authTab === 'signup' ? 'bg-primary text-white' : 'text-on-surface-variant'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  if (authMethod === 'anonymous') setAuthMethod('email');
                  setOtpSent(false);
                  resetMessages();
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                  authTab === 'login' ? 'bg-primary text-white' : 'text-on-surface-variant'
                }`}
              >
                Sign In
              </button>
            </div>
            <button
              type="button"
              aria-label="Close authentication modal"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>

          {/* Email vs Phone vs Anonymous Visitor Selector */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('email');
                setOtpSent(false);
                resetMessages();
              }}
              className={`py-2 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                authMethod === 'email'
                  ? 'border-primary bg-primary/10 text-primary-ink'
                  : 'border-outline-variant/50 bg-surface-container-low text-on-surface-variant'
              }`}
            >
              <Icon name="mail" className="text-[16px]" />
              Email
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod('phone');
                setOtpSent(false);
                resetMessages();
              }}
              className={`py-2 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                authMethod === 'phone'
                  ? 'border-primary bg-primary/10 text-primary-ink'
                  : 'border-outline-variant/50 bg-surface-container-low text-on-surface-variant'
              }`}
            >
              <Icon name="smartphone" className="text-[16px]" />
              Phone (+91)
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setAuthMethod('anonymous');
                setOtpSent(false);
                resetMessages();
              }}
              className={`py-2 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                authMethod === 'anonymous'
                  ? 'border-tertiary bg-tertiary/10 text-tertiary'
                  : 'border-outline-variant/50 bg-surface-container-low text-on-surface-variant'
              }`}
            >
              <Icon name="visibility_off" className="text-[16px]" />
              Quick Guest
            </button>
          </div>

          {authTab === 'signup' && !userSession.signedIn && (
            <div className="rounded-2xl bg-surface-container-low/80 border border-outline-variant/35 p-2.5 space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant px-0.5">
                After signing up, take me to:
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'book' as const, label: 'Explore & Book', icon: 'explore' },
                  { id: 'profile' as const, label: 'Edit My Profile', icon: 'account_circle' },
                  { id: 'host' as const, label: 'Apply as Host', icon: 'heart_handshake' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSignupIntent(opt.id)}
                    className={`py-1.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                      signupIntent === opt.id
                        ? 'bg-tertiary text-white border-tertiary'
                        : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/40 hover:text-on-surface'
                    }`}
                  >
                    <Icon name={opt.icon} className="text-[13px]" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {userSession.signedIn && (
            <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/40 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-extrabold text-on-surface">
                    Active: {userSession.name} ({userSession.role})
                  </div>
                  <div className="text-[11px] text-on-surface-variant">
                    {userSession.email || userSession.phone || 'Anonymous Visitor Session'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-surface-container border border-outline-variant/50 font-bold text-on-surface hover:text-error-ink"
                >
                  Sign Out
                </button>
              </div>

              {onSaveWhatsappPrefs && (
                <div className="pt-2.5 border-t border-outline-variant/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-[11px] font-bold text-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={waOptInDraft}
                        onChange={(e) => setWaOptInDraft(e.target.checked)}
                        className="rounded text-tertiary focus:ring-tertiary"
                      />
                      Receive Booking & Safety Notifications on WhatsApp
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={waNumDraft}
                      onChange={(e) => setWaNumDraft(e.target.value)}
                      placeholder="+91 98290 44120"
                      className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-[11px] font-semibold tabular-nums"
                    />
                    <button
                      type="button"
                      disabled={loading}
                      onClick={async () => {
                        setLoading(true);
                        resetMessages();
                        try {
                          await onSaveWhatsappPrefs(waOptInDraft, waNumDraft);
                          setInfoMsg('WhatsApp notification preference saved.');
                        } catch (err) {
                          setErrorMsg(err instanceof Error ? err.message : 'Save failed.');
                        } finally {
                          setLoading(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-tertiary text-white text-[11px] font-bold"
                    >
                      Save WA Prefs
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {(authTab === 'signup' || authMethod === 'anonymous') &&
              !(authMethod === 'phone' && phoneFlow === 'otp' && otpSent) && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                      {authMethod === 'anonymous' ? 'Display Alias (Optional)' : 'Full Name / Alias'}
                    </label>
                    <input
                      type="text"
                      required={authMethod !== 'anonymous'}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={authMethod === 'anonymous' ? 'Leave blank for Guest #' : 'e.g., Meera K.'}
                      className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                      City Hub
                    </label>
                    <SathiSelect
                      ariaLabel="City Hub"
                      align="right"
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
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                      Gender
                    </label>
                    <SathiSelect
                      ariaLabel="Gender"
                      placeholder="Select (Optional)"
                      value={gender}
                      onChange={(val) => setGender(val as UserGender)}
                      options={[
                        { value: '', label: 'Select (Optional)', icon: 'user', iconClassName: 'text-on-surface-variant' },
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
                      placeholder="e.g., 25"
                      className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold tabular-nums"
                    />
                  </div>
                </div>

                {authMethod !== 'anonymous' && (
                  <div className="pt-0.5">
                    <button
                      type="button"
                      onClick={() => setShowExtendedProfile((v) => !v)}
                      className="text-[11px] font-bold text-primary-ink hover:underline flex items-center gap-1"
                    >
                      <Icon
                        name={showExtendedProfile ? 'expand_less' : 'add_a_photo'}
                        className="text-[15px]"
                      />
                      {showExtendedProfile
                        ? 'Hide Profile Photo, Address & Bio'
                        : 'Add Profile Photo, Locality / Address & Bio (Optional)'}
                    </button>

                    {showExtendedProfile && (
                      <div className="mt-2 p-3 rounded-2xl bg-surface-container-low border border-outline-variant/40 space-y-2.5">
                        <div className="flex items-center gap-3">
                          {avatarDraft ? (
                            <img
                              src={avatarDraft}
                              alt="Profile preview"
                              className="w-12 h-12 rounded-2xl object-cover border border-outline-variant/40 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
                              <Icon name="person" className="text-[22px]" />
                            </div>
                          )}
                          <div className="flex-1 space-y-1">
                            <label className="block text-[10px] font-extrabold uppercase text-on-surface-variant">
                              Profile Photo (Upload or URL)
                            </label>
                            <div className="flex flex-wrap gap-2">
                              <label className="px-2.5 py-1.5 rounded-xl bg-primary/10 text-primary-ink text-[11px] font-bold cursor-pointer hover:bg-primary/20">
                                Choose Photo
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    try {
                                      const compressed = await compressImageFileToDataUrl(file);
                                      setAvatarDraft(compressed);
                                    } catch (err) {
                                      setErrorMsg(
                                        err instanceof Error ? err.message : 'Photo upload failed.'
                                      );
                                    }
                                  }}
                                />
                              </label>
                              {avatarDraft && (
                                <button
                                  type="button"
                                  onClick={() => setAvatarDraft('')}
                                  className="px-2.5 py-1.5 rounded-xl bg-error-container/50 text-on-error-container text-[11px] font-bold"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={neighborhoodInput}
                            onChange={(e) => setNeighborhoodInput(e.target.value)}
                            placeholder="Area / Locality (e.g., C-Scheme, Bandra)"
                            className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={pincodeInput}
                            onChange={(e) => setPincodeInput(e.target.value)}
                            placeholder="PIN Code (e.g., 302001)"
                            className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold tabular-nums"
                          />
                        </div>
                        <input
                          type="text"
                          value={addressInput}
                          onChange={(e) => setAddressInput(e.target.value)}
                          placeholder="Full Address (saved privately in DB, never public)"
                          className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold"
                        />
                        <textarea
                          rows={2}
                          value={bioInput}
                          onChange={(e) => setBioInput(e.target.value)}
                          placeholder="Short intro about hobbies, coffee spots, or interests..."
                          className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {authMethod === 'anonymous' ? (
              <div className="p-3.5 rounded-2xl bg-tertiary-fixed/30 border border-tertiary/20 text-xs space-y-1.5">
                <div className="font-extrabold text-on-surface flex items-center gap-1.5">
                  <Icon name="shield" className="text-[16px] text-tertiary" />
                  Anonymous &amp; Instant 18+ Visitor Account (Zero Cost)
                </div>
                <p className="text-[11px] text-on-surface-variant leading-relaxed">
                  No email, phone number, or SMS OTP required. Creates a real saved visitor profile in
                  our database so you can browse companions, save favourites, book meetups, and message securely.
                </p>
              </div>
            ) : authMethod === 'email' ? (
              <>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.in"
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold"
                  />
                </div>

                {authTab === 'signup' && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                      Mobile / WhatsApp (+91) — Optional
                    </label>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="Optional (+91 98290 44120)"
                      className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold tabular-nums"
                    />
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant">
                      Password (min 6 chars)
                    </label>
                    {authTab === 'login' && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!emailInput.trim() || !emailInput.includes('@')) {
                            setErrorMsg('Enter your registered email address first.');
                            return;
                          }
                          setLoading(true);
                          resetMessages();
                          try {
                            const res = await sathiApi.forgotPassword(emailInput.trim());
                            setInfoMsg(res.message);
                          } catch (err) {
                            setErrorMsg(err instanceof Error ? err.message : 'Unable to request reset.');
                          } finally {
                            setLoading(false);
                          }
                        }}
                        className="text-[11px] font-bold text-primary-ink hover:underline"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <PasswordInput
                    required
                    minLength={6}
                    autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter secure password"
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                  />
                </div>

                {authTab === 'signup' && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                      Confirm Password
                    </label>
                    <PasswordInput
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                    />
                  </div>
                )}
              </>
            ) : (
              <>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant">
                      Mobile Number (E.164)
                    </label>
                    {hasSupabaseClient() && (
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneFlow(phoneFlow === 'otp' ? 'password' : 'otp');
                          setOtpSent(false);
                          resetMessages();
                        }}
                        className="text-[11px] font-bold text-primary-ink hover:underline"
                      >
                        {phoneFlow === 'otp' ? 'Use Phone + Password (Free)' : 'Use SMS OTP instead'}
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <SathiSelect
                      ariaLabel="Country code"
                      className="w-28 shrink-0"
                      value={countryCode}
                      onChange={setCountryCode}
                      options={[
                        { value: '+91', label: '+91', sublabel: 'India', emoji: '🇮🇳' },
                        { value: '+971', label: '+971', sublabel: 'UAE', emoji: '🇦🇪' },
                        { value: '+44', label: '+44', sublabel: 'UK', emoji: '🇬🇧' },
                        { value: '+1', label: '+1', sublabel: 'USA / Canada', emoji: '🇺🇸' },
                        { value: '+65', label: '+65', sublabel: 'Singapore', emoji: '🇸🇬' },
                        { value: '+61', label: '+61', sublabel: 'Australia', emoji: '🇦🇺' },
                      ]}
                    />
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="98290 44120"
                      className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold tabular-nums"
                    />
                  </div>
                </div>

                {authTab === 'signup' && phoneFlow === 'password' && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                      Email Address — Optional
                    </label>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Optional for receipts & backup login"
                      className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold"
                    />
                  </div>
                )}

                {phoneFlow === 'otp' ? (
                  otpSent && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-bold uppercase text-on-surface-variant">
                          6-Digit SMS OTP Code
                        </label>
                        <button
                          type="button"
                          disabled={otpCooldown > 0 || loading}
                          onClick={handleSendPhoneOtp}
                          className="text-[11px] font-bold text-primary-ink hover:underline disabled:opacity-50"
                        >
                          {otpCooldown > 0 ? `Resend in ${otpCooldown}s` : 'Resend OTP'}
                        </button>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 6-digit OTP"
                        className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold tracking-widest tabular-nums"
                      />
                    </div>
                  )
                ) : (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                        Password (min 6 chars)
                      </label>
                      <PasswordInput
                        required
                        minLength={6}
                        autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Enter secure password"
                        className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                      />
                    </div>
                    {authTab === 'signup' && (
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                          Confirm Password
                        </label>
                        <PasswordInput
                          required
                          minLength={6}
                          autoComplete="new-password"
                          value={confirmPasswordInput}
                          onChange={(e) => setConfirmPasswordInput(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                        />
                      </div>
                    )}
                  </>
                )}
              </>
            )}

            {authTab === 'signup' && authMethod !== 'anonymous' && (
              <label className="flex items-start gap-2.5 text-[11px] text-on-surface leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={signupWhatsappOptIn}
                  onChange={(e) => setSignupWhatsappOptIn(e.target.checked)}
                  className="mt-0.5 rounded text-tertiary focus:ring-tertiary"
                />
                <span>
                  Receive booking &amp; safety alerts on <strong>WhatsApp</strong> (when mobile provided)
                </span>
              </label>
            )}

            <div className="space-y-2 pt-1">
              <label className="flex items-start gap-2.5 text-[11px] text-on-surface leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  className="mt-0.5 rounded text-primary focus:ring-primary"
                />
                <span>
                  I confirm I am <strong>18 years of age or older</strong>.
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-[11px] text-on-surface leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={platonicConfirmed}
                  onChange={(e) => setPlatonicConfirmed(e.target.checked)}
                  className="mt-0.5 rounded text-primary focus:ring-primary"
                />
                <span>
                  I agree to the <strong>Strictly Platonic Code of Conduct</strong>{' '}
                  (public venues only, zero romantic solicitation).
                </span>
              </label>
            </div>

            {infoMsg && (
              <div className="p-2.5 rounded-xl bg-tertiary-fixed/50 text-on-tertiary-fixed text-[11px] font-bold flex items-center gap-1.5">
                <Icon name="check_circle" className="text-[15px]" />
                {infoMsg}
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-error-container text-on-error-container text-[11px] font-bold flex items-center gap-1.5">
                <Icon name="error" className="text-[15px]" />
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold transition-colors disabled:opacity-60"
            >
              {loading
                ? 'Authenticating...'
                : authMethod === 'anonymous'
                  ? 'Continue as Quick Guest Profile'
                  : authMethod === 'phone' && phoneFlow === 'otp'
                    ? otpSent
                      ? 'Verify OTP & Continue'
                      : 'Send 6-Digit SMS OTP'
                    : authTab === 'signup'
                      ? 'Create Free 18+ Account'
                      : 'Log In to SathiSarthi'}
            </button>

            <div className="text-center text-[11px] text-on-surface-variant pt-0.5">
              {authTab === 'signup' ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('login');
                      if (authMethod === 'anonymous') setAuthMethod('email');
                      resetMessages();
                    }}
                    className="font-extrabold text-primary-ink hover:underline"
                  >
                    Log In here →
                  </button>
                </>
              ) : (
                <>
                  New to SathiSarthi?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('signup');
                      resetMessages();
                    }}
                    className="font-extrabold text-primary-ink hover:underline"
                  >
                    Create Free Account →
                  </button>
                </>
              )}
            </div>
          </form>

          {/* Mobile quick presets */}
          <div className="md:hidden flex flex-wrap gap-2 pt-2 border-t border-outline-variant/30">
            <button
              type="button"
              onClick={() => handleDemoPreset('customer')}
              className="px-3 py-1.5 rounded-xl bg-surface-container-low text-[11px] font-bold"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => handleDemoPreset('companion')}
              className="px-3 py-1.5 rounded-xl bg-surface-container-low text-[11px] font-bold"
            >
              Demo Companion
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
