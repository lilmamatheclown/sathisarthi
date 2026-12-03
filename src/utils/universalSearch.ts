import {
  ACTIVITY_SEO_GUIDES,
  BLOG_ARTICLES,
  CITY_SEO_GUIDES,
} from '../data/cmsContent';
import { SUPPORT_FAQS } from '../data/sathiData';
import { CURATED_SAFE_VENUES, CuratedSafeVenue } from '../data/venuesData';
import {
  AppRoute,
  BlogArticle,
  CityHub,
  Companion,
  LegalDocKey,
  OperationsSubTab,
} from '../types/sathi';
import { inferCompanionStyle, isLgbtqCompanion } from '../domain/marketplaceRules';

export interface UniversalSearchPageResult {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: string;
  route: AppRoute;
  opsTab?: OperationsSubTab;
  legalKey?: LegalDocKey;
  city?: CityHub;
  activitySlug?: string;
  authMode?: 'login' | 'signup';
  isLgbtq?: boolean;
  keywords: string;
}

export interface UniversalSearchResults {
  companions: Companion[];
  venues: CuratedSafeVenue[];
  pages: UniversalSearchPageResult[];
  articles: BlogArticle[];
  faqs: { q: string; a: string }[];
  totalCount: number;
}

const SYNONYMS: Record<string, string[]> = {
  gf: ['girlfriend', 'female'],
  bf: ['boyfriend', 'male'],
  girl: ['girlfriend', 'female'],
  boy: ['boyfriend', 'male'],
  gay: ['lgbtq', 'pride', 'queer'],
  lesbian: ['lgbtq', 'pride', 'queer'],
  queer: ['lgbtq', 'pride', 'rainbow'],
  trans: ['lgbtq', 'pride', 'ally'],
  pride: ['lgbtq', 'rainbow'],
  coffee: ['cafe', 'chai'],
  chai: ['cafe', 'coffee'],
  cinema: ['movie', 'theatre'],
  film: ['movie', 'theatre'],
  shaadi: ['wedding', 'event'],
  signin: ['login', 'account'],
  register: ['signup', 'create', 'account'],
  refund: ['cancellation', 'money'],
  money: ['pricing', 'refund', 'host'],
  earn: ['host', 'companion', 'onboarding'],
  cafe: ['coffee', 'venues'],
  drunk: ['lazy', 'easy', 'surprise'],
};

function expandTokens(rawQuery: string): string[][] {
  const words = rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  return words.map((w) => [w, ...(SYNONYMS[w] || [])]);
}

function matchesTokenGroups(haystack: string, groups: string[][]): boolean {
  if (groups.length === 0) return false;
  return groups.every((alts) => alts.some((alt) => haystack.includes(alt)));
}

