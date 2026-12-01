import { CityHub } from '../types/sathi';

export interface HangoutServiceItem {
  id: string;
  title: string;
  hinglish: string;
  activityCategory:
    | 'Cafe Chats'
    | 'Movie & Theatre'
    | 'Bazaar Sourcing'
    | 'Wedding Plus-One'
    | 'Heritage Walks'
    | 'Art Galleries';
  rateRangeInr: string;
  durationLabel: string;
  icon: string;
  description: string;
}

export const HANGOUT_SERVICES_CATALOG: HangoutServiceItem[] = [
  {
    id: 'coffee-chai',
    title: 'Coffee & Chai Talks',
    hinglish: 'Akele cafe table pe bore nahi hona — easy baat-cheet.',
    activityCategory: 'Cafe Chats',
    rateRangeInr: '₹650 – ₹950/hr',
    durationLabel: '2–3 hrs',
    icon: 'coffee',
    description:
      'Relaxed open-cafe catchups over filter coffee or kulhad chai for honest conversation and light laughs.',
  },
  {
    id: 'movies-standup',
    title: 'Movies & Standup Shows',
    hinglish: 'Friday night show ya comedy club companion — apna ticket alag.',
    activityCategory: 'Movie & Theatre',
    rateRangeInr: '₹750 – ₹1,200/hr',
    durationLabel: '2.5–3.5 hrs',
    icon: 'theaters',
    description:
      'Visit PVR/INOX multiplexes, indie cinema screenings, or live standup venues with natural company.',
  },
  {
    id: 'shopping-bazaar',
    title: 'Mall Shopping & Bazaar',
    hinglish: 'Outfit feedback, gifting ya local market navigation.',
    activityCategory: 'Bazaar Sourcing',
    rateRangeInr: '₹700 – ₹1,100/hr',
    durationLabel: '2–4 hrs',
    icon: 'shopping_bag',
    description:
      'Honest style opinions at malls or smart bargain guidance inside busy local city bazaars.',
  },
  {
    id: 'wedding-plus-one',
    title: 'Wedding & Party Plus-One',
    hinglish: 'Shaadi, sangeet ya office reception mein dignified companion.',
    activityCategory: 'Wedding Plus-One',
    rateRangeInr: '₹1,100 – ₹2,000/hr',
    durationLabel: '3–5 hrs',
    icon: 'celebration',
    description:
      'Well-dressed, courteous plus-one guest who keeps conversations effortless at public receptions.',
  },
  {
    id: 'heritage-food-walk',
    title: 'City Heritage & Food Walk',
    hinglish: 'New city mein local dost jaisa curated food & trail walk.',
    activityCategory: 'Heritage Walks',
    rateRangeInr: '₹650 – ₹1,150/hr',
    durationLabel: '2–4 hrs',
    icon: 'tour',
    description:
      'Explore iconic chowks, fort stepwells, and popular street food lanes during safe daylight hours.',
  },
  {
    id: 'art-bookstores',
    title: 'Art Galleries & Bookstores',
    hinglish: 'Quiet museums, lit fests aur indie bookshop browsing.',
    activityCategory: 'Art Galleries',
    rateRangeInr: '₹750 – ₹1,250/hr',
    durationLabel: '2–3 hrs',
    icon: 'palette',
    description:
      'Curated museum visits, architectural walks, and book browsing with articulate cultural companions.',
  },
  {
    id: 'concerts-live',
    title: 'Concerts & Live Festivals',
    hinglish: 'Music gig ya cultural fest mein akele jaane ka jhanjhat khatam.',
    activityCategory: 'Movie & Theatre',
    rateRangeInr: '₹950 – ₹1,650/hr',
    durationLabel: '3–4 hrs',
    icon: 'music',
    description:
      'Attend open-air music festivals, acoustic evenings, and city amphitheatre concerts in a verified group.',
  },
  {
    id: 'gaming-arcade',
    title: 'Board Games & Arcade',
    hinglish: 'Catan, bowling, ya PS5 gaming cafe session buddy.',
    activityCategory: 'Cafe Chats',
    rateRangeInr: '₹600 – ₹900/hr',
    durationLabel: '2–3 hrs',
    icon: 'gamepad',
    description:
      'Zero-awkwardness partner for board-game cafes, mall bowling alleys, and weekend multiplayer arcades.',
  },
  {
    id: 'startup-brainstorming',
    title: 'Startup Coffee & Pitch Prep',
    hinglish: 'Founders & remote workers ke liye fresh sounding board.',
    activityCategory: 'Cafe Chats',
    rateRangeInr: '₹850 – ₹1,450/hr',
    durationLabel: '1.5–3 hrs',
    icon: 'briefcase',
    description:
      'Focused co-working cafe meetups to rehearse presentations, network locally, or swap industry perspective.',
  },
  {
    id: 'senior-errand-escort',
    title: 'Senior Walk & Errand Escort',
    hinglish: 'Parents ya seniors ke liye park walk, bank ya OPD help.',
    activityCategory: 'Heritage Walks',
    rateRangeInr: '₹600 – ₹950/hr',
    durationLabel: '2–4 hrs',
    icon: 'heart_handshake',
    description:
      'Patient, DigiLocker-verified companion for morning park walks, clinic queues, and daytime public errands.',
  },
];

