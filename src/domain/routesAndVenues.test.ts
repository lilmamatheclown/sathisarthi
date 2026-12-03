import test from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_SAFE_VENUES, filterPublicVenues } from '../data/venuesData';
import { buildRoutePath, parseLocationToRoute } from '../utils/seoManager';
import { ALL_INDIAN_CITIES, INITIAL_COMPANIONS } from '../data/sathiData';
import { ACTIVITY_SEO_GUIDES, BLOG_ARTICLES, CITY_SEO_GUIDES } from '../data/cmsContent';
import {
  getCachedUserSession,
  markSignedOut,
  setAuthToken,
  setCachedUserSession,
} from '../api/client';

test('filterPublicVenues filters accurately by city, category, and search query', () => {
  const jaipurOnly = filterPublicVenues(CURATED_SAFE_VENUES, { city: 'Jaipur' });
  assert.ok(jaipurOnly.length >= 3);
  assert.ok(jaipurOnly.every((v) => v.city === 'Jaipur'));

  const cafesInDelhi = filterPublicVenues(CURATED_SAFE_VENUES, {
    city: 'Delhi NCR',
    category: 'Cafes & Bookstores',
  });
  assert.ok(cafesInDelhi.length >= 1);
  assert.ok(cafesInDelhi.every((v) => v.city === 'Delhi NCR' && v.category === 'Cafes & Bookstores'));

  const metroSearch = filterPublicVenues(CURATED_SAFE_VENUES, { query: 'Khan Market' });
  assert.equal(metroSearch.length, 1);
  assert.equal(metroSearch[0].city, 'Delhi NCR');
});

test('buildRoutePath returns canonical paths for about and venues pages', () => {
  assert.equal(buildRoutePath({ route: 'about', city: 'Jaipur' }), '/about');
  assert.equal(buildRoutePath({ route: 'venues', city: 'Jaipur' }), '/venues');
  assert.equal(buildRoutePath({ route: 'explore', city: 'Bengaluru' }), '/companions');
});

test('parseLocationToRoute resolves every application URL, query parameter, and SEO slug accurately', () => {
  const staticUrls: [string, string][] = [
    ['/', 'home'],
    ['/login', 'home'],
    ['/signup', 'home'],
    ['/companions', 'explore'],
    ['/checkout', 'checkout'],
    ['/dashboard', 'operations'],
    ['/notifications', 'operations'],
    ['/dashboard/notifications', 'operations'],
    ['/become-a-companion', 'onboarding'],
    ['/pricing', 'pricing'],
    ['/how-it-works', 'how-it-works'],
    ['/about', 'about'],
    ['/venues', 'venues'],
    ['/lgbtq', 'lgbtq'],
    ['/docs', 'docs'],
    ['/sitemap', 'sitemap'],
    ['/safety', 'safety-support'],
    ['/faq', 'faq'],
    ['/delete-account', 'delete-account'],
    ['/review', 'review'],
    ['/blog', 'blog'],
    ['/privacy', 'legal'],
    ['/terms', 'legal'],
    ['/community-guidelines', 'legal'],
    ['/cancellation-refund-policy', 'legal'],
    ['/refund-policy', 'legal'],
    ['/disclaimer', 'legal'],
    ['/contact', 'legal'],
    ['/companion-terms', 'legal'],
    ['/admin', 'admin'],
    ['/__ops-portal', 'admin'],
  ];

  for (const [url, expectedRoute] of staticUrls) {
    assert.equal(parseLocationToRoute(url, INITIAL_COMPANIONS).route, expectedRoute, `Failed on ${url}`);
    assert.equal(parseLocationToRoute(`${url}/`, INITIAL_COMPANIONS).route, expectedRoute, `Failed on trailing slash ${url}/`);
  }

  assert.equal(parseLocationToRoute('/notifications', INITIAL_COMPANIONS).opsTab, 'notifications');
  assert.equal(
    parseLocationToRoute('/companions?q=coffee', INITIAL_COMPANIONS).searchQuery,
    'coffee'
  );

  for (const g of CITY_SEO_GUIDES) {
    const parsed = parseLocationToRoute(`/cities/${g.slug}`, INITIAL_COMPANIONS);
    assert.equal(parsed.route, 'city');
    assert.equal(parsed.city, g.city);
  }

  for (const act of ACTIVITY_SEO_GUIDES) {
    const parsed = parseLocationToRoute(`/activities/${act.slug}`, INITIAL_COMPANIONS);
    assert.equal(parsed.route, 'activity');
    assert.equal(parsed.activitySlug, act.slug);
  }

  for (const b of BLOG_ARTICLES) {
    const parsed = parseLocationToRoute(`/blog/${b.slug}`, INITIAL_COMPANIONS);
    assert.equal(parsed.route, 'blog');
    assert.equal(parsed.blogSlug, b.slug);
  }

  for (const c of INITIAL_COMPANIONS) {
    const parsed = parseLocationToRoute(`/companions/${c.slug}`, INITIAL_COMPANIONS);
    assert.equal(parsed.route, 'profile');
    assert.equal(parsed.companionSlug, c.slug);
  }

  for (const cityMeta of ALL_INDIAN_CITIES) {
    const slug = cityMeta.id.toLowerCase().replace(/\s+/g, '-');
    const parsed = parseLocationToRoute(`/cities/${slug}`, INITIAL_COMPANIONS);
    assert.equal(parsed.route, 'city');
    assert.equal(parsed.city, cityMeta.id);
  }
});

test('instant session display cache restores signed-in snapshot without exposing bearer token and clears on logout', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const storeMap = new Map<string, string>();
  (globalThis as { window?: unknown }).window = {
    location: { protocol: 'https:', hostname: 'sathisarthi.vercel.app', port: '' },
    localStorage: {
      getItem: (k: string) => storeMap.get(k) ?? null,
      setItem: (k: string, v: string) => storeMap.set(k, v),
      removeItem: (k: string) => storeMap.delete(k),
    },
  };

  try {
    setAuthToken('jwt-secret-token');
    setCachedUserSession({
      signedIn: true,
      id: 'usr_123',
      name: 'Riya Kapoor',
      email: 'riya@example.com',
      phone: '+91 98290 11111',
      city: 'Jaipur',
      avatar: '/assets/images/user_avatar_portrait.jpg',
      role: 'customer',
      kycStatus: 'KYC Verified',
      livenessCompleted: true,
      planName: 'Basic Verified',
      enquiriesRemaining: 3,
      enquiriesTotal: 3,
      savedCompanionIds: ['aanya-s'],
      token: 'jwt-secret-token',
    });

    const cached = getCachedUserSession();
    assert.ok(cached);
    assert.equal(cached?.signedIn, true);
    assert.equal(cached?.id, 'usr_123');
    assert.equal(cached?.name, 'Riya Kapoor');
    assert.equal(cached?.token, undefined);
    assert.ok(!storeMap.get('sathi_session_cache_v1')?.includes('jwt-secret-token'));

    markSignedOut();
    assert.equal(getCachedUserSession(), undefined);
    assert.equal(storeMap.has('sathi_session_cache_v1'), false);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});
