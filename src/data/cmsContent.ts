import {
  BlogArticle,
  CityHub,
  LegalDocKey,
  SubscriptionPlan,
} from '../types/sathi';

export const INITIAL_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    key: 'customer-free',
    name: 'Sathi Free',
    audience: 'customer',
    monthlyPriceInr: 0,
    annualPriceInr: 0,
    badge: 'Basic KYC',
    highlighted: false,
    enquiriesLimit: 2,
    features: [
      'Browse all approved city companions',
      '2 moderated enquiries per month',
      'Public-venue booking access',
      'Full report, block & safety tools',
    ],
    active: true,
  },
  {
    key: 'customer-plus',
    name: 'Sathi Plus',
    audience: 'customer',
    monthlyPriceInr: 499,
    annualPriceInr: 399,
    badge: 'Most Popular',
    highlighted: true,
    enquiriesLimit: 10,
    features: [
      '10 moderated enquiries / month',
      'Advanced neighborhood & language filters',
      'Save up to 25 favorite companions',
      'Priority support & cancellation flexibility',
    ],
    active: true,
  },
  {
    key: 'customer-patron',
    name: 'Sathi Patron',
    audience: 'customer',
    monthlyPriceInr: 999,
    annualPriceInr: 799,
    badge: 'Frequent Explorer',
    highlighted: false,
    enquiriesLimit: 100,
    features: [
      'Unlimited fair-use enquiries across 6 cities',
      'Saved search & availability alerts',
      'Priority booking assistance',
      'Complimentary venue coordination notes',
    ],
    active: true,
  },
  {
    key: 'companion-basic',
    name: 'Verified Host',
    audience: 'companion',
    monthlyPriceInr: 0,
    annualPriceInr: 0,
    badge: 'Standard Host',
    highlighted: false,
    enquiriesLimit: 50,
    features: [
      'Public dossier listing after moderation',
      'Weekly & date-specific availability matrix',
      'Booking request acceptance & decline controls',
      'Standard 12% platform safety fee',
    ],
    active: true,
  },
  {
    key: 'companion-pro',
    name: 'Pro Cultural Host',
    audience: 'companion',
    monthlyPriceInr: 399,
    annualPriceInr: 319,
    badge: 'Reduced Fee',
    highlighted: true,
    enquiriesLimit: 200,
    features: [
      'Reduced 6% platform service fee',
      'Sponsored discovery boost (clearly labelled)',
      'Analytics & conversion insights',
      'Multi-city hosting availability',
    ],
    active: true,
  },
];

export interface CitySeoGuide {
  slug: string;
  city: CityHub;
  headline: string;
  summary: string;
  recommendedVenues: string[];
  topActivities: string[];
  safetyTips: string[];
}

