import { CityHub, Companion } from '../types/sathi';
import { CURATED_SAFE_VENUES, CuratedSafeVenue } from './venuesData';

export interface GeoPoint {
  lat: number;
  lng: number;
  label?: string;
}

export const CITY_CENTER_COORDS: Record<CityHub, { lat: number; lng: number; zoom: number; transitHub: string }> = {
  Jaipur: {
    lat: 26.9045,
    lng: 75.8068,
    zoom: 13,
    transitHub: 'Badi Chaupar / Civil Lines Metro Corridor',
  },
  'Delhi NCR': {
    lat: 28.5921,
    lng: 77.2248,
    zoom: 12,
    transitHub: 'Khan Market / India Habitat Metro Zone',
  },
  Bengaluru: {
    lat: 12.9746,
    lng: 77.6112,
    zoom: 13,
    transitHub: 'Cubbon Park / Indiranagar Purple Line',
  },
  Mumbai: {
    lat: 19.0176,
    lng: 72.8384,
    zoom: 12,
    transitHub: 'Kala Ghoda Fort · Bandra · Juhu Promenade',
  },
  Pune: {
    lat: 18.5326,
    lng: 73.8768,
    zoom: 13,
    transitHub: 'Koregaon Park & Deccan Gymkhana Metro',
  },
  Ahmedabad: {
    lat: 23.0338,
    lng: 72.5562,
    zoom: 13,
    transitHub: 'CEPT University & Sabarmati Riverfront',
  },
};

export const NEIGHBORHOOD_COORDS: Record<string, GeoPoint> = {
  // Jaipur
  'c-scheme': { lat: 26.9022, lng: 75.8045, label: 'C-Scheme & Ashok Nagar' },
  'civil-lines': { lat: 26.9067, lng: 75.7832, label: 'Civil Lines & MI Road' },
  'malviya-nagar': { lat: 26.8549, lng: 75.8154, label: 'Malviya Nagar & JLN Marg' },
  'old-city': { lat: 26.9239, lng: 75.8267, label: 'Walled Old City (Bazaars)' },
  // Delhi NCR
  'hauz-khas': { lat: 28.5535, lng: 77.1945, label: 'Hauz Khas & Lodhi Colony' },
  connaught: { lat: 28.6315, lng: 77.2167, label: 'Connaught Place & Mandi House' },
  'khan-market': { lat: 28.6001, lng: 77.227, label: 'Khan Market & India Habitat' },
  gurugram: { lat: 28.4949, lng: 77.0895, label: 'CyberHub & Galleria DLF' },
  // Bengaluru
  indiranagar: { lat: 12.9784, lng: 77.6408, label: 'Indiranagar 100ft Rd' },
  koramangala: { lat: 12.9352, lng: 77.6245, label: 'Koramangala 4th Block' },
  'church-street': { lat: 12.9756, lng: 77.6042, label: 'Church Street & Cubbon Park' },
  jayanagar: { lat: 12.9308, lng: 77.5838, label: 'Jayanagar & Basavanagudi' },
  // Mumbai
  bandra: { lat: 19.0596, lng: 72.8295, label: 'Bandra West & Pali Hill' },
  fort: { lat: 18.9281, lng: 72.8321, label: 'Fort & Kala Ghoda' },
  bkc: { lat: 19.0653, lng: 72.8685, label: 'BKC Cultural Plaza' },
  juhu: { lat: 19.0988, lng: 72.8264, label: 'Juhu & Versova' },
  // Pune
  koregaon: { lat: 18.5362, lng: 73.894, label: 'Koregaon Park & Kalyani Nagar' },
  deccan: { lat: 18.5158, lng: 73.8415, label: 'Deccan Gymkhana & FC Road' },
  baner: { lat: 18.559, lng: 73.7868, label: 'Baner High Street' },
  // Ahmedabad
  navrangpura: { lat: 23.037, lng: 72.5504, label: 'Navrangpura & CEPT Campus' },
  'sindhu-bhavan': { lat: 23.0398, lng: 72.5056, label: 'Sindhu Bhavan Road' },
  'old-pols': { lat: 23.0258, lng: 72.5873, label: 'Heritage Pols & Sabarmati' },
};

