import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SATHI_VECTORS } from '../../data/vectorIllustrations';
import { SubscriptionPlan } from '../../types/sathi';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { MOTION_DURATION, MOTION_EASE_OUT } from '../../motion/motionTokens';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';

interface MembershipPricingProps {
  plans: SubscriptionPlan[];
  currentPlan: string;
  planPaymentsEnabled?: boolean;
  onSelectPlan: (planKey: string, billingCycle: 'monthly' | 'annual') => Promise<void> | void;
}

export const MembershipPricing: React.FC<MembershipPricingProps> = ({
  plans,
  currentPlan,
  planPaymentsEnabled = true,
  onSelectPlan,
}) => {
  const { prefersReducedMotion } = useMotionCapabilities();
  const [audience, setAudience] = useState<'customer' | 'companion'>('customer');
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');

  const activePlans = plans.filter((p) => p.audience === audience && p.active);

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-8">
      {/* Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-outline-variant/40 bg-surface-container-lowest shadow-xs grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-7 p-6 md:p-8 space-y-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
            Simple &amp; Transparent Membership Plans
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface tracking-tight">
            Clear Plans for Friendly Hangouts &amp; Companion Hosts — Zero Hidden Fees
          </h1>
          <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed">
            Every plan includes 100% public-venue bookings, masked phone numbers, and
            1-click cancellation anytime — bilkul simple pricing.
          </p>

          {/* Audience & Billing Toggles */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="bg-surface-container-low p-1 rounded-xl flex items-center gap-1">
              <button
                type="button"
                onClick={() => setAudience('customer')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold ${
                  audience === 'customer'
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-on-surface-variant'
                }`}
              >
                Explorer / Customer Plans
              </button>
              <button
                type="button"
                onClick={() => setAudience('companion')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold ${
                  audience === 'companion'
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-on-surface-variant'
                }`}
              >
                Companion Host Plans
              </button>
            </div>

            <div className="bg-surface-container-low p-1 rounded-xl flex items-center gap-1">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`px-3 py-2 rounded-lg text-xs font-bold ${
                  billing === 'monthly'
                    ? 'bg-surface-container-lowest text-on-surface shadow-xs'
                    : 'text-on-surface-variant'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling('annual')}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                  billing === 'annual'
                    ? 'bg-tertiary text-white shadow-xs'
                    : 'text-on-surface-variant'
                }`}
              >
                Annual
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    billing === 'annual'
                      ? 'bg-white/20 text-white'
                      : 'bg-tertiary-fixed text-on-tertiary-fixed'
                  }`}
                >
                  Save 20%
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 flex items-center justify-center p-4 md:p-5 bg-surface-container-low">
          <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden border border-outline-variant/30 bg-surface-container">
            <SafeImage
              src={SATHI_VECTORS.heroHangout}
              alt="Friends sharing conversation over coffee at a public sunlit cafe"
              fallbackText="Yaarova Membership"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Pricing Grid */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          activePlans.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 max-w-4xl mx-auto'
        }`}
      >
        {activePlans.map((plan) => {
          const price = billing === 'monthly' ? plan.monthlyPriceInr : plan.annualPriceInr;
          const isCurrent = currentPlan === plan.name;
          return (
            <div
              key={plan.key}
              className={`rounded-3xl border p-6 flex flex-col justify-between gap-6 transition-all ${
                plan.highlighted
                  ? 'bg-surface-container-lowest border-primary shadow-md ring-2 ring-primary/15'
                  : 'bg-surface-container-lowest border-outline-variant/40 shadow-xs'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-base font-extrabold text-on-surface">
                    {plan.name}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                      plan.highlighted
                        ? 'bg-primary text-white'
                        : 'bg-tertiary-fixed text-on-tertiary-fixed'
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <motion.span
                    key={`${plan.key}-${billing}`}
                    initial={prefersReducedMotion ? false : { opacity: 0.65, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE_OUT }}
                    className="text-3xl font-extrabold text-on-surface tabular-nums"
                  >
                    ₹{price}
                  </motion.span>
                  <span className="text-xs font-semibold text-on-surface-variant">
                    / month
                  </span>
                  {billing === 'annual' && plan.monthlyPriceInr > 0 && (
                    <span className="text-xs line-through text-outline tabular-nums">
                      ₹{plan.monthlyPriceInr}
                    </span>
                  )}
                </div>

                {plan.description && (
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {plan.description}
                  </p>
                )}
                {plan.commissionNote && (
                  <div className="inline-block px-2.5 py-0.5 rounded-lg bg-primary-fixed/40 text-primary-ink text-[11px] font-bold">
                    {plan.commissionNote}
                  </div>
                )}

                <ul className="space-y-2.5 pt-2 border-t border-outline-variant/30">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-on-surface-variant"
                    >
                      <Icon
                        name="check_circle"
                        filled
                        className="text-tertiary-ink text-[16px] shrink-0 mt-0.5"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={!planPaymentsEnabled && price > 0}
                onClick={() => onSelectPlan(plan.key, billing)}
                className={`sathi-press w-full py-3 rounded-2xl text-xs font-extrabold transition-colors disabled:opacity-55 min-h-[44px] ${
                  isCurrent
                    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                    : plan.highlighted
                      ? 'bg-primary hover:bg-primary-container text-white'
                      : 'bg-surface-container-low hover:bg-surface-container text-on-surface border border-outline-variant/40'
                }`}
              >
                {isCurrent
                  ? 'Current Active Plan ✓'
                  : !planPaymentsEnabled && price > 0
                    ? 'Paid Plan Upgrades Paused'
                    : `Switch to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Safety Guarantee */}
      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
            <Icon name="verified_user" filled className="text-[22px]" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-on-surface">
              Clear Cancellation &amp; Refund Protection
            </h3>
            <p className="text-xs text-on-surface-variant">
              Subscriptions never auto-lock active booking balances. Cancel anytime from Account
              Settings with zero hidden exit fees.
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-tertiary-ink shrink-0">
          IT Rules 2021 & DPDP Compliant
        </span>
      </div>
    </div>
  );
};
