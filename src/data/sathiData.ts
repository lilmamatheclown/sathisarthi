import {
  BookingRecord,
  ChatMessage,
  CityHub,
  Companion,
  IncomingCompanionRequest,
  PublicVenue,
  UserSession,
} from '../types/sathi';

export const BRAND_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrA9DeLK_v1V9zFZfX8pdk1Qp42yUF9WON6NLmKpDLuudS1XeOViPWVjAMzPjuO58pzfyqX29IwUR4MDZlaewDM1lSWB_0o18N1sb7xIqs_m7PjitQtu7Vv46BHTykvx6l02-Hpye6vPrAes3MjZgUpbE3erU7kD7mhcamx6WubVuwgfBcSou3Vi2g0QEwpv_99kI0qtdSRQcZERoaRWh6-LWBx8mJ97xZYmVcFDu9b7';

export const USER_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAo31Dm3I-hWgi0cOuLjL9q3E73ftjfJAad1AcctTfST54NCCLeMS0l_DW0m3T35aERRHQ_NNch-whvERbslQ8o1TXQSP27WtMx84rCM1oXTDhk1eYsYnSp5D6yE5l3gn2vJTiq7NbFDgiP-iZSsjgBemkw9k_eQKHUQUJdBzubHperXsDU7BdZ9cZEcgLHIG2zTZbZg4oPdZfmZq7D_BOwLfgsQ041HIaUc53KObcV';

export const STEPWELL_MAP_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuC2BZFfou_EvZ2md8VyqPzl4K3KwhJZUjr4_ghT1IwlyPYGPRqgk-47cZZee07GUjxYssKUaxAI-Gr8SxIoRDxUULXXJxOh130yw6EREsDhsQv3ub6MP-Nyn6qdI8GW24i2cxNEsK_eff20mkYdnmf2y2P712Q-gUExwD71H0BtMN0AuqwE8pOW7_q0pXsgeVpdKJEL8BWqFfyDBonjog5fguUFIB0128dmR2bhgxTT';

export const STEPWELL_LANDMARK_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuC2FFIJm_Bbl5latwnABOwat2WYoiOBmCfW_8_FedGfC8DPx8UGBuoJple_FiKzDvniTQnLS4_8pTkZVY2tTw3xqueLZcFJ3MHQx7I_P1Wwr8hevVyVdKjRXKujs8JtQIQ3AUUHBcUkNOmSWwAZ2nOoEofq82JZRyaRVOT1ks2zPz7-ocJ3uXNMcdz0VdAvi2Y6jjtZukgfipoKQe7TPiVWkpJBSUH9NmSkGc290tSX';

export const AUTH_HERO_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAdU2jdMBLyzEOJ7_DWe_AN5OnBv8txW22bOqJNhm1cNPyz7AM7NbJOLmMFxKeZbTT4ZYGkD6aoCgurs6whB4v_BsF8gTCsiqw5Gvre5DzA2QVNsq1za2Cb-U4wrusjrbguCTHKsPHwpx3qihIqVoMAh0Bk3jH_qQ0u-_Ig2yvJ-3dk_b01gAZHrYHDvIIIU26M0iQkP7s3egYycj9sq4MOOO3xF_0eGNX85ilYW2JE';

export const PRICING_BANNER_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDnTwDIjR1UGRcY5Cvr4Rlt-tBfpUw-bVH4VyXZV9-app7mMwfe5wkaOtYdFJAK90brkuyKo_5vylAoN1AJuoUA4dKgmQ_xh5aq_9ZZoXL2jEk7TtS_VFksBnQ3-4zGlclRngB5iegppOhjBslFjbjk1ptc2qkJct1JttpMFuwMHrC466kcGBdp7vqT90KWyoIlwFLm2SZ__kbvhp6t83QEO66fCgKl_rMafNkPECBX';

export const TRUST_CAFE_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBi96VMPKErElMMTNQjkqbfdGN25VqUXhUo0WGt7tP9dQLllLvS4HAjSkoUJyvlCoka8_ApUWoAHqVdaeMmjqgYq6dB1C5D9S7dmQ3mqtyh-47mc2YpWWo21dc-A4VCWlQ6TydDXIwWGHUt6zUKwJ8BZd9MDeOmZARx5JUM8K1_Er93i-toBTPyQ_E2Emmkhmm3iNufo_-_KPap0gVRnuOXyDZiejXX-3MJVTdMOqq7';

export const CITY_HUBS: { id: CityHub; label: string; count: number }[] = [
  { id: 'Jaipur', label: 'Jaipur (Pink City)', count: 24 },
  { id: 'Delhi NCR', label: 'Delhi NCR', count: 38 },
  { id: 'Bengaluru', label: 'Bengaluru', count: 42 },
  { id: 'Mumbai', label: 'Mumbai', count: 35 },
  { id: 'Pune', label: 'Pune', count: 19 },
  { id: 'Ahmedabad', label: 'Ahmedabad', count: 14 },
];

export const CITY_NEIGHBORHOODS: Record<
  CityHub,
  { key: string; label: string; count: number }[]
