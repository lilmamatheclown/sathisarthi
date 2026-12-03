import {
  AppRoute,
  BlogArticle,
  CityHub,
  Companion,
  LegalDocKey,
  OperationsSubTab,
} from '../types/sathi';
import {
  ACTIVITY_SEO_GUIDES,
  BLOG_ARTICLES,
  CITY_SEO_GUIDES,
} from '../data/cmsContent';
import { buildAllLegalDocuments } from '../data/legalDocuments';
import { DEFAULT_LEGAL_IDENTITY } from '../../shared/legalConfig';
import { DEFAULT_PAYMENT_CONFIG } from './marketplaceConfig';
import { ALL_INDIAN_CITIES } from '../../shared/indiaCatalog';
import { SUPPORT_FAQS } from '../data/sathiData';

export interface RouteSeoState {
  route: AppRoute;
  city: CityHub;
  companion?: Companion;
  activitySlug?: string;
  blogArticle?: BlogArticle;
  legalKey?: LegalDocKey;
}

export interface ParsedRouteLocation {
  route: AppRoute;
  opsTab?: OperationsSubTab;
  city?: CityHub;
  activitySlug?: string;
  companionSlug?: string;
  blogSlug?: string;
  legalKey?: LegalDocKey;
  searchQuery?: string;
}

export function parseLocationToRoute(
  pathnameOrUrl: string,
  allCompanions: Pick<Companion, 'id' | 'slug'>[] = [],
  search = ''
): ParsedRouteLocation {
  let rawPath = pathnameOrUrl || '/';
  let rawSearch = search || '';
  if (rawPath.includes('?')) {
    const idx = rawPath.indexOf('?');
    if (!rawSearch) rawSearch = rawPath.slice(idx);
    rawPath = rawPath.slice(0, idx);
  }
  const clean = rawPath.trim().replace(/\/+$/, '').toLowerCase() || '/';
  const params = new URLSearchParams(rawSearch.startsWith('?') ? rawSearch.slice(1) : rawSearch);
  const searchQuery = params.get('q')?.trim() || undefined;

  if (clean === '/' || clean === '/login' || clean === '/signin' || clean === '/signup' || clean === '/register') {
    return { route: 'home' };
  }
  if (clean === '/companions') return { route: 'explore', searchQuery };
  if (clean === '/checkout') return { route: 'checkout' };
  if (clean === '/dashboard') return { route: 'operations' };
  if (clean === '/notifications' || clean === '/dashboard/notifications') {
    return { route: 'operations', opsTab: 'notifications' };
  }
  if (clean === '/become-a-companion') return { route: 'onboarding' };
  if (clean === '/pricing') return { route: 'pricing' };
  if (clean === '/how-it-works') return { route: 'how-it-works' };
  if (clean === '/about') return { route: 'about' };
  if (clean === '/venues') return { route: 'venues' };
  if (clean === '/lgbtq' || clean === '/pride' || clean === '/community/lgbtq') return { route: 'lgbtq' };
  if (clean === '/docs' || clean === '/guide' || clean === '/help') return { route: 'docs' };
  if (clean === '/sitemap') return { route: 'sitemap' };
  if (clean === '/safety') return { route: 'safety-support' };
  if (clean === '/faq') return { route: 'faq' };
  if (clean === '/delete-account') return { route: 'delete-account' };
  if (clean === '/admin' || clean === '/__ops-portal') return { route: 'admin' };
  if (clean === '/review') return { route: 'review' };
  if (clean === '/blog') return { route: 'blog' };
  if (clean.startsWith('/blog/')) {
    return { route: 'blog', blogSlug: rawPath.trim().replace(/\/+$/, '').slice('/blog/'.length) };
  }
  if (
    clean === '/privacy' ||
    clean === '/terms' ||
    clean === '/community-guidelines' ||
    clean === '/cancellation-refund-policy' ||
    clean === '/disclaimer' ||
    clean === '/contact' ||
    clean === '/companion-terms'
  ) {
    return { route: 'legal', legalKey: clean.slice(1) as LegalDocKey };
  }
  if (clean === '/refund-policy') {
    return { route: 'legal', legalKey: 'cancellation-refund-policy' };
  }
  if (clean === '/cities' || clean.startsWith('/cities/')) {
    const slug = clean === '/cities' ? 'jaipur' : clean.slice('/cities/'.length);
    const guide = CITY_SEO_GUIDES.find((g) => g.slug.toLowerCase() === slug);
    const catalogMatch = ALL_INDIAN_CITIES.find(
      (c) => c.id.toLowerCase().replace(/\s+/g, '-') === slug
    );
    return { route: 'city', city: guide?.city || catalogMatch?.id || 'Jaipur' };
  }
  if (clean === '/activities' || clean.startsWith('/activities/')) {
    const slug = clean === '/activities' ? 'heritage-walks' : clean.slice('/activities/'.length);
    const found = ACTIVITY_SEO_GUIDES.find((a) => a.slug.toLowerCase() === slug);
    return { route: 'activity', activitySlug: found?.slug || 'heritage-walks' };
  }
  if (clean.startsWith('/companions/')) {
    const rawSlug = rawPath.trim().replace(/\/+$/, '').slice('/companions/'.length);
    const lowerSlug = rawSlug.toLowerCase();
    const matched = allCompanions.find(
      (c) => c.slug.toLowerCase() === lowerSlug || c.id.toLowerCase() === lowerSlug
    );
    return { route: 'profile', companionSlug: matched?.slug || rawSlug };
  }
  return { route: 'home' };
}

