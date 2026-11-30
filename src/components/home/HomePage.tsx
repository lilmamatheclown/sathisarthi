import React from 'react';
import {
  ACTIVITY_SEO_GUIDES,
  BLOG_ARTICLES,
  CITY_SEO_GUIDES,
} from '../../data/cmsContent';
import { TRUST_CAFE_URL } from '../../data/sathiData';
import {
  AppRoute,
  BlogArticle,
  CityHub,
  Companion,
  SubscriptionPlan,
} from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';

interface HomePageProps {
  companions: Companion[];
  plans: SubscriptionPlan[];
  savedIds: string[];
  onNavigate: (route: AppRoute) => void;
  onSelectCityPage: (city: CityHub) => void;
  onSelectActivityPage: (slug: string) => void;
  onOpenProfile: (companion: Companion) => void;
  onToggleSave: (companionId: string) => void;
  onOpenBlog: (article?: BlogArticle) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  companions,
  plans,
  savedIds,
  onNavigate,
  onSelectCityPage,
  onSelectActivityPage,
  onOpenProfile,
  onToggleSave,
  onOpenBlog,
}) => {
  const featured = companions.slice(0, 4);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-6 pb-24 md:pb-16 space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#fff5f2] via-surface-container-lowest to-[#edf9f7] dark:from-[#261614] dark:via-[#1a1817] dark:to-[#102523] border border-outline-variant/40 dark:border-outline-variant/60 p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/10 dark:bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 -bottom-24 h-72 w-72 rounded-full bg-tertiary/10 dark:bg-tertiary/15 blur-3xl" />
        <div className="lg:col-span-7 space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-tertiary-fixed/70 text-on-tertiary-fixed text-xs font-extrabold">
            <Icon name="verified_user" filled className="text-[16px]" />
            <span>18+ Only • Strictly Platonic • Public Venues Mandatory</span>
          </div>

          <h1 className="text-3xl md:text-[42px] leading-[1.15] font-extrabold tracking-tight text-on-surface">
            Trusted Social Companionship for{' '}
            <span className="text-primary-ink">Walks, Coffee & Culture</span> Across India
          </h1>

          <p className="text-sm md:text-base text-on-surface-variant leading-relaxed max-w-2xl">
            Discover vetted architects, book lovers, theatre buffs, and local city guides
            for strictly platonic social meetups in pre-approved public cafes, galleries,
            and heritage districts—with transparent rates and privacy-first protection.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="px-6 py-3.5 rounded-2xl bg-primary hover:bg-primary-container text-white text-sm font-extrabold shadow-md transition-colors flex items-center gap-2 min-h-[48px]"
            >
              <Icon name="explore" className="text-[18px]" />
              Explore Companions
            </button>
            <button
              type="button"
              onClick={() => onNavigate('onboarding')}
              className="px-6 py-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/60 text-on-surface text-sm font-extrabold transition-colors flex items-center gap-2 min-h-[48px]"
            >
              <Icon name="person_add" className="text-primary-ink text-[18px]" />
              Become a Companion
            </button>
          </div>

          <p className="text-[11px] text-on-surface-variant">
            Verification badges describe completed point-in-time checks and do not
            guarantee personal safety. Always meet in open public venues.
          </p>
        </div>

        <div className="lg:col-span-5 relative z-10">
          <div className="rounded-3xl overflow-hidden border border-outline-variant/40 dark:border-outline-variant/60 shadow-md dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] bg-surface-container-lowest">
            <SafeImage
              src={TRUST_CAFE_URL}
              alt="Platonic cafe conversation between verified companions in a sunlit courtyard"
              fallbackText="Sathi Public Meetup"
              className="w-full h-64 md:h-72 object-cover"
            />
            <div className="p-4 flex items-center justify-between gap-3 bg-surface-container-lowest">
              <div>
                <div className="text-xs font-extrabold text-on-surface">
                  Daylight & Public Spaces Only
                </div>
                <div className="text-[11px] text-on-surface-variant">
                  Phone numbers & home coordinates never shared publicly
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold shrink-0">
                Sample Preview
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Activity Categories */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-on-surface">
              Permitted Platonic Activity Categories
            </h2>
            <p className="text-xs md:text-sm text-on-surface-variant">
              Every meetup is scoped to transparent public social activities
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="text-xs font-bold text-primary-ink hover:underline shrink-0"
          >
            Browse All Filters →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACTIVITY_SEO_GUIDES.map((act) => (
            <button
              key={act.slug}
              type="button"
              onClick={() => onSelectActivityPage(act.slug)}
              className="text-left bg-surface-container-lowest hover:border-primary/50 rounded-2xl border border-outline-variant/40 p-5 transition-all shadow-xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-on-surface">{act.title}</h3>
                <Icon name="arrow_forward" className="text-primary-ink text-[18px]" />
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {act.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Approved Companions */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl md:text-2xl font-extrabold text-on-surface">
                Approved Companion Profiles
              </h2>
              <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant text-[10px] font-bold">
                Controlled Demo Profiles
              </span>
            </div>
            <p className="text-xs md:text-sm text-on-surface-variant">
              Only moderated, publish-consented listings appear in discovery
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
          >
            View All ({companions.length})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((comp) => {
            const isSaved = savedIds.includes(comp.id);
            return (
              <article
                key={comp.id}
                className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-52 bg-surface-container-high overflow-hidden">
                    <SafeImage
                      src={comp.avatar}
                      alt={comp.avatarAlt}
                      fallbackText={comp.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                      <span className="px-2 py-0.5 rounded bg-tertiary text-white text-[10px] font-bold">
                        Tier {comp.vettingTier}
                      </span>
                      {comp.isSponsored && (
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200 dark:border dark:border-amber-700/40 text-[10px] font-extrabold">
                          Sponsored
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={isSaved ? `Remove ${comp.name} from saved` : `Save ${comp.name}`}
                      onClick={() => onToggleSave(comp.id)}
                      className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 dark:bg-surface-container/90 text-primary-ink flex items-center justify-center shadow-sm"
                    >
                      <Icon
                        name="favorite"
                        filled={isSaved}
                        className="text-[17px]"
                      />
                    </button>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-on-surface">
                        {comp.name}, {comp.age}
                      </h3>
                      <span className="text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                        ★ {comp.rating.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-[11px] font-bold text-primary-ink line-clamp-1">
                      {comp.tagline}
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      {comp.neighborhood}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 bg-surface-container-low/70 border-t border-outline-variant/30 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-on-surface tabular-nums">
                    ₹{comp.hourlyRate}
                    <span className="text-[11px] font-medium text-on-surface-variant">/hr</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(comp)}
                    className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold"
                  >
                    View Profile
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Local City Discovery Hubs (SEO/GEO Links) */}
      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-8 space-y-5">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
            Local Discovery Guides
          </span>
          <h2 className="text-xl font-extrabold text-on-surface mt-1">
            Explore Verified Companions by Indian Metro Hub
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {CITY_SEO_GUIDES.map((guide) => (
            <button
              key={guide.slug}
              type="button"
              onClick={() => onSelectCityPage(guide.city)}
              className="text-left p-4 rounded-2xl bg-surface-container-low/70 hover:bg-surface-container border border-outline-variant/35 transition-colors space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-on-surface">{guide.city}</span>
                <Icon name="location_on" className="text-primary-ink text-[17px]" />
              </div>
              <p className="text-xs text-on-surface-variant line-clamp-2">
                {guide.summary}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Transparent Plans & Journal Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-on-surface">
              Transparent INR Membership Plans
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="text-xs font-bold text-primary-ink hover:underline"
            >
              Compare All Plans →
            </button>
          </div>
          <div className="space-y-2.5">
            {plans
              .filter((p) => p.audience === 'customer')
              .map((plan) => (
                <div
                  key={plan.key}
                  className="p-3.5 rounded-2xl bg-surface-container-low/70 border border-outline-variant/30 flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-extrabold text-on-surface">
                      {plan.name}{' '}
                      <span className="ml-1 text-[10px] font-bold text-tertiary-ink">
                        • {plan.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-on-surface-variant mt-0.5">
                      {plan.features[0]}
                    </div>
                  </div>
                  <div className="text-sm font-extrabold text-primary-ink tabular-nums">
                    ₹{plan.monthlyPriceInr}/mo
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-on-surface">
              Sathi Trust & Culture Journal
            </h2>
            <button
              type="button"
              onClick={() => onOpenBlog()}
              className="text-xs font-bold text-primary-ink hover:underline"
            >
              Read All Articles →
            </button>
          </div>
          <div className="space-y-2.5">
            {BLOG_ARTICLES.map((art) => (
              <button
                key={art.slug}
                type="button"
                onClick={() => onOpenBlog(art)}
                className="w-full text-left p-3.5 rounded-2xl bg-surface-container-low/70 hover:bg-surface-container border border-outline-variant/30 transition-colors"
              >
                <div className="text-[10px] font-bold uppercase text-tertiary-ink">
                  {art.category} • {art.readTime}
                </div>
                <div className="text-xs font-extrabold text-on-surface mt-0.5">
                  {art.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
