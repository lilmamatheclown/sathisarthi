import { ALL_INDIAN_CITIES } from '../../shared/indiaCatalog';
import { CityHub, PublicVenue } from '../types/sathi';
import { JAIPUR_VENUES } from './sathiData';

export type VenueCategoryFilter =
  | 'All'
  | 'Cafes & Bookstores'
  | 'Cinemas & Theatre'
  | 'Malls & Bazaars'
  | 'Wedding & Event Hubs';

export interface CuratedSafeVenue {
  id: string;
  name: string;
  area: string;
  city: CityHub;
  category: Exclude<VenueCategoryFilter, 'All'>;
  activityMatch: string;
  safetyHighlights: string;
  crowdLevel: 'High Footfall' | 'Moderate & Bright' | 'CCTV + Security';
  bestHours: string;
  metroOrLandmark: string;
}

export interface VerifiedMemberStory {
  id: string;
  name: string;
  roleAndCompany: string;
  city: CityHub;
  hangoutType: string;
  companionBooked: string;
  beforeContext: string;
  outcomeQuote: string;
}

export const VENUE_CATEGORIES: VenueCategoryFilter[] = [
  'All',
  'Cafes & Bookstores',
  'Cinemas & Theatre',
  'Malls & Bazaars',
  'Wedding & Event Hubs',
];