export const CITY_SEO_GUIDES: CitySeoGuide[] = [
  {
    slug: 'jaipur',
    city: 'Jaipur',
    headline: 'Verified Platonic Companions in Jaipur (Pink City)',
    summary:
      'Explore stepwells, C-Scheme book cafes, Jawahar Kala Kendra theatre, and Johari Bazaar crafts with vetted Jaipur companions.',
    recommendedVenues: ['Caffé Palladio (C-Scheme)', 'The Stepwell Cafe (Amer)', 'Jawahar Kala Kendra (JLN Marg)'],
    topActivities: ['Heritage Walks', 'Cafe Chats', 'Bazaar Sourcing', 'Movie & Theatre'],
    safetyTips: [
      'Meet in daylight or well-lit public cultural centers.',
      'Confirm venue check-in inside Sathi before departing.',
    ],
  },
  {
    slug: 'delhi-ncr',
    city: 'Delhi NCR',
    headline: 'Verified Platonic Companions in Delhi NCR',
    summary:
      'Discover Mandi House theatre outings, Lodhi Art District walks, and Khan Market coffee conversations with vetted local hosts.',
    recommendedVenues: ['Triveni Tea Terrace', 'India Habitat Centre', 'Khan Market'],
    topActivities: ['Movie & Theatre', 'Heritage Walks', 'Cafe Chats'],
    safetyTips: [
      'Use metro-accessible public hubs like Mandi House and Khan Market.',
      'Keep all itinerary discussions inside moderated Sathi chat.',
    ],
  },
  {
    slug: 'bengaluru',
    city: 'Bengaluru',
    headline: 'Verified Platonic Companions in Bengaluru',
    summary:
      'Book vetted hosts for Cubbon Park morning walks, Church Street bookstores, MAP Gallery visits, and Indiranagar specialty coffee.',
    recommendedVenues: ['MAP Museum Cafe', 'Blossoms Book House Precinct', 'Indiranagar 100ft Rd'],
    topActivities: ['Art Galleries', 'Cafe Chats', 'Heritage Walks'],
    safetyTips: [
      'Select busy public cafes and museum courtyards during peak hours.',
      'Report any boundary mismatch immediately from your booking view.',
    ],
  },
  {
    slug: 'mumbai',
    city: 'Mumbai',
    headline: 'Verified Platonic Companions in Mumbai',
    summary:
      'Join verified Mumbai curators and theatre buffs across Kala Ghoda galleries, Fort Art Deco walks, and Prithvi Cafe evenings.',
    recommendedVenues: ['Kala Ghoda Cafe', 'Jehangir Art Gallery', 'Prithvi Theatre Courtyard'],
    topActivities: ['Art Galleries', 'Movie & Theatre', 'Cafe Chats'],
    safetyTips: [
      'Choose verified cultural districts like Fort, Kala Ghoda, and Bandra West.',
      'Never shift meetup venues to private residences.',
    ],
  },
  {
    slug: 'pune',
    city: 'Pune',
    headline: 'Verified Platonic Companions in Pune',
    summary:
      'Connect with Koregaon Park book lovers, Deccan heritage walkers, and public cafe hosts across Pune.',
    recommendedVenues: ['Koregaon Park Cafes', 'FC Road Bookstores', 'Raja Dinkar Kelkar Museum'],
    topActivities: ['Cafe Chats', 'Heritage Walks'],
    safetyTips: ['Stick to public cafes and museum precincts at all times.'],
  },
  {
    slug: 'ahmedabad',
    city: 'Ahmedabad',
    headline: 'Verified Platonic Companions in Ahmedabad',
    summary:
      'Explore CEPT architecture, Sabarmati cultural spaces, and historic pol walks with vetted local hosts.',
    recommendedVenues: ['CEPT Campus Courtyard', 'Sabarmati Riverfront Promenade', 'Manek Chowk Heritage Walk'],
    topActivities: ['Heritage Walks', 'Art Galleries', 'Cafe Chats'],
    safetyTips: ['Follow morning/daylight heritage walk timings inside public zones.'],
  },
];

