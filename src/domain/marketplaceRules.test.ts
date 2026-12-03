import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingQuote,
  canTransitionBookingStatus,
  filterAndSortCompanions,
  hasBookingOverlap,
  inferCompanionStyle,
  moderateMessageContent,
  slugifyCompanion,
} from './marketplaceRules';
import {
  ALL_INDIAN_CITIES,
  ALL_INDIAN_LANGUAGES,
  CITY_HUBS,
  CITY_NEIGHBORHOODS,
  INITIAL_COMPANIONS,
} from '../data/sathiData';
import { CITY_CENTER_COORDS } from '../data/geoCoordinates';
import { getPublicVenuesForCity } from '../data/venuesData';
import { matchesLanguagePreference } from '../../shared/indiaCatalog';
import { runUniversalSearch } from '../utils/universalSearch';

test('calculateBookingQuote computes server-authoritative pricing & 18% GST', () => {
  const quote = calculateBookingQuote(850, 2);
  assert.equal(quote.baseFee, 1700);
  assert.equal(quote.platformFee, 150);
  assert.equal(quote.gstFee, 27);
  assert.equal(quote.totalEscrow, 1877);
  assert.equal(quote.currency, 'INR');
});

test('calculateBookingQuote honors dynamic Admin platform fee and GST rate', () => {
  const quote = calculateBookingQuote(1000, 3, 200, 18);
  assert.equal(quote.baseFee, 3000);
  assert.equal(quote.platformFee, 200);
  assert.equal(quote.gstFee, 36);
  assert.equal(quote.totalEscrow, 3236);
});

test('calculateBookingQuote rejects invalid rates or durations', () => {
  assert.throws(() => calculateBookingQuote(100, 2));
  assert.throws(() => calculateBookingQuote(850, 0));
  assert.throws(() => calculateBookingQuote(850, 24));
});

test('canTransitionBookingStatus enforces role permissions and state graph', () => {
  assert.equal(canTransitionBookingStatus('upcoming', 'live', 'customer'), true);
  assert.equal(canTransitionBookingStatus('live', 'past', 'customer'), true);
  assert.equal(canTransitionBookingStatus('past', 'upcoming', 'admin'), false);
  assert.equal(canTransitionBookingStatus('requested', 'declined', 'customer'), false);
  assert.equal(canTransitionBookingStatus('requested', 'declined', 'companion'), true);
});

test('hasBookingOverlap blocks double booking on identical companion slot', () => {
  const existing = [
    {
      companionId: 'aanya-s',
      dateLabel: 'Sat, Dec 06, 2026',
      timeRange: '03:30 PM (+2 hrs)',
      status: 'upcoming' as const,
    },
  ];
  assert.equal(
    hasBookingOverlap(existing, {
      companionId: 'aanya-s',
      dateLabel: 'Sat, Dec 06, 2026',
      startTime: '03:30 PM',
    }),
    true
  );
  assert.equal(
    hasBookingOverlap(existing, {
      companionId: 'aanya-s',
      dateLabel: 'Sun, Dec 07, 2026',
      startTime: '03:30 PM',
    }),
    false
  );
});

test('moderateMessageContent masks phone numbers and prohibited off-app phrases', () => {
  assert.equal(moderateMessageContent('See you at Table 4 near the courtyard').allowed, true);
  assert.equal(moderateMessageContent('Call me on 9829044120').allowed, false);
  assert.equal(moderateMessageContent('Ping me on whatsapp instead').allowed, false);
  assert.equal(moderateMessageContent('Let us meet at a hotel room').allowed, false);
});

test('slugifyCompanion generates clean SEO slugs', () => {
  assert.equal(slugifyCompanion('Aanya S.', 'Jaipur'), 'aanya-s-jaipur');
  assert.equal(slugifyCompanion('Rohan D.', 'Delhi NCR'), 'rohan-d-delhi-ncr');
});

test('filterAndSortCompanions filters unapproved profiles from public results', () => {
  const sample = INITIAL_COMPANIONS.map((c, i) => ({
    ...c,
    slug: slugifyCompanion(c.name, c.city),
    status: i === 0 ? ('approved' as const) : ('pending_review' as const),
    isDemo: true,
  }));
  const publicResults = filterAndSortCompanions(sample, { city: 'Jaipur' });
  assert.equal(publicResults.length, 1);
  assert.equal(publicResults[0].id, sample[0].id);
});

