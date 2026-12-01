import test from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_SAFE_VENUES, filterPublicVenues } from '../data/venuesData';
import { buildRoutePath } from '../utils/seoManager';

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