export const ACTIVITY_SEO_GUIDES: {
  slug: string;
  title: string;
  category: string;
  headline: string;
  description: string;
  whatToExpect: string[];
}[] = [
  {
    slug: 'heritage-walks',
    title: 'Heritage Walks',
    category: 'Heritage Walks',
    headline: 'Guided Heritage & Architecture Walks with Local Hosts',
    description:
      'Stroll historic havelis, stepwells, museums, and art districts with architects and chroniclers—strictly platonic and daylight-focused.',
    whatToExpect: [
      'Curated pedestrian routes in well-populated public monuments',
      'Local craft, urban planning, and cultural storytelling',
      'Zero tour-tout pressure or hidden shopping commissions',
    ],
  },
  {
    slug: 'cafe-chats',
    title: 'Cafe Chats',
    category: 'Cafe Chats',
    headline: 'Thoughtful Conversations at Pre-Vetted Public Cafes',
    description:
      'Share specialty coffee, book discussions, language practice, or career brainstorming in comfortable open-seating cafes.',
    whatToExpect: [
      'Pre-approved public cafes with open seating and CCTV visibility',
      'Clear 2-hour or 3-hour conversational sessions',
      'Transparent hourly rates with zero cash exchange at the table',
    ],
  },
  {
    slug: 'movie-and-theatre',
    title: 'Movie & Theatre',
    category: 'Movie & Theatre',
    headline: 'Theatre, Film Festival & Cultural Event Accompaniment',
    description:
      'Never miss an indie film screening, classical recital, or Jawahar Kala Kendra play simply because friends are busy.',
    whatToExpect: [
      'Public auditoriums, multiplexes, and cultural fests only',
      'Post-show coffee debrief in the venue courtyard',
      'Each attendee pays for their own ticket directly',
    ],
  },
  {
    slug: 'art-galleries',
    title: 'Art Galleries',
    category: 'Art Galleries',
    headline: 'Museum & Contemporary Art Gallery Companions',
    description:
      'Visit exhibitions with art curators, botanical illustrators, and museum docents across Jaipur, Delhi, Bengaluru, and Mumbai.',
    whatToExpect: [
      'Daytime gallery and museum tours',
      'Curatorial context and sketchbook walks',
      'Strict adherence to public venue guidelines',
    ],
  },
  {
    slug: 'bazaar-sourcing',
    title: 'Bazaar Sourcing',
    category: 'Bazaar Sourcing',
    headline: 'Local Craft, Textile & Bookstore Navigation',
    description:
      'Explore authentic handlooms, block prints, pottery, and indie bookstores with knowledgeable local companions.',
    whatToExpect: [
      'Daylight market routes through verified public bazaars',
      'Zero hidden vendor kickbacks—pure conversational guidance',
      'Flexible pacing tailored to your interests',
    ],
  },
  {
    slug: 'wedding-plus-one',
    title: 'Wedding Plus-One',
    category: 'Wedding Plus-One',
    headline: 'Dignified Platonic Plus-One for Formal Events & Receptions',
    description:
      'Book Tier 3/Tier 4 vetted companions for formal banquets, corporate dinners, and family wedding receptions in public venues.',
    whatToExpect: [
      'Articulate, courteous social etiquette',
      'Strictly platonic boundaries affirmed before booking',
      'Pre-event venue verification and safety check-in',
    ],
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'why-strictly-platonic-social-companionship-matters-in-indian-cities',
    title: 'Why Strictly Platonic Social Companionship Matters in Modern Indian Cities',
    category: 'Community & Culture',
    readTime: '4 min read',
    publishedAt: 'Nov 2026',
    summary:
      'From solo travelers exploring Jaipur stepwells to professionals attending theatre in Bengaluru, dignified platonic companionship bridges urban isolation safely.',
    body: [
      'Solo travel and remote work across Indian metros have created a clear gap: people want intelligent, respectful local company for museum walks, coffee dialogues, and cultural evenings without the ambiguity or pressure of dating apps.',
      'Sathi is engineered around three guardrails: mandatory 18+ eligibility, public-venue-only meetups, and transparent hourly rates settled outside cash exchanges.',
      'Neither identity verification nor badges are presented as an absolute guarantee of safety; instead, clear behavioral boundaries, in-app moderation, and one-tap block/report tools empower every participant.',
    ],
  },
  {
    slug: 'public-venues-safety-checklist-for-first-time-sathi-meetups',
    title: 'The Public Venues Checklist for First-Time Sathi Meetups',
    category: 'Safety & Trust',
    readTime: '3 min read',
    publishedAt: 'Nov 2026',
    summary:
      'How to pick open-courtyard cafes, arrive independently, and keep every interaction comfortable and transparent.',
    body: [
      'Always confirm a well-known public venue—such as Caffé Palladio, Jawahar Kala Kendra, or MAP Museum Cafe—before confirming a request.',
      'Both participants arrange their own independent transportation to and from the venue. Never accept or ask for rides in private vehicles on a first meetup.',
      'Keep communication inside Sathi’s moderated chat where phone numbers and off-app handles remain protected.',
    ],
  },
  {
    slug: 'understanding-dpdp-act-and-privacy-first-profiles',
    title: 'How Sathi Protects Your Privacy Under India’s DPDP Framework',
    category: 'Privacy & Policy',
    readTime: '5 min read',
    publishedAt: 'Nov 2026',
    summary:
      'Why legal names stay private, why exact home addresses are never collected, and how data minimization protects both customers and companions.',
    body: [
      'Traditional listing directories often expose raw phone numbers publicly. Sathi separates private account attributes from public companion dossiers.',
      'Public pages show display aliases, broad neighborhood zones, and approved activity formats—never legal ID numbers, exact home coordinates, or private contact handles.',
      'Users can request data export or account deletion directly from their dashboard privacy settings.',
    ],
  },
];

