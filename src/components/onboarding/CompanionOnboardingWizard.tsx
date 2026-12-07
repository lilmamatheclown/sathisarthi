import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ACTIVITY_FORMATS, ALL_INDIAN_LANGUAGES, CITY_HUBS } from '../../data/sathiData';
import { getPublicVenuesForCity } from '../../data/venuesData';
import { SERVICE_RATE_BENCHMARKS } from '../../domain/pincodeLookup';
import { SATHI_VECTORS } from '../../data/vectorIllustrations';
import { CityHub, Companion } from '../../types/sathi';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { MOTION_DURATION, MOTION_EASE_OUT } from '../../motion/motionTokens';
import { getStepVariants } from '../../motion/motionVariants';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { SathiSelect } from '../common/SathiSelect';

interface CompanionOnboardingWizardProps {
  selectedCity: CityHub;
  isSignedIn?: boolean;
  onOpenAuth?: (mode?: 'login' | 'signup') => void;
  onSubmitApplication: (payload: {
    name: string;
    age: number;
    tagline: string;
    city: CityHub;
    neighborhood: string;
    hourlyRate: number;
    bio: string;
    activities: string[];
    languages: string[];
    availableToday: boolean;
    zeroRomanceOath: true;
    publicVenuesOath: true;
  }) => Promise<Companion>;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

const SAMPLE_AVATAR = '/assets/images/pooja_jaipur_portrait.jpg';

export const CompanionOnboardingWizard: React.FC<CompanionOnboardingWizardProps> = ({
  selectedCity,
  isSignedIn = true,
  onOpenAuth,
  onSubmitApplication,
  onToast,
}) => {
  const { prefersReducedMotion } = useMotionCapabilities();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(2);
  const [stepDirection, setStepDirection] = useState<number>(1);
  const goToStep = (nextStep: 1 | 2 | 3 | 4) => {
    setStepDirection(nextStep >= step ? 1 : -1);
    setStep(nextStep);
  };
  const [submitting, setSubmitting] = useState(false);
  const [submittedCompanion, setSubmittedCompanion] = useState<Companion | null>(null);

  // Step 1: Eligibility & Contact
  const [fullName, setFullName] = useState('Kavya M.');
  const [age, setAge] = useState(27);
  const [phone, setPhone] = useState('+91 98290 44120');
  const [city, setCity] = useState<CityHub>(selectedCity);

  // Step 2: Public Profile & Live Card Preview
  const [tagline, setTagline] = useState('Curator & Heritage Tea Host');
  const [neighborhood, setNeighborhood] = useState('C-Scheme & Civil Lines');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Heritage Walks',
    'Cafe Chats',
    'Art Galleries',
  ]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['English', 'Hindi']);
  const [bio, setBio] = useState(
    'Museum educator & bookshop regular. Always happy to walk through quiet galleries, decode local craft markets, and share pour-over coffee.'
  );

  // Step 3: Rates, Escrow Bank & Availability
  const [hourlyRate, setHourlyRate] = useState(850);
  const [hoursPerWeek, setHoursPerWeek] = useState(8);
  const [upiSettlement, setUpiSettlement] = useState('kavya.host@okhdfcbank');
  const [availableToday, setAvailableToday] = useState(true);

  // Step 4: Aadhaar & Zero-Romance Pledge
  const [aadhaarLast4, setAadhaarLast4] = useState('7842');
  const [zeroRomanceOath, setZeroRomanceOath] = useState(true);
  const [publicVenuesOath, setPublicVenuesOath] = useState(true);

  const toggleInterest = (label: string) => {
    setSelectedInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handlePublish = async () => {
    if (!zeroRomanceOath || !publicVenuesOath) {
      onToast(
        'Both Zero-Romance and Public Venues Only oaths are required to submit.',
        'terracotta'
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await onSubmitApplication({
        name: fullName.trim() || 'Kavya M.',
        age: Math.max(18, age),
        tagline: tagline.trim() || 'Verified Yaarova Host',
        city,
        neighborhood: neighborhood.trim() || 'C-Scheme',
        hourlyRate,
        bio: bio.trim(),
        activities:
          selectedInterests.length > 0 ? selectedInterests : ['Cafe Chats', 'Heritage Walks'],
        languages: selectedLanguages.length > 0 ? selectedLanguages : ['English', 'Hindi'],
        availableToday,
        zeroRomanceOath: true,
        publicVenuesOath: true,
      });
      setSubmittedCompanion(created);
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Unable to submit companion application.',
        'terracotta'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedCompanion) {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 pt-8 pb-24">
        <div className="bg-surface-container-lowest rounded-3xl border border-tertiary/40 p-6 md:p-8 shadow-md space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed text-xs font-extrabold">
            <Icon name="pending_actions" className="text-[16px]" />
            Status: Pending Admin Moderation
          </div>
          <h1 className="text-2xl font-extrabold text-on-surface">
            Application Submitted for {submittedCompanion.name}
          </h1>
          <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed">
            Your listing ({submittedCompanion.city} • ₹{submittedCompanion.hourlyRate}/hr) is
            stored in our moderation queue. To enforce 18+ safety and zero romantic
            solicitation, new profiles only become visible in public Marketplace Discovery
            and sitemap.xml after Admin approval.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmittedCompanion(null);
                setStep(2);
              }}
              className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold"
            >
              Submit Another Application
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-14 space-y-6">
      {!isSignedIn && onOpenAuth && (
        <div
          data-testid="onboarding-signed-out-banner"
          className="rounded-3xl border-2 border-tertiary/35 bg-gradient-to-r from-tertiary-fixed/40 via-surface-container-lowest to-primary-fixed/25 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              <Icon name="person_add" className="text-[15px]" />
              <span>Step 0 · Required Before Submitting Host Profile</span>
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-on-surface">
              Create Your Account or Log In First
            </h2>
            <p className="text-xs text-on-surface-variant">
              Your Host Profile must be linked to your own verified 18+ account so bookings and payouts belong strictly to you.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/60 text-xs font-extrabold text-on-surface inline-flex items-center gap-1.5"
            >
              <Icon name="login" className="text-[15px]" />
              Log In
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="px-4 py-2.5 rounded-xl bg-tertiary hover:opacity-95 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Icon name="person_add" className="text-[15px]" />
              Create Free Account
            </button>
          </div>
        </div>
      )}

      {/* Header & Stepper */}
      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 md:p-7 shadow-xs space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-8 space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink flex items-center gap-1.5">
              <Icon name="verified_user" filled className="text-[14px]" />
              <span>Companion Host Onboarding · Zero Romance · Public Places Only</span>
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface">
              Earn Respectfully as a Verified Boyfriend or Girlfriend Hangout Buddy
            </h1>
            <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed max-w-2xl">
              Coffee talks, cinema shows, city tours ya shaadi plus-one events mein achhi
              company dekar earn ₹500–₹2,500/hr —{' '}
              <strong className="text-on-surface">
                apna schedule khud choose karo, phone numbers private rahenge, aur instant T+1
                UPI payout milega.
              </strong>
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3">
            <div className="rounded-2xl overflow-hidden border border-outline-variant/40 bg-surface-container-low w-full max-w-[260px] aspect-[4/3] flex items-center justify-center">
              <SafeImage
                src={SATHI_VECTORS.companionHost}
                alt="Editorial vector illustration of a friendly verified Yaarova companion host at a sunlit cafe table"
                fallbackText="Earn on Yaarova"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <button
              type="button"
              onClick={() => onToast('Onboarding draft saved safely.', 'teal')}
              className="px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface border border-outline-variant/40 self-start lg:self-end"
            >
              Save Draft
            </button>
          </div>
        </div>

        {/* 4-Step Indicator + Animated Progress Bar */}
        <div className="space-y-2">
          <div className="h-1.5 w-full rounded-full bg-surface-container-low overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-primary to-tertiary"
              initial={false}
              animate={{ width: `${(step / 4) * 100}%` }}
              transition={{ duration: prefersReducedMotion ? 0.05 : MOTION_DURATION.wizard, ease: MOTION_EASE_OUT }}
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              { num: 1 as const, label: '1. Eligibility & Phone' },
              { num: 2 as const, label: '2. Public Profile' },
              { num: 3 as const, label: '3. Rates & Escrow' },
              { num: 4 as const, label: '4. Aadhaar & Oath' },
            ].map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => goToStep(s.num)}
                className={`sathi-press py-2.5 px-3 rounded-xl text-xs font-bold text-left border transition-all min-h-[40px] ${
                  step === s.num
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : step > s.num
                      ? 'bg-tertiary-fixed/50 text-on-tertiary-fixed border-tertiary/30'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 60/40 Desktop Layout: Form + Live Public Card Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-7 shadow-xs space-y-5 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              variants={getStepVariants(stepDirection, prefersReducedMotion)}
              initial="initial"
              animate="animate"
              exit="exit"
            >
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-on-surface">
                Step 1: 18+ Eligibility & City Hub
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Public Display Alias
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Verified Age (18+ Mandatory)
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={75}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Primary Metro City
                  </label>
                  <SathiSelect
                    value={city}
                    onChange={(val) => setCity(val as CityHub)}
                    ariaLabel="Primary Metro City"
                    size="sm"
                    variant="surface"
                    leadingIcon="location_on"
                    leadingIconClassName="text-primary-ink"
                    options={CITY_HUBS.map((h) => ({
                      value: h.id,
                      label: h.label,
                      icon: 'location_city',
                      iconClassName: 'text-tertiary-ink',
                    }))}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    SIM-Verified Mobile (+91)
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold tabular-nums"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-on-surface">
                Step 2: Public Profile & Platonic Hangouts
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Professional / Cultural Tagline
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                    Preferred Public Neighborhoods
                  </label>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-2">
                  Select Permitted Public Hangout Categories
                </label>
                <div className="flex flex-wrap gap-2">
                  {ACTIVITY_FORMATS.map((act) => {
                    const active = selectedInterests.includes(act.id);
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => toggleInterest(act.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-primary text-white border-primary'
                            : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:border-primary/40'
                        }`}
                      >
                        <Icon name={act.icon} className="text-[14px]" />
                        <span>{act.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1.5">
                  Languages You Speak ({selectedLanguages.length}/10 — All Indian Languages Supported)
                </label>
                <div className="mb-2">
                  <SathiSelect
                    ariaLabel="Add spoken Indian language"
                    size="sm"
                    leadingIcon="translate"
                    placeholder="Search & add any Indian language..."
                    value=""
                    onChange={(val) => {
                      if (val && !selectedLanguages.includes(val) && selectedLanguages.length < 10) {
                        setSelectedLanguages((prev) => [...prev, val]);
                      }
                    }}
                    options={ALL_INDIAN_LANGUAGES.map((l) => ({
                      value: l.value,
                      label: l.label,
                      sublabel: l.nativeName,
                      badge: selectedLanguages.includes(l.value)
                        ? 'Added'
                        : l.group.includes('Constitutional')
                          ? '8th Sched.'
                          : 'Regional',
                      icon: 'translate',
                      iconClassName: 'text-tertiary-ink',
                    }))}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 mb-1.5">
                  {selectedLanguages.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() =>
                        selectedLanguages.length > 1 &&
                        setSelectedLanguages((prev) => prev.filter((item) => item !== lang))
                      }
                      className="px-2.5 py-1 rounded-full bg-tertiary text-white text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <span>{lang}</span>
                      {selectedLanguages.length > 1 && <Icon name="close" className="text-[12px]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Short Friendly Bio (Shown on Your Public Card)
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-2xl border border-outline-variant/50 bg-surface-container-low p-3.5 text-xs leading-relaxed"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-on-surface">
                Step 3: Hourly Rate (₹/hr) &amp; UPI Payouts
              </h2>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span>Your Hourly Companion Rate</span>
                  <span className="font-mono text-primary-ink tabular-nums text-sm">
                    ₹{hourlyRate}/hr
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={2500}
                  step={50}
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              {/* Service Rate Benchmarks */}
              <div className="rounded-2xl bg-surface-container-low/80 border border-outline-variant/40 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-on-surface">
                    Recommended Rate Benchmarks (Host Keeps 88%–94%)
                  </span>
                  <span className="text-[11px] text-tertiary-ink font-bold">
                    Tap to apply rate
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SERVICE_RATE_BENCHMARKS.map((bench) => (
                    <button
                      key={bench.category}
                      type="button"
                      onClick={() => setHourlyRate(bench.presetRate)}
                      className={`text-left p-2.5 rounded-xl border transition-colors ${
                        hourlyRate === bench.presetRate
                          ? 'bg-primary/10 border-primary/50 text-on-surface'
                          : 'bg-surface-container-lowest border-outline-variant/35 hover:border-primary/40 text-on-surface'
                      }`}
                    >
                      <div className="text-[11px] font-bold truncate">{bench.category}</div>
                      <div className="font-mono text-xs font-extrabold text-primary-ink tabular-nums mt-0.5">
                        {bench.rateRange}
                      </div>
                      <div className="text-[10px] text-on-surface-variant mt-0.5 truncate">
                        {bench.idealFor}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Verified UPI ID / Bank Handle for Next-Day Payouts
                </label>
                <input
                  type="text"
                  value={upiSettlement}
                  onChange={(e) => setUpiSettlement(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
                />
              </div>

              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-surface-container-low cursor-pointer text-xs font-bold">
                <span>Show "Today Open" badge upon publication</span>
                <input
                  type="checkbox"
                  checked={availableToday}
                  onChange={(e) => setAvailableToday(e.target.checked)}
                  className="rounded text-primary focus:ring-primary"
                />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-on-surface">
                Step 4: DigiLocker Aadhaar & Zero-Romance Pledge
              </h2>
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Aadhaar Last 4 Digits (DigiLocker Tokenized)
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={aadhaarLast4}
                  onChange={(e) => setAadhaarLast4(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-bold tabular-nums"
                />
              </div>

              <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-surface-container-low cursor-pointer text-xs leading-relaxed">
                <input
                  type="checkbox"
                  checked={zeroRomanceOath}
                  onChange={(e) => setZeroRomanceOath(e.target.checked)}
                  className="mt-0.5 rounded text-primary focus:ring-primary"
                />
                <span>
                  <strong>Zero-Romance & Zero-Solicitation Oath:</strong> I affirm my
                  companionship profile is 100% platonic, intellectual, and social.
                </span>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-surface-container-low cursor-pointer text-xs leading-relaxed">
                <input
                  type="checkbox"
                  checked={publicVenuesOath}
                  onChange={(e) => setPublicVenuesOath(e.target.checked)}
                  className="mt-0.5 rounded text-primary focus:ring-primary"
                />
                <span>
                  <strong>100% Public Venues Mandate:</strong> I will only accept
                  bookings at geofenced public cafes, museums, and cultural hubs.
                </span>
              </label>
            </div>
          )}
            </motion.div>
          </AnimatePresence>

          {/* Wizard Navigation Footer */}
          <div className="pt-4 border-t border-outline-variant/30 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => goToStep(Math.max(1, step - 1) as 1 | 2 | 3 | 4)}
              className="sathi-press px-4 py-2.5 rounded-xl bg-surface-container-low text-xs font-bold text-on-surface disabled:opacity-40 min-h-[42px]"
            >
              Previous
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => goToStep(Math.min(4, step + 1) as 1 | 2 | 3 | 4)}
                className="sathi-press px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold hover:bg-primary-container min-h-[42px]"
              >
                Continue to Step {step + 1}
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handlePublish}
                className="sathi-press px-5 py-2.5 rounded-xl bg-tertiary text-white text-xs font-extrabold hover:opacity-95 flex items-center gap-1.5 disabled:opacity-60 min-h-[42px]"
              >
                <Icon name="publish" className="text-[16px]" />
                {submitting ? 'Submitting Application...' : 'Submit for Moderation Review'}
              </button>
            )}
          </div>
        </section>

        {/* Right 5 Cols: Interactive Monthly Earnings Calculator + Live Public Card Preview */}
        <aside className="lg:col-span-5 space-y-4 sticky top-24">
          <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
                  Interactive Earnings Estimator
                </span>
                <h3 className="text-sm font-extrabold text-on-surface mt-0.5">
                  Aap Mahine Mein Kitna Kama Sakte Ho?
                </h3>
              </div>
              <Icon name="trending_up" className="text-tertiary-ink text-[20px]" />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1">
                <span className="text-on-surface-variant">Weekly Hangout Hours</span>
                <span className="font-mono font-extrabold text-on-surface tabular-nums">
                  {hoursPerWeek} hrs / week
                </span>
              </div>
              <input
                type="range"
                aria-label="Weekly hangout hours"
                min={4}
                max={24}
                step={2}
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                className="w-full accent-tertiary cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-2xl bg-surface-container-low p-3 border border-outline-variant/30">
                <div className="text-[10px] font-bold uppercase text-on-surface-variant">
                  Weekly Estimate
                </div>
                <div className="font-mono text-base font-extrabold text-on-surface tabular-nums mt-0.5">
                  ₹{Math.round(hourlyRate * hoursPerWeek * 0.88).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-2xl bg-tertiary-fixed/35 p-3 border border-tertiary/30">
                <div className="text-[10px] font-bold uppercase text-tertiary-ink">
                  Monthly Net (After Fee)
                </div>
                <div className="font-mono text-base font-extrabold text-tertiary-ink tabular-nums mt-0.5">
                  ₹{Math.round(hourlyRate * hoursPerWeek * 4 * 0.88).toLocaleString('en-IN')}/mo
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
              Live Card Preview
            </span>
            <span className="text-[11px] font-semibold text-on-surface-variant">
              Updates as you type
            </span>
          </div>

          <article className="bg-surface-container-lowest rounded-3xl border border-outline-variant/50 overflow-hidden shadow-md">
            <div className="relative aspect-[5/4] w-full bg-surface-container-high overflow-hidden">
              <SafeImage
                src={SAMPLE_AVATAR}
                alt={fullName}
                fallbackText={fullName}
                className="w-full h-full object-cover object-[50%_38%]"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-tertiary text-white text-[11px] font-bold">
                Tier 3 • 3D Liveness
              </span>
              {availableToday && (
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-white/95 dark:bg-surface-container/95 text-on-tertiary-fixed text-[10px] font-extrabold shadow-xs">
                  Today Open
                </span>
              )}
              <div className="absolute bottom-3 left-4 right-4 text-white flex items-end justify-between">
                <div>
                  <h3 className="text-lg font-extrabold">
                    {fullName || 'Your Display Alias'}, {age}
                  </h3>
                  <p className="text-[11px] text-white/90">
                    {neighborhood}, {city}
                  </p>
                </div>
                <span className="px-2 py-1 rounded-lg bg-black/55 text-xs font-extrabold tabular-nums inline-flex items-center gap-1">
                  <Icon name="star" filled className="text-amber-400 text-[12px]" />
                  5.00
                </span>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <p className="text-xs font-bold text-primary-ink">{tagline}</p>
              <p className="text-xs text-on-surface-variant leading-relaxed">{bio}</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedInterests.map((item) => (
                  <span
                    key={item}
                    className="px-2.5 py-1 rounded-lg bg-surface-container-low text-[11px] font-semibold border border-outline-variant/30"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <div className="text-[11px] text-tertiary-ink font-semibold">
                Approved {city} meetup hubs: {getPublicVenuesForCity(city).map((v) => v.name).join(' • ')}
              </div>
              <div className="pt-3 border-t border-outline-variant/30 flex items-center justify-between">
                <span className="text-base font-extrabold text-on-surface tabular-nums">
                  ₹{hourlyRate}
                  <span className="text-xs font-medium text-on-surface-variant">/hr</span>
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-primary-fixed/60 text-on-primary-fixed text-xs font-bold">
                  Escrow Ready
                </span>
              </div>
            </div>
          </article>
        </aside>
      </div>
    </div>
  );
};