export const VENUE_COORDS_BY_ID: Record<string, GeoPoint> = {
  'ven-jpr-palladio': { lat: 26.9021, lng: 75.8087 },
  'cafe-palladio': { lat: 26.9021, lng: 75.8087 },
  'ven-jpr-jkk': { lat: 26.8768, lng: 75.8091 },
  'jkk-coffee': { lat: 26.8768, lng: 75.8091 },
  'stepwell-cafe': { lat: 26.9855, lng: 75.8513 },
  'ven-jpr-johari': { lat: 26.9218, lng: 75.8245 },
  'ven-jpr-rambagh': { lat: 26.8982, lng: 75.8082 },
  'ven-del-khan': { lat: 28.6001, lng: 77.227 },
  'ven-del-ihc': { lat: 28.5897, lng: 77.2251 },
  'ven-del-select': { lat: 28.5285, lng: 77.219 },
  'ven-blr-blossoms': { lat: 12.9749, lng: 77.6032 },
  'ven-blr-map': { lat: 12.9758, lng: 77.5994 },
  'ven-blr-indiranagar': { lat: 12.9784, lng: 77.6408 },
  'ven-mum-kalaghoda': { lat: 18.9277, lng: 72.8323 },
  'ven-mum-prithvi': { lat: 19.1061, lng: 72.8256 },
  'ven-mum-phoenix': { lat: 18.9949, lng: 72.8249 },
  'ven-pun-kp': { lat: 18.5364, lng: 73.8936 },
  'ven-pun-pavillion': { lat: 18.5342, lng: 73.8299 },
  'ven-ahm-cept': { lat: 23.0376, lng: 72.5499 },
  'ven-ahm-sabarmati': { lat: 23.0148, lng: 72.5736 },
};

const EXTRA_VENUE_NAME_COORDS: Record<string, GeoPoint> = {
  'caffé palladio': { lat: 26.9021, lng: 75.8087 },
  'cafe palladio': { lat: 26.9021, lng: 75.8087 },
  'the stepwell cafe': { lat: 26.9855, lng: 75.8513 },
  'jawahar kala kendra': { lat: 26.8768, lng: 75.8091 },
  'indian coffee house (jkk)': { lat: 26.8768, lng: 75.8091 },
  'gulab ji chai': { lat: 26.9154, lng: 75.7983 },
  'albert hall': { lat: 26.9116, lng: 75.8195 },
  'hawa mahal': { lat: 26.9239, lng: 75.8267 },
  'narain niwas': { lat: 26.9016, lng: 75.8092 },
  'bapu bazaar': { lat: 26.9182, lng: 75.8224 },
  'rambagh': { lat: 26.8982, lng: 75.8082 },
  'curious life coffee': { lat: 26.9056, lng: 75.8029 },
  'raj mandir cinema': { lat: 26.9156, lng: 75.8102 },
  'wtp common lounge': { lat: 26.853, lng: 75.8047 },
  'triveni tea terrace': { lat: 28.6289, lng: 77.2323 },
  'india habitat centre': { lat: 28.5897, lng: 77.2251 },
  'khan market': { lat: 28.6001, lng: 77.227 },
  'map museum cafe': { lat: 12.9758, lng: 77.5994 },
  'third wave': { lat: 12.9749, lng: 77.6032 },
  'kala ghoda': { lat: 18.9277, lng: 72.8323 },
  'jehangir art gallery': { lat: 18.9275, lng: 72.8318 },
  'horniman circle': { lat: 18.9318, lng: 72.8339 },
  'sabarmati riverfront': { lat: 23.0148, lng: 72.5736 },
  'cept campus': { lat: 23.0376, lng: 72.5499 },
};

/** Parses "26.9021° N, 75.8087° E" or numeric coordinates into lat/lng */
export function parseCoordinatesString(raw?: string): GeoPoint | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  const nums = s.match(/[-+]?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) return null;
  let lat = Number(nums[0]);
  let lng = Number(nums[1]);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  if (/\bS\b/i.test(s)) lat = -Math.abs(lat);
  if (/\bW\b/i.test(s)) lng = -Math.abs(lng);
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

