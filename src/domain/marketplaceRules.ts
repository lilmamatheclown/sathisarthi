import { matchesLanguagePreference } from '../../shared/indiaCatalog';
import {
  BookingRecord,
  BookingStatus,
  CityHub,
  Companion,
  UserRole,
} from '../types/sathi';

export interface BookingQuote {
  hourlyRate: number;
  durationHours: number;
  baseFee: number;
  platformFee: number;
  gstFee: number;
  totalEscrow: number;
  currency: 'INR';
}

export function calculateBookingQuote(
  hourlyRate: number,
  durationHours: number,
  platformFeeInr = 150,
  gstPercent = 18
): BookingQuote {
  const safeRate = Math.round(Number(hourlyRate));
  const safeHours = Number(durationHours);

  if (!Number.isFinite(safeRate) || safeRate < 500 || safeRate > 5000) {
    throw new Error('Hourly rate must be between ₹500 and ₹5,000.');
  }
  if (!Number.isFinite(safeHours) || safeHours < 1 || safeHours > 12) {
    throw new Error('Booking duration must be between 1 and 12 hours.');
  }

  const baseFee = Math.round(safeRate * safeHours);
  const platformFee = Math.max(0, Math.round(Number(platformFeeInr) || 0));
  const safeGstPct = Math.max(0, Math.min(28, Number(gstPercent) || 0));
  const gstFee = Math.round(platformFee * (safeGstPct / 100));
  const totalEscrow = baseFee + platformFee + gstFee;

  return {
    hourlyRate: safeRate,
    durationHours: safeHours,
    baseFee,
    platformFee,
    gstFee,
    totalEscrow,
    currency: 'INR',
  };
}

