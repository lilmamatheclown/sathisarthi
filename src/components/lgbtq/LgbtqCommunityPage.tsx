import React, { useMemo, useState } from 'react';
import { matchesLanguagePreference } from '../../../shared/indiaCatalog';
import { ALL_INDIAN_LANGUAGES, CITY_HUBS } from '../../data/sathiData';
import { inferCompanionStyle, isLgbtqCompanion } from '../../domain/marketplaceRules';
import { AppRoute, CityHub, Companion } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { SathiSelect } from '../common/SathiSelect';

type LgbtqSubFilter = 'all' | 'gay' | 'lesbian' | 'queer' | 'event';

const RAINBOW_SPECTRUM_STYLE: React.CSSProperties = {
  background:
    'linear-gradient(90deg, #E40303 0%, #FF8C00 20%, #FACC15 40%, #10B981 60%, #2563EB 80%, #8B5CF6 100%)',
};

const SUB_FILTERS: {
  id: LgbtqSubFilter;
  label: string;
  pageLabel: string;
  dotColor: string;
  activeClass: string;
}[] = [
  {
    id: 'all',
    label: 'All LGBTQ+ Safe Hosts',
    pageLabel: 'All LGBTQ+ Hosts',
    dotColor: 'bg-gradient-to-tr from-rose-500 via-amber-400 to-violet-500',
    activeClass:
      'bg-gradient-to-r from-rose-600 via-amber-500 via-emerald-500 via-sky-500 to-violet-600 text-white border-transparent shadow-sm',
  },
  {
    id: 'gay',
    label: 'Gay Community Friends',
    pageLabel: 'Gay Community',
    dotColor: 'bg-sky-500',
    activeClass: 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white border-transparent shadow-sm',
  },
  {
    id: 'lesbian',
    label: 'Lesbian Community Friends',
    pageLabel: 'Lesbian Community',
    dotColor: 'bg-rose-500',
    activeClass: 'bg-gradient-to-r from-rose-600 to-orange-500 text-white border-transparent shadow-sm',
  },
  {
    id: 'queer',
    label: 'Queer & Non-Binary',
    pageLabel: 'Queer & Non-Binary',
    dotColor: 'bg-violet-500',
    activeClass: 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-transparent shadow-sm',
  },
  {
    id: 'event',
    label: 'Pride & Social Plus-One',
    pageLabel: 'Event / Wedding Plus-One',
    dotColor: 'bg-emerald-500',
    activeClass: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-transparent shadow-sm',
  },
];

const INTEREST_RAINBOW_PILLS = [
  'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
  'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/30',
  'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25',
  'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25',
];

const CARD_TOP_BARS = [
  'from-rose-500 via-amber-400 to-emerald-500',
  'from-sky-500 via-indigo-500 to-violet-500',
  'from-amber-400 via-emerald-500 to-sky-500',
];

interface LgbtqCommunityBannerProps {
  companions: Companion[];
  savedIds: string[];
  onOpenLgbtqPage: () => void;
  onOpenProfile: (companion: Companion) => void;
  onToggleSave: (companionId: string) => void;
}

