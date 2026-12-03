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
    return { route: 'city', city: guide?.city || 'Jaipur' };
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

export function applySeoMetadata(state: RouteSeoState): void {
  let title = 'SathiSarthi — Rent a Boyfriend & Rent a Girlfriend App India | Strictly Platonic Hangouts';
  let description =
    'Rent a verified Boyfriend, Rent a Girlfriend, Hire a Friend, or connect with our LGBTQ+ Safe Circle across India for coffee, movies, city walks & weddings in 100% public places.';
  let keywords =
    'rent a girlfriend, rent a boyfriend, hire a friend, hire a girlfriend, hire a boyfriend, rent a girlfriend app, rent a girlfriend website, rental girlfriend website, rent a gf, japanese girlfriend rental, kanojo okarishimasu guide, lgbtq social companion india, sathisarthi';
  let noindex = false;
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
    title = `Rent a Girlfriend & Boyfriend in ${state.city} | Hire a Verified Friend — SathiSarthi`;
    description = `Browse 18+ KYC-verified Girlfriend, Boyfriend, and LGBTQ+ Safe Circle companions in ${state.city} with clear ₹500–₹2,500/hr escrow pricing and public venues only.`;
    keywords = `rent a girlfriend ${state.city}, rent a boyfriend ${state.city}, hire a friend ${state.city}, rental girlfriend website india, sathisarthi`;
  } else if (state.route === 'city') {
    const guide = CITY_SEO_GUIDES.find((g) => g.city === state.city) || CITY_SEO_GUIDES[0];
    title = `${guide.headline} | SathiSarthi`;
    description = guide.summary;
  } else if (state.route === 'activity') {
    const act =
      ACTIVITY_SEO_GUIDES.find((a) => a.slug === state.activitySlug) ||
      ACTIVITY_SEO_GUIDES[0];
    title = `${act.title} Companions in India | SathiSarthi`;
    description = act.description;
  } else if (state.route === 'profile' && state.companion) {
    title = `${state.companion.name} — ${state.companion.tagline} in ${state.companion.city} | SathiSarthi`;
    description = state.companion.bio.slice(0, 155);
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
    description =
      'Transparent customer and companion membership plans in INR with zero hidden fees and 1-click cancellation.';
  } else if (state.route === 'onboarding') {
    title = 'Become a Verified Platonic Companion | SathiSarthi';
    description =
      'Apply to host strictly platonic heritage walks, cafe conversations, and public cultural experiences across Indian metros.';
  } else if (state.route === 'how-it-works') {
    title = 'How SathiSarthi Works — Public Venues & Safety Protocol | SathiSarthi';
    description =
      'Learn how SathiSarthi enforces 18+ verification, public-only meetups, moderated chat, and transparent bookings.';
  } else if (state.route === 'about') {
    title = 'About SathiSarthi — Apni Vibe. Apne Log. | Verified Platonic Companionship';
    description =
      'Why SathiSarthi built a strictly platonic, 18+ KYC-verified social companionship platform for public cafés, movies, malls & events across India.';
  } else if (state.route === 'venues') {
    title = 'Safe Public Venues Directory Across India | SathiSarthi';
    description =
      'Browse vetted cafés, bookstores, cinemas, bazaars, and reception hubs across Jaipur, Delhi NCR, Bengaluru, Mumbai, Pune & Ahmedabad.';
  } else if (state.route === 'lgbtq') {
    title = 'LGBTQ+ Safe Social Companions — Gay, Lesbian, Queer & Ally Circle | SathiSarthi';
    description =
      'Dedicated judgement-free, 18+ KYC-verified platonic hangouts for the LGBTQ+ community across India in safe public cafés, cinemas & events.';
    keywords =
      'lgbtq companion india, gay friendly hangout india, lesbian social companion india, queer safe friend app, pride event plus one india';
  } else if (state.route === 'docs' || state.route === 'sitemap') {
    title =
      state.route === 'sitemap'
        ? 'Visual Platform Sitemap & Role Directory | SathiSarthi'
        : 'Role Handbook, Workflow Diagrams & Visual Platform Guide | SathiSarthi';
    description =
      'Interactive visual workflow diagrams, role-by-role guides (Visitor, Customer, Companion Host, Moderator, Owner/Admin), and complete SathiSarthi HTML sitemap.';
    keywords =
      'sathisarthi guide, sathisarthi sitemap, companion handbook, rent a boyfriend guide, rent a girlfriend guide india';
  } else if (state.route === 'safety-support' || state.route === 'faq') {
    title = 'Safety Center, FAQs & Grievance Redressal | SathiSarthi';
    description =
      'Read answers on verification, cancellation refunds, public venue rules, and contact our IT Rules / DPDP Grievance Officer.';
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
    description =
      'Submit a permanent account and personal data deletion request for SathiSarthi under India DPDP Act 2023 & Google Play Data Safety.';
  } else if (state.route === 'blog') {
    if (state.blogArticle) {
      title = `${state.blogArticle.title} | SathiSarthi Journal`;
      description = state.blogArticle.summary;
      extraSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: state.blogArticle.title,
        description: state.blogArticle.summary,
        author: { '@type': 'Organization', name: 'SathiSarthi Editorial & Trust Team' },
      };
    } else {
      title = 'SathiSarthi Journal — City Guides, Safety & Urban Community | SathiSarthi';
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
    description = `${doc.subtitle} Transparent policies for India's strictly platonic companionship marketplace.`;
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
    noindex = true;
  }

  document.title = title;
  setMetaTag('meta[name="description"]', 'name', 'description', description);
  setMetaTag('meta[name="keywords"]', 'name', 'keywords', keywords);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  setMetaTag(
    'meta[name="robots"]',
    'name',
    'robots',
    noindex ? 'noindex, nofollow' : 'index, follow'
  );

  const origin = window.location.origin;
  const ogImageUrl = `${origin}/og-image.jpg`;
  const canonicalUrl = `${origin}${window.location.pathname}`;
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
  setMetaTag('meta[property="og:image:url"]', 'property', 'og:image:url', ogImageUrl);
  setMetaTag('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', ogImageUrl);
  setMetaTag('meta[property="og:image:type"]', 'property', 'og:image:type', 'image/jpeg');
  setMetaTag('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
  setMetaTag('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
  setMetaTag(
    'meta[property="og:image:alt"]',
    'property',
    'og:image:alt',
    'Sathi (सार्थी) — Strictly Platonic Verified Social Companionship Marketplace India'
  );
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);
  setMetaTag(
    'meta[name="twitter:image:alt"]',
    'name',
    'twitter:image:alt',
    'Sathi (सार्थी) — Strictly Platonic Verified Social Companionship Marketplace India'
  );

  let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Sathi (सार्थी)',
    logo: `${origin}/pwa-512x512.png`,
    image: ogImageUrl,
    description:
      'Strictly platonic, public-venue-only social companionship marketplace in India.',
    url: origin,
    areaServed: 'IN',
  };

  const siteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'SathiSarthi — Rent a Boyfriend & Girlfriend',
    url: window.location.origin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${window.location.origin}/companions?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'SathiSarthi Verified Platonic Social Companionship (Rent a Boyfriend, Rent a Girlfriend, Hire a Friend & LGBTQ+ Safe Circle)',
    serviceType: 'Social Companionship & Verified Public Hangouts',
    provider: { '@type': 'Organization', name: 'Sathi (सार्थी)' },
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
        ? [{ '@type': 'ListItem', position: 2, name: title.split('|')[0].trim(), item: canonicalUrl }]
        : []),
    ],
  };

  const payload = extraSchema
    ? [orgSchema, siteSchema, serviceSchema, breadcrumbSchema, extraSchema]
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