export function buildRoutePath(state: RouteSeoState): string {
  switch (state.route) {
    case 'home':
      return '/';
    case 'explore':
      return '/companions';
    case 'city': {
      const slug = state.city.toLowerCase().replace(/\s+/g, '-');
      return `/cities/${slug}`;
    }
    case 'activity':
      return `/activities/${state.activitySlug || 'heritage-walks'}`;
    case 'about':
      return '/about';
    case 'venues':
      return '/venues';
    case 'lgbtq':
      return '/lgbtq';
    case 'docs':
      return '/docs';
    case 'sitemap':
      return '/sitemap';
    case 'profile':
      return state.companion ? `/companions/${state.companion.slug}` : '/companions';
    case 'checkout':
      return '/checkout';
    case 'operations':
      return '/dashboard';
    case 'onboarding':
      return '/become-a-companion';
    case 'pricing':
      return '/pricing';
    case 'how-it-works':
      return '/how-it-works';
    case 'safety-support':
      return '/safety';
    case 'faq':
      return '/faq';
    case 'delete-account':
      return '/delete-account';
    case 'blog':
      return state.blogArticle ? `/blog/${state.blogArticle.slug}` : '/blog';
    case 'legal':
      return `/${state.legalKey || 'privacy'}`;
    case 'admin':
      return '/admin';
    case 'review':
      return '/review';
    default:
      return '/';
  }
}