> = {
  Jaipur: [
    { key: 'c-scheme', label: 'C-Scheme & Ashok Nagar', count: 11 },
    { key: 'civil-lines', label: 'Civil Lines & MI Road', count: 7 },
    { key: 'malviya-nagar', label: 'Malviya Nagar & JLN Marg', count: 6 },
    { key: 'old-city', label: 'Walled Old City (Bazaars)', count: 4 },
  ],
  'Delhi NCR': [
    { key: 'hauz-khas', label: 'Hauz Khas & Lodhi Colony', count: 14 },
    { key: 'connaught', label: 'Connaught Place & Mandi House', count: 11 },
    { key: 'khan-market', label: 'Khan Market & India Habitat', count: 8 },
    { key: 'gurugram', label: 'CyberHub & Galleria DLF', count: 5 },
  ],
  Bengaluru: [
    { key: 'indiranagar', label: 'Indiranagar 100ft Rd', count: 16 },
    { key: 'koramangala', label: 'Koramangala 4th Block', count: 12 },
    { key: 'church-street', label: 'Church Street & Cubbon Park', count: 9 },
    { key: 'jayanagar', label: 'Jayanagar & Basavanagudi', count: 5 },
  ],
  Mumbai: [
    { key: 'bandra', label: 'Bandra West & Pali Hill', count: 15 },
    { key: 'fort', label: 'Fort & Kala Ghoda', count: 11 },
    { key: 'bkc', label: 'BKC Cultural Plaza', count: 5 },
    { key: 'juhu', label: 'Juhu & Versova', count: 4 },
  ],
  Pune: [
    { key: 'koregaon', label: 'Koregaon Park & Kalyani Nagar', count: 9 },
    { key: 'deccan', label: 'Deccan Gymkhana & FC Road', count: 6 },
    { key: 'baner', label: 'Baner High Street', count: 4 },
  ],
  Ahmedabad: [
    { key: 'navrangpura', label: 'Navrangpura & CEPT Campus', count: 7 },
    { key: 'sindhu-bhavan', label: 'Sindhu Bhavan Road', count: 4 },
    { key: 'old-pols', label: 'Heritage Pols & Sabarmati', count: 3 },
  ],
};

export const ACTIVITY_FORMATS = [
  { id: 'Cafe Chats', label: 'Cafe Chats', icon: 'coffee', emoji: '☕' },
  { id: 'Heritage Walks', label: 'Heritage Walks', icon: 'tour', emoji: '🏛️' },
  { id: 'Movie & Theatre', label: 'Movie & Theatre', icon: 'theaters', emoji: '🎭' },
  { id: 'Art Galleries', label: 'Art Galleries', icon: 'palette', emoji: '🎨' },
  { id: 'Bazaar Sourcing', label: 'Bazaar Sourcing', icon: 'shopping_bag', emoji: '🛍️' },
  { id: 'Wedding Plus-One', label: 'Wedding Plus-One', icon: 'celebration', emoji: '💐' },
];

export const JAIPUR_VENUES: PublicVenue[] = [
  {
    id: 'cafe-palladio',
    name: 'Caffé Palladio',
    area: 'Santha Bagh, C-Scheme',
    city: 'Jaipur',
    description:
      'High-visibility garden dining with ample security. Ideal for introductory discussions before entering old city bazaars.',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBEjKFDfHFR_5_GSHC_Xton_gwNGmq0rnfsqSwnQed9TDcoajXk_ZN7OmJpWSC7qq7Anxfk9YPHM42CyWa1NVcejwLbdDd6dxlzsh4RGwsMmJFiTVGX3MrBa35DJD7Ruzd49NQdzf2Y96E-WPYDwKnSexOnEQ_I6zusq9GryrX65C61-J9ojzItGYAED-cvg1nsOfhW8kXIvDiCqIAl4OwYOz7lMlTqhPdKwkMkuS2i',
    imageAlt: 'Sunlit courtyard of Cafe Palladio in Jaipur with pale peach and mint walls',
    safetyNote: 'GPS Check-in mandatory upon arrival',
    coordinates: '26.9021° N, 75.8087° E',
  },
  {
    id: 'stepwell-cafe',
    name: 'The Stepwell Cafe',
    area: 'Near Amer Fort Steps',
    city: 'Jaipur',
    description:
      "Overlooking the historic stepwell. Bustling heritage cafe with direct access to walking routes through Amer's historic quarters.",
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD3WLh1WQl_6aPhp_jkqMWGJBnDbZeKCICTTGpsdu8cRE99klf2q3EtgJ85RLkme_NJwDjEnBQx0kGgk5_UMCp3rbbrlig6TSyM2MymqheZsBIZULiNFixwvisn4suBpebsdiTETvoZ8YGkwGHISCHd4HJjKmmx9zxy_2aB8QiIAvcxSeqqu1W07jbJLiUot2y0JAvtInZDNzmS_F6dw8EUaCEMIdMB49rC_M9cDRRB',
    imageAlt: 'View from The Stepwell Cafe overlooking carved sandstone stepwell in Jaipur',
    safetyNote: 'CCTV monitored public perimeter',
    coordinates: '26.9248° N, 75.8246° E',
  },
  {
    id: 'jkk-coffee',
    name: 'Indian Coffee House (JKK)',
    area: 'Jawahar Kala Kendra, JLN Marg',
    city: 'Jaipur',
    description:
      'Charles Correa modernist red-brick arts center courtyard with thriving theatre, exhibitions, and open cafe seating.',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDklMZd93isFk-LgHP7ceyblrUVseZQfesgw0AWCG4vnkbfJdIsyu7S_o8VtTu7VGrx2IEG9B7WWSleKNtMagowr9NKIf8_uoPPEuMVt5LMb4eSF5i98FVRJ9JaLbBbWh1mAodEY-vCaJV3X3jeqaZUTKSmuYzpw14__CVnJBBC7DPWBdqfDGERXGoYlus9ovQ20Q5I55RjIzPMvvHouzwGOmrfFE1WRPYFz1yl82CC',
    imageAlt: 'Jawahar Kala Kendra red sandstone courtyard cafe in Jaipur',
    safetyNote: 'Public cultural campus security',
    coordinates: '26.8768° N, 75.8091° E',
  },
];

