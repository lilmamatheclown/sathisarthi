import React, { useState } from 'react';
import { sathiApi, setAuthToken } from '../../api/client';
import { AUTH_HERO_URL, CITY_HUBS } from '../../data/sathiData';
import {
  ensureSupabaseClient,
  getSupabaseClient,
  hasSupabaseClient,
  normalizeIndianPhone,
} from '../../lib/supabase';
import { CityHub, UserSession } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';

interface AuthEligibilityModalProps {
  open: boolean;
  userSession: UserSession;
  whatsappOptIn?: boolean;
  whatsappNumber?: string;
  onSaveWhatsappPrefs?: (optIn: boolean, number: string) => Promise<void>;
  onClose: () => void;
  onSessionChange: (session: UserSession, message: string) => void;
  onSignedOut: () => void;
  onOpenAdmin: () => void;
}

export const AuthEligibilityModal: React.FC<AuthEligibilityModalProps> = ({
  open,
  userSession,
  whatsappOptIn = true,
  whatsappNumber = '',
  onSaveWhatsappPrefs,
  onClose,
  onSessionChange,
  onSignedOut,
  onOpenAdmin,
}) => {
  const [authTab, setAuthTab] = useState<'signup' | 'login'>('signup');
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  const [phoneFlow, setPhoneFlow] = useState<'otp' | 'password'>(
    hasSupabaseClient() ? 'otp' : 'password'
  );
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const [displayName, setDisplayName] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('+91 98290 44120');
  const [passwordInput, setPasswordInput] = useState('');
  const [city, setCity] = useState<CityHub>(userSession.city || 'Jaipur');
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [platonicConfirmed, setPlatonicConfirmed] = useState(true);
  const [waOptInDraft, setWaOptInDraft] = useState(whatsappOptIn);
  const [waNumDraft, setWaNumDraft] = useState(
    whatsappNumber || userSession.phone || '+91 98290 44120'
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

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
    const e164 = normalizeIndianPhone(phoneInput);
    if (e164.length < 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number (+91).');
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

    try {
      if (authTab === 'signup') {
        if (authMethod === 'email') {
          if (sb) {
            const { data, error } = await sb.auth.signUp({
              email: emailInput.trim(),
              password: passwordInput,
              options: {
                emailRedirectTo: window.location.origin,
                data: {
                  display_name: displayName.trim(),
                  city,
                  phone: normalizeIndianPhone(phoneInput),
                },
              },
            });
            if (error) throw error;
            if (data.session?.access_token) {
              const res = await sathiApi.exchangeSupabaseSession({
                accessToken: data.session.access_token,
                displayName: displayName.trim(),
                city,
              });
              if (res.session.token) setAuthToken(res.session.token);
              onSessionChange(res.session, `Welcome ${res.session.name}! 18+ account created.`);
              onClose();
            } else {
              setInfoMsg(
                `Verification link sent to ${emailInput.trim()}. Please confirm your email, then sign in.`
              );
            }
          } else {
            const res = await sathiApi.register({
              name: displayName.trim(),
              email: emailInput.trim(),
              phone: phoneInput.trim(),
              password: passwordInput,
              city,
              ageConfirmed: true,
              platonicConfirmed: true,
            });
            if (res.session.token) setAuthToken(res.session.token);
            onSessionChange(res.session, `Welcome ${res.session.name}! 18+ account created.`);
            onClose();
          }
        } else {
          // Phone + Password registration
          const res = await sathiApi.register({
            name: displayName.trim(),
            phone: normalizeIndianPhone(phoneInput),
            email: emailInput.trim() || undefined,
            password: passwordInput,
            city,
            ageConfirmed: true,
            platonicConfirmed: true,
          });
          if (res.session.token) setAuthToken(res.session.token);
          onSessionChange(res.session, `Welcome ${res.session.name}! 18+ mobile account created.`);
          onClose();
        }
      } else {
        // Sign In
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
          // Fallback to backend users table login (e.g. locally-created or migrated account)
          try {
            const res = await sathiApi.login(emailInput.trim(), passwordInput);
            if (res.session.token) setAuthToken(res.session.token);
            onSessionChange(res.session, `Signed in as ${res.session.name}.`);
            onClose();
            return;
          } catch {
            throw error || new Error('Invalid email or password.');
          }
        }

        const identifier =
          authMethod === 'phone' ? normalizeIndianPhone(phoneInput) : emailInput.trim();
        const res = await sathiApi.login(identifier, passwordInput);
        if (res.session.token) setAuthToken(res.session.token);
        onSessionChange(res.session, `Signed in as ${res.session.name}.`);
        onClose();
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
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-surface-container-lowest w-full max-w-3xl rounded-3xl border border-outline-variant/40 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 my-auto">
        {/* Left Editorial Column */}
        <div className="hidden md:flex md:col-span-5 flex-col justify-between bg-[#fff5f2] dark:bg-[#221614] p-6 border-r border-outline-variant/30">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-sm">
                स
              </div>
              <span className="font-extrabold text-primary-ink text-lg">Sathi</span>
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
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="w-full px-3 py-2 rounded-xl bg-tertiary-fixed/55 text-on-tertiary-fixed text-[11px] font-bold hover:bg-tertiary-fixed"
            >
              Open Admin & Moderation Login →
            </button>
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

          {/* Email vs Phone Selector */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('email');
                setOtpSent(false);
                resetMessages();
              }}
              className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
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
              className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                authMethod === 'phone'
                  ? 'border-primary bg-primary/10 text-primary-ink'
                  : 'border-outline-variant/50 bg-surface-container-low text-on-surface-variant'
              }`}
            >
              <Icon name="smartphone" className="text-[16px]" />
              Phone (+91)
            </button>
          </div>

          {userSession.signedIn && (
            <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/40 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-extrabold text-on-surface">
                    Active: {userSession.name} ({userSession.role})
                  </div>
                  <div className="text-[11px] text-on-surface-variant">
                    {userSession.email || userSession.phone}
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
            {authTab === 'signup' && !(authMethod === 'phone' && phoneFlow === 'otp' && otpSent) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Full Name / Alias
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g., Meera K."
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    City Hub
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value as CityHub)}
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
                  >
                    {CITY_HUBS.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {authMethod === 'email' ? (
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
                      Mobile (+91)
                    </label>
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+91 98290 44120"
                      className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold tabular-nums"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Password (min 8 chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter secure password"
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant">
                      Mobile Number (+91)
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
                        {phoneFlow === 'otp' ? 'Use Phone + Password instead' : 'Use SMS OTP instead'}
                      </button>
                    )}
                  </div>
                  <input
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 98290 44120"
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold tabular-nums"
                  />
                </div>

                {phoneFlow === 'otp' ? (
                  otpSent && (
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                        6-Digit SMS OTP Code
                      </label>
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
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                      Password (min 8 chars)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter secure password"
                      className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold"
                    />
                  </div>
                )}
              </>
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
                : authMethod === 'phone' && phoneFlow === 'otp'
                  ? otpSent
                    ? 'Verify OTP & Continue'
                    : 'Send 6-Digit SMS OTP'
                  : authTab === 'signup'
                    ? 'Create Verified 18+ Account'
                    : 'Sign In to Sathi'}
            </button>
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
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="px-3 py-1.5 rounded-xl bg-tertiary-fixed/50 text-on-tertiary-fixed text-[11px] font-bold"
            >
              Admin Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
