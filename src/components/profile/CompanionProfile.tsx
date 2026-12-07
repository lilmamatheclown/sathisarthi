import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { getPublicVenuesForCity } from '../../data/venuesData';
import { calculateBookingQuote, inferCompanionStyle } from '../../domain/marketplaceRules';
import { BookingDraft, Companion, MapConfig, PaymentConfig } from '../../types/sathi';
import { triggerHaptic } from '../../motion/haptics';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { MOTION_DURATION, MOTION_EASE_OUT } from '../../motion/motionTokens';
import { DraggableBottomSheet } from '../common/DraggableBottomSheet';
import { HeartSaveButton } from '../common/HeartSaveButton';
import { HorizontalCarousel } from '../common/HorizontalCarousel';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { SathiSelect } from '../common/SathiSelect';
import { SathiInteractiveMap } from '../map/SathiInteractiveMap';

interface CompanionProfileProps {
  companion: Companion;
  isSaved: boolean;
  paymentConfig?: PaymentConfig;
  mapConfig?: MapConfig;
  onBack: () => void;
  onToggleSave: (companionId: string) => void;
  onProceedToCheckout: (draft: BookingDraft) => void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

export const CompanionProfile: React.FC<CompanionProfileProps> = ({
  companion,
  isSaved,
  paymentConfig,
  mapConfig,
  onBack,
  onToggleSave,
  onProceedToCheckout,
  onToast,
}) => {
  const { prefersReducedMotion } = useMotionCapabilities();
  const effectiveMinHours = Math.max(companion.minHours, paymentConfig?.minBookingHours ?? 2);
  const cityVenues = useMemo(
    () =>
      companion.publicSpots.length > 0 && companion.publicSpots[0]?.city === companion.city
        ? companion.publicSpots
        : getPublicVenuesForCity(companion.city),
    [companion.publicSpots, companion.city]
  );
  const [selectedActivityTitle, setSelectedActivityTitle] = useState(
    companion.permittedActivities[0]?.title || companion.activities[0] || 'Heritage & Architectural Walk'
  );
  const [selectedDate, setSelectedDate] = useState('Sat, Dec 06, 2026');
  const [selectedStartTime, setSelectedStartTime] = useState('03:30 PM');
  const [durationHours, setDurationHours] = useState<number>(effectiveMinHours);
  const [selectedVenue, setSelectedVenue] = useState(
    cityVenues[0]?.name || companion.preferredVenues[0] || 'Caffé Palladio'
  );
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    setDurationHours((prev) => Math.max(prev, effectiveMinHours));
  }, [effectiveMinHours]);

  useEffect(() => {
    setSelectedVenue(cityVenues[0]?.name || companion.preferredVenues[0] || 'Public Venue');
    setSelectedActivityTitle(
      companion.permittedActivities[0]?.title || companion.activities[0] || 'Social Coffee & Walk'
    );
  }, [companion.id, cityVenues]);

  const platformFeeInr = paymentConfig?.platformFeeInr ?? 150;
  const gstPercent = paymentConfig?.gstPercent ?? 18;

  const pricing = useMemo(() => {
    return calculateBookingQuote(
      companion.hourlyRate,
      durationHours,
      platformFeeInr,
      gstPercent
    );
  }, [companion.hourlyRate, durationHours, platformFeeInr, gstPercent]);

  const handleBookNow = () => {
    onProceedToCheckout({
      companion,
      activityTitle: selectedActivityTitle,
      date: selectedDate,
      durationHours,
      startTime: selectedStartTime,
      venueName: selectedVenue,
      baseFee: pricing.baseFee,
      platformFee: pricing.platformFee,
      gstFee: pricing.gstFee,
      totalEscrow: pricing.totalEscrow,
    });
  };

  const renderCalculatorBody = () => (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between border-b border-outline-variant/30 pb-3">
        <div>
          <span className="text-2xl font-extrabold text-on-surface tabular-nums">
            ₹{companion.hourlyRate}
          </span>
          <span className="text-xs font-semibold text-on-surface-variant"> / hour</span>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold flex items-center gap-1">
          <Icon name="lock" className="text-[13px]" />
          RBI Escrow Protected
        </span>
      </div>

      {/* Activity Format */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
          Permitted Public Activity
        </label>
        <SathiSelect
          ariaLabel="Permitted Public Activity"
          value={selectedActivityTitle}
          onChange={setSelectedActivityTitle}
          options={
            companion.permittedActivities.length > 0
              ? companion.permittedActivities.map((act) => ({
                  value: act.title,
                  label: act.title,
                  sublabel: `${act.duration} · ${act.pace}`,
                  icon: 'sparkles',
                  iconClassName: 'text-primary-ink',
                }))
              : [{ value: selectedActivityTitle, label: selectedActivityTitle, icon: 'sparkles', iconClassName: 'text-primary-ink' }]
          }
        />
      </div>

      {/* Date & Start Time */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
            Selected Date
          </label>
          <SathiSelect
            ariaLabel="Selected Date"
            value={selectedDate}
            onChange={setSelectedDate}
            options={[
              { value: 'Fri, Dec 05, 2026', label: 'Fri, Dec 05', icon: 'calendar_today', iconClassName: 'text-tertiary-ink' },
              { value: 'Sat, Dec 06, 2026', label: 'Sat, Dec 06', icon: 'calendar_today', iconClassName: 'text-tertiary-ink' },
              { value: 'Sun, Dec 07, 2026', label: 'Sun, Dec 07', icon: 'calendar_today', iconClassName: 'text-tertiary-ink' },
              { value: 'Thu, Dec 04, 2026', label: 'Thu, Dec 04', icon: 'calendar_today', iconClassName: 'text-tertiary-ink' },
            ]}
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
            Start Time
          </label>
          <SathiSelect
            ariaLabel="Start Time"
            align="right"
            value={selectedStartTime}
            onChange={setSelectedStartTime}
            options={[
              { value: '09:30 AM', label: '09:30 AM', sublabel: 'Morning walk / brunch', icon: 'sunrise', iconClassName: 'text-amber-500' },
              { value: '01:30 PM', label: '01:30 PM', sublabel: 'Afternoon café slot', icon: 'coffee', iconClassName: 'text-primary-ink' },
              { value: '03:30 PM', label: '03:30 PM', sublabel: 'Evening hangout', icon: 'sunset', iconClassName: 'text-rose-500 dark:text-rose-400' },
              { value: '04:30 PM', label: '04:30 PM', sublabel: 'Twilight / cinema', icon: 'film', iconClassName: 'text-sky-600 dark:text-sky-400' },
            ]}
          />
        </div>
      </div>

      {/* Duration Buttons */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
          Session Duration (Min {effectiveMinHours} hrs)
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[effectiveMinHours, effectiveMinHours + 1, effectiveMinHours + 2].map((hrs) => (
            <button
              key={hrs}
              type="button"
              onClick={() => setDurationHours(hrs)}
              className={`py-2 rounded-xl text-xs font-bold border transition-colors tabular-nums ${
                durationHours === hrs
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface-container-low text-on-surface border-outline-variant/40 hover:bg-surface-container'
              }`}
            >
              {hrs} Hours
            </button>
          ))}
        </div>
      </div>

      {/* Pre-Approved Public Venue */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
          Pre-Approved Public Venue
        </label>
        <SathiSelect
          ariaLabel="Pre-Approved Public Venue"
          value={selectedVenue}
          onChange={setSelectedVenue}
          options={cityVenues.map((spot) => ({
            value: spot.name,
            label: spot.name,
            sublabel: spot.area,
            icon: 'location_on',
            iconClassName: 'text-primary-ink',
          }))}
        />
      </div>

      {/* Itemized Escrow Breakdown */}
      <div className="bg-surface-container-low rounded-2xl p-4 space-y-2 border border-outline-variant/30">
        <div className="flex justify-between text-xs text-on-surface-variant">
          <span>
            Companion Honorarium ({durationHours} hrs × ₹{companion.hourlyRate})
          </span>
          <span className="font-bold text-on-surface tabular-nums">
            ₹{pricing.baseFee.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex justify-between text-xs text-on-surface-variant">
          <span>Geofencing & Escrow Safety Fee</span>
          <span className="font-bold text-on-surface tabular-nums">
            ₹{pricing.platformFee}
          </span>
        </div>
        <div className="flex justify-between text-xs text-on-surface-variant">
          <span>GST ({gstPercent}% on platform fee)</span>
          <span className="font-bold text-on-surface tabular-nums">
            ₹{pricing.gstFee}
          </span>
        </div>
        <div className="pt-2 border-t border-outline-variant/40 flex justify-between items-center">
          <span className="text-xs font-extrabold text-on-surface">
            Total Escrow Lock
          </span>
          <motion.span
            key={pricing.totalEscrow}
            initial={prefersReducedMotion ? false : { opacity: 0.65, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE_OUT }}
            className="text-lg font-extrabold text-primary-ink tabular-nums"
          >
            ₹{pricing.totalEscrow.toLocaleString('en-IN')}
          </motion.span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          triggerHaptic('selection');
          handleBookNow();
        }}
        className="sathi-press w-full py-3.5 rounded-2xl bg-primary hover:bg-primary-container text-white text-sm font-extrabold shadow-md transition-colors flex items-center justify-center gap-2 min-h-[48px]"
      >
        <Icon name="lock" className="text-[18px]" />
        Authorize & Lock Escrow
      </button>

      <p className="text-[11px] text-center text-on-surface-variant leading-relaxed">
        100% Public Cafés, Malls &amp; Events · Free refund if cancelled 4 hrs prior.
      </p>
    </div>
  );

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-28 md:pb-16 space-y-6">
      {/* Breadcrumb Back Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-on-surface hover:bg-surface-container-low transition-colors"
        >
          <Icon name="arrow_back" className="text-[16px]" />
          Back to {companion.city} Discovery
        </button>

        <div className="flex items-center gap-2">
          <HeartSaveButton
            variant="pill"
            isSaved={isSaved}
            ariaLabel={isSaved ? `Remove ${companion.name} from saved` : `Save ${companion.name}`}
            onToggle={() => onToggleSave(companion.id)}
          />
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              setShareCopied(true);
              window.setTimeout(() => setShareCopied(false), 2000);
              onToast(`${companion.name}'s profile link copied.`, 'teal');
            }}
            className="sathi-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-on-surface-variant hover:text-primary-ink min-h-[40px]"
          >
            <Icon name={shareCopied ? 'check' : 'share'} className="text-[16px]" />
            <span>{shareCopied ? 'Copied ✓' : 'Share Profile'}</span>
          </button>
        </div>
      </div>

      {/* Main 65/35 Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left 8 Cols: Dossier */}
        <div className="lg:col-span-8 space-y-6">
          {/* Profile Header Card */}
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <SafeImage
                src={companion.avatar}
                alt={companion.avatarAlt}
                fallbackText={companion.name}
                loading="eager"
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover object-[50%_38%] border-2 border-primary-fixed shrink-0 shadow-sm"
              />
              <div className="flex-1 space-y-2.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold">
                  <span
                    title="Verification tiers describe identity checks performed and do not guarantee personal conduct or safety."
                    className="px-2.5 py-1 rounded-lg bg-tertiary text-white inline-flex items-center gap-1"
                  >
                    <Icon name="verified_user" filled className="text-[14px]" />
                    Tier {companion.vettingTier} ·{' '}
                    {companion.verificationLabel
                      .replace(/^tier\s*\d+\s*[•·\-:]?\s*/i, '')
                      .trim() || 'Verified'}
                  </span>
                  <span className="text-tertiary-ink">
                    {inferCompanionStyle(companion) === 'girlfriend'
                      ? 'Girlfriend / Female Companion'
                      : 'Boyfriend / Male Companion'}
                  </span>
                  <span className="text-outline">·</span>
                  <span className="text-on-surface-variant">Strictly Platonic · Public Venues</span>
                  {companion.isDemo && (
                    <>
                      <span className="text-outline">·</span>
                      <span className="text-on-surface-variant font-medium">Sample Profile</span>
                    </>
                  )}
                </div>

                <div>
                  <h1 className="font-display text-2xl md:text-[30px] font-extrabold text-on-surface tracking-tight">
                    {companion.name}, {companion.age}
                  </h1>
                  <p className="text-sm font-bold text-primary-ink mt-0.5">
                    {companion.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-on-surface-variant">
                  <span className="flex items-center gap-1 font-semibold text-on-surface">
                    <Icon name="location_on" className="text-primary-ink text-[16px]" />
                    {companion.neighborhood}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-on-surface tabular-nums">
                    <Icon name="star" filled className="text-amber-500 dark:text-amber-400 text-[16px]" />
                    {companion.rating.toFixed(2)} ({companion.reviewCount} reviews)
                  </span>
                  <span className="flex items-center gap-1">
                    <Icon name="translate" className="text-[16px]" />
                    {companion.languages.join(' • ')}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="bg-surface-container-low rounded-xl px-3 py-2">
                    <div className="text-[10px] font-bold uppercase text-outline">
                      Member Since
                    </div>
                    <div className="text-xs font-extrabold text-on-surface tabular-nums">
                      {companion.memberSince}
                    </div>
                  </div>
                  <div className="bg-surface-container-low rounded-xl px-3 py-2">
                    <div className="text-[10px] font-bold uppercase text-outline">
                      Completion
                    </div>
                    <div className="text-xs font-extrabold text-tertiary-ink tabular-nums">
                      {companion.completionRate}
                    </div>
                  </div>
                  <div className="bg-surface-container-low rounded-xl px-3 py-2">
                    <div className="text-[10px] font-bold uppercase text-outline">
                      Avg Reply
                    </div>
                    <div className="text-xs font-extrabold text-on-surface tabular-nums">
                      {companion.avgResponse}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bio & Interests */}
            <div className="mt-6 pt-5 border-t border-outline-variant/30 space-y-4">
              <div>
                <h2 className="text-sm font-extrabold text-on-surface mb-2">
                  About {companion.name}
                </h2>
                <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed whitespace-pre-line">
                  {companion.extendedBio}
                </p>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-on-surface-variant">
                {companion.interests.map((interest, idx) => (
                  <span key={interest} className="inline-flex items-center gap-2">
                    {idx > 0 && <span className="text-outline">·</span>}
                    <span className="text-on-surface">{interest}</span>
                  </span>
                ))}
              </div>

              {/* First-Meet Icebreakers — Zero Awkwardness */}
              <div className="rounded-2xl bg-surface-container-low border border-outline-variant/35 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink flex items-center gap-1.5">
                    <Icon name="chat" className="text-[14px]" />
                    <span>First 10 Minutes Icebreakers · Bilkul No Awkward Silence</span>
                  </span>
                  <span className="text-[11px] text-on-surface-variant">Tap to copy opener</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    `Hi ${companion.name.split(' ')[0]}! Excited for a chill coffee hangout at ${selectedVenue}.`,
                    `Aapke hometown ya favorite ${companion.city} café stories sunne hain!`,
                    `Let us talk movies, local hidden food spots & weekend plans — strictly chill hangout.`,
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(prompt).catch(() => {});
                        onToast('Conversation starter copied! Paste in chat after booking.', 'teal');
                      }}
                      className="text-left px-3 py-2 rounded-xl bg-surface-container-lowest hover:border-primary/50 border border-outline-variant/40 text-xs text-on-surface transition-colors flex items-center gap-1.5"
                    >
                      <Icon name="content_copy" className="text-primary-ink text-[13px] shrink-0" />
                      <span>“{prompt}”</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Weekly Availability Matrix */}
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-on-surface">
                  Interactive Public Availability Matrix
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Click any available green slot to auto-populate your escrow booking panel.
                </p>
              </div>
              <span className="text-[11px] font-bold text-on-tertiary-fixed bg-tertiary-fixed/60 px-2.5 py-1 rounded-lg self-start">
                Daylight & Evening Public Windows
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[520px]">
                <thead>
                  <tr className="border-b border-outline-variant/35 text-[11px] font-extrabold uppercase text-on-surface-variant">
                    <th className="py-2.5 pr-3">Window</th>
                    {companion.availabilityMatrix[0]?.days.map((d) => (
                      <th key={d.day} className="py-2.5 px-2 text-center">
                        {d.day} ({d.dateLabel})
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/25 text-xs">
                  {companion.availabilityMatrix.map((row) => (
                    <tr key={row.slotLabel}>
                      <td className="py-3 pr-3 font-bold text-on-surface whitespace-nowrap">
                        {row.slotLabel}
                      </td>
                      {row.days.map((cell) => {
                        const formattedDate = `${cell.day}, ${cell.dateLabel}, 2026`;
                        const isSelected =
                          selectedDate === formattedDate &&
                          selectedStartTime === cell.startTime;
                        return (
                          <td key={cell.day} className="py-2.5 px-1.5 text-center">
                            {cell.status === 'available' ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDate(formattedDate);
                                  setSelectedStartTime(cell.startTime);
                                  onToast(
                                    `Slot selected: ${formattedDate} at ${cell.startTime}`,
                                    'teal'
                                  );
                                }}
                                className={`w-full py-2 px-2 rounded-xl font-bold text-[11px] border transition-all ${
                                  isSelected
                                    ? 'bg-primary text-white border-primary shadow-sm'
                                    : 'bg-tertiary-fixed/40 text-on-tertiary-fixed border-tertiary/30 hover:bg-tertiary-fixed'
                                }`}
                              >
                                {isSelected ? 'Selected ✓' : 'Available'}
                              </button>
                            ) : cell.status === 'booked' ? (
                              <span className="inline-block w-full py-2 px-2 rounded-xl bg-surface-container text-outline text-[11px] font-semibold">
                                Booked
                              </span>
                            ) : (
                              <span className="inline-block w-full py-2 px-2 rounded-xl bg-surface-container-low text-outline/70 text-[11px]">
                                Off
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Permitted Public Activities */}
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-on-surface">
              Permitted Public Hangout Formats
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {companion.permittedActivities.map((act) => {
                const active = selectedActivityTitle === act.title;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setSelectedActivityTitle(act.title)}
                    className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 ${
                      active
                        ? 'bg-primary-fixed/25 border-primary shadow-xs'
                        : 'bg-surface-container-low/60 border-outline-variant/35 hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-surface-container-lowest border border-outline-variant/35 flex items-center justify-center text-primary-ink">
                          <Icon name={act.icon} className="text-[18px]" />
                        </div>
                        <span className="text-xs font-extrabold text-on-surface">
                          {act.title}
                        </span>
                      </div>
                      {act.badge && (
                        <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold shrink-0">
                          {act.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed">
                      {act.description}
                    </p>
                    <div className="flex items-center justify-between text-[10px] font-bold text-outline pt-1">
                      <span>{act.duration}</span>
                      <span>{act.pace}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Pre-Approved Public Venues */}
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-on-surface flex items-center gap-2">
                  <Icon name="map" className="text-tertiary-ink text-[18px]" />
                  Pre-Approved Geofenced Venues
                </h2>
                <p className="text-[11px] text-on-surface-variant">
                  Inspect {companion.name.split(' ')[0]}’s public zone ({companion.neighborhood}) and select a meetup point on the map or cards.
                </p>
              </div>
              <span className="text-[11px] font-bold text-on-surface-variant">
                Click pin or card to select meetup point
              </span>
            </div>

            <SathiInteractiveMap
              mode="profile"
              city={companion.city}
              mapConfig={mapConfig}
              companions={[companion]}
              venues={cityVenues.map((v) => ({
                id: v.id,
                name: v.name,
                area: v.area,
                city: v.city,
                category: 'Cafes & Bookstores' as const,
                activityMatch: 'Cafe Chats',
                safetyHighlights: v.safetyNote,
                crowdLevel: 'High Footfall' as const,
                bestHours: '10:00 AM – 09:00 PM',
                metroOrLandmark: v.area,
              }))}
              selectedCompanionId={companion.id}
              selectedVenueId={selectedVenue}
              onSelectVenue={(v) => setSelectedVenue(v.name)}
              heightClassName="h-[300px] sm:h-[340px]"
            />

            {/* Mobile swipeable carousel for pre-approved venues when > 1 */}
            {companion.publicSpots.length > 1 && (
              <div className="md:hidden">
                <HorizontalCarousel
                  ariaLabel="Pre-approved public venues"
                  itemCount={companion.publicSpots.length}
                  showArrows={false}
                  swipeHintLabel="Swipe venues ← →"
                  railClassName="gap-3 pb-1"
                >
                  {companion.publicSpots.map((spot) => {
                    const chosen = selectedVenue === spot.name;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('selection');
                          setSelectedVenue(spot.name);
                        }}
                        className={`sathi-snap-item shrink-0 w-[82%] text-left rounded-2xl border overflow-hidden transition-all ${
                          chosen
                            ? 'border-primary ring-2 ring-primary/25 bg-primary-fixed/15'
                            : 'border-outline-variant/40 bg-surface-container-low/50'
                        }`}
                      >
                        <div className="aspect-[16/10] w-full bg-surface-container overflow-hidden relative">
                          <SafeImage
                            src={spot.image}
                            alt={spot.imageAlt}
                            fallbackText={spot.name}
                            className="w-full h-full object-cover object-center"
                          />
                          {chosen && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-primary text-white text-[10px] font-bold">
                              Selected
                            </span>
                          )}
                        </div>
                        <div className="p-3 space-y-1">
                          <div className="text-xs font-extrabold text-on-surface">{spot.name}</div>
                          <div className="text-[11px] font-semibold text-primary-ink">{spot.area}</div>
                          <p className="text-[11px] text-on-surface-variant line-clamp-2">{spot.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </HorizontalCarousel>
              </div>
            )}

            <div className={`${companion.publicSpots.length > 1 ? 'hidden md:grid' : 'grid'} grid-cols-1 md:grid-cols-3 gap-4`}>
              {companion.publicSpots.map((spot) => {
                const chosen = selectedVenue === spot.name;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedVenue(spot.name)}
                    className={`text-left rounded-2xl border overflow-hidden transition-all ${
                      chosen
                        ? 'border-primary ring-2 ring-primary/25 bg-primary-fixed/15'
                        : 'border-outline-variant/40 bg-surface-container-low/50 hover:border-primary/40'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full bg-surface-container overflow-hidden relative">
                      <SafeImage
                        src={spot.image}
                        alt={spot.imageAlt}
                        fallbackText={spot.name}
                        className="w-full h-full object-cover object-center"
                      />
                      {chosen && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-primary text-white text-[10px] font-bold">
                          Selected
                        </span>
                      )}
                    </div>
                    <div className="p-3 space-y-1">
                      <div className="text-xs font-extrabold text-on-surface">
                        {spot.name}
                      </div>
                      <div className="text-[11px] font-semibold text-primary-ink">
                        {spot.area}
                      </div>
                      <p className="text-[11px] text-on-surface-variant line-clamp-2">
                        {spot.description}
                      </p>
                      <div className="text-[10px] font-bold text-tertiary-ink pt-1 flex items-center gap-1">
                        <Icon name="verified" className="text-[12px]" />
                        {spot.safetyNote}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Verified Reviews */}
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-on-surface">
                Verified Post-Meetup Reviews
              </h2>
              <span className="text-xs font-extrabold text-tertiary-ink tabular-nums inline-flex items-center gap-1">
                <Icon name="star" filled className="text-amber-500 text-[14px]" />
                {companion.rating.toFixed(2)} ({companion.reviewCount} total)
              </span>
            </div>

            {companion.reviews.length === 0 ? (
              <p className="text-xs text-on-surface-variant bg-surface-container-low rounded-2xl p-4">
                All recent meetups completed with 100% platonic safety rating. Detailed notes
                appear after mutual client submissions.
              </p>
            ) : (
              <div className="space-y-3">
                {companion.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-surface-container-low/70 rounded-2xl border border-outline-variant/30 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary-fixed text-on-primary-fixed font-bold text-xs flex items-center justify-center">
                          {rev.initials}
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-on-surface">
                            {rev.author}
                          </div>
                          <div className="text-[10px] text-on-surface-variant">
                            {rev.activity} • {rev.duration}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-amber-600 dark:text-amber-300 tabular-nums">
                          {'★'.repeat(rev.rating)}
                        </div>
                        <div className="text-[10px] text-outline">{rev.date}</div>
                      </div>
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right 4 Cols: Sticky Desktop Escrow Calculator */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto sathi-scrollbar bg-surface-container-lowest rounded-3xl border border-outline-variant/50 p-6 shadow-md">
          {renderCalculatorBody()}
        </aside>
      </div>

      {/* Mobile Sticky Booking Bar (compact dock above mobile nav) */}
      <div className="lg:hidden fixed bottom-[calc(58px+env(safe-area-inset-bottom,0px))] inset-x-0 z-30 bg-surface-container-lowest/95 dark:bg-[#1a1817]/95 backdrop-blur-md border-t border-outline-variant/40 px-4 py-2 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <div className="text-sm font-extrabold text-on-surface tabular-nums">
            ₹{pricing.totalEscrow.toLocaleString('en-IN')}{' '}
            <span className="text-[11px] font-medium text-on-surface-variant">
              ({durationHours}h escrow)
            </span>
          </div>
          <div className="text-[10px] text-tertiary-ink font-bold truncate max-w-[180px]">
            {selectedDate} • {selectedStartTime}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            setMobileSheetOpen(true);
          }}
          className="sathi-press px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold shadow-sm min-h-[44px]"
        >
          Configure &amp; Book
        </button>
      </div>

      {/* Mobile Booking Sheet */}
      <DraggableBottomSheet
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        ariaLabel={`Book ${companion.name} via Escrow`}
        desktopVariant="sheet"
        maxWidthClassName="max-w-lg"
        className="px-5 pb-6 space-y-4"
      >
        <div className="space-y-4 pt-1">
          <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
            <span className="text-sm font-extrabold text-on-surface">
              Book {companion.name} via Escrow
            </span>
            <button
              type="button"
              aria-label="Close booking sheet"
              onClick={() => setMobileSheetOpen(false)}
              className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
          {renderCalculatorBody()}
        </div>
      </DraggableBottomSheet>
    </div>
  );
};