export const CURATED_SAFE_VENUES: CuratedSafeVenue[] = [
  {
    id: 'ven-jpr-palladio',
    name: 'Caffé Palladio Courtyard',
    area: 'Narayan Singh Circle · C-Scheme',
    city: 'Jaipur',
    category: 'Cafes & Bookstores',
    activityMatch: 'Cafe Chats',
    safetyHighlights: 'Open-air courtyard seating, uniformed entrance security, bright lighting.',
    crowdLevel: 'High Footfall',
    bestHours: '10:00 AM – 09:00 PM',
    metroOrLandmark: 'Opposite Narain Niwas Gate',
  },
  {
    id: 'ven-jpr-jkk',
    name: 'Jawahar Kala Kendra Café & Theatre',
    area: 'JLN Marg',
    city: 'Jaipur',
    category: 'Cinemas & Theatre',
    activityMatch: 'Movie & Theatre',
    safetyHighlights: 'Government cultural complex with security desk and open courtyard crowds.',
    crowdLevel: 'CCTV + Security',
    bestHours: '09:30 AM – 08:30 PM',
    metroOrLandmark: 'Near Birla Mandir / JLN Marg',
  },
  {
    id: 'ven-jpr-johari',
    name: 'Johari & Bapu Bazaar Craft Walk',
    area: 'Walled City Arcade',
    city: 'Jaipur',
    category: 'Malls & Bazaars',
    activityMatch: 'Bazaar Sourcing',
    safetyHighlights: 'Busy heritage shopping stretch with continuous footfall and police chowki nearby.',
    crowdLevel: 'High Footfall',
    bestHours: '10:30 AM – 07:00 PM',
    metroOrLandmark: 'Badi Chaupar Metro Station (3 min walk)',
  },
  {
    id: 'ven-jpr-rambagh',
    name: 'Rambagh & Civil Lines Banquet Lawns',
    area: 'Bhawani Singh Road',
    city: 'Jaipur',
    category: 'Wedding & Event Hubs',
    activityMatch: 'Wedding Plus-One',
    safetyHighlights: 'Reception lobby check-in, valet perimeter security, family-friendly event zones.',
    crowdLevel: 'CCTV + Security',
    bestHours: '12:00 PM – 10:30 PM',
    metroOrLandmark: 'Rambagh Circle',
  },
  {
    id: 'ven-del-khan',
    name: 'Khan Market Reading & Coffee Terraces',
    area: 'Middle Lane · New Delhi',
    city: 'Delhi NCR',
    category: 'Cafes & Bookstores',
    activityMatch: 'Cafe Chats',
    safetyHighlights: 'High-visibility central Delhi market with active security patrols & metro exit.',
    crowdLevel: 'High Footfall',
    bestHours: '09:30 AM – 09:30 PM',
    metroOrLandmark: 'Khan Market Metro (Violet Line)',
  },
  {
    id: 'ven-del-ihc',
    name: 'India Habitat Centre & Triveni Terrace',
    area: 'Lodhi Road · Mandi House',
    city: 'Delhi NCR',
    category: 'Cinemas & Theatre',
    activityMatch: 'Movie & Theatre',
    safetyHighlights: 'Gated public cultural hub with guarded entry gates and auditorium lobby.',
    crowdLevel: 'CCTV + Security',
    bestHours: '10:00 AM – 09:00 PM',
    metroOrLandmark: 'JLN Stadium / Mandi House Metro',
  },
  {
    id: 'ven-del-select',
    name: 'Select Citywalk Promenade',
    area: 'Saket District Centre',
    city: 'Delhi NCR',
    category: 'Malls & Bazaars',
    activityMatch: 'Bazaar Sourcing',
    safetyHighlights: 'Mall-wide CCTV, well-lit plaza, food court, and IMAX cinema lobby.',
    crowdLevel: 'CCTV + Security',
    bestHours: '11:00 AM – 10:00 PM',
    metroOrLandmark: 'Malviya Nagar Metro Station',
  },
  {
    id: 'ven-blr-blossoms',
    name: 'Church Street & Blossoms Book Walk',
    area: 'MG Road Precinct',
    city: 'Bengaluru',
    category: 'Cafes & Bookstores',
    activityMatch: 'Cafe Chats',
    safetyHighlights: 'Pedestrian-friendly avenue lined with cafés, bookstores, and metro patrols.',
    crowdLevel: 'High Footfall',
    bestHours: '09:00 AM – 09:00 PM',
    metroOrLandmark: 'MG Road Purple Line Exit',
  },
  {
    id: 'ven-blr-map',
    name: 'MAP Art Museum & Cubbon Edge',
    area: 'Kasturba Road',
    city: 'Bengaluru',
    category: 'Cinemas & Theatre',
    activityMatch: 'Art Galleries',
    safetyHighlights: 'Ticketed gallery entrance with security screening and rooftop courtyard café.',
    crowdLevel: 'CCTV + Security',
    bestHours: '10:00 AM – 07:30 PM',
    metroOrLandmark: 'Cubbon Park Metro Station',
  },
  {
    id: 'ven-blr-indiranagar',
    name: 'Indiranagar 100ft Road Walk & Boutiques',
    area: 'HAL 2nd Stage',
    city: 'Bengaluru',
    category: 'Malls & Bazaars',
    activityMatch: 'Bazaar Sourcing',
    safetyHighlights: 'Bright main-road coffee roasters, design studios, and evening pedestrian flow.',
    crowdLevel: 'Moderate & Bright',
    bestHours: '10:00 AM – 09:30 PM',
    metroOrLandmark: 'Indiranagar Metro Station',
  },
  {
    id: 'ven-mum-kalaghoda',
    name: 'Kala Ghoda Café & Jehangir Precinct',
    area: 'Fort Heritage District',
    city: 'Mumbai',
    category: 'Cafes & Bookstores',
    activityMatch: 'Cafe Chats',
    safetyHighlights: 'Busy South Mumbai arts district with museum guards and open sidewalk seating.',
    crowdLevel: 'High Footfall',
    bestHours: '09:00 AM – 09:30 PM',
    metroOrLandmark: 'Churchgate / CSMT Station',
  },
  {
    id: 'ven-mum-prithvi',
    name: 'Prithvi Theatre Courtyard & Juhu Hub',
    area: 'Janki Kutir · Juhu',
    city: 'Mumbai',
    category: 'Cinemas & Theatre',
    activityMatch: 'Movie & Theatre',
    safetyHighlights: 'Beloved open theatre courtyard with Irish coffee counter and staffed security gate.',
    crowdLevel: 'CCTV + Security',
    bestHours: '11:00 AM – 10:00 PM',
    metroOrLandmark: 'Juhu Tara Road / Andheri West',
  },
  {
    id: 'ven-mum-phoenix',
    name: 'Phoenix Palladium & Lower Parel Plaza',
    area: 'Senapati Bapat Marg',
    city: 'Mumbai',
    category: 'Wedding & Event Hubs',
    activityMatch: 'Wedding Plus-One',
    safetyHighlights: 'Premier public courtyard and formal dining precinct with full concierge desk.',
    crowdLevel: 'CCTV + Security',
    bestHours: '11:00 AM – 10:30 PM',
    metroOrLandmark: 'Lower Parel Station',
  },
  {
    id: 'ven-pun-kp',
    name: 'Koregaon Park Lane 7 Book Cafés',
    area: 'Koregaon Park',
    city: 'Pune',
    category: 'Cafes & Bookstores',
    activityMatch: 'Cafe Chats',
    safetyHighlights: 'Tree-lined public café street popular with students, readers, and founders.',
    crowdLevel: 'Moderate & Bright',
    bestHours: '09:00 AM – 09:30 PM',
    metroOrLandmark: 'Bund Garden / Ruby Hall Metro',
  },
  {
    id: 'ven-pun-pavillion',
    name: 'The Pavillion & FC Road Arcade',
    area: 'Senapati Bapat Road',
    city: 'Pune',
    category: 'Malls & Bazaars',
    activityMatch: 'Bazaar Sourcing',
    safetyHighlights: 'Well-lit shopping mall & student book stretch with security checkpoints.',
    crowdLevel: 'CCTV + Security',
    bestHours: '11:00 AM – 09:30 PM',
    metroOrLandmark: 'Deccan Gymkhana Metro',
  },
  {
    id: 'ven-ahm-cept',
    name: 'CEPT Campus Walkway & Navrangpura Cafés',
    area: 'University Area',
    city: 'Ahmedabad',
    category: 'Cafes & Bookstores',
    activityMatch: 'Heritage Walks',
    safetyHighlights: 'Visible university plaza, architecture exhibitions, and guarded campus access.',
    crowdLevel: 'Moderate & Bright',
    bestHours: '09:00 AM – 08:00 PM',
    metroOrLandmark: 'Gujarat University Metro',
  },
  {
    id: 'ven-ahm-sabarmati',
    name: 'Sabarmati Riverfront Flower & Heritage Park',
    area: 'Riverfront West',
    city: 'Ahmedabad',
    category: 'Cinemas & Theatre',
    activityMatch: 'Heritage Walks',
    safetyHighlights: 'Ticketed public promenade with Riverfront Security Force patrols & wide lighting.',
    crowdLevel: 'CCTV + Security',
    bestHours: '08:00 AM – 09:00 PM',
    metroOrLandmark: 'Paldi / Old High Court Metro',
  },
];

