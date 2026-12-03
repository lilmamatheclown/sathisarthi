import test from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_SAFE_VENUES, filterPublicVenues } from '../data/venuesData';
import { buildRoutePath, parseLocationToRoute } from '../utils/seoManager';
import { INITIAL_COMPANIONS } from '../data/sathiData';
import { ACTIVITY_SEO_GUIDES, BLOG_ARTICLES, CITY_SEO_GUIDES } from '../data/cmsContent';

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
});