export interface ServiceRateBenchmark {
  category: string;
  rateRange: string;
  presetRate: number;
  idealFor: string;
}

export const SERVICE_RATE_BENCHMARKS: ServiceRateBenchmark[] = [
  {
    category: 'Coffee, Chai & Board Games',
    rateRange: '₹600 – ₹950/hr',
    presetRate: 750,
    idealFor: 'Public cafes, arcades & casual daytime chats',
  },
  {
    category: 'Heritage Walks & Shopping',
    rateRange: '₹650 – ₹1,150/hr',
    presetRate: 900,
    idealFor: 'Local bazaars, malls & city landmarks',
  },
  {
    category: 'Movies, Standup & Concerts',
    rateRange: '₹750 – ₹1,650/hr',
    presetRate: 1100,
    idealFor: 'Multiplex shows, theatre & ticketed gigs',
  },
  {
    category: 'Wedding & Gala Plus-One',
    rateRange: '₹1,100 – ₹2,000/hr',
    presetRate: 1500,
    idealFor: 'Formal receptions, social galas & banquets',
  },
];

export interface HostSuccessStory {
  id: string;
  name: string;
  city: CityHub;
  weeklyHours: string;
  monthlyNetInr: string;
  specialty: string;
  quote: string;
}

export const HOST_SUCCESS_STORIES: HostSuccessStory[] = [
  {
    id: 'host-delhi',
    name: 'Rohan D., 30',
    city: 'Delhi NCR',
    weeklyHours: '8 hrs / week',
    monthlyNetInr: '₹24,000 – ₹29,000',
    specialty: 'Theatre & Lodhi Walks',
    quote:
      'Main weekend theatre aur museum walks host karta hoon. Number kabhi share nahi hota aur UPI payout next day aa jaata hai.',
  },
  {
    id: 'host-mumbai',
    name: 'Ananya T., 29',
    city: 'Mumbai',
    weeklyHours: '10 hrs / week',
    monthlyNetInr: '₹35,000 – ₹42,000',
    specialty: 'Kala Ghoda Art & Coffee',
    quote:
      'Every meetup is strictly in verified public cafes and galleries. Clients respect boundaries because rules are clear before booking.',
  },
  {
    id: 'host-bengaluru',
    name: 'Meera V., 27',
    city: 'Bengaluru',
    weeklyHours: '7 hrs / week',
    monthlyNetInr: '₹22,000 – ₹26,000',
    specialty: 'Bookstores & Cubbon Walks',
    quote:
      'Great side income alongside my design work — I choose my own slots in Indiranagar and Church Street with full escrow security.',
  },
  {
    id: 'host-pune',
    name: 'Diya N., 25',
    city: 'Pune',
    weeklyHours: '6 hrs / week',
    monthlyNetInr: '₹16,500 – ₹21,000',
    specialty: 'Koregaon Park Cafe & Arcade',
    quote:
      'Students and IT newcomers mostly book for coffee chats or weekend movies. Clear hourly rate, zero awkward haggling.',
  },
];

export interface PincodeResolution {
  valid: boolean;
  normalizedPin: string;
  status: 'live-hub' | 'regional-hub' | 'invalid';
  districtLabel: string;
  stateLabel: string;
  nearestHub: CityHub;
  estimatedHosts: number;
  coverageNote: string;
  error?: string;
}

interface PrefixRule {
  prefixes: string[];
  districtLabel: string;
  stateLabel: string;
  nearestHub: CityHub;
  status: 'live-hub' | 'regional-hub';
  estimatedHosts: number;
  coverageNote: string;
}

