import React, { useMemo, useState } from 'react';
import { CITY_HUBS } from '../../data/sathiData';
import { inferCompanionStyle, isLgbtqCompanion } from '../../domain/marketplaceRules';
import { AppRoute, CityHub, Companion } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { SathiSelect } from '../common/SathiSelect';

type LgbtqSubFilter = 'all' | 'gay' | 'lesbian' | 'queer' | 'event';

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
      className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 overflow-hidden shadow-xs"
    >
      {/* Inclusive Prism Accent Strip */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-amber-400 via-emerald-500 via-sky-500 to-violet-500"
      />

      <div className="p-6 md:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-950/60 border border-violet-300/60 dark:border-violet-700/50 text-violet-900 dark:text-violet-200 text-[11px] font-extrabold uppercase tracking-wider">
              <span>🏳️‍🌈 Dedicated LGBTQ+ Safe Circle</span>
              <span>·</span>
              <span>Gay · Lesbian · Queer · Trans &amp; Ally Friendly</span>
            </div>
            <h2
              id="lgbtq-circle-heading"
              className="font-display text-2xl md:text-[30px] font-extrabold text-on-surface leading-tight"
            >
              Judgement-Free Social Companions for the{' '}
              <span className="text-primary-ink">LGBTQ+ Community</span>
            </h2>
            <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed">
              Apne Log, Apni Safe Space — Gay, Lesbian, Bisexual, Queer &amp; Non-Binary members ke
              liye verified, friendly public hangout partners. Coffee talks, indie movies, Pride
              events, ya ek respectful event plus-one —{' '}
              <strong className="text-on-surface">
                100% confidential, strictly platonic, zero outing &amp; zero dating pressure.
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenLgbtqPage}
            className="sathi-press px-5 py-3 rounded-2xl bg-tertiary hover:opacity-95 text-white text-xs font-extrabold whitespace-nowrap inline-flex items-center gap-2 self-start lg:self-end shrink-0"
          >
            <span>Open Dedicated LGBTQ+ Space</span>
            <Icon name="arrow_forward" className="text-[16px]" />
          </button>
        </div>

        {/* Sub-Community Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: 'All LGBTQ+ Safe Hosts' },
            { id: 'gay' as const, label: 'Gay Community Friends' },
            { id: 'lesbian' as const, label: 'Lesbian Community Friends' },
            { id: 'queer' as const, label: 'Queer & Non-Binary' },
            { id: 'event' as const, label: 'Pride & Social Plus-One' },
          ].map((chip) => {
            const active = subFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setSubFilter(chip.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-primary text-white border-primary shadow-xs'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant/45 hover:border-primary/40 hover:text-on-surface'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Curated LGBTQ+ Hosts Preview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {lgbtqHosts.slice(0, 3).map((comp) => {
            const isSaved = savedIds.includes(comp.id);
            const subLabel = comp.communityTags?.includes('lesbian') && !comp.communityTags?.includes('gay')
              ? 'Lesbian & Queer Safe Host'
              : comp.communityTags?.includes('gay') && !comp.communityTags?.includes('lesbian')
                ? 'Gay & Pride Safe Host'
                : 'LGBTQ+ All-Inclusive Host';
            return (
              <article
                key={comp.id}
                className="sathi-card-interactive rounded-2xl bg-surface-container-low/75 border border-outline-variant/45 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-surface-container-high overflow-hidden">
                    <SafeImage
                      src={comp.avatar}
                      alt={comp.avatarAlt}
                      fallbackText={comp.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <button
                      type="button"
                      aria-label={isSaved ? `Remove ${comp.name} from saved` : `Save ${comp.name}`}
                      onClick={() => onToggleSave(comp.id)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-surface-container/90 text-primary-ink flex items-center justify-center shadow-sm"
                    >
                      <Icon name="favorite" filled={isSaved} className="text-[17px]" />
                    </button>
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/75 text-white text-[10px] font-bold backdrop-blur-xs">
                      🏳️‍🌈 {subLabel}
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
                    <p className="text-xs font-semibold text-tertiary-ink line-clamp-1">
                      {comp.neighborhood}
                    </p>
                    <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-2">
                      {comp.bio}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-outline-variant/35 bg-surface-container-lowest flex items-center justify-between">
                  <span className="font-mono text-xs font-extrabold text-on-surface tabular-nums">
                    ₹{comp.hourlyRate}/hr
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(comp)}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold transition-colors"
                  >
                    View &amp; Book →
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Privacy & Trust Guarantee Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
          {[
            {
              icon: 'shield_lock',
              title: 'Zero Outing & Masked Numbers',
              desc: 'Phone numbers stay private inside Sathi chat. Identity preferences never get shared publicly.',
            },
            {
              icon: 'storefront',
              title: 'LGBTQ+-Friendly Public Venues',
              desc: 'Meet safely at vetted open cafés, indie bookstores, art galleries, and Pride cultural hubs.',
            },
            {
              icon: 'verified_user',
              title: 'Strict Zero-Judgement Code',
              desc: 'Every companion signs our Respect & Anti-Harassment Charter alongside Govt ID verification.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-3.5 rounded-2xl bg-surface-container-low/80 border border-outline-variant/30 flex items-start gap-2.5"
            >
              <Icon name={item.icon} className="text-tertiary-ink text-[18px] mt-0.5 shrink-0" />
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
  const [communityFilter, setCommunityFilter] = useState<LgbtqSubFilter>('all');

  const filteredHosts = useMemo(() => {
    const base = companions.filter((c) => c.status === 'approved' && isLgbtqCompanion(c));
    return base.filter((c) => {
      if (cityFilter !== 'All' && c.city !== cityFilter) return false;
      if (communityFilter === 'all') return true;
      if (communityFilter === 'event') {
        return c.activityCategories.some((cat) => cat.toLowerCase().includes('wedding'));
      }
      const text = `${c.tagline} ${c.bio} ${c.interests.join(' ')} ${(c.communityTags || []).join(' ')}`.toLowerCase();
      return text.includes(communityFilter);
    });
  }, [companions, cityFilter, communityFilter]);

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

      {/* Dedicated Hero */}
      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/45 overflow-hidden shadow-xs">
        <div
          aria-hidden="true"
          className="h-2 w-full bg-gradient-to-r from-rose-500 via-amber-400 via-emerald-500 via-sky-500 to-violet-500"
        />
        <div className="p-6 md:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-900 dark:text-violet-200 text-xs font-extrabold">
                <span>🏳️‍🌈 SathiSarthi Pride &amp; Ally Circle</span>
                <span>·</span>
                <span>18+ Verified &amp; Public Places Only</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-on-surface leading-tight">
                LGBTQ+ Safe Companions — Gay, Lesbian, Queer &amp; Ally Hangouts
              </h1>
              <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                New city mein shift hue ho, Pride event jaana hai, ya sirf ek warm, non-judgmental
                friend ke saath coffee aur baat-cheet karni hai? Connect with 18+ KYC-verified LGBTQ+
                &amp; Ally hosts in busy, respectful public places — completely confidential, strictly
                platonic, zero dating confusion.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('onboarding')}
              className="sathi-press px-5 py-3 rounded-2xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold whitespace-nowrap self-start lg:self-end shrink-0"
            >
              Join as an LGBTQ+ / Ally Host →
            </button>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-outline-variant/30">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all' as const, label: 'All LGBTQ+ Hosts' },
                { id: 'gay' as const, label: 'Gay Community' },
                { id: 'lesbian' as const, label: 'Lesbian Community' },
                { id: 'queer' as const, label: 'Queer & Non-Binary' },
                { id: 'event' as const, label: 'Event / Wedding Plus-One' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCommunityFilter(opt.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    communityFilter === opt.id
                      ? 'bg-tertiary text-white border-tertiary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:border-primary/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="w-full md:w-56 shrink-0">
              <SathiSelect
                ariaLabel="Filter LGBTQ+ companions by city"
                variant="lowest"
                leadingIcon="location_on"
                value={cityFilter}
                onChange={(val) => setCityFilter(val as 'All' | CityHub)}
                options={[
                  { value: 'All', label: 'All 6 India Hubs' },
                  ...CITY_HUBS.map((h) => ({ value: h.id, label: h.label })),
                ]}
              />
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
              setCommunityFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-extrabold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredHosts.map((comp) => {
            const isSaved = savedIds.includes(comp.id);
            const genderStyle = inferCompanionStyle(comp) === 'girlfriend' ? 'Woman / Femme' : 'Man / Masc';
            return (
              <article
                key={comp.id}
                className="sathi-card-interactive bg-surface-container-lowest rounded-3xl border border-outline-variant/45 overflow-hidden shadow-xs hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-56 bg-surface-container-high overflow-hidden">
                    <SafeImage
                      src={comp.avatar}
                      alt={comp.avatarAlt}
                      fallbackText={comp.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <button
                      type="button"
                      aria-label={isSaved ? `Remove ${comp.name}` : `Save ${comp.name}`}
                      onClick={() => onToggleSave(comp.id)}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-surface-container/90 text-primary-ink flex items-center justify-center shadow-sm"
                    >
                      <Icon name="favorite" filled={isSaved} className="text-[18px]" />
                    </button>
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/75 text-white text-[10px] font-bold">
                      🏳️‍🌈 Tier {comp.vettingTier} Verified · {genderStyle}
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
                    <p className="text-xs font-bold text-tertiary-ink">
                      {comp.city} · {comp.neighborhood}
                    </p>
                    <p className="text-xs font-semibold text-on-surface">{comp.tagline}</p>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{comp.bio}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {comp.interests.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-lg bg-surface-container-low text-[10px] font-semibold text-on-surface-variant"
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
                    className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold transition-colors"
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