const DEFAULT_AVAILABILITY = [
  {
    slotLabel: 'Morning (09:30 AM – 12:30 PM)',
    days: [
      { day: 'Thu', dateLabel: 'Dec 04', status: 'booked' as const, startTime: '09:30 AM' },
      { day: 'Fri', dateLabel: 'Dec 05', status: 'available' as const, startTime: '09:30 AM' },
      { day: 'Sat', dateLabel: 'Dec 06', status: 'available' as const, startTime: '09:30 AM' },
      { day: 'Sun', dateLabel: 'Dec 07', status: 'available' as const, startTime: '09:30 AM' },
    ],
  },
  {
    slotLabel: 'Afternoon (01:30 PM – 04:30 PM)',
    days: [
      { day: 'Thu', dateLabel: 'Dec 04', status: 'available' as const, startTime: '01:30 PM' },
      { day: 'Fri', dateLabel: 'Dec 05', status: 'off' as const, startTime: '01:30 PM' },
      { day: 'Sat', dateLabel: 'Dec 06', status: 'available' as const, startTime: '03:30 PM' },
      { day: 'Sun', dateLabel: 'Dec 07', status: 'available' as const, startTime: '01:30 PM' },
    ],
  },
  {
    slotLabel: 'Twilight Walk (04:30 PM – 07:00 PM)',
    days: [
      { day: 'Thu', dateLabel: 'Dec 04', status: 'available' as const, startTime: '04:30 PM' },
      { day: 'Fri', dateLabel: 'Dec 05', status: 'available' as const, startTime: '04:30 PM' },
      { day: 'Sat', dateLabel: 'Dec 06', status: 'booked' as const, startTime: '04:30 PM' },
      { day: 'Sun', dateLabel: 'Dec 07', status: 'available' as const, startTime: '04:30 PM' },
    ],
  },
];

type SeedCompanion = Omit<Companion, 'slug' | 'status' | 'isDemo' | 'acceptingBookings'>;