const PINCODE_PREFIX_RULES: PrefixRule[] = [
  {
    prefixes: ['302', '303', '304'],
    districtLabel: 'Jaipur Metro & Pink City',
    stateLabel: 'Rajasthan',
    nearestHub: 'Jaipur',
    status: 'live-hub',
    estimatedHosts: 24,
    coverageNote: 'Direct live metro hub — same-day coffee, cinema & heritage slots open.',
  },
  {
    prefixes: ['110', '121', '122', '201'],
    districtLabel: 'Delhi NCR (New Delhi · Gurugram · Noida)',
    stateLabel: 'Delhi & NCR',
    nearestHub: 'Delhi NCR',
    status: 'live-hub',
    estimatedHosts: 38,
    coverageNote: 'Direct live metro hub across Hauz Khas, Connaught Place, CyberHub & Noida.',
  },
  {
    prefixes: ['560', '561', '562'],
    districtLabel: 'Bengaluru Urban & Rural',
    stateLabel: 'Karnataka',
    nearestHub: 'Bengaluru',
    status: 'live-hub',
    estimatedHosts: 42,
    coverageNote: 'Direct live metro hub across Indiranagar, Koramangala, Church Street & Jayanagar.',
  },
  {
    prefixes: ['400', '401'],
    districtLabel: 'Mumbai & MMR',
    stateLabel: 'Maharashtra',
    nearestHub: 'Mumbai',
    status: 'live-hub',
    estimatedHosts: 35,
    coverageNote: 'Direct live metro hub across Bandra West, Kala Ghoda, Fort, BKC & Juhu.',
  },
  {
    prefixes: ['411', '412'],
    districtLabel: 'Pune Metro',
    stateLabel: 'Maharashtra',
    nearestHub: 'Pune',
    status: 'live-hub',
    estimatedHosts: 19,
    coverageNote: 'Direct live metro hub across Koregaon Park, FC Road & Baner High Street.',
  },
  {
    prefixes: ['380', '381', '382'],
    districtLabel: 'Ahmedabad & Gandhinagar',
    stateLabel: 'Gujarat',
    nearestHub: 'Ahmedabad',
    status: 'live-hub',
    estimatedHosts: 14,
    coverageNote: 'Direct live metro hub across Navrangpura, Sindhu Bhavan Road & Riverfront.',
  },
  {
    prefixes: ['500', '501'],
    districtLabel: 'Hyderabad (Jubilee Hills · Madhapur)',
    stateLabel: 'Telangana',
    nearestHub: 'Bengaluru',
    status: 'regional-hub',
    estimatedHosts: 12,
    coverageNote: 'Pre-launch Tier-2 city — advance bookings routed via verified South Zone hub.',
  },
  {
    prefixes: ['600', '601', '602'],
    districtLabel: 'Chennai Metro',
    stateLabel: 'Tamil Nadu',
    nearestHub: 'Bengaluru',
    status: 'regional-hub',
    estimatedHosts: 9,
    coverageNote: 'Advance weekend slots & verified South Zone companions available.',
  },
  {
    prefixes: ['700', '711'],
    districtLabel: 'Kolkata & Howrah',
    stateLabel: 'West Bengal',
    nearestHub: 'Delhi NCR',
    status: 'regional-hub',
    estimatedHosts: 11,
    coverageNote: 'Advance cultural & cafe bookings coordinated through our East/North desk.',
  },
  {
    prefixes: ['160', '141'],
    districtLabel: 'Chandigarh Tricity & Ludhiana',
    stateLabel: 'Punjab & Chandigarh',
    nearestHub: 'Delhi NCR',
    status: 'regional-hub',
    estimatedHosts: 10,
    coverageNote: 'Strong wedding plus-one & Sector 17 mall companion demand — served from Delhi NCR.',
  },
  {
    prefixes: ['226', '208'],
    districtLabel: 'Lucknow & Kanpur',
    stateLabel: 'Uttar Pradesh',
    nearestHub: 'Delhi NCR',
    status: 'regional-hub',
    estimatedHosts: 8,
    coverageNote: 'Scheduled weekend companionship routed from nearby Delhi NCR hosts.',
  },
  {
    prefixes: ['395', '390'],
    districtLabel: 'Surat & Vadodara',
    stateLabel: 'Gujarat',
    nearestHub: 'Ahmedabad',
    status: 'regional-hub',
    estimatedHosts: 7,
    coverageNote: '2-hour express coverage served via our Ahmedabad verified host desk.',
  },
  {
    prefixes: ['452', '462'],
    districtLabel: 'Indore & Bhopal',
    stateLabel: 'Madhya Pradesh',
    nearestHub: 'Jaipur',
    status: 'regional-hub',
    estimatedHosts: 7,
    coverageNote: 'Covered via scheduled Central/West desk — verified public malls & cafes only.',
  },
  {
    prefixes: ['682', '695'],
    districtLabel: 'Kochi & Thiruvananthapuram',
    stateLabel: 'Kerala',
    nearestHub: 'Bengaluru',
    status: 'regional-hub',
    estimatedHosts: 6,
    coverageNote: 'Heritage & Fort Kochi walk requests matched with verified South Zone companions.',
  },
  {
    prefixes: ['403'],
    districtLabel: 'Panaji & North Goa',
    stateLabel: 'Goa',
    nearestHub: 'Mumbai',
    status: 'regional-hub',
    estimatedHosts: 9,
    coverageNote: 'Curated daytime cafe & heritage Fontainhas walks matched via Mumbai desk.',
  },
  {
    prefixes: ['440'],
    districtLabel: 'Nagpur',
    stateLabel: 'Maharashtra',
    nearestHub: 'Pune',
    status: 'regional-hub',
    estimatedHosts: 5,
    coverageNote: 'Advance public-venue companion requests coordinated via Pune hub.',
  },
  {
    prefixes: ['313', '342'],
    districtLabel: 'Udaipur & Jodhpur',
    stateLabel: 'Rajasthan',
    nearestHub: 'Jaipur',
    status: 'regional-hub',
    estimatedHosts: 8,
    coverageNote: 'Destination wedding plus-one & lakefront heritage walk hosts via Jaipur.',
  },
  {
    prefixes: ['248'],
    districtLabel: 'Dehradun & Mussoorie Road',
    stateLabel: 'Uttarakhand',
    nearestHub: 'Delhi NCR',
    status: 'regional-hub',
    estimatedHosts: 5,
    coverageNote: 'Weekend Rajpur Road cafe & bookstore companion bookings via Delhi NCR.',
  },
  {
    prefixes: ['800', '751', '781', '641'],
    districtLabel: 'Patna · Bhubaneswar · Guwahati · Coimbatore',
    stateLabel: 'Tier-2 Expansion Corridor',
    nearestHub: 'Bengaluru',
    status: 'regional-hub',
    estimatedHosts: 6,
    coverageNote: 'Valid Indian PIN zone supported with advance escrow verification & nearest metro desk.',
  },
];