export const LEGAL_DOCUMENTS: Record<
  LegalDocKey,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy & DPDP Act 2023 Readiness Notice',
    updated: '29 November 2026',
    sections: [
      {
        heading: '1. Data Minimization & Purpose Limitation',
        body: 'Sathi collects only the personal data necessary to operate verified 18+ platonic bookings: display alias, private account email/phone, broad city hub, and booking history. Exact residential addresses and raw Aadhaar scans are not stored on public profile tables.',
      },
      {
        heading: '2. Your Rights (Access, Correction, Erasure)',
        body: 'Signed-in members may inspect, update, export, or request deletion of their account data via Dashboard or by contacting our Resident Grievance Officer at grievance@sathi.in.',
      },
      {
        heading: '3. Safety & Offline Storage Rules',
        body: 'Private authenticated dashboard responses and chat transcripts are excluded from shared PWA offline caches.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service & Marketplace Intermediary Disclosures',
    updated: '29 November 2026',
    sections: [
      {
        heading: '1. Strictly Platonic & 18+ Scope',
        body: 'Sathi provides an online marketplace connecting adults (18+) for strictly non-romantic, non-sexual, public-venue social companionship. Solicitation of romantic, intimate, or escort services is permanently prohibited.',
      },
      {
        heading: '2. Payment Provider & Pilot Disclosure',
        body: 'Subscription fees and booking charges are itemized transparently in INR. In sandbox/preview environments, checkout runs in test mode and no real funds are charged until written payment-aggregator onboarding is completed.',
      },
      {
        heading: '3. No Safety Guarantee Disclaimer',
        body: 'While Sathi facilitates moderation, verification status indicators, and reporting workflows, platform badges indicate checks completed at a point in time and do not guarantee personal safety.',
      },
    ],
  },
  'community-guidelines': {
    title: 'Community Guidelines & Strictly Platonic Charter',
    updated: '29 November 2026',
    sections: [
      {
        heading: '1. Public Venues Only',
        body: 'All meetups must occur in public cafes, restaurants, museums, parks, galleries, or ticketed public venues. Private homes, hotel rooms, and closed-door spaces are forbidden.',
      },
      {
        heading: '2. Right to Decline or End Session',
        body: 'Either participant may decline a booking request or end a meetup immediately if boundaries feel uncomfortable.',
      },
      {
        heading: '3. Zero Off-Platform Cash Solicitation',
        body: 'Exchanging personal phone numbers, cash payments, or unmoderated social handles to bypass platform safety protections violates community policy.',
      },
    ],
  },
  'cancellation-refund-policy': {
    title: 'Cancellation, Refund & E-Commerce Transparency Policy',
    updated: '29 November 2026',
    sections: [
      {
        heading: '1. Standard Booking Cancellation',
        body: 'Bookings cancelled 4 or more hours prior to start time qualify for 100% refund of the session amount under the stored booking policy snapshot.',
      },
      {
        heading: '2. Companion Decline or Unavailability',
        body: 'If a companion declines or cancels an upcoming booking, the customer receives a full refund automatically.',
      },
      {
        heading: '3. Subscription Cancellation',
        body: 'Active memberships can be cancelled in 1 click without hidden lock-ins or deceptive retention hurdles.',
      },
    ],
  },
};