const PLATFORM_DIRECTORY: UniversalSearchPageResult[] = [
  {
    id: 'page-lgbtq',
    title: 'LGBTQ+ Safe Circle (Gay, Lesbian, Queer & Ally)',
    subtitle: 'Verified rainbow-safe public hangouts with zero outing',
    badge: 'Community',
    icon: 'sparkles',
    route: 'lgbtq',
    isLgbtq: true,
    keywords: 'lgbtq gay lesbian queer trans nonbinary pride rainbow safe circle ally',
  },
  {
    id: 'page-login',
    title: 'Log In to Existing Account',
    subtitle: 'Sign in quickly with Phone (+91) or Email',
    badge: 'Account',
    icon: 'login',
    route: 'home',
    authMode: 'login',
    keywords: 'login signin sign in account password otp phone email',
  },
  {
    id: 'page-signup',
    title: 'Create Free Account / Quick Guest',
    subtitle: 'Join in 20 seconds — no long forms required',
    badge: 'Account',
    icon: 'person_add',
    route: 'home',
    authMode: 'signup',
    keywords: 'signup sign up register create account profile quick guest anonymous',
  },
  {
    id: 'page-explore',
    title: 'Explore All Verified Companions',
    subtitle: 'Filter Rent a Girlfriend, Rent a Boyfriend & LGBTQ+ by city and ₹/hr',
    badge: 'Browse',
    icon: 'explore',
    route: 'explore',
    keywords: 'explore browse rent girlfriend boyfriend friend companions hire filter map',
  },
  {
    id: 'page-host',
    title: 'Become a Companion Host & Earn',
    subtitle: '4-step onboarding wizard to list your hangout profile',
    badge: 'Earn',
    icon: 'heart_handshake',
    route: 'onboarding',
    keywords: 'become a companion host earn apply job income listing',
  },
  {
    id: 'page-venues',
    title: 'Safe Public Venues Directory',
    subtitle: 'Verified cafés, bookstores, malls & galleries with map directions',
    badge: 'Places',
    icon: 'storefront',
    route: 'venues',
    keywords: 'venues cafe cafes mall cinema gallery bookstore safe public places',
  },
  {
    id: 'page-profile',
    title: 'My Profile, Photos & Bookings Dashboard',
    subtitle: 'Edit profile details, live meetups, safety chat & KYC',
    badge: 'Dashboard',
    icon: 'account_circle',
    route: 'operations',
    opsTab: 'profile',
    keywords: 'dashboard profile pics photo bookings live meetup safety chat kyc',
  },
  {
    id: 'page-pricing',
    title: 'Membership Plans & Rates',
    subtitle: 'Clear INR monthly & annual subscription plans',
    badge: 'Plans',
    icon: 'gem',
    route: 'pricing',
    keywords: 'pricing plans cost money fees subscription membership plus',
  },
  {
    id: 'page-how',
    title: 'How SathiSarthi Works (3 Simple Steps)',
    subtitle: 'Platonic etiquette, public-only promise & safety checks',
    badge: 'Guide',
    icon: 'tour',
    route: 'how-it-works',
    keywords: 'how it works rules guide safety steps tutorial',
  },
  {
    id: 'page-safety',
    title: 'Safety, SOS & Support Desk',
    subtitle: 'Emergency helplines (112 / 1091) & priority support tickets',
    badge: 'Support',
    icon: 'support_agent',
    route: 'safety-support',
    keywords: 'safety support help sos emergency police women helpline ticket',
  },
  {
    id: 'page-docs',
    title: 'Visual Role Guide & Complete Sitemap',
    subtitle: 'Diagrams & quick navigation for Visitors, Members & Hosts',
    badge: 'Handbook',
    icon: 'apps',
    route: 'sitemap',
    keywords: 'docs guide sitemap handbook diagram architecture all pages',
  },
  {
    id: 'page-terms',
    title: 'Terms & Conditions',
    subtitle: 'Marketplace rules, eligibility & booking terms',
    badge: 'Legal',
    icon: 'description',
    route: 'legal',
    legalKey: 'terms',
    keywords: 'terms conditions legal rules agreement',
  },
  {
    id: 'page-privacy',
    title: 'Privacy Policy (DPDP Act)',
    subtitle: 'How your data stays private & how erasure works',
    badge: 'Legal',
    icon: 'policy',
    route: 'legal',
    legalKey: 'privacy',
    keywords: 'privacy policy dpdp data protection',
  },
  {
    id: 'page-refund',
    title: 'Cancellation & Refund Policy',
    subtitle: 'Transparent INR cancellation rules & refund timelines',
    badge: 'Legal',
    icon: 'payments',
    route: 'legal',
    legalKey: 'cancellation-refund-policy',
    keywords: 'cancel cancellation refund money back return policy',
  },
  {
    id: 'page-contact',
    title: 'Contact & Grievance Redressal',
    subtitle: 'Support channels, grievance desk & live ticket form',
    badge: 'Contact',
    icon: 'mail',
    route: 'legal',
    legalKey: 'contact',
    keywords: 'contact email phone grievance officer complaint support',
  },
  {
    id: 'page-disclaimer',
    title: 'Platform & Safety Disclaimer',
    subtitle: 'Intermediary role & point-in-time verification disclosures',
    badge: 'Legal',
    icon: 'info',
    route: 'legal',
    legalKey: 'disclaimer',
    keywords: 'disclaimer liability verification notice',
  },
  {
    id: 'page-guidelines',
    title: 'Community Guidelines',
    subtitle: 'Public places only, zero romance, anti-harassment rules',
    badge: 'Legal',
    icon: 'gavel',
    route: 'legal',
    legalKey: 'community-guidelines',
    keywords: 'community guidelines charter conduct anti harassment',
  },
  {
    id: 'page-companion-terms',
    title: 'Companion / Service Provider Terms',
    subtitle: 'Independent host responsibilities & honorarium terms',
    badge: 'Legal',
    icon: 'badge_check',
    route: 'legal',
    legalKey: 'companion-terms',
    keywords: 'companion terms host provider payout rules',
  },
  {
    id: 'page-delete',
    title: 'Delete Account & Personal Data',
    subtitle: 'Self-service DPDP account deletion request',
    badge: 'Privacy',
    icon: 'shield_lock',
    route: 'delete-account',
    keywords: 'delete account remove data erasure dpdp',
  },
  ...CITY_SEO_GUIDES.map((g) => ({
    id: `city-${g.slug}`,
    title: `${g.city} — Verified Companions & Safe Hubs`,
    subtitle: g.headline,
    badge: 'City Hub',
    icon: 'location_on',
    route: 'city' as AppRoute,
    city: g.city,
    keywords: `${g.city} ${g.slug} ${g.headline} ${g.summary}`.toLowerCase(),
  })),
  ...ACTIVITY_SEO_GUIDES.map((a) => ({
    id: `act-${a.slug}`,
    title: `${a.title} Guide`,
    subtitle: a.headline || a.description,
    badge: 'Vibe / Activity',
    icon: 'local_cafe',
    route: 'activity' as AppRoute,
    activitySlug: a.slug,
    keywords: `${a.title} ${a.slug} ${a.headline} ${a.description}`.toLowerCase(),
  })),
];

