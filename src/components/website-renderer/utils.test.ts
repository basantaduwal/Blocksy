import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatSectionTypeLabel,
  getContrastTextColor,
  getRadiusValue,
  isSafeWebsiteHref,
  resolveFontFamily,
  sanitizeWebsiteHref,
} from './utils';

test('isSafeWebsiteHref allows safe schemes and blocks dangerous URLs', () => {
  assert.equal(isSafeWebsiteHref('#pricing'), true);
  assert.equal(isSafeWebsiteHref('/about'), true);
  assert.equal(isSafeWebsiteHref('https://example.com'), true);
  assert.equal(isSafeWebsiteHref('mailto:hi@example.com'), true);

  assert.equal(isSafeWebsiteHref('javascript:alert(1)'), false);
  assert.equal(isSafeWebsiteHref('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeWebsiteHref('//evil.example.com'), false);
  assert.equal(isSafeWebsiteHref(''), false);

  assert.equal(sanitizeWebsiteHref('javascript:alert(1)'), '#');
  assert.equal(sanitizeWebsiteHref('#about'), '#about');
});

test('getContrastTextColor returns dark ink on light backgrounds and white on dark', () => {
  assert.equal(getContrastTextColor('#FFFFFF'), '#111111');
  assert.equal(getContrastTextColor('#FAF6F0'), '#111111');
  assert.equal(getContrastTextColor('#FFE66D'), '#111111');

  assert.equal(getContrastTextColor('#171717'), '#FFFFFF');
  assert.equal(getContrastTextColor('#1E1A16'), '#FFFFFF');
  assert.equal(getContrastTextColor('#8B4513'), '#FFFFFF');
});

test('getRadiusValue and resolveFontFamily handle presets and strip unsafe chars', () => {
  assert.equal(getRadiusValue('none'), '0px');
  assert.equal(getRadiusValue('small'), '4px');
  assert.equal(getRadiusValue('medium'), '10px');
  assert.equal(getRadiusValue('large'), '20px');

  assert.equal(resolveFontFamily('Georgia', 'serif'), '"Georgia", serif');
  assert.equal(resolveFontFamily('DM Sans"; evil', 'sans-serif'), '"DM Sans evil", sans-serif');
  assert.equal(resolveFontFamily('', 'sans-serif'), 'sans-serif');
});

test('formatSectionTypeLabel maps known section types', () => {
  assert.equal(formatSectionTypeLabel('navbar'), 'Navigation');
  assert.equal(formatSectionTypeLabel('cta'), 'Call to Action');
  assert.equal(formatSectionTypeLabel('faq'), 'FAQ');
});