export const VERIFIED_MEMBER_STORIES: VerifiedMemberStory[] = [
  {
    id: 'story-priya',
    name: 'Priya Nair',
    roleAndCompany: 'Product Designer · Indiranagar',
    city: 'Bengaluru',
    hangoutType: 'Chai & Bookstore Walk (2.5 hrs)',
    companionBooked: 'Rohan V. (Boyfriend Hangout Style)',
    beforeContext:
      'Moved to Bengaluru for a new design role and felt exhausted by dating apps just to find someone friendly for a Sunday bookstore and filter coffee walk.',
    outcomeQuote:
      'Booked Rohan at Blossoms on Church Street — bilkul genuine conversation about indie cinema and design, zero awkward flirting, and GPS check-in made my sister back home completely relaxed.',
  },
  {
    id: 'story-kabir',
    name: 'Siddharth Malhotra',
    roleAndCompany: 'Chartered Accountant · Gurugram',
    city: 'Delhi NCR',
    hangoutType: 'Family Wedding Plus-One (4 hrs)',
    companionBooked: 'Meher K. (Girlfriend Hangout Style)',
    beforeContext:
      'Dreaded attending a colleague’s winter reception alone in South Delhi without endless “kab shaadi kar rahe ho?” questions.',
    outcomeQuote:
      'Meher was articulate, respectful, and blended right into the banquet crowd. Everything from UPI escrow to venue check-in ran smoothly — zero confusion about platonic boundaries.',
  },
  {
    id: 'story-ananya',
    name: 'Ananya Verma',
    roleAndCompany: 'MBA Student · Malviya Nagar',
    city: 'Jaipur',
    hangoutType: 'Bazaar Shopping Buddy (3 hrs)',
    companionBooked: 'Aanya S. (Local Jaipur Companion)',
    beforeContext:
      'Needed honest local help buying authentic block-print gifts in Johari Bazaar before heading home for Diwali without getting overcharged.',
    outcomeQuote:
      'Aanya knew every reliable heritage shop in Bapu & Johari Bazaar, saved me almost ₹3,500 on crafts, and we wrapped up with amazing lassi on MI Road.',
  },
];

