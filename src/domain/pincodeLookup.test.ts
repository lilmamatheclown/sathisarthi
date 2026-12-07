import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HANGOUT_SERVICES_CATALOG,
  HOST_SUCCESS_STORIES,
  resolveIndianPincode,
  SERVICE_RATE_BENCHMARKS,
} from './pincodeLookup.ts';

test('HANGOUT_SERVICES_CATALOG exposes 10 distinct strictly-platonic services with INR ranges', () => {
  assert.equal(HANGOUT_SERVICES_CATALOG.length, 10);
  const ids = new Set(HANGOUT_SERVICES_CATALOG.map((s) => s.id));
  assert.equal(ids.size, 10);

  for (const svc of HANGOUT_SERVICES_CATALOG) {
    assert.ok(svc.title.length > 3);
    assert.ok(svc.hinglish.length > 10);
    assert.ok(svc.rateRangeInr.includes('₹'));
    assert.ok(svc.durationLabel.includes('hr'));
    assert.ok(svc.icon.length > 0);
  }
});

test('SERVICE_RATE_BENCHMARKS and HOST_SUCCESS_STORIES cover realistic INR benchmarks', () => {
  assert.equal(SERVICE_RATE_BENCHMARKS.length, 4);
  assert.equal(HOST_SUCCESS_STORIES.length, 4);
  for (const b of SERVICE_RATE_BENCHMARKS) {
    assert.ok(b.presetRate >= 500 && b.presetRate <= 2500);
  }
});

test('resolveIndianPincode maps all 6 live Yaarova metro hubs accurately', () => {
  const checks: [string, string][] = [
    ['302001', 'Jaipur'],
    ['110001', 'Delhi NCR'],
    ['560001', 'Bengaluru'],
    ['400001', 'Mumbai'],
    ['411001', 'Pune'],
    ['380001', 'Ahmedabad'],
  ];

  for (const [pin, expectedHub] of checks) {
    const res = resolveIndianPincode(pin);
    assert.equal(res.valid, true);
    assert.equal(res.status, 'live-hub');
    assert.equal(res.nearestHub, expectedHub);
    assert.ok(res.estimatedHosts > 10);
  }
});

test('resolveIndianPincode resolves Tier-2 hubs and general 6-digit Indian PIN zones cleanly', () => {
  const hyd = resolveIndianPincode('500001');
  assert.equal(hyd.valid, true);
  assert.equal(hyd.status, 'regional-hub');
  assert.equal(hyd.nearestHub, 'Bengaluru');
  assert.match(hyd.districtLabel, /Hyderabad/);

  const goa = resolveIndianPincode('403001');
  assert.equal(goa.valid, true);
  assert.equal(goa.nearestHub, 'Mumbai');
  assert.match(goa.districtLabel, /Goa/);

  const fallback = resolveIndianPincode('625001'); // Madurai (not explicit 3-digit prefix, zone 6)
  assert.equal(fallback.valid, true);
  assert.equal(fallback.status, 'regional-hub');
  assert.equal(fallback.nearestHub, 'Bengaluru');
});

test('resolveIndianPincode rejects invalid, short, or out-of-range PINs', () => {
  for (const badPin of ['', '12345', '000001', '999999', '30200A', '1234567']) {
    const res = resolveIndianPincode(badPin);
    assert.equal(res.valid, false);
    assert.equal(res.status, 'invalid');
    assert.ok(res.error);
  }
});