const RAW_COMPANIONS: SeedCompanion[] = [
  {
    id: 'aanya-s',
    name: 'Aanya S.',
    age: 28,
    tagline: 'Conservation Architect & Heritage Researcher',
    city: 'Jaipur',
    neighborhood: 'C-Scheme, Jaipur',
    neighborhoodKey: 'c-scheme',
    rating: 4.96,
    reviewCount: 42,
    hourlyRate: 850,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: '3D Liveness',
    languages: ['English', 'Hindi', 'French'],
    bio: 'Passionate about Pink City courtyards, quiet stepwells, and artisan filter coffee. Love engaging conversations on urbanism, literature, and art.',
    extendedBio:
      "I trained as a restoration architect at CEPT Ahmedabad before returning home to the Walled City of Jaipur. Most tourists experience the Pink City through rushed auto rides and crowded palace ticket counters. I partner with mindful travelers, solo women professionals, and architecture enthusiasts who want to slow down, decode Rajput-Mughal stepwell engineering, and wander through quiet block-printing lanes.\n\nWhen I'm not documenting lime-plaster techniques (chuna) at Amer, I spend mornings at independent book cafes in C-Scheme or analyzing miniature painting techniques at Jawahar Kala Kendra. My companionship style is conversational, intellectually stimulating, thoroughly grounded in local history, and strictly platonic.",
    interests: [
      '🏛️ Haveli Conservation',
      '📚 South Asian Literature',
      '☕ Single-Origin Indian Coffees',
      '🎨 Traditional Natural Dye Textiles',
      '📐 Vastu Vidya & Urban Grids',
    ],
    activities: ['Heritage Walks', 'Art Galleries', 'Coffee Chats'],
    activityCategories: ['Heritage Walks', 'Art Galleries', 'Cafe Chats', 'Bazaar Sourcing', 'Movie & Theatre'],
    preferredVenues: ['Caffé Palladio', 'The Stepwell Cafe', 'Jawahar Kala Kendra'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDXScQ9UkBCU2GQXdf_zxBYEtQ2habw7WXZMDKva3ojv3eU-SSkVIqCT0MC9o9ow30l_u3Zn0in6gJO0UEOevhsHOTXs8DT3itxRm63dohs0yrKB1sUjbmILToG6gXXH-R1V_map9Ybyetw4fUU_5Dwnam43lyEk24bYv6HaqDJOZ6jH6CVHMRZcNcyIke4B2O9k2PBwY8vxRnOoBfV8w8cMGACCYVD5EbBIpcDtTZ2',
    avatarAlt: 'Portrait of Aanya, a thoughtful Indian female architect wearing a tailored cotton kurta',
    availableToday: true,
    weekendOnly: false,
    memberSince: 'Oct 2024',
    completionRate: '100% (42/42)',
    avgResponse: '~14 Minutes',
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: 'heritage',
        title: 'Heritage & Architectural Walk',
        category: 'Heritage Walks',
        icon: 'museum',
        badge: 'Most Booked',
        description:
          'Deep dive through the old Pink City squares, Panna Meena Kund stepwell, or Albert Hall museum grounds with structural sketches and historical anecdotes.',
        duration: '2 – 4 Hours',
        pace: 'Paced & Pedestrian',
      },
      {
        id: 'cafe',
        title: 'Cafe Conversations & Book Exchanges',
        category: 'Cafe Chats',
        icon: 'coffee',
        badge: 'Relaxed',
        description:
          'Engaging, thoughtful discourse over manual pours or mint tea at verified airy garden cafes. Perfect for reading companions and solo thinkers.',
        duration: '2 Hours',
        pace: 'Seated & Public',
      },
      {
        id: 'bazaar',
        title: 'Bazaar & Craft Sourcing Guidance',
        category: 'Bazaar Sourcing',
        icon: 'palette',
        badge: 'Curated',
        description:
          "Navigate Johari and Bapu Bazaars with an architect's discernment. Avoid tourist markups on authentic Dabu handprints, blue pottery, and brassware.",
        duration: '2 – 3 Hours',
        pace: 'Daylight Only',
      },
      {
        id: 'theatre',
        title: 'Theatre & Literature Meetup',
        category: 'Movie & Theatre',
        icon: 'theater_comedy',
        badge: 'Evenings',
        description:
          'Accompaniment to cultural festivals, classical recitals, and independent plays at Jawahar Kala Kendra or Ravindra Manch public auditoriums.',
        duration: '2 – 3.5 Hours',
        pace: 'Ticketed Venues',
      },
    ],
    reviews: [
      {
        id: 'r1',
        author: 'Pooja S.',
        initials: 'PS',
        rating: 5,
        date: 'Nov 18, 2024',
        comment:
          'Traveling solo as a woman to Jaipur can occasionally feel overwhelming with persistent shop touts. Booking Aanya for an afternoon walk around Amer was the best choice I made. She knew every structural quirk of the stepwell and felt like an intellectual sister. Felt completely secure and respectful throughout.',
        activity: 'Heritage & Architectural Walk',
        duration: '3 Hours',
      },
      {
        id: 'r2',
        author: 'Marcus K.',
        initials: 'MK',
        rating: 5,
        date: 'Nov 02, 2024',
        comment:
          "As an urban design researcher from Germany, having someone who could discuss Vidyadhar Bhattacharya's 1727 city plan over black coffee at Palladio was brilliant. Aanya is exceptionally articulate and dignified. Sathi’s escrow system gave me total clarity on pricing.",
        activity: 'Cafe Conversation',
        duration: '2 Hours',
      },
    ],
    availabilityMatrix: DEFAULT_AVAILABILITY,
  },
  {
    id: 'aarav-k',
    name: 'Aarav K.',
    age: 29,
    tagline: 'Cultural Walks • Chai Connoisseur',
    city: 'Jaipur',
    neighborhood: 'Civil Lines, Jaipur',
    neighborhoodKey: 'civil-lines',
    rating: 4.8,
    reviewCount: 19,
    hourlyRate: 750,
    minHours: 2,
    vettingTier: 2,
    verificationLabel: 'Tier 2 Govt ID',
    languages: ['Hindi', 'Rajasthani', 'English'],
    bio: 'Specialized in navigating historic walled city bylanes, finding hidden street teas, and conversational language practice for travelers.',
    extendedBio:
      'Documentary photographer and lifelong Jaipur chronicler. Whether you want to explore morning spice markets around Chandpole, practice conversational Hindi/Rajasthani, or discuss documentary filmmaking over kulhad chai, every walk is paced around open public landmarks.',
    interests: ['📷 Street Photography', '🫖 Artisanal Chai', '🗣️ Hindi & Marwari', '🏰 Walled City Lore'],
    activities: ['City Guide', 'Street Photography', 'Language Practice'],
    activityCategories: ['Heritage Walks', 'Cafe Chats'],
    preferredVenues: ['Gulab Ji Chai', 'Albert Hall Precinct', 'Hawa Mahal Square'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAhMPiLJqo81mMtdkFM36CkrLzv1eMTKjMlFp6oYD1laXTMS9Po6g1a7lH2kosjuADlLjNkk0zzExe06dy_LeGWBMwMNYbmOdLhX4RjYeBmP4jbMeK7brhvSdNMbxovnjortnd3K1kKt9IhenUW6ZWSIN_o_l5dsuoAQW2-gpqAErxNpqazGGtpMlquur_E9mgkTWb94oNGQutl-sNIG3irqYOCX6qc1l6gaSHQ7zZW',
    avatarAlt: 'Portrait of Aarav, documentary photographer near terracotta brick wall in Jaipur',
    availableToday: true,
    weekendOnly: false,
    memberSince: 'Jan 2025',
    completionRate: '98% (19/19)',
    avgResponse: '~18 Minutes',
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: 'photo-walk',
        title: 'Morning Heritage & Street Walk',
        category: 'Heritage Walks',
        icon: 'photo_camera',
        badge: 'Popular',
        description:
          'Guided pedestrian route through Hawa Mahal Square, Tripolia Bazaar, and Albert Hall colonnades with composition tips.',
        duration: '2 – 3 Hours',
        pace: 'Active Walk',
      },
      {
        id: 'chai-lang',
        title: 'Chai & Conversational Hindi',
        category: 'Cafe Chats',
        icon: 'local_cafe',
        badge: 'Relaxed',
        description:
          'Practical Hindi & Rajasthani etiquette sessions over freshly brewed masala chai at verified public tea houses.',
        duration: '2 Hours',
        pace: 'Seated & Public',
      },
    ],
    reviews: [
      {
        id: 'r-aarav-1',
        author: 'Neha D.',
        initials: 'ND',
        rating: 5,
        date: 'Jan 12, 2025',
        comment: 'Aarav knew every safe pedestrian shortcut around Albert Hall and helped me practice Hindi without feeling self-conscious.',
        activity: 'Morning Heritage & Street Walk',
        duration: '2 Hours',
      },
    ],
    availabilityMatrix: DEFAULT_AVAILABILITY,
  },
  {
    id: 'pooja-r',
    name: 'Pooja R.',
    age: 26,
    tagline: 'Fashion Stylist • PR Consultant',
    city: 'Jaipur',
    neighborhood: 'C-Scheme & Delhi NCR',
    neighborhoodKey: 'c-scheme',
    rating: 5.0,
    reviewCount: 34,
    hourlyRate: 950,
    minHours: 2,
    vettingTier: 4,
    verificationLabel: 'Police Clearance Declared',
    languages: ['English', 'Hindi', 'Punjabi'],
    bio: 'Experienced wedding plus-one companion and traditional handloom textile curator. Seamless etiquette for family events and formal banquets.',
    extendedBio:
      'Editorial stylist and former corporate communications lead. I accompany out-of-town guests as a dignified, strictly platonic plus-one at formal social galas, gallery openings, and heritage craft shopping trips across Johari Bazaar and Bapu Bazaar.',
    interests: ['🧵 Handloom Textiles', '💐 Event Etiquette', '🎨 Contemporary Art', '☕ High-Tea Lounges'],
    activities: ['Wedding Plus-One', 'Shopping & Textiles', 'Cafe Exploration'],
    activityCategories: ['Wedding Plus-One', 'Bazaar Sourcing', 'Cafe Chats'],
    preferredVenues: ['Narain Niwas Courtyard', 'Bapu Bazaar', 'Rambagh Lounge'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCpDhiXE64glSKT1CEg0cydEqq6PL7Le4eyWd6qaaCLnu5ExBgiP2D4jQCZV1OWoIFnWVb_QgFySZHiM9iuug2RWqhtv8LTDPGNqNadnuxAgf_vvdgpCIpIpSAf0Wlp0Ne0D6m80dvUKeC00kvQoNYRVisgwnUmzgeGkpM1HjIc5_LrvTTeJ3WeqtxuTvX9nM38JEicKLEVsKv8iNs28ol-tfZ924KgJUxe40F-1L3C',
    avatarAlt: 'Portrait of Pooja, fashion stylist in contemporary craft studio',
    availableToday: true,
    weekendOnly: true,
    memberSince: 'Aug 2024',
    completionRate: '100% (34/34)',
    avgResponse: '~10 Minutes',
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: 'wedding-plus-one',
        title: 'Formal Event & Wedding Plus-One',
        category: 'Wedding Plus-One',
        icon: 'celebration',
        badge: 'Top Rated',
        description:
          'Gracious, articulate platonic accompaniment for receptions, gallery launches, and formal banquets in public venues.',
        duration: '3 – 4 Hours',
        pace: 'Public Events',
      },
      {
        id: 'textile-sourcing',
        title: 'Johari Bazaar Textile Trail',
        category: 'Bazaar Sourcing',
        icon: 'shopping_bag',
        badge: 'Curated',
        description:
          'Guided sourcing for Bagru handblocks, Kota Doria sarees, and heirloom silver craft with fair local pricing.',
        duration: '2 – 3 Hours',
        pace: 'Daylight Only',
      },
    ],
    reviews: [
      {
        id: 'r-pooja-1',
        author: 'Siddharth M.',
        initials: 'SM',
        rating: 5,
        date: 'Dec 10, 2024',
        comment: 'Attended a corporate heritage dinner in Jaipur and needed a poised conversationalist. Pooja was punctual, gracious, and completely professional.',
        activity: 'Formal Event & Wedding Plus-One',
        duration: '3 Hours',
      },
    ],
    availabilityMatrix: DEFAULT_AVAILABILITY,
  },
  {
    id: 'kabir-m',
    name: 'Kabir M.',
    age: 31,
    tagline: 'Tech Consultant • Cinephile',
    city: 'Jaipur',
    neighborhood: 'Malviya Nagar, Jaipur',
    neighborhoodKey: 'malviya-nagar',
    rating: 4.8,
    reviewCount: 22,
    hourlyRate: 700,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: 'Liveness Verified',
    languages: ['English', 'Hindi'],
    bio: 'Independent cinema aficionado and tech geek. Great for film festival screenings, tech talk over pour-overs, or theatre performances.',
    extendedBio:
      'Product architect who spends weekends watching parallel cinema at Raj Mandir, catching experimental theatre at Jawahar Kala Kendra, and geeking out over specialty pour-over coffee.',
    interests: ['🎬 Parallel Cinema', '☕ Specialty Pour-Over', '💻 Product & AI Ethics', '🎭 JKK Theatre'],
    activities: ['Film Festivals', 'Tech Discussions', 'Pour-over Coffee'],
    activityCategories: ['Movie & Theatre', 'Cafe Chats', 'Art Galleries'],
    preferredVenues: ['Curious Life Coffee', 'Raj Mandir Cinema', 'WTP Common Lounge'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAU9TsYjwUaLvLhtqEZI6dtcXnfXsF3AmNG3n0TcdBCC5G8Ttq-_oG0KNHKlfifB7dqZeVmWlE39b4p-rBoqgcP0LbUANkqzoyQNwEaf7xouoCH5wlet_GtsedLCKf7z0ifz_57YDA71HjZ0F4JkQ7fvXIpsEA_ioBXeMJpxNugU-HERetDc22BYWdEoQaFNhBVowk_BeW61pA2V_DgU1ozeOm_lDRcUAEPHnsvwyD8',
    avatarAlt: 'Portrait of Kabir in an indie coffee bar in Jaipur',
    availableToday: true,
    weekendOnly: false,
    memberSince: 'Nov 2024',
    completionRate: '100% (22/22)',
    avgResponse: '~12 Minutes',
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: 'cinema-companion',
        title: 'Cinema & Theatre Evening',
        category: 'Movie & Theatre',
        icon: 'theaters',
        badge: 'Popular',
        description:
          'Catching indie screenings or evening theatre at Jawahar Kala Kendra followed by a coffee debrief in the open courtyard.',
        duration: '2.5 – 3 Hours',
        pace: 'Public Auditorium',
      },
      {
        id: 'coffee-debate',
        title: 'Pour-Over Coffee & Ideas',
        category: 'Cafe Chats',
        icon: 'coffee',
        badge: 'Relaxed',
        description:
          'Focused conversation on books, cinema, or startup product craft at Malviya Nagar specialty roasteries.',
        duration: '2 Hours',
        pace: 'Seated & Public',
      },
    ],
    reviews: [
      {
        id: 'r-kabir-1',
        author: 'Aarav S.',
        initials: 'AS',
        rating: 5,
        date: 'Jan 04, 2025',
        comment: 'Booked Kabir for a play at JKK and coffee afterwards. Thoughtful conversation and zero awkwardness.',
        activity: 'Cinema & Theatre Evening',
        duration: '2.5 Hours',
      },
    ],
    availabilityMatrix: DEFAULT_AVAILABILITY,
  },
  {
    id: 'vikram-p',
    name: 'Vikram P.',
    age: 34,
    tagline: 'Literary Critic • Bookstore Explorer',
    city: 'Jaipur',
    neighborhood: 'Old City & C-Scheme',
    neighborhoodKey: 'old-city',
    rating: 4.9,
    reviewCount: 29,
    hourlyRate: 800,
    minHours: 2,
    vettingTier: 4,
    verificationLabel: 'Tier 4 Legal Oath',
    languages: ['English', 'Hindi', 'Punjabi'],
    bio: 'Literary editor and avid walker. Let us explore Jaipur literature spots, quiet museum galleries, and heritage bookshops.',
    extendedBio:
      'Independent book editor who helps visiting scholars and solo travelers discover Jaipur’s literary salons, manuscript archives, and heritage tea rooms.',
    interests: ['📖 Literary Fiction', '🏛️ Museum Galleries', '☕ Filter Coffee'],
    activities: ['Art Galleries', 'Cafe Chats', 'Heritage Walks'],
    activityCategories: ['Art Galleries', 'Cafe Chats', 'Heritage Walks'],
    preferredVenues: ['Cafe Palladio', 'Full Circle Bookstore', 'Albert Hall'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBm8Izz0S1gnjBS11uJdiwbztfrJGSWiPiHC9oWSNXxfUVuBP1RJ-VT1pj6A2B8OVB8hLh8Xox4k4gt9Iq9wW1qG0-v5pPn6LONdFvtA3pnF0ndsDTt-DUYdTHGOEw7PQKuUDdTlx45C03gbQg2B-KJZouQjk3HDXHlAQXiYHEwvPfMW3JafJJXDjuLkyE3cEaVyaWIMGil8qZ_A2HKjZGidiTFmF1i33KUSpDuAnkD',
    avatarAlt: 'Portrait of Vikram P. in a sunlit bookstore cafe',
    availableToday: false,
    weekendOnly: true,
    memberSince: 'Sep 2024',
    completionRate: '100% (29/29)',
    avgResponse: '~20 Minutes',
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: 'book-trail',
        title: 'Bookstore & Literary Walk',
        category: 'Cafe Chats',
        icon: 'menu_book',
        badge: 'Curated',
        description: 'Browse indie bookshops and discuss South Asian essays over afternoon coffee.',
        duration: '2 Hours',
        pace: 'Relaxed',
      },
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY,
  },
  {
    id: 'meera-v',
    name: 'Meera V.',
    age: 27,
    tagline: 'Botanical Illustrator • Museum Docent',
    city: 'Bengaluru',
    neighborhood: 'Indiranagar & Church Street',
    neighborhoodKey: 'indiranagar',
    rating: 4.95,
    reviewCount: 31,
    hourlyRate: 900,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: '3D Liveness',
    languages: ['English', 'Hindi'],
    bio: 'Weekend Cubbon Park sketching walks, Blossoms Book House browsing, and filter coffee conversations in Indiranagar.',
    extendedBio:
      'Trained botanical illustrator and museum docent at MAP Bengaluru. I host relaxed, strictly platonic gallery walks, bookstore outings, and specialty coffee meetups.',
    interests: ['🌿 Cubbon Park Walks', '🎨 MAP Gallery', '☕ Third-Wave Coffee'],
    activities: ['Art Galleries', 'Cafe Chats', 'Heritage Walks'],
    activityCategories: ['Art Galleries', 'Cafe Chats', 'Heritage Walks'],
    preferredVenues: ['MAP Museum Cafe', 'Third Wave Church St', 'Matteo Coffea'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBi96VMPKErElMMTNQjkqbfdGN25VqUXhUo0WGt7tP9dQLllLvS4HAjSkoUJyvlCoka8_ApUWoAHqVdaeMmjqgYq6dB1C5D9S7dmQ3mqtyh-47mc2YpWWo21dc-A4VCWlQ6TydDXIwWGHUt6zUKwJ8BZd9MDeOmZARx5JUM8K1_Er93i-toBTPyQ_E2Emmkhmm3iNufo_-_KPap0gVRnuOXyDZiejXX-3MJVTdMOqq7',
    avatarAlt: 'Portrait of Meera in a sunlit Bengaluru botanical cafe',
    availableToday: true,
    weekendOnly: false,
    memberSince: 'Oct 2024',
    completionRate: '100% (31/31)',
    avgResponse: '~10 Minutes',
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: 'map-tour',
        title: 'MAP Gallery & Cubbon Walk',
        category: 'Art Galleries',
        icon: 'palette',
        badge: 'Most Booked',
        description: 'Explore modern Indian art exhibits followed by coffee on Church Street.',
        duration: '2 – 3 Hours',
        pace: 'Paced & Pedestrian',
      },
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY,
  },
  {
    id: 'rohan-d',
    name: 'Rohan D.',
    age: 30,
    tagline: 'Theatre Actor • Delhi Heritage Chronicler',
    city: 'Delhi NCR',
    neighborhood: 'Hauz Khas & Mandi House',
    neighborhoodKey: 'hauz-khas',
    rating: 4.88,
    reviewCount: 27,
    hourlyRate: 850,
    minHours: 2,
    vettingTier: 4,
    verificationLabel: 'Tier 4 Legal Oath',
    languages: ['English', 'Hindi', 'Punjabi'],
    bio: 'Kamani Auditorium theatre companion, Lodhi Art District walks, and Triveni Terrace Tea discussions.',
    extendedBio:
      'Stage actor and urban historian based in New Delhi. Available for evening plays at Mandi House, Lodhi Colony mural tours, and quiet museum afternoons.',
    interests: ['🎭 Mandi House Theatre', '🏛️ Lodhi Murals', '🫖 Triveni Terrace'],
    activities: ['Movie & Theatre', 'Heritage Walks', 'Cafe Chats'],
    activityCategories: ['Movie & Theatre', 'Heritage Walks', 'Cafe Chats'],
    preferredVenues: ['Triveni Tea Terrace', 'India Habitat Centre', 'Khan Market Perch'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCqK0xZVaQkIFSeOCTHJpQ694cT0uhhCJcxke-vdfrKlHa5UBjHRJXSoR9L5GCkB33hT_WYBAQ3uh_Bo2PgXm9JPMRzUkBI1dseUh7-ZVKc8AKZBf3mryPALm415ILkWN8PmdDB30A3WAyEnwIXxwdWKmLH7j2VVuJnIR6pKE5S4DyI8nmWybgbZNZGqzCT-5GGNRMiwPtGuUgI2osQ8l9a1_6JZ-H7nzPxKQ8cXIue',
    avatarAlt: 'Portrait of Rohan in warm daylight',
    availableToday: true,
    weekendOnly: false,
    memberSince: 'Nov 2024',
    completionRate: '100% (27/27)',
    avgResponse: '~15 Minutes',
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: 'mandi-house',
        title: 'Mandi House Theatre & Chai',
        category: 'Movie & Theatre',
        icon: 'theater_comedy',
        badge: 'Evenings',
        description: 'Evening theatre performance followed by discussion at Triveni Tea Terrace.',
        duration: '3 Hours',
        pace: 'Public Auditorium',
      },
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY,
  },
  {
    id: 'ananya-t',
    name: 'Ananya T.',
    age: 29,
    tagline: 'Art Curator • Kala Ghoda Guide',
    city: 'Mumbai',
    neighborhood: 'Fort & Kala Ghoda',
    neighborhoodKey: 'fort',
    rating: 4.94,
    reviewCount: 36,
    hourlyRate: 1100,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: '3D Liveness',
    languages: ['English', 'Hindi'],
    bio: 'Jehangir Art Gallery walks, Prithvi Theatre evenings, and quiet heritage cafes in South Mumbai.',
    extendedBio:
      'Contemporary art curator specializing in Bombay modernist architecture and independent theatre circles.',
    interests: ['🖼️ Kala Ghoda Galleries', '🎭 Prithvi Cafe', '🏛️ Art Deco Walk'],
    activities: ['Art Galleries', 'Movie & Theatre', 'Cafe Chats'],
    activityCategories: ['Art Galleries', 'Movie & Theatre', 'Cafe Chats'],
    preferredVenues: ['Kala Ghoda Cafe', 'Jehangir Art Gallery', 'Horniman Circle'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB3r3yaXDCtyZ6eqLgrPRrroLKcUnmajw1aAH4rW4z9Js1c8UVjvo0No13-xBD97UYyGPNamZ2ZnPbdmBRmP22Dp5wDpoBA0Flgk5G9zFC93N6zuc7sJIwgUTg5B85b4WtnxkaOvHPlwmVUss-2mqGzihYLotItRwWwXBF3w-yHVct83k9NzBuhcT3PGPMCd1EP6UgSfD1bf2xbP1fO947_3tEBMOagNTU6YZsG3EhQ',
    avatarAlt: 'Portrait of Ananya T. in modern Mumbai cafe',
    availableToday: true,
    weekendOnly: false,
    memberSince: 'Aug 2024',
    completionRate: '100% (36/36)',
    avgResponse: '~11 Minutes',
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: 'kala-ghoda',
        title: 'Kala Ghoda Art & Deco Walk',
        category: 'Art Galleries',
        icon: 'palette',
        badge: 'Most Booked',
        description: 'Gallery hopping around Fort and Horniman Circle in broad daylight.',
        duration: '2 – 3 Hours',
        pace: 'Pedestrian',
      },
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY,
  },
];