function setMetaTag(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export interface ResolvedRouteSeoMeta {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  ogType: 'website' | 'profile' | 'article';
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageAlt: string;
  noindex: boolean;
  extraSchema: Record<string, unknown> | null;
}

const DEFAULT_OG_PATH = '/og/home.jpg';
const SEEDED_OG_COMPANION_IDS = new Set([
  'aanya-s',
  'aarav-k',
  'pooja-r',
  'kabir-m',
  'vikram-p',
  'meera-v',
  'rohan-d',
  'ananya-t',
  'diya-n',
  'kunal-v',
  'riya-lgbtq-bom',
  'dev-lgbtq-blr',
  'zoya-lgbtq-del',
]);

export function resolveRouteSeoMeta(
  state: RouteSeoState,
  originInput = 'https://sathisarthi.vercel.app'
): ResolvedRouteSeoMeta {
  const origin = originInput.replace(/\/+$/, '') || 'https://sathisarthi.vercel.app';
  let title = 'SathiSarthi — Verified Platonic Hangouts & Social Companions India';
  let ogTitle = 'SathiSarthi — Apni Vibe. Apne Log. | Verified Platonic Companions';
  let description =
    'Book 18+ KYC-verified companions for coffee, movies, city walks & weddings across India — 100% platonic public venues & LGBTQ+ Safe Circle.';
  let keywords =
    'rent a girlfriend, rent a boyfriend, hire a friend, hire a girlfriend, hire a boyfriend, rent a girlfriend app, rental girlfriend website, lgbtq social companion india, platonic companion india, sathisarthi';
  let noindex = false;
  let ogType: 'website' | 'profile' | 'article' = 'website';
  let ogPath = DEFAULT_OG_PATH;
  let ogImageAlt =
    'SathiSarthi — Apni Vibe. Apne Log. Verified Platonic Companionship Marketplace India';
  let extraSchema: Record<string, unknown> | null = null;

  if (state.route === 'home') {
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: SUPPORT_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };
  } else if (state.route === 'explore') {
    title = `Verified Companions in ${state.city} | Hire a Friend — SathiSarthi`;
    ogTitle = `Explore Verified Companions in ${state.city} | SathiSarthi`;
    description = `Browse 18+ KYC-verified Girlfriend, Boyfriend & LGBTQ+ Safe Circle companions in ${state.city} with clear ₹500–₹2,500/hr public-venue bookings.`;
    keywords = `rent a girlfriend ${state.city}, rent a boyfriend ${state.city}, hire a friend ${state.city}, platonic companion ${state.city}, sathisarthi`;
    ogPath = '/og/companions.jpg';
    ogImageAlt = `Verified SathiSarthi social companions available in ${state.city}`;
  } else if (state.route === 'city') {
    const guide = CITY_SEO_GUIDES.find((g) => g.city === state.city) || CITY_SEO_GUIDES[0];
    title = `${guide.headline} | SathiSarthi`;
    ogTitle = `${guide.city} Verified Platonic Companions | SathiSarthi`;
    description = guide.summary;
    ogPath = '/og/companions.jpg';
    ogImageAlt = `Explore verified companions and public hangout spots in ${guide.city}`;
  } else if (state.route === 'activity') {
    const act =
      ACTIVITY_SEO_GUIDES.find((a) => a.slug === state.activitySlug) ||
      ACTIVITY_SEO_GUIDES[0];
    title = `${act.title} Companions in India | SathiSarthi`;
    ogTitle = `${act.title} Companions | SathiSarthi India`;
    description = act.description;
    ogPath = '/og/companions.jpg';
    ogImageAlt = `${act.title} — verified strictly platonic companions across India`;
  } else if (state.route === 'profile' && state.companion) {
    ogType = 'profile';
    title = `${state.companion.name} (${state.companion.city}) — ${state.companion.tagline} | SathiSarthi`;
    ogTitle = `${state.companion.name}, ${state.companion.age} · ${state.companion.city} | SathiSarthi`;
    description = `${state.companion.tagline} in ${state.companion.neighborhood}, ${state.companion.city} (₹${state.companion.hourlyRate}/hr). ${state.companion.bio}`.slice(
      0,
      158
    );
    ogPath = SEEDED_OG_COMPANION_IDS.has(state.companion.id)
      ? `/og/companions/${state.companion.id}.jpg`
      : '/og/companions.jpg';
    ogImageAlt = `${state.companion.name} — Verified SathiSarthi Companion in ${state.companion.city}`;
    if (state.companion.status !== 'approved') {
      noindex = true;
    } else {
      extraSchema = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: state.companion.name,
        description: state.companion.tagline,
        homeLocation: {
          '@type': 'Place',
          name: `${state.companion.neighborhood}, ${state.companion.city}`,
        },
        knowsLanguage: state.companion.languages,
      };
    }
  } else if (state.route === 'pricing') {
    title = 'Membership & Pricing Plans (INR) | SathiSarthi';
    ogTitle = 'Transparent INR Pricing & Memberships | SathiSarthi';
    description =
      'Transparent customer and companion membership plans in INR with clear fee breakdown, UPI/Razorpay checkout, and 1-click cancellation.';
    ogPath = '/og/pricing.jpg';
    ogImageAlt = 'SathiSarthi transparent INR pricing and membership plans';
  } else if (state.route === 'onboarding') {
    title = 'Become a Verified Platonic Companion | SathiSarthi';
    ogTitle = 'Apply as a Verified Companion Host | SathiSarthi India';
    description =
      'Apply to host strictly platonic cafe chats, cinema outings, heritage walks, and public social events across Indian metros.';
    ogPath = '/og/companions.jpg';
  } else if (state.route === 'how-it-works') {
    title = 'How SathiSarthi Works — Public Venues & Safety Protocol';
    ogTitle = 'How SathiSarthi Works · 18+ KYC & Public Venues Only';
    description =
      'Learn how SathiSarthi enforces 18+ age affirmation, public-only meetups, OTP start pins, moderated chat, and transparent bookings.';
    ogPath = '/og/safety.jpg';
  } else if (state.route === 'about') {
    title = 'About SathiSarthi — Apni Vibe. Apne Log.';
    ogTitle = 'About SathiSarthi — Strictly Platonic Social Companionship';
    description =
      'Why SathiSarthi built an 18+ KYC-verified strictly platonic social companionship marketplace for public cafes, movies, malls & events in India.';
  } else if (state.route === 'venues') {
    title = 'Safe Public Venues Directory Across India | SathiSarthi';
    ogTitle = 'Safe Public Venues Directory Across 6 Indian Cities';
    description =
      'Browse curated public cafes, bookstores, cinemas, bazaars & event hubs across Jaipur, Delhi NCR, Bengaluru, Mumbai, Pune & Ahmedabad.';
    ogPath = '/og/venues.jpg';
    ogImageAlt = 'Curated public hangout venues across Indian metro cities';
  } else if (state.route === 'lgbtq') {
    title = 'LGBTQ+ Safe Circle — Queer, Gay, Lesbian & Ally Friends | SathiSarthi';
    ogTitle = 'LGBTQ+ Safe Circle India · Zero-Outing Public Hangouts';
    description =
      'Dedicated judgement-free, 18+ KYC-verified platonic hangouts for the LGBTQ+ community across India in safe public cafes, cinemas & events.';
    keywords =
      'lgbtq companion india, gay friendly hangout india, lesbian social companion india, queer safe friend app, pride event plus one india';
    ogPath = '/og/lgbtq.jpg';
    ogImageAlt = 'SathiSarthi LGBTQ+ Safe Circle — Judgement-Free Public Companionship India';
  } else if (state.route === 'docs' || state.route === 'sitemap') {
    title =
      state.route === 'sitemap'
        ? 'Visual Platform Sitemap & Role Directory | SathiSarthi'
        : 'Role Handbook, Workflow Diagrams & Guide | SathiSarthi';
    ogTitle =
      state.route === 'sitemap'
        ? 'SathiSarthi Platform Sitemap & Directory'
        : 'SathiSarthi Role Guides & Workflow Diagrams';
    description =
      'Interactive visual workflow diagrams, role-by-role guides (Visitor, Customer, Companion Host, Moderator, Admin), and full HTML sitemap.';
    keywords =
      'sathisarthi guide, sathisarthi sitemap, companion handbook, rent a boyfriend guide, rent a girlfriend guide india';
    ogPath = '/og/docs.jpg';
    ogImageAlt = 'SathiSarthi Role Handbook, Workflow Diagrams & Visual Sitemap';
  } else if (state.route === 'safety-support' || state.route === 'faq') {
    title = 'Safety Center, FAQs & Grievance Redressal | SathiSarthi';
    ogTitle = 'Safety Protocol, FAQs & Grievance Redressal | SathiSarthi';
    description =
      'Read answers on verification, cancellation refunds, public venue rules, and contact our IT Rules / DPDP Grievance Officer.';
    ogPath = '/og/safety.jpg';
    ogImageAlt = 'SathiSarthi Safety Center, FAQs & DPDP Grievance Desk';
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: SUPPORT_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };
  } else if (state.route === 'delete-account') {
    title = 'Account & Data Deletion (DPDP Act 2023) | SathiSarthi';
    ogTitle = 'Account & Data Deletion — DPDP Act 2023 | SathiSarthi';
    description =
      'Submit a permanent account and personal data deletion request for SathiSarthi under India DPDP Act 2023 & data protection rules.';
    ogPath = '/og/legal.jpg';
  } else if (state.route === 'blog') {
    if (state.blogArticle) {
      ogType = 'article';
      title = `${state.blogArticle.title} | SathiSarthi Journal`;
      ogTitle = state.blogArticle.title;
      description = state.blogArticle.summary;
      extraSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: state.blogArticle.title,
        description: state.blogArticle.summary,
        author: { '@type': 'Organization', name: 'SathiSarthi Editorial & Trust Team' },
      };
    } else {
      title = 'SathiSarthi Journal — City Guides & Urban Community';
      ogTitle = 'SathiSarthi Journal — City Guides, Safety & Community';
      description =
        'Guides on platonic social companionship, public-venue safety checklists, and DPDP privacy practices in India.';
    }
  } else if (state.route === 'legal') {
    const legalDocs = buildAllLegalDocuments({
      identity: DEFAULT_LEGAL_IDENTITY,
      paymentConfig: DEFAULT_PAYMENT_CONFIG,
    });
    const activeKey: LegalDocKey = state.legalKey && legalDocs[state.legalKey] ? state.legalKey : 'privacy';
    const doc = legalDocs[activeKey];
    title = `${doc.title} | SathiSarthi`;
    ogTitle = `${doc.title} | SathiSarthi Legal & Trust Center`;
    description = `${doc.subtitle} Transparent policies for India's strictly platonic companionship marketplace.`;
    ogPath = '/og/legal.jpg';
    ogImageAlt = `${doc.title} — SathiSarthi Legal & Trust Center`;
    if (activeKey === 'contact') {
      extraSchema = {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact & Grievance Redressal — SathiSarthi',
        description,
      };
    }
  } else if (
    state.route === 'operations' ||
    state.route === 'checkout' ||
    state.route === 'admin' ||
    state.route === 'review'
  ) {
    title = `${state.route === 'admin' ? 'Admin & Moderation Center' : 'Account & Meetup Hub'} | SathiSarthi`;
    ogTitle = title;
    noindex = true;
  }

  const routePath = buildRoutePath(state);
  const canonicalUrl = `${origin}${routePath === '/' ? '/' : routePath}`;
  const ogImage = `${origin}${ogPath}`;

  return {
    title,
    description,
    keywords,
    canonicalUrl,
    ogType,
    ogTitle,
    ogDescription: description,
    ogImage,
    ogImageAlt,
    noindex,
    extraSchema,
  };
}

