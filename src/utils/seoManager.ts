import {
  AppRoute,
  BlogArticle,
  CityHub,
  Companion,
  LegalDocKey,
} from '../types/sathi';
import {
  ACTIVITY_SEO_GUIDES,
  CITY_SEO_GUIDES,
  LEGAL_DOCUMENTS,
} from '../data/cmsContent';
import { SUPPORT_FAQS } from '../data/sathiData';

export interface RouteSeoState {
  route: AppRoute;
  city: CityHub;
  companion?: Companion;
  activitySlug?: string;
  blogArticle?: BlogArticle;
  legalKey?: LegalDocKey;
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
  let title = 'SathiSarthi — Apni Vibe. Apne Log. | Verified Platonic Hangouts India';
  let description =
    'Book a friendly, 18+ ID-verified companion for coffee, movies, city walks & cultural events in 100% public places across India. Apni Vibe. Apne Log.';
  let noindex = false;
  let extraSchema: Record<string, unknown> | null = null;

  if (state.route === 'explore') {
    title = `Browse Verified Companions in ${state.city} | SathiSarthi`;
    description = `Filter 18+ KYC-vetted social companions in ${state.city} by public neighborhood, hourly rate, languages, and verified availability.`;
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
    const doc = LEGAL_DOCUMENTS[state.legalKey || 'privacy'];
    title = `${doc.title} | SathiSarthi`;
    description = `${doc.title} updated ${doc.updated}. Transparent policies for India's strictly platonic companionship marketplace.`;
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
    name: 'Sathi',
    url: window.location.origin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${window.location.origin}/companions?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const payload = extraSchema ? [orgSchema, siteSchema, extraSchema] : [orgSchema, siteSchema];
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
