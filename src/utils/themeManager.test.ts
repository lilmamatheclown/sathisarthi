import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextThemePreference,
  normalizeThemePreference,
  resolveIsDark,
} from './themeManager';

test('normalizeThemePreference defaults invalid values safely to system', () => {
  assert.equal(normalizeThemePreference(null), 'system');
  assert.equal(normalizeThemePreference(undefined), 'system');
  assert.equal(normalizeThemePreference('neon-blue'), 'system');
  assert.equal(normalizeThemePreference('dark'), 'dark');
  assert.equal(normalizeThemePreference('light'), 'light');
  assert.equal(normalizeThemePreference('system'), 'system');
});

test('resolveIsDark handles explicit light, dark, and system fallback cleanly', () => {
  assert.equal(resolveIsDark('light', true), false);
  assert.equal(resolveIsDark('light', false), false);
  assert.equal(resolveIsDark('dark', false), true);
  assert.equal(resolveIsDark('dark', true), true);
  assert.equal(resolveIsDark('system', true), true);
  assert.equal(resolveIsDark('system', false), false);
});

test('getNextThemePreference deterministically toggles current theme polarity', () => {
  assert.equal(getNextThemePreference(false), 'dark');
  assert.equal(getNextThemePreference(true), 'light');
});