test('inferCompanionStyle and filterAndSortCompanions distinguish Girlfriend & Boyfriend companions accurately', () => {
  assert.equal(inferCompanionStyle(INITIAL_COMPANIONS[0]), 'girlfriend'); // Aanya S.
  assert.equal(inferCompanionStyle(INITIAL_COMPANIONS[1]), 'boyfriend'); // Aarav K.
  assert.equal(
    inferCompanionStyle({
      name: 'Vikramaditya Mehta',
      avatarAlt: 'Verified male companion portrait',
      bio: 'Heritage walks host',
      tagline: 'Jaipur guide',
    }),
    'boyfriend'
  );

  const jaipurGirlfriends = filterAndSortCompanions(INITIAL_COMPANIONS, {
    city: 'Jaipur',
    companionStyle: 'girlfriend',
  });
  const jaipurBoyfriends = filterAndSortCompanions(INITIAL_COMPANIONS, {
    city: 'Jaipur',
    companionStyle: 'boyfriend',
  });

  assert.ok(jaipurGirlfriends.length >= 2);
  assert.ok(jaipurBoyfriends.length >= 2);
  assert.ok(jaipurGirlfriends.every((c) => inferCompanionStyle(c) === 'girlfriend'));
  assert.ok(jaipurBoyfriends.every((c) => inferCompanionStyle(c) === 'boyfriend'));

  const lgbtqHosts = filterAndSortCompanions(INITIAL_COMPANIONS, {
    companionStyle: 'lgbtq',
  });
  assert.ok(lgbtqHosts.length >= 3);
});

test('multi-token companion search and runUniversalSearch work broadly across companions, venues, pages, and FAQs', () => {
  const jaipurCoffee = filterAndSortCompanions(INITIAL_COMPANIONS, {
    searchQuery: 'jaipur heritage',
  });
  assert.ok(jaipurCoffee.length >= 1);

  const mumbaiLesbian = runUniversalSearch('mumbai lesbian', INITIAL_COMPANIONS);
  assert.ok(mumbaiLesbian.companions.some((c) => c.id === 'riya-lgbtq-bom'));
  assert.ok(mumbaiLesbian.totalCount >= 1);

  const refundSearch = runUniversalSearch('refund', INITIAL_COMPANIONS);
  assert.ok(refundSearch.pages.some((p) => p.legalKey === 'cancellation-refund-policy'));
  assert.ok(refundSearch.faqs.length >= 1);

  const cafeSearch = runUniversalSearch('cafe jaipur', INITIAL_COMPANIONS);
  assert.ok(cafeSearch.venues.some((v) => v.city === 'Jaipur'));

  const loginSearch = runUniversalSearch('login', INITIAL_COMPANIONS);
  assert.ok(loginSearch.pages.some((p) => p.authMode === 'login'));
});

test('pan-India cities catalog covers 50 cities with coordinates, neighborhoods, and meetup venues', () => {
  assert.equal(ALL_INDIAN_CITIES.length, 50);
  assert.equal(CITY_HUBS.length, 50);

  for (const city of ALL_INDIAN_CITIES) {
    assert.ok(CITY_CENTER_COORDS[city.id], `Missing map center coordinates for ${city.id}`);
    assert.ok(
      Array.isArray(CITY_NEIGHBORHOODS[city.id]) && CITY_NEIGHBORHOODS[city.id].length >= 1,
      `Missing neighborhoods for ${city.id}`,
    );
    const venues = getPublicVenuesForCity(city.id);
    assert.ok(venues.length >= 1, `Missing public meetup venues for ${city.id}`);
  }
});

test('all Indian languages catalog and partner language preference filter work across dialects and aliases', () => {
  assert.equal(ALL_INDIAN_LANGUAGES.length, 40);
  for (const requiredLang of [
    'Hindi',
    'English',
    'Bengali',
    'Marathi',
    'Telugu',
    'Tamil',
    'Gujarati',
    'Urdu',
    'Kannada',
    'Odia',
    'Malayalam',
    'Punjabi',
    'Assamese',
    'Maithili',
    'Santali',
    'Kashmiri',
    'Nepali',
    'Sindhi',
    'Konkani',
    'Dogri',
    'Manipuri',
    'Sanskrit',
    'Bodo',
  ]) {
    assert.ok(
      ALL_INDIAN_LANGUAGES.some((l) => l.value === requiredLang),
      `Missing Constitutional / major Indian language: ${requiredLang}`,
    );
  }

  assert.equal(matchesLanguagePreference(['English', 'Malayalam'], 'Malayalam'), true);
  assert.equal(matchesLanguagePreference(['English', 'Bengali'], 'Bangla'), true);
  assert.equal(matchesLanguagePreference(['English', 'Odia'], 'Oriya'), true);
  assert.equal(matchesLanguagePreference(['English', 'Manipuri'], 'Meitei'), true);
  assert.equal(matchesLanguagePreference(['English', 'Hindi'], 'Tamil'), false);

  const malayalamMatches = filterAndSortCompanions(INITIAL_COMPANIONS, {
    language: 'Malayalam',
  });
  assert.ok(malayalamMatches.some((c) => c.id === 'meera-v'));

  const gujaratiMatches = filterAndSortCompanions(INITIAL_COMPANIONS, {
    language: 'Gujarati',
  });
  assert.ok(gujaratiMatches.some((c) => c.id === 'kunal-v'));
});