export function filterPublicVenues(
  venues: CuratedSafeVenue[],
  filters: {
    city?: CityHub | 'All';
    category?: VenueCategoryFilter;
    query?: string;
  }
): CuratedSafeVenue[] {
  const q = (filters.query || '').trim().toLowerCase();
  return venues.filter((v) => {
    if (filters.city && filters.city !== 'All' && v.city !== filters.city) {
      return false;
    }
    if (filters.category && filters.category !== 'All' && v.category !== filters.category) {
      return false;
    }
    if (q) {
      const hay = `${v.name} ${v.area} ${v.city} ${v.category} ${v.safetyHighlights} ${v.metroOrLandmark}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getPublicVenuesForCity(city: CityHub): PublicVenue[] {
  const matched = CURATED_SAFE_VENUES.filter((v) => v.city === city);
  if (matched.length > 0) {
    return matched.map((v, idx) => {
      const templateVenue = JAIPUR_VENUES[idx % JAIPUR_VENUES.length];
      return {
        id: v.id,
        name: v.name,
        area: v.area,
        city: v.city,
        description: `${v.safetyHighlights} (${v.crowdLevel} · ${v.bestHours})`,
        image: templateVenue.image,
        imageAlt: `${v.name} public meetup spot in ${v.city}`,
        safetyNote: `${v.metroOrLandmark} · ${v.crowdLevel}`,
        coordinates: templateVenue.coordinates,
      };
    });
  }
  const cityMeta = ALL_INDIAN_CITIES.find((c) => c.id === city);
  if (!cityMeta) return JAIPUR_VENUES;
  const primaryArea = cityMeta.neighborhoods[0]?.label || cityMeta.transitHub;
  return [
    {
      id: `ven-${cityMeta.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-central`,
      name: `${cityMeta.id} Central Book Cafe & Cultural Plaza`,
      area: primaryArea,
      city: cityMeta.id,
      description: `Open-seating public coffee house & book corner near ${cityMeta.transitHub}. High footfall and daylight visibility.`,
      image: JAIPUR_VENUES[0].image,
      imageAlt: `Public cafe courtyard meetup spot in ${cityMeta.id}`,
      safetyNote: `Public CCTV zone near ${cityMeta.transitHub}`,
      coordinates: `${cityMeta.lat.toFixed(4)}° N, ${cityMeta.lng.toFixed(4)}° E`,
    },
    {
      id: `ven-${cityMeta.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-mall`,
      name: `${cityMeta.id} Civic Promenade & Exhibition Atrium`,
      area: cityMeta.neighborhoods[1]?.label || cityMeta.state,
      city: cityMeta.id,
      description: `Verified high-footfall public mall, cinema & open promenade suitable for movies, coffee chats & walks.`,
      image: JAIPUR_VENUES[2].image,
      imageAlt: `Public exhibition and cinema promenade in ${cityMeta.id}`,
      safetyNote: `24x7 venue security · ${cityMeta.state}`,
      coordinates: `${(cityMeta.lat + 0.004).toFixed(4)}° N, ${(cityMeta.lng + 0.004).toFixed(4)}° E`,
    },
  ];
}