export function applySeoMetadata(state: RouteSeoState): void {
  const origin = window.location.origin;
  const meta = resolveRouteSeoMeta(state, origin);

  document.title = meta.title;
  setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
  setMetaTag('meta[name="keywords"]', 'name', 'keywords', meta.keywords);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', meta.ogType);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.ogTitle);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.ogDescription);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.ogTitle);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.ogDescription);
  setMetaTag(
    'meta[name="robots"]',
    'name',
    'robots',
    meta.noindex ? 'noindex, nofollow' : 'index, follow'
  );

  setMetaTag('meta[property="og:url"]', 'property', 'og:url', meta.canonicalUrl);
  setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', meta.canonicalUrl);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', meta.ogImage);
  setMetaTag('meta[property="og:image:url"]', 'property', 'og:image:url', meta.ogImage);
  setMetaTag('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', meta.ogImage);
  setMetaTag('meta[property="og:image:type"]', 'property', 'og:image:type', 'image/jpeg');
  setMetaTag('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
  setMetaTag('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
  setMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', meta.ogImageAlt);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', meta.ogImage);
  setMetaTag('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', meta.ogImageAlt);

  let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', meta.canonicalUrl);

  let imageSrcLink = document.head.querySelector<HTMLLinkElement>('link[rel="image_src"]');
  if (!imageSrcLink) {
    imageSrcLink = document.createElement('link');
    imageSrcLink.setAttribute('rel', 'image_src');
    document.head.appendChild(imageSrcLink);
  }
  imageSrcLink.setAttribute('href', meta.ogImage);

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'SathiSarthi',
    logo: `${origin}/pwa-512x512.png`,
    image: meta.ogImage,
    description:
      'Strictly platonic, public-venue-only social companionship marketplace in India.',
    url: origin,
    areaServed: 'IN',
  };

  const siteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'SathiSarthi — Apni Vibe. Apne Log.',
    url: origin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/companions?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'SathiSarthi Verified Platonic Social Companionship (Rent a Boyfriend, Rent a Girlfriend, Hire a Friend & LGBTQ+ Safe Circle)',
    serviceType: 'Social Companionship & Verified Public Hangouts',
    provider: { '@type': 'Organization', name: 'SathiSarthi' },
    areaServed: [
      { '@type': 'Country', name: 'India' },
      ...CITY_SEO_GUIDES.map((g) => ({ '@type': 'City', name: g.city })),
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Platonic Hangout Services (INR)',
      itemListElement: [
        { '@type': 'Offer', name: 'Rent a Girlfriend Platonic Social Companion (Public Venues)' },
        { '@type': 'Offer', name: 'Rent a Boyfriend Platonic Social Companion (Public Venues)' },
        { '@type': 'Offer', name: 'Hire a Friend for Coffee, Movies & City Walks' },
        { '@type': 'Offer', name: 'LGBTQ+ Safe Circle (Gay, Lesbian, Queer & Ally Companions)' },
      ],
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
      ...(state.route !== 'home'
        ? [{ '@type': 'ListItem', position: 2, name: meta.title.split('|')[0].trim(), item: meta.canonicalUrl }]
        : []),
    ],
  };

  const payload = meta.extraSchema
    ? [orgSchema, siteSchema, serviceSchema, breadcrumbSchema, meta.extraSchema]
    : [orgSchema, siteSchema, serviceSchema, breadcrumbSchema];
  let ldScript = document.head.querySelector<HTMLScriptElement>(
    'script[data-sathi-jsonld="true"]'
  );
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.type = 'application/ld+json';
    ldScript.setAttribute('data-sathi-jsonld', 'true');
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(payload);
}