export function slugifyCompanion(name: string, city: string): string {
  const raw = `${name}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return raw || `companion-${Date.now()}`;
}

export function canTransitionBookingStatus(
  current: BookingStatus,
  next: BookingStatus,
  actorRole: UserRole
): boolean {
  if (current === next) return false;

  const transitions: Record<BookingStatus, BookingStatus[]> = {
    requested: ['upcoming', 'declined', 'cancelled'],
    upcoming: ['live', 'cancelled', 'past'],
    live: ['past', 'cancelled'],
    past: [],
    cancelled: [],
    declined: [],
  };

  if (!transitions[current]?.includes(next)) {
    return false;
  }

  if (next === 'declined') {
    return actorRole === 'companion' || actorRole === 'admin';
  }
  if (next === 'live') {
    return actorRole === 'customer' || actorRole === 'companion' || actorRole === 'admin';
  }
  return true;
}

export function hasBookingOverlap(
  existingBookings: Pick<BookingRecord, 'companionId' | 'dateLabel' | 'timeRange' | 'status'>[],
  candidate: { companionId: string; dateLabel: string; startTime: string }
): boolean {
  const activeStatuses = new Set<BookingStatus>(['requested', 'upcoming', 'live']);
  const normDate = candidate.dateLabel.trim().toLowerCase();
  const normTime = candidate.startTime.trim().toLowerCase();

  return existingBookings.some((b) => {
    if (b.companionId !== candidate.companionId) return false;
    if (!activeStatuses.has(b.status)) return false;
    return (
      b.dateLabel.trim().toLowerCase() === normDate &&
      b.timeRange.trim().toLowerCase().startsWith(normTime)
    );
  });
}

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
}

export function moderateMessageContent(text: string): ModerationResult {
  const cleaned = text.trim();
  if (!cleaned) {
    return { allowed: false, reason: 'Message cannot be empty.' };
  }
  if (cleaned.length > 600) {
    return { allowed: false, reason: 'Message exceeds 600 character limit.' };
  }

  const phonePattern = /(\+91[\s-]?)?[6-9]\d{9}|\d{5}\s?\d{5}/;
  const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/i;
  const offPlatformPattern =
    /\b(whatsapp|telegram|signal|snapchat|cash|paytm me directly|gpay me directly|hotel room|oyo|my place|private flat|bedroom|massage)\b/i;

  if (phonePattern.test(cleaned) || emailPattern.test(cleaned)) {
    return {
      allowed: false,
      reason:
        'Safety Moderation Guard: Phone numbers and private email addresses are masked in chat.',
    };
  }
  if (offPlatformPattern.test(cleaned)) {
    return {
      allowed: false,
      reason:
        'Safety Moderation Guard: Off-app handles, direct cash requests, and private locations violate Yaarova Platonic Code.',
    };
  }

  return { allowed: true };
}

export type CompanionStylePreference = 'all' | 'girlfriend' | 'boyfriend' | 'lgbtq';

export function isLgbtqCompanion(
  companion: Partial<
    Pick<
      Companion,
      'tagline' | 'bio' | 'extendedBio' | 'interests' | 'activities' | 'communityTags'
    >
  >
): boolean {
  if (Array.isArray(companion.communityTags) && companion.communityTags.length > 0) {
    return true;
  }
  const blob = [
    companion.tagline || '',
    companion.bio || '',
    companion.extendedBio || '',
    ...(companion.interests || []),
    ...(companion.activities || []),
  ]
    .join(' ')
    .toLowerCase();
  return /\b(lgbtq|lgbtq\+|gay|lesbian|queer|pride|non-binary|nonbinary|rainbow|trans-friendly)\b/.test(
    blob
  );
}

const FEMALE_NAME_HINTS = new Set([
  'aanya',
  'ananya',
  'pooja',
  'meera',
  'priya',
  'neha',
  'kavya',
  'riya',
  'sanya',
  'diya',
  'isha',
  'nandini',
  'shreya',
  'aditi',
  'tara',
  'zoya',
  'sneha',
  'kriti',
  'divya',
  'simran',
  'anjali',
  'khushi',
  'nisha',
  'sakshi',
  'tanvi',
  'radhika',
]);

const MALE_NAME_HINTS = new Set([
  'aarav',
  'kabir',
  'vikram',
  'vikramaditya',
  'rohan',
  'arjun',
  'dev',
  'siddharth',
  'karan',
  'aditya',
  'rahul',
  'varun',
  'nikhil',
  'ishaan',
  'pranav',
  'vivaan',
  'reyansh',
  'harsh',
  'manav',
  'kunal',
  'rohit',
  'amit',
  'raj',
  'aryan',
]);

export function inferCompanionStyle(
  companion: Pick<Companion, 'name' | 'avatarAlt' | 'bio' | 'tagline'>
): 'girlfriend' | 'boyfriend' {
  const altAndBio = `${companion.avatarAlt || ''} ${companion.tagline || ''} ${companion.bio || ''}`.toLowerCase();

  if (/\b(female|woman|girl|girlfriend|sister|she\/her)\b/.test(altAndBio)) {
    return 'girlfriend';
  }
  if (/\b(male|man|boy|boyfriend|gentleman|he\/him)\b/.test(altAndBio)) {
    return 'boyfriend';
  }

  const firstToken = (companion.name || '')
    .trim()
    .toLowerCase()
    .split(/[\s.]+/)[0];

  if (FEMALE_NAME_HINTS.has(firstToken)) return 'girlfriend';
  if (MALE_NAME_HINTS.has(firstToken)) return 'boyfriend';

  if (/(a|i|ee|ya)$/.test(firstToken) && !['aditya', 'arya', 'surya'].includes(firstToken)) {
    return 'girlfriend';
  }
  return 'boyfriend';
}

export interface CompanionFilterParams {
  city?: CityHub | 'All';
  neighborhoodKeys?: string[];
  activity?: string;
  companionStyle?: CompanionStylePreference;
  minVettingTier?: number;
  maxHourlyRate?: number;
  availableTodayOnly?: boolean;
  weekendOnly?: boolean;
  language?: string;
  searchQuery?: string;
  sortBy?: 'recommended' | 'rating' | 'rate-low' | 'rate-high';
  includeUnapproved?: boolean;
}

export function filterAndSortCompanions(
  companions: Companion[],
  params: CompanionFilterParams
): Companion[] {
  const q = (params.searchQuery || '').trim().toLowerCase();

  const filtered = companions.filter((c) => {
    if (!params.includeUnapproved && c.status !== 'approved') {
      return false;
    }

    if (params.companionStyle && params.companionStyle !== 'all') {
      if (params.companionStyle === 'lgbtq') {
        if (!isLgbtqCompanion(c)) return false;
      } else if (inferCompanionStyle(c) !== params.companionStyle) {
        return false;
      }
    }

    if (params.city && params.city !== 'All') {
      const cityMatches =
        c.city === params.city || (q.length > 0 && c.city.toLowerCase().includes(q));
      if (!cityMatches && q.length === 0) return false;
    }

    if (params.neighborhoodKeys && params.neighborhoodKeys.length > 0) {
      if (!params.neighborhoodKeys.includes(c.neighborhoodKey)) return false;
    }

    if (params.activity && params.activity !== 'All') {
      const actLower = params.activity.toLowerCase();
      const hasCat = c.activityCategories.some((cat) => cat.toLowerCase() === actLower);
      const hasAct = c.activities.some((a) => a.toLowerCase().includes(actLower));
      if (!hasCat && !hasAct) return false;
    }

    if (params.minVettingTier && c.vettingTier < params.minVettingTier) {
      return false;
    }

    if (params.maxHourlyRate && c.hourlyRate > params.maxHourlyRate) {
      return false;
    }

    if (params.availableTodayOnly && !c.availableToday) return false;
    if (params.weekendOnly && !c.weekendOnly) return false;

    if (params.language && params.language !== 'All') {
      if (!matchesLanguagePreference(c.languages, params.language)) return false;
    }

    if (q.length > 0) {
      const style = inferCompanionStyle(c);
      const styleAliases =
        style === 'girlfriend'
          ? 'girlfriend female girl gf woman'
          : 'boyfriend male boy bf man';
      const communityAliases = isLgbtqCompanion(c)
        ? 'lgbtq lgbt pride rainbow queer inclusive'
        : '';
      const haystack = [
        c.name,
        c.tagline,
        c.city,
        c.neighborhood,
        c.bio,
        c.extendedBio || '',
        styleAliases,
        communityAliases,
        ...c.activities,
        ...c.interests,
        ...(c.communityTags || []),
        ...c.languages,
      ]
        .join(' ')
        .toLowerCase();

      const tokens = q.split(/\s+/).filter(Boolean);
      const allMatched = tokens.every((tok) => haystack.includes(tok));
      if (!allMatched) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (params.sortBy === 'rating') {
    sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  } else if (params.sortBy === 'rate-low') {
    sorted.sort((a, b) => a.hourlyRate - b.hourlyRate || b.rating - a.rating);
  } else if (params.sortBy === 'rate-high') {
    sorted.sort((a, b) => b.hourlyRate - a.hourlyRate || b.rating - a.rating);
  } else {
    sorted.sort(
      (a, b) =>
        b.vettingTier - a.vettingTier ||
        b.rating - a.rating ||
        a.id.localeCompare(b.id)
    );
  }

  return sorted;
}