export function runUniversalSearch(
  rawQuery: string,
  allCompanions: Companion[]
): UniversalSearchResults {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return {
      companions: [],
      venues: [],
      pages: [],
      articles: [],
      faqs: [],
      totalCount: 0,
    };
  }

  const tokenGroups = expandTokens(trimmed);

  const matchedCompanions = allCompanions
    .filter((c) => c.status === 'approved')
    .filter((c) => {
      const style = inferCompanionStyle(c);
      const hay = [
        c.name,
        c.city,
        c.neighborhood,
        c.tagline,
        c.bio,
        style === 'girlfriend' ? 'girlfriend female girl gf' : 'boyfriend male boy bf',
        isLgbtqCompanion(c) ? 'lgbtq pride rainbow queer safe' : '',
        ...c.activities,
        ...c.interests,
        ...(c.communityTags || []),
        ...c.languages,
      ]
        .join(' ')
        .toLowerCase();
      return matchesTokenGroups(hay, tokenGroups);
    })
    .slice(0, 8);

  const matchedVenues = CURATED_SAFE_VENUES.filter((v) => {
    const hay = `${v.name} ${v.city} ${v.area} ${v.category} ${v.activityMatch} ${v.safetyHighlights} ${v.metroOrLandmark}`.toLowerCase();
    return matchesTokenGroups(hay, tokenGroups);
  }).slice(0, 6);

  const matchedPages = PLATFORM_DIRECTORY.filter((p) => {
    const hay = `${p.title} ${p.subtitle} ${p.badge} ${p.keywords}`.toLowerCase();
    return matchesTokenGroups(hay, tokenGroups);
  }).slice(0, 8);

  const matchedArticles = BLOG_ARTICLES.filter((art) => {
    const hay = `${art.title} ${art.summary} ${art.category} ${art.slug}`.toLowerCase();
    return matchesTokenGroups(hay, tokenGroups);
  }).slice(0, 4);

  const matchedFaqs = SUPPORT_FAQS.filter((f) => {
    const hay = `${f.q} ${f.a}`.toLowerCase();
    return matchesTokenGroups(hay, tokenGroups);
  }).slice(0, 4);

  const totalCount =
    matchedCompanions.length +
    matchedVenues.length +
    matchedPages.length +
    matchedArticles.length +
    matchedFaqs.length;

  return {
    companions: matchedCompanions,
    venues: matchedVenues,
    pages: matchedPages,
    articles: matchedArticles,
    faqs: matchedFaqs,
    totalCount,
  };
}
