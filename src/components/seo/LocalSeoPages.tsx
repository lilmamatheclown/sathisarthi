import React from 'react';
import { ALL_INDIAN_CITIES } from '../../../shared/indiaCatalog';
import {
  ACTIVITY_SEO_GUIDES,
  BLOG_ARTICLES,
  CITY_SEO_GUIDES,
  LEGAL_DOCUMENTS,
} from '../../data/cmsContent';
import { SATHI_VECTORS } from '../../data/vectorIllustrations';
import {
  AppRoute,
  BlogArticle,
  CityHub,
  Companion,
  LegalDocKey,
} from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';

interface LocalCityPageProps {
  city: CityHub;
  companions: Companion[];
  onBackHome: () => void;
  onExploreCity: (city: CityHub) => void;
  onOpenProfile: (companion: Companion) => void;
}

export const LocalCityPage: React.FC<LocalCityPageProps> = ({
  city,
  companions,
  onBackHome,
  onExploreCity,
  onOpenProfile,
}) => {
  const matchedCityMeta = ALL_INDIAN_CITIES.find((c) => c.id === city);
  const guide =
    CITY_SEO_GUIDES.find((g) => g.city === city) ||
    (matchedCityMeta
      ? {
          city: matchedCityMeta.id,
          slug: matchedCityMeta.id.toLowerCase().replace(/\s+/g, '-'),
          headline: `Verified Platonic Companions & Hangout Buddies in ${matchedCityMeta.id} (${matchedCityMeta.state})`,
          summary: `Explore KYC-verified Rent a Boyfriend, Rent a Girlfriend, and LGBTQ+ Safe Circle companions in ${matchedCityMeta.label} (${matchedCityMeta.state}). Meet cleanly at vetted cafes, heritage landmarks, and cultural spaces near ${matchedCityMeta.transitHub}.`,
          recommendedVenues: matchedCityMeta.neighborhoods.map((n) => n.label),
          safetyTips: [
            `Meet only at well-lit public cafes, malls, or cultural zones around ${matchedCityMeta.transitHub}.`,
            'Complete live GPS venue check-in on arrival and keep emergency 112 / Trust Desk ping accessible.',
          ],
        }
      : CITY_SEO_GUIDES[0]);
  const cityCompanions = companions.filter((c) => c.city === city);

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-6">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface hover:text-primary-ink"
      >
        <Icon name="arrow_back" className="text-[16px]" />
        Back to Marketplace Home
      </button>

      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
            Rent a Verified Boyfriend or Girlfriend · {guide.city}
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface">
            {guide.headline}
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed max-w-3xl">
            {guide.summary} Strictly platonic public hangouts — zero dating or matrimony pressure.
          </p>
        </div>
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-outline-variant/40 bg-surface-container-low aspect-[4/3] flex items-center justify-center">
          <SafeImage
            src={SATHI_VECTORS.platonicPromise}
            alt={`Editorial illustration of friendly verified social companions in ${guide.city}`}
            fallbackText={guide.city}
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>

      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 shadow-xs">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="bg-surface-container-low rounded-2xl p-4 space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-primary-ink">
              Recommended Public Meetup Venues
            </h2>
            <ul className="space-y-1 text-xs text-on-surface font-medium list-disc pl-4">
              {guide.recommendedVenues.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
          <div className="bg-surface-container-low rounded-2xl p-4 space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
              Local Safety Practices
            </h2>
            <ul className="space-y-1 text-xs text-on-surface-variant list-disc pl-4">
              {guide.safetyTips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-on-surface">
            Approved Companions in {city} ({cityCompanions.length})
          </h2>
          <button
            type="button"
            onClick={() => onExploreCity(city)}
            className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
          >
            Open Full Filter View
          </button>
        </div>

        {cityCompanions.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-8 text-center space-y-2">
            <h3 className="text-base font-extrabold text-on-surface">
              Limited Inventory in {city}
            </h3>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">
              We only display approved, moderated companions. Apply as a host or switch to
              Jaipur, Delhi NCR, Bengaluru, or Mumbai.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {cityCompanions.map((comp) => (
              <div
                key={comp.id}
                className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 overflow-hidden shadow-xs"
              >
                <div className="aspect-[5/4] w-full bg-surface-container-high overflow-hidden">
                  <SafeImage
                    src={comp.avatar}
                    alt={comp.avatarAlt}
                    fallbackText={comp.name}
                    className="w-full h-full object-cover object-[50%_38%]"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <h3 className="text-sm font-extrabold text-on-surface">
                    {comp.name}, {comp.age}
                  </h3>
                  <p className="text-xs font-semibold text-primary-ink">{comp.tagline}</p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-extrabold tabular-nums">
                      ₹{comp.hourlyRate}/hr
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenProfile(comp)}
                      className="px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-bold"
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

interface LocalActivityPageProps {
  activitySlug: string;
  companions: Companion[];
  onBackHome: () => void;
  onOpenProfile: (companion: Companion) => void;
}

export const LocalActivityPage: React.FC<LocalActivityPageProps> = ({
  activitySlug,
  companions,
  onBackHome,
  onOpenProfile,
}) => {
  const act =
    ACTIVITY_SEO_GUIDES.find((a) => a.slug === activitySlug) || ACTIVITY_SEO_GUIDES[0];
  const matching = companions.filter(
    (c) =>
      c.activityCategories.includes(act.category) ||
      c.activities.some((x) => x.toLowerCase().includes(act.category.toLowerCase()))
  );

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-6">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface hover:text-primary-ink"
      >
        <Icon name="arrow_back" className="text-[16px]" />
        Back to Marketplace Home
      </button>

      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-8 space-y-4">
        <p className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
          Public Hangout Format · 100% Platonic &amp; ID-Verified
        </p>
        <h1 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface">
          {act.headline}
        </h1>
        <p className="text-sm text-on-surface-variant leading-relaxed max-w-3xl">
          {act.description}
        </p>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {act.whatToExpect.map((item) => (
            <li
              key={item}
              className="p-3.5 rounded-2xl bg-surface-container-low text-xs font-semibold text-on-surface flex items-start gap-2"
            >
              <Icon name="check_circle" filled className="text-tertiary-ink text-[16px] shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {matching.map((comp) => (
          <div
            key={comp.id}
            className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-4 flex items-center gap-3.5 justify-between"
          >
            <div className="flex items-center gap-3 min-w-0">
              <SafeImage
                src={comp.avatar}
                alt={comp.name}
                fallbackText={comp.name}
                className="w-14 h-14 rounded-2xl object-cover object-[50%_38%] shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-on-surface truncate">
                  {comp.name}
                </div>
                <div className="text-[11px] text-primary-ink font-semibold truncate">
                  {comp.city} • ₹{comp.hourlyRate}/hr
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenProfile(comp)}
              className="px-3 py-2 rounded-xl bg-primary text-white text-xs font-bold shrink-0"
            >
              View
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

interface BlogAndLegalViewProps {
  mode: 'blog' | 'legal';
  article?: BlogArticle;
  legalKey?: LegalDocKey;
  onSelectArticle: (art?: BlogArticle) => void;
  onSelectLegal: (key: LegalDocKey) => void;
  onNavigate: (route: AppRoute) => void;
}

export const BlogAndLegalView: React.FC<BlogAndLegalViewProps> = ({
  mode,
  article,
  legalKey = 'privacy',
  onSelectArticle,
  onSelectLegal,
  onNavigate,
}) => {
  if (mode === 'legal') {
    const doc = LEGAL_DOCUMENTS[legalKey];
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-8 pt-6 pb-24 md:pb-16 space-y-6">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(LEGAL_DOCUMENTS) as LegalDocKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onSelectLegal(key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize border ${
                legalKey === key
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface-container-lowest text-on-surface border-outline-variant/40'
              }`}
            >
              {key.replace(/-/g, ' ')}
            </button>
          ))}
        </div>

        <article className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-8 space-y-5 shadow-xs">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
              Updated {doc.updated}
            </span>
            <h1 className="text-2xl font-extrabold text-on-surface mt-1">{doc.title}</h1>
          </div>
          <div className="space-y-4">
            {doc.sections.map((sec) => (
              <section key={sec.heading} className="space-y-1.5">
                <h2 className="text-sm font-extrabold text-on-surface">{sec.heading}</h2>
                <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 pt-6 pb-24 md:pb-16 space-y-6">
      {article ? (
        <article className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-8 space-y-4 shadow-xs">
          <button
            type="button"
            onClick={() => onSelectArticle(undefined)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-ink"
          >
            <Icon name="arrow_back" className="text-[16px]" />
            All Yaarova Journal Articles
          </button>
          <div className="text-xs font-bold uppercase text-tertiary-ink">
            {article.category} • {article.publishedAt} • {article.readTime}
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-on-surface">
            {article.title}
          </h1>
          <div className="space-y-3 pt-2">
            {article.body.map((p, idx) => (
              <p key={idx} className="text-sm text-on-surface-variant leading-relaxed">
                {p}
              </p>
            ))}
          </div>
        </article>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-on-surface">
                Yaarova Journal — Culture, Cities & Safety
              </h1>
              <p className="text-xs text-on-surface-variant">
                Educational guides on platonic companionship & India privacy compliance
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
            >
              Explore Companions
            </button>
          </div>
          <div className="space-y-4">
            {BLOG_ARTICLES.map((art) => (
              <button
                key={art.slug}
                type="button"
                onClick={() => onSelectArticle(art)}
                className="w-full text-left bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 hover:border-primary/40 transition-colors space-y-2 shadow-xs"
              >
                <div className="text-[11px] font-bold uppercase text-tertiary-ink">
                  {art.category} • {art.publishedAt} • {art.readTime}
                </div>
                <h2 className="text-lg font-extrabold text-on-surface">{art.title}</h2>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {art.summary}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