export const INITIAL_COMPANIONS: Companion[] = RAW_COMPANIONS.map((c) => ({
  ...c,
  slug: `${c.name}-${c.city}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
  status: 'approved',
  isDemo: true,
  acceptingBookings: true,
}));

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'STH-JP-8842',
    companionId: 'aanya-s',
    companionName: 'Aanya S.',
    companionRole: 'Heritage & Art Walk • Jaipur Old City',
    companionAvatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuACPWuMuzNimNovPuNPJK5GAkvU9MRJDZwyalENiAll7UbyjhqgU8w8KJH6PNHMQc7wyHGFbCmCgLuTuqb2_IuO-H0H4g0Ry82wUObsqxREV2mDISUAMyKsPdU3bbVAFPOi9PGDqN8hBbmOqzgPA8yEXr8fOCeOI9QDlSkfaL8fBL76Kt74AkMyWzWruB9VqEU2ECSnbIDScOSX-IOgb_Mo8MpaKyjKIM79kNi7eOV3',
    companionRating: 4.96,
    companionWalks: 48,
    activityTitle: 'Heritage & Art Walk',
    venueName: 'The Stepwell Cafe (Main Courtyard)',
    venueArea: 'Chand Baori Area, Amer, Jaipur',
    dateLabel: 'Today, Nov 29',
    timeRange: '3:30 PM – 5:30 PM',
    durationHours: 2,
    escrowAmount: 1877,
    status: 'live',
    remainingMinutes: 38,
    coordinates: '26.9248° N, 75.8246° E',
  },
  {
    id: 'STH-JP-8891',
    companionId: 'kabir-m',
    companionName: 'Kabir M.',
    companionRole: 'Arch-Walk & Contemporary Theater',
    companionAvatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAqNOdhF-_cZBW7icHGcZ4l9k8qpcO0apg61dKCvHlxU5ph8l16HV5WjsreW5j4x_59QTVFv8Ma4pNN7KhFhWD3edQKlBzB6Do8qc9ZLb_12pIxVyGAMlEcCfGxLC0fCznbSc3W-OFpgqZaVAleg35MvRKJppKVYaUXb3c1DOv5RbwsnZ1iV5ksdSi3tkhgda6mK9qsQepCx-dEaK6fDphSprd_a376hC-oZw-JeCL3',
    companionRating: 4.8,
    companionWalks: 22,
    activityTitle: 'Heritage Art Walk & Chai Discussion',
    venueName: 'Jawahar Kala Kendra (Public Galleries & Cafe)',
    venueArea: 'JLN Marg, Jaipur',
    dateLabel: 'Dec 2, 2026',
    timeRange: '4:00 PM – 6:30 PM',
    durationHours: 2.5,
    escrowAmount: 1450,
    status: 'upcoming',
  },
  {
    id: 'STH-JP-8904',
    companionId: 'vikram-p',
    companionName: 'Vikram P.',
    companionRole: 'Book Club & High-Tea Dialogue',
    companionAvatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBm8Izz0S1gnjBS11uJdiwbztfrJGSWiPiHC9oWSNXxfUVuBP1RJ-VT1pj6A2B8OVB8hLh8Xox4k4gt9Iq9wW1qG0-v5pPn6LONdFvtA3pnF0ndsDTt-DUYdTHGOEw7PQKuUDdTlx45C03gbQg2B-KJZouQjk3HDXHlAQXiYHEwvPfMW3JafJJXDjuLkyE3cEaVyaWIMGil8qZ_A2HKjZGidiTFmF1i33KUSpDuAnkD',
    companionRating: 4.9,
    companionWalks: 29,
    activityTitle: 'Book Club & High-Tea Dialogue',
    venueName: 'Caffé Palladio, Jaipur',
    venueArea: 'Santha Bagh, C-Scheme',
    dateLabel: 'Dec 6, 2026',
    timeRange: '5:15 PM – 7:15 PM',
    durationHours: 2,
    escrowAmount: 1200,
    status: 'upcoming',
  },
  {
    id: 'STH-JP-8821',
    companionId: 'aanya-s',
    companionName: 'Aanya S.',
    companionRole: 'Platonic Coffee & Walk',
    companionAvatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBj1-eIm4uyQU58oCZ0EdSFh5wogauJneV0pXiyOjKg6p7BiBMHQnb9MvXxxAAT-8rG4bh-P5h2rBDdGEffcs44RCBezSWZ7SXGqU930KG53YEVXvFKTBpaIgg8sSS4aQyhgV75ItyHByQYQPVHVLHoKVYF7hGRkhEQLhsnV_5arIIpyvlE8T_24XKPpkE8pCSOyq9ZP2kC12oQn10N-d2yUhYJg3bVhVx7WAO1IKli',
    companionRating: 4.96,
    companionWalks: 42,
    activityTitle: 'Platonic Coffee & Walk',
    venueName: 'The Stepwell Cafe',
    venueArea: 'Amer, Jaipur',
    dateLabel: 'Nov 18, 2026',
    timeRange: '3:00 PM – 5:00 PM',
    durationHours: 2,
    escrowAmount: 1877,
    status: 'past',
    reviewed: false,
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'm-sys-1',
    sender: 'system',
    systemTitle: 'System Auto-Verification',
    text: 'Both devices successfully registered inside The Stepwell Cafe geo-polygon boundary. Checkpoint 1 verified.',
    time: '3:28 PM',
  },
  {
    id: 'm-comp-1',
    sender: 'companion',
    text: 'Namaste Aarav! I have reached the venue early. I am seated in the open courtyard on Table 4, next to the frangipani tree.',
    time: '3:29 PM',
  },
  {
    id: 'm-user-1',
    sender: 'user',
    text: 'Just parked outside the gateway. Walking into the courtyard right now!',
    time: '3:31 PM',
    status: 'read',
  },
  {
    id: 'm-comp-2',
    sender: 'companion',
    text: 'Here is the visual view from Table 4 for quick recognition!',
    time: '3:32 PM',
    landmarkImage: STEPWELL_LANDMARK_URL,
    landmarkLabel: 'Landmark Table 4',
  },
  {
    id: 'm-sys-2',
    sender: 'system',
    systemTitle: 'Automated Midpoint Safety Ping',
    text: 'Safety check ping acknowledged by Aarav and Aanya. Everything progressing smoothly under platonic code.',
    time: '4:30 PM',
  },
];

export const INITIAL_INCOMING_REQUEST: IncomingCompanionRequest = {
  id: 'REQ-JP-904',
  clientName: 'Vikram P.',
  clientAvatar:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDyNmOBdKuzzysrpQ4LiLj3uxFMxPmGT16p8UbpaXlgItShPScRJTqEVL9Ai6lVLIlwx4T87pjmdc_laHpJXIAMCACPwrZqQcWJL57HJhTUXSfSpc4I7HjCnBHCoLKiD85TIaOoy1ptbYI9wZ5c-lSUzxOylAe7TicCNbhQU4-MgSfUYEjpr7I2lf_GODCGxzeiEoLAJr0pFhuy785-ECZ7cpnjgI5oGA48zGCMY6Nc',
  verificationNote: 'Govt ID & DigiLocker Verified',
  escrowAmount: 2550,
  activityTitle: 'City Palace Art & Architecture Walk',
  dateTimeLabel: 'Saturday, Dec 6 • 10:00 AM – 1:00 PM',
  durationLabel: '(3 Hours)',
  venueName: 'Cafe Palladio Courtyard (Pre-Approved Public Zone)',
  clientNote:
    '“Looking forward to learning about the Sheesh Mahal mirror geometry and Rajput fresco techniques! Non-commercial study interest.”',
  status: 'pending',
};

export const INITIAL_USER_SESSION: UserSession = {
  id: 'usr-aarav-demo',
  signedIn: true,
  role: 'customer',
  name: 'Aarav S.',
  phone: '+91 98*** **412',
  email: 'aarav.s@example.in',
  city: 'Jaipur',
  kycStatus: 'KYC Verified',
  planName: 'Sathi Plus',
  enquiriesRemaining: 4,
  enquiriesTotal: 10,
  livenessCompleted: false,
  savedCompanionIds: ['aanya-s'],
};

export const SUPPORT_FAQS = [
  {
    q: 'How do escrow refunds work if a meetup is cancelled?',
    a: 'Funds held in RBI-compliant nodal escrow are automatically refunded to your original payment method within 3–5 business days if cancelled 4+ hours prior to the meetup.',
  },
  {
    q: 'How do I complete DigiLocker KYC verification?',
    a: 'Open Operations Hub → Safety & Verification and link your Aadhaar via DigiLocker or complete the 5-second facial liveness scan. Your verified badge updates immediately.',
  },
  {
    q: 'What happens if someone crosses platonic boundaries?',
    a: 'Use the Discreet Safety Check or SOS button in the Live Meetup Hub, or submit a boundary ticket. We enforce a zero-tolerance policy and permanently ban offenders.',
  },
  {
    q: 'Are private homes or hotel rooms ever permitted?',
    a: 'No. Sathi enforces a strict 100% Public Venues Only protocol. Bookings can only be scheduled at pre-vetted cafes, museums, galleries, and public cultural spaces.',
  },
];
