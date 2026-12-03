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
import { INITIAL_COMPANIONS } from '../data/sathiData';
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