function hashOffset(seed: string): { dLat: number; dLng: number } {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const angle = ((h >>> 0) % 360) * (Math.PI / 180);
  const distDeg = 0.0028 + (((h >>> 8) % 100) / 100) * 0.0042;
  return {
    dLat: Math.sin(angle) * distDeg,
    dLng: Math.cos(angle) * distDeg,
  };
}

/**
 * Returns privacy-safe coarse neighborhood coordinates for a companion
 * (always within public metro/commercial districts — never private addresses).
 */
export function getCompanionMapCoords(comp: Companion): GeoPoint {
  const base =
    NEIGHBORHOOD_COORDS[comp.neighborhoodKey] ||
    CITY_CENTER_COORDS[comp.city] ||
    CITY_CENTER_COORDS.Jaipur;
  const offset = hashOffset(comp.id || comp.slug || comp.name);
  return {
    lat: Number((base.lat + offset.dLat).toFixed(5)),
    lng: Number((base.lng + offset.dLng).toFixed(5)),
    label: comp.neighborhood,
  };
}

/** Resolves coordinates for any CuratedSafeVenue or named public meetup spot */
export function resolveVenueCoords(
  venue: Pick<CuratedSafeVenue, 'id' | 'name' | 'city'> & { coordinates?: string }
): GeoPoint {
  const parsed = parseCoordinatesString(venue.coordinates);
  if (parsed) return parsed;
  if (VENUE_COORDS_BY_ID[venue.id]) return VENUE_COORDS_BY_ID[venue.id];
  const lower = venue.name.toLowerCase();
  for (const [k, pt] of Object.entries(EXTRA_VENUE_NAME_COORDS)) {
    if (lower.includes(k)) return pt;
  }
  const cityCenter = CITY_CENTER_COORDS[venue.city] || CITY_CENTER_COORDS.Jaipur;
  const offset = hashOffset(venue.id || venue.name);
  return {
    lat: Number((cityCenter.lat + offset.dLat).toFixed(5)),
    lng: Number((cityCenter.lng + offset.dLng).toFixed(5)),
  };
}

export function getVenueMapEntries(cityFilter: CityHub | 'All'): (CuratedSafeVenue & GeoPoint)[] {
  return CURATED_SAFE_VENUES.filter(
    (v) => cityFilter === 'All' || v.city === cityFilter
  ).map((v) => ({
    ...v,
    ...resolveVenueCoords(v),
  }));
}

/** Accurate Haversine distance in kilometers */
export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const c =
    sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinLng *
      sinLng;
  return 2 * R * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c));
}

export function formatDistanceAndEta(distanceKm: number): {
  distanceLabel: string;
  etaLabel: string;
} {
  const distanceLabel =
    distanceKm < 1
      ? `${Math.max(50, Math.round(distanceKm * 1000))} m`
      : `${distanceKm.toFixed(1)} km`;
  if (distanceKm <= 1.2) {
    const mins = Math.max(2, Math.round((distanceKm / 4.5) * 60));
    return { distanceLabel, etaLabel: `${mins} min walk` };
  }
  const driveMins = Math.max(5, Math.round((distanceKm / 22) * 60));
  return { distanceLabel, etaLabel: `~${driveMins} min metro/cab` };
}

export function buildDirectionsUrl(
  dest: GeoPoint,
  label: string,
  origin?: GeoPoint | null,
  preferred: 'google' | 'osm' = 'google'
): string {
  if (preferred === 'osm') {
    const route = origin
      ? `${origin.lat},${origin.lng};${dest.lat},${dest.lng}`
      : `;${dest.lat},${dest.lng}`;
    return `https://www.openstreetmap.org/directions?route=${encodeURIComponent(route)}`;
  }
  const params = new URLSearchParams({
    api: '1',
    destination: `${dest.lat},${dest.lng}`,
  });
  if (origin) {
    params.set('origin', `${origin.lat},${origin.lng}`);
  }
  if (label) {
    params.set('destination_place_id', '');
    params.delete('destination_place_id');
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
