import React from 'react';
import { SATHI_VECTORS } from '../../data/vectorIllustrations';
import { AppRoute, OperationsSubTab } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';

interface AboutSathiPageProps {
  onNavigate: (route: AppRoute, opsTab?: OperationsSubTab) => void;
}

const SCREENING_STAGES = [
  {
    step: '01',
    title: 'DigiLocker Govt ID Check',
    desc: 'Every companion and customer verifies 18+ age and real identity via encrypted DigiLocker / Aadhaar checks before messaging opens.',
    icon: 'verified_user',
  },
  {
    step: '02',
    title: '3D Live Selfie Verification',
    desc: 'Liveness motion check ensures profile photos match the real person arriving at your café, cinema, or mall meetup.',
    icon: 'photo_camera',
  },
  {
    step: '03',
    title: 'Police & Boundary Screening',
    desc: 'Tier 4 hosts submit Police Clearance Certificates plus mandatory passing scores on Yaarova’s Strictly Platonic Conduct charter.',
    icon: 'shield_lock',
  },
  {
    step: '04',
    title: 'Public Venue & Masked Safety',
    desc: 'Phone numbers stay masked forever. GPS arrival check-in and 1-tap Trust Desk SOS keep every hangout completely transparent.',
    icon: 'storefront',
  },
];

export const AboutSathiPage: React.FC<AboutSathiPageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-10">
      {/* Top Hero Split */}
      <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xs">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-tertiary-ink">
            About Yaarova · India’s Platonic Social Hangout Platform
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold leading-tight text-on-surface">
            Friendly Boyfriend &amp; Girlfriend Style Company — Without Dating Pressure
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Millions of students, remote workers, and newcomers across Indian cities want simple,
            dignified company for a Saturday coffee, Friday movie, local bazaar run, or family
            shaadi — without endless dating app swipes or matrimony family calls.
          </p>
          <p className="text-sm font-semibold text-on-surface leading-relaxed">
            Yaarova gives you instant access to verified Girlfriend and Boyfriend hangout buddies
            across Jaipur, Delhi NCR, Bengaluru, Mumbai, Pune, and Ahmedabad in 100% public places.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="sathi-press px-5 py-3 rounded-2xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold flex items-center gap-2 min-h-[44px]"
            >
              <Icon name="explore" className="text-[17px]" />
              Browse Verified Companions
            </button>
            <button
              type="button"
              onClick={() => onNavigate('venues')}
              className="sathi-press px-5 py-3 rounded-2xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/50 text-on-surface text-xs font-bold flex items-center gap-2 min-h-[44px]"
            >
              <Icon name="storefront" className="text-tertiary-ink text-[17px]" />
              Explore Safe Public Venues
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-outline-variant/40 bg-surface-container-low aspect-[4/3] flex items-center justify-center">
          <SafeImage
            src={SATHI_VECTORS.platonicPromise}
            alt="Editorial illustration of two smiling companions walking comfortably past an outdoor bookstore and cafe"
            fallbackText="Yaarova Strictly Platonic Charter"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>

      {/* Quantitative Trust Numbers */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { value: '100%', label: 'Public Places Mandatory', detail: 'Cafés, malls, cinemas & banquets only' },
          { value: '6 Cities', label: 'Active Indian Metro Hubs', detail: 'Jaipur, Delhi NCR, Bengaluru, Mumbai, Pune, Ahmedabad' },
          { value: '₹0', label: 'Hidden Table Surprise Bills', detail: 'Clear hourly rate + GST breakdown upfront' },
          { value: '< 15m', label: 'Trust Desk Escalation', detail: 'Live GPS check-in & national helpline sync' },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-3xl bg-surface-container-lowest border border-outline-variant/40 p-5 space-y-1 shadow-xs"
          >
            <div className="font-mono text-2xl md:text-3xl font-extrabold text-primary-ink tabular-nums">
              {metric.value}
            </div>
            <div className="text-xs font-extrabold text-on-surface">{metric.label}</div>
            <p className="text-[11px] text-on-surface-variant leading-snug">{metric.detail}</p>
          </div>
        ))}
      </section>

      {/* 4-Stage Vetting & Safety Architecture */}
      <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-8 space-y-6 shadow-xs">
        <div className="max-w-2xl space-y-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
            4-Layer Verification System
          </p>
          <h2 className="font-display text-2xl font-extrabold text-on-surface">
            How Every Yaarova Companion Earns Approval
          </h2>
          <p className="text-xs md:text-sm text-on-surface-variant">
            No unverified profiles ever go live. Every host passes identity, boundary, and live moderation review.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SCREENING_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="rounded-2xl bg-surface-container-low border border-outline-variant/35 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-extrabold text-primary-ink tabular-nums">
                  STAGE {stage.step}
                </span>
                <Icon name={stage.icon} className="text-tertiary-ink text-[18px]" />
              </div>
              <h3 className="text-sm font-extrabold text-on-surface">{stage.title}</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">{stage.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Host CTA Banner */}
      <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="font-display text-xl md:text-2xl font-extrabold text-on-surface">
            Want to Earn Respectfully as a Verified Hangout Companion?
          </h2>
          <p className="text-xs md:text-sm text-on-surface-variant">
            Set your own hourly rate (₹500–₹2,500/hr), approve only the public venues you like, and enjoy next-day escrow payouts.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('onboarding')}
            className="sathi-press px-5 py-3 rounded-2xl bg-tertiary hover:bg-tertiary-container text-white text-xs font-extrabold flex items-center gap-2 min-h-[44px]"
          >
            <Icon name="person_add" className="text-[17px]" />
            Apply as a Companion Host
          </button>
          <button
            type="button"
            onClick={() => onNavigate('safety-support')}
            className="sathi-press px-4 py-3 rounded-2xl bg-surface-container-low border border-outline-variant/50 text-on-surface text-xs font-bold min-h-[44px]"
          >
            Trust &amp; Grievance Center
          </button>
        </div>
      </section>
    </div>
  );
};