export const LgbtqCommunityBanner: React.FC<LgbtqCommunityBannerProps> = ({
  companions,
  savedIds,
  onOpenLgbtqPage,
  onOpenProfile,
  onToggleSave,
}) => {
  const [subFilter, setSubFilter] = useState<LgbtqSubFilter>('all');

  const lgbtqHosts = useMemo(() => {
    const base = companions.filter((c) => isLgbtqCompanion(c));
    if (subFilter === 'all') return base;
    if (subFilter === 'event') {
      return base.filter((c) =>
        c.activityCategories.some((cat) => cat.toLowerCase().includes('wedding')) ||
        c.interests.some((i) => i.toLowerCase().includes('event'))
      );
    }
    return base.filter((c) => {
      const text = `${c.tagline} ${c.bio} ${c.interests.join(' ')} ${(c.communityTags || []).join(' ')}`.toLowerCase();
      return text.includes(subFilter);
    });
  }, [companions, subFilter]);

  return (
    <section
      aria-labelledby="lgbtq-circle-heading"
      className="p-[2px] rounded-[26px] shadow-[0_14px_40px_-14px_rgba(139,92,246,0.28)]"
      style={RAINBOW_SPECTRUM_STYLE}
    >
      <div className="rounded-3xl bg-surface-container-lowest overflow-hidden relative">
        {/* Soft Multi-Color Rainbow Ambient Glow Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-r from-rose-500/[0.08] via-amber-400/[0.08] via-emerald-400/[0.08] via-sky-500/[0.08] to-violet-500/[0.11]"
        />

        {/* Crisp 6-Band Rainbow Strip */}
        <div aria-hidden="true" className="h-2 w-full" style={RAINBOW_SPECTRUM_STYLE} />

        <div className="relative p-6 md:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2.5">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/90 border border-violet-400/45 shadow-xs text-[11px] font-extrabold uppercase tracking-wider">
                <span
                  aria-hidden="true"
                  className="inline-block w-4 h-2.5 rounded-sm shrink-0"
                  style={RAINBOW_SPECTRUM_STYLE}
                />
                <span className="bg-gradient-to-r from-rose-600 via-amber-600 via-emerald-600 to-violet-600 dark:from-rose-400 dark:via-amber-300 dark:via-emerald-400 dark:to-violet-400 bg-clip-text text-transparent">
                  Dedicated LGBTQ+ Safe Circle
                </span>
                <span className="text-on-surface-variant">·</span>
                <span className="inline-flex flex-wrap items-center gap-1 font-extrabold">
                  <span className="text-sky-600 dark:text-sky-400">Gay</span>
                  <span className="text-on-surface-variant">·</span>
                  <span className="text-rose-600 dark:text-rose-400">Lesbian</span>
                  <span className="text-on-surface-variant">·</span>
                  <span className="text-amber-600 dark:text-amber-300">Queer</span>
                  <span className="text-on-surface-variant">·</span>
                  <span className="text-emerald-600 dark:text-emerald-400">Trans &amp; Ally Friendly</span>
                </span>
              </div>
              <h2
                id="lgbtq-circle-heading"
                className="font-display text-2xl md:text-[32px] font-extrabold text-on-surface leading-tight"
              >
                Judgement-Free Social Companions for the{' '}
                <span className="sathi-rainbow-text">
                  LGBTQ+ Community
                </span>
              </h2>
              <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed">
                <span className="sathi-rainbow-text">Apne Log, Apni Safe Space</span> —{' '}
                <span className="font-bold text-sky-700 dark:text-sky-300">Gay</span>,{' '}
                <span className="font-bold text-rose-700 dark:text-rose-300">Lesbian</span>,{' '}
                <span className="font-bold text-amber-700 dark:text-amber-300">Bisexual</span>,{' '}
                <span className="font-bold text-emerald-700 dark:text-emerald-300">Queer</span> &amp;{' '}
                <span className="font-bold text-violet-700 dark:text-violet-300">Non-Binary</span>{' '}
                members ke liye verified, friendly public hangout partners. Coffee talks, indie movies, Pride events, ya ek respectful event plus-one —{' '}
                <strong className="text-on-surface">
                  100% confidential, strictly platonic, zero outing &amp; zero dating pressure.
                </strong>
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenLgbtqPage}
              className="sathi-press px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 via-violet-600 to-indigo-600 hover:opacity-95 text-white text-xs font-extrabold whitespace-nowrap inline-flex items-center gap-2 self-start lg:self-end shrink-0 shadow-md"
            >
              <Icon name="sparkles" className="text-[16px]" />
              <span>Open Dedicated LGBTQ+ Space</span>
              <Icon name="arrow_forward" className="text-[16px]" />
            </button>
          </div>

          {/* Sub-Community Color-Spectrum Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {SUB_FILTERS.map((chip) => {
              const active = subFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setSubFilter(chip.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-2 ${
                    active
                      ? chip.activeClass
                      : 'bg-surface-container-low/95 text-on-surface-variant border-outline-variant/45 hover:border-violet-400/60 hover:text-on-surface'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      active ? 'bg-white' : chip.dotColor
                    }`}
                  />
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          {/* Curated LGBTQ+ Hosts Preview Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {lgbtqHosts.slice(0, 3).map((comp, idx) => {
              const isSaved = savedIds.includes(comp.id);
              const subLabel =
                comp.communityTags?.includes('lesbian') && !comp.communityTags?.includes('gay')
                  ? 'Lesbian & Queer Safe Host'
                  : comp.communityTags?.includes('gay') && !comp.communityTags?.includes('lesbian')
                    ? 'Gay & Pride Safe Host'
                    : 'LGBTQ+ All-Inclusive Host';
              const topBarGrad = CARD_TOP_BARS[idx % CARD_TOP_BARS.length];
              return (
                <article
                  key={comp.id}
                  className="sathi-card-interactive rounded-2xl bg-surface-container-low/75 border border-outline-variant/45 hover:border-violet-400/70 overflow-hidden flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className={`h-1 w-full bg-gradient-to-r ${topBarGrad}`} />
                    <div className="relative aspect-[5/4] w-full bg-surface-container-high overflow-hidden">
                      <SafeImage
                        src={comp.avatar}
                        alt={comp.avatarAlt}
                        fallbackText={comp.name}
                        className="w-full h-full object-cover object-[50%_38%]"
                      />
                      <button
                        type="button"
                        aria-label={isSaved ? `Remove ${comp.name} from saved` : `Save ${comp.name}`}
                        onClick={() => onToggleSave(comp.id)}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-surface-container/90 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-sm"
                      >
                        <Icon name="favorite" filled={isSaved} className="text-[17px]" />
                      </button>
                      <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/75 border border-white/20 text-white text-[10px] font-bold backdrop-blur-xs inline-flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="w-2.5 h-1.5 rounded-xs shrink-0"
                          style={RAINBOW_SPECTRUM_STYLE}
                        />
                        <span>{subLabel}</span>
                      </span>
                    </div>
                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-on-surface">
                          {comp.name}, {comp.age} · {comp.city}
                        </h3>
                        <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums inline-flex items-center gap-1">
                          <Icon name="star" filled className="text-amber-500 text-[13px]" />
                          {comp.rating.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-violet-700 dark:text-violet-300 line-clamp-1">
                        {comp.neighborhood}
                      </p>
                      <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-2">
                        {comp.bio}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {comp.interests.slice(0, 3).map((tag, tIdx) => (
                          <span
                            key={tag}
                            className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                              INTEREST_RAINBOW_PILLS[(idx + tIdx) % INTEREST_RAINBOW_PILLS.length]
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-outline-variant/35 bg-surface-container-lowest flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-on-surface tabular-nums">
                      ₹{comp.hourlyRate}/hr
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenProfile(comp)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 via-violet-600 to-indigo-600 hover:opacity-95 text-white text-xs font-extrabold transition-opacity"
                    >
                      View &amp; Book →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Color-Spectrum Privacy & Trust Guarantee Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
            {[
              {
                icon: 'shield_lock',
                title: 'Zero Outing & Masked Numbers',
                desc: 'Phone numbers stay private inside Sathi chat. Identity preferences never get shared publicly.',
                cardClass: 'border-rose-400/35 bg-rose-500/[0.05] dark:bg-rose-500/[0.08]',
                iconWrap: 'bg-gradient-to-br from-rose-500 to-orange-500 text-white',
              },
              {
                icon: 'storefront',
                title: 'LGBTQ+-Friendly Public Venues',
                desc: 'Meet safely at vetted open cafés, indie bookstores, art galleries, and Pride cultural hubs.',
                cardClass: 'border-emerald-400/35 bg-emerald-500/[0.05] dark:bg-emerald-500/[0.08]',
                iconWrap: 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white',
              },
              {
                icon: 'verified_user',
                title: 'Strict Zero-Judgement Code',
                desc: 'Every companion signs our Respect & Anti-Harassment Charter alongside Govt ID verification.',
                cardClass: 'border-violet-400/35 bg-violet-500/[0.05] dark:bg-violet-500/[0.08]',
                iconWrap: 'bg-gradient-to-br from-sky-500 to-violet-600 text-white',
              },
            ].map((item) => (
              <div
                key={item.title}
                className={`p-3.5 rounded-2xl border flex items-start gap-3 ${item.cardClass}`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${item.iconWrap}`}>
                  <Icon name={item.icon} className="text-[17px]" />
                </div>
                <div>
                  <div className="font-extrabold text-on-surface">{item.title}</div>
                  <div className="text-[11px] text-on-surface-variant leading-relaxed mt-0.5">
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

interface LgbtqCommunityPageProps {
  companions: Companion[];
  savedIds: string[];
  selectedCity: CityHub | 'All';
  onBackHome: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenProfile: (companion: Companion) => void;
  onToggleSave: (companionId: string) => void;
}

export const LgbtqCommunityPage: React.FC<LgbtqCommunityPageProps> = ({
  companions,
  savedIds,
  onBackHome,
  onNavigate,
  onOpenProfile,
  onToggleSave,
}) => {
  const [cityFilter, setCityFilter] = useState<'All' | CityHub>('All');
  const [languageFilter, setLanguageFilter] = useState<string>('All');
  const [communityFilter, setCommunityFilter] = useState<LgbtqSubFilter>('all');

  const filteredHosts = useMemo(() => {
    const base = companions.filter((c) => c.status === 'approved' && isLgbtqCompanion(c));
    return base.filter((c) => {
      if (cityFilter !== 'All' && c.city !== cityFilter) return false;
      if (languageFilter !== 'All' && !matchesLanguagePreference(c.languages, languageFilter)) {
        return false;
      }
      if (communityFilter === 'all') return true;
      if (communityFilter === 'event') {
        return c.activityCategories.some((cat) => cat.toLowerCase().includes('wedding'));
      }
      const text = `${c.tagline} ${c.bio} ${c.interests.join(' ')} ${(c.communityTags || []).join(' ')}`.toLowerCase();
      return text.includes(communityFilter);
    });
  }, [companions, cityFilter, languageFilter, communityFilter]);

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-6">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface hover:text-primary-ink"
      >
        <Icon name="arrow_back" className="text-[16px]" />
        Back to Home
      </button>

      {/* Dedicated Rainbow Hero */}
      <section
        className="p-[2px] rounded-[26px] shadow-[0_16px_42px_-14px_rgba(139,92,246,0.3)]"
        style={RAINBOW_SPECTRUM_STYLE}
      >
        <div className="bg-surface-container-lowest rounded-3xl overflow-hidden relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-r from-rose-500/[0.08] via-amber-400/[0.08] via-emerald-400/[0.08] via-sky-500/[0.08] to-violet-500/[0.11]"
          />
          <div aria-hidden="true" className="h-2.5 w-full" style={RAINBOW_SPECTRUM_STYLE} />

          <div className="relative p-6 md:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-3xl space-y-2.5">
                <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/90 border border-violet-400/45 text-xs font-extrabold shadow-xs">
                  <span
                    aria-hidden="true"
                    className="inline-block w-4 h-2.5 rounded-sm shrink-0"
                    style={RAINBOW_SPECTRUM_STYLE}
                  />
                  <span className="bg-gradient-to-r from-rose-600 via-amber-600 via-emerald-600 to-violet-600 dark:from-rose-400 dark:via-amber-300 dark:via-emerald-400 dark:to-violet-400 bg-clip-text text-transparent">
                    SathiSarthi Pride &amp; Ally Circle
                  </span>
                  <span className="text-on-surface-variant">·</span>
                  <span className="text-on-surface-variant">18+ Verified &amp; Public Places Only</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-on-surface leading-tight">
                  <span className="sathi-rainbow-text">
                    LGBTQ+ Safe Companions
                  </span>{' '}
                  —{' '}
                  <span className="text-sky-600 dark:text-sky-400">Gay</span>,{' '}
                  <span className="text-rose-600 dark:text-rose-400">Lesbian</span>,{' '}
                  <span className="text-amber-600 dark:text-amber-300">Queer</span> &amp;{' '}
                  <span className="text-emerald-600 dark:text-emerald-400">Ally Hangouts</span>
                </h1>
                <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  New city mein shift hue ho, <span className="sathi-rainbow-text">Pride event</span> jaana hai, ya sirf ek warm, non-judgmental
                  friend ke saath coffee aur baat-cheet karni hai? Connect with 18+ KYC-verified{' '}
                  <span className="sathi-rainbow-text">LGBTQ+ &amp; Ally</span> hosts in busy, respectful public places — completely confidential, strictly
                  platonic, zero dating confusion.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="sathi-press px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 via-violet-600 to-indigo-600 hover:opacity-95 text-white text-xs font-extrabold whitespace-nowrap self-start lg:self-end shrink-0 shadow-md inline-flex items-center gap-2"
              >
                <Icon name="heart_handshake" className="text-[16px]" />
                <span>Join as an LGBTQ+ / Ally Host →</span>
              </button>
            </div>

            {/* 4 Quick Community Pillars (Click to Filter!) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                { id: 'gay' as const, title: 'Gay Friends', sub: 'Café, cinema & Pride chill', grad: 'from-sky-500/15 to-indigo-500/15 border-sky-400/40 text-sky-800 dark:text-sky-200' },
                { id: 'lesbian' as const, title: 'Lesbian Safe Space', sub: 'Bookstores, galleries & walks', grad: 'from-rose-500/15 to-orange-500/15 border-rose-400/40 text-rose-800 dark:text-rose-200' },
                { id: 'queer' as const, title: 'Queer & Non-Binary', sub: 'Inclusive 100% ally hosts', grad: 'from-violet-500/15 to-fuchsia-500/15 border-violet-400/40 text-violet-800 dark:text-violet-200' },
                { id: 'event' as const, title: 'Pride & Social Plus-One', sub: 'Weddings, galas & festivals', grad: 'from-emerald-500/15 to-teal-500/15 border-emerald-400/40 text-emerald-800 dark:text-emerald-200' },
              ].map((pillar) => (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setCommunityFilter(pillar.id)}
                  className={`p-3 rounded-2xl bg-gradient-to-br border text-left transition-transform hover:-translate-y-0.5 ${pillar.grad} ${
                    communityFilter === pillar.id ? 'ring-2 ring-violet-500/60' : ''
                  }`}
                >
                  <div className="text-xs font-extrabold">{pillar.title}</div>
                  <div className="text-[11px] opacity-85 mt-0.5">{pillar.sub}</div>
                </button>
              ))}
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-outline-variant/30">
              <div className="flex flex-wrap items-center gap-2">
                {SUB_FILTERS.map((opt) => {
                  const active = communityFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCommunityFilter(opt.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-2 ${
                        active
                          ? opt.activeClass
                          : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:border-violet-400/60 hover:text-on-surface'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${active ? 'bg-white' : opt.dotColor}`}
                      />
                      <span>{opt.pageLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto shrink-0">
                <div className="w-full sm:w-52 shrink-0">
                  <SathiSelect
                    ariaLabel="Filter LGBTQ+ companions by city"
                    variant="lowest"
                    leadingIcon="location_on"
                    value={cityFilter}
                    onChange={(val) => setCityFilter(val as 'All' | CityHub)}
                    options={[
                      { value: 'All', label: `All ${CITY_HUBS.length} Indian Cities`, icon: 'apps' },
                      ...CITY_HUBS.map((h) => ({
                        value: h.id,
                        label: h.label,
                        sublabel: h.state,
                        icon: 'location_city',
                        iconClassName: 'text-tertiary-ink',
                      })),
                    ]}
                  />
                </div>
                <div className="w-full sm:w-56 shrink-0">
                  <SathiSelect
                    ariaLabel="Filter LGBTQ+ companions by Indian language preference"
                    variant="lowest"
                    leadingIcon="translate"
                    value={languageFilter}
                    onChange={setLanguageFilter}
                    options={[
                      {
                        value: 'All',
                        label: 'All Indian Languages',
                        sublabel: 'Any spoken language',
                        icon: 'translate',
                      },
                      ...ALL_INDIAN_LANGUAGES.map((l) => ({
                        value: l.value,
                        label: l.label,
                        sublabel: l.nativeName,
                        badge: l.group.includes('Constitutional') ? '8th Sched.' : 'Regional',
                        icon: 'translate',
                        iconClassName: 'text-violet-600 dark:text-violet-400',
                      })),
                    ]}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filtered Hosts Grid */}
      {filteredHosts.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-10 text-center space-y-3">
          <Icon name="search_off" className="text-[36px] text-primary-ink mx-auto" />
          <h2 className="text-lg font-extrabold text-on-surface">
            No matching hosts for this city filter yet
          </h2>
          <p className="text-xs text-on-surface-variant">
            Switch to All India Hubs or All LGBTQ+ Hosts to see available companions across Mumbai, Bengaluru, and Delhi NCR.
          </p>
          <button
            type="button"
            onClick={() => {
              setCityFilter('All');
              setLanguageFilter('All');
              setCommunityFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-extrabold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredHosts.map((comp, idx) => {
            const isSaved = savedIds.includes(comp.id);
            const genderStyle = inferCompanionStyle(comp) === 'girlfriend' ? 'Woman / Femme' : 'Man / Masc';
            const topBarGrad = CARD_TOP_BARS[idx % CARD_TOP_BARS.length];
            return (
              <article
                key={comp.id}
                className="sathi-card-interactive bg-surface-container-lowest rounded-3xl border border-outline-variant/45 hover:border-violet-400/70 overflow-hidden shadow-xs hover:shadow-md flex flex-col justify-between transition-all"
              >
                <div>
                  <div className={`h-1.5 w-full bg-gradient-to-r ${topBarGrad}`} />
                  <div className="relative aspect-[5/4] w-full bg-surface-container-high overflow-hidden">
                    <SafeImage
                      src={comp.avatar}
                      alt={comp.avatarAlt}
                      fallbackText={comp.name}
                      className="w-full h-full object-cover object-[50%_38%]"
                    />
                    <button
                      type="button"
                      aria-label={isSaved ? `Remove ${comp.name}` : `Save ${comp.name}`}
                      onClick={() => onToggleSave(comp.id)}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-surface-container/90 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-sm"
                    >
                      <Icon name="favorite" filled={isSaved} className="text-[18px]" />
                    </button>
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/20 text-white text-[10px] font-bold inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-1.5 rounded-xs shrink-0"
                        style={RAINBOW_SPECTRUM_STYLE}
                      />
                      <span>Tier {comp.vettingTier} Verified · {genderStyle}</span>
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-extrabold text-on-surface">
                        {comp.name}, {comp.age}
                      </h2>
                      <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300 inline-flex items-center gap-1 tabular-nums">
                        <Icon name="star" filled className="text-amber-500 text-[14px]" />
                        {comp.rating.toFixed(2)} ({comp.reviewCount})
                      </span>
                    </div>
                    <p className="text-xs font-bold text-violet-700 dark:text-violet-300">
                      {comp.city} · {comp.neighborhood}
                    </p>
                    <p className="text-xs font-semibold text-on-surface">{comp.tagline}</p>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{comp.bio}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {comp.interests.slice(0, 3).map((tag, tIdx) => (
                        <span
                          key={tag}
                          className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold ${
                            INTEREST_RAINBOW_PILLS[(idx + tIdx) % INTEREST_RAINBOW_PILLS.length]
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-outline-variant/35 bg-surface-container-low/50 flex items-center justify-between">
                  <div>
                    <div className="font-mono text-sm font-extrabold text-on-surface tabular-nums">
                      ₹{comp.hourlyRate}/hr
                    </div>
                    <div className="text-[10px] text-on-surface-variant">Min {comp.minHours} hrs · Public Venues</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(comp)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 via-violet-600 to-indigo-600 hover:opacity-95 text-white text-xs font-extrabold transition-opacity shadow-xs"
                  >
                    View Profile &amp; Slots →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