const ZONE_FALLBACKS: Record<string, { stateLabel: string; nearestHub: CityHub }> = {
  '1': { stateLabel: 'Northern India (Delhi/Punjab/HP/J&K)', nearestHub: 'Delhi NCR' },
  '2': { stateLabel: 'Uttar Pradesh & Uttarakhand', nearestHub: 'Delhi NCR' },
  '3': { stateLabel: 'Rajasthan & Gujarat', nearestHub: 'Jaipur' },
  '4': { stateLabel: 'Maharashtra, MP & Goa', nearestHub: 'Mumbai' },
  '5': { stateLabel: 'Telangana, Andhra Pradesh & Karnataka', nearestHub: 'Bengaluru' },
  '6': { stateLabel: 'Tamil Nadu, Kerala & Puducherry', nearestHub: 'Bengaluru' },
  '7': { stateLabel: 'West Bengal, Odisha & Northeast', nearestHub: 'Delhi NCR' },
  '8': { stateLabel: 'Bihar & Jharkhand', nearestHub: 'Delhi NCR' },
};

export function resolveIndianPincode(rawPin: string): PincodeResolution {
  const normalizedPin = rawPin.replace(/\s+/g, '').trim();
  if (!/^[1-8]\d{5}$/.test(normalizedPin)) {
    return {
      valid: false,
      normalizedPin,
      status: 'invalid',
      districtLabel: '',
      stateLabel: '',
      nearestHub: 'Jaipur',
      estimatedHosts: 0,
      coverageNote: '',
      error: 'Enter a valid 6-digit Indian PIN code (first digit 1–8, e.g. 302001 or 500001).',
    };
  }

  const prefix3 = normalizedPin.slice(0, 3);
  const matched = PINCODE_PREFIX_RULES.find((rule) => rule.prefixes.includes(prefix3));
  if (matched) {
    return {
      valid: true,
      normalizedPin,
      status: matched.status,
      districtLabel: matched.districtLabel,
      stateLabel: matched.stateLabel,
      nearestHub: matched.nearestHub,
      estimatedHosts: matched.estimatedHosts,
      coverageNote: matched.coverageNote,
    };
  }

  const zone = ZONE_FALLBACKS[normalizedPin[0]] || {
    stateLabel: 'All-India Postal Network',
    nearestHub: 'Delhi NCR' as CityHub,
  };

  return {
    valid: true,
    normalizedPin,
    status: 'regional-hub',
    districtLabel: `PIN ${normalizedPin} Regional Zone`,
    stateLabel: zone.stateLabel,
    nearestHub: zone.nearestHub,
    estimatedHosts: 5,
    coverageNote: `Valid Indian postal code. Advance bookings in ${zone.stateLabel} match via verified ${zone.nearestHub} hub hosts for public venues.`,
  };
}
