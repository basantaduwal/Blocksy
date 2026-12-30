import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWebsiteEditSystemPrompt,
  buildWebsiteGenerationSystemPrompt,
  buildWebsiteGenerationUserPrompt,
  buildWebsiteRepairPrompt,
  extractJsonPayload,
  getStylePreset,
  summarizeWebsiteDiff,
  summarizeWebsiteResult,
  WEBSITE_RESPONSE_JSON_SCHEMA,
} from './schema';
import { SAMPLE_PREVIEW_WEBSITE } from './sample-schema';
import { validateWebsitePayload } from '../validations/website';

test('extractJsonPayload handles raw JSON, markdown fences, and wrapped prose', () => {
  assert.equal(extractJsonPayload('{"a":1}'), '{"a":1}');
  assert.equal(extractJsonPayload('```json\n{"a":1}\n```'), '{"a":1}');
  assert.equal(extractJsonPayload('Here is your site:\n{"a":1}\nEnjoy!'), '{"a":1}');
});

test('getStylePreset resolves valid presets and returns undefined for unknown', () => {
  assert.equal(getStylePreset('editorial')?.label, 'Editorial');
  assert.equal(getStylePreset('nonexistent'), undefined);
  assert.equal(getStylePreset(undefined), undefined);
});

test('prompt builders include brief, style guidance, and repair errors', () => {
  const sys = buildWebsiteGenerationSystemPrompt();
  assert.match(sys, /STRICT JSON/);
  assert.match(sys, /schemaVersion/);

  const user = buildWebsiteGenerationUserPrompt('Create a bakery site.', 'minimal');
  assert.match(user, /Create a bakery site\./);
  assert.match(user, /Minimal/);

  const repair = buildWebsiteRepairPrompt('Bakery', '{"bad":true}', ['sections: required']);
  assert.match(repair, /sections: required/);
  assert.match(repair, /Bakery/);
});

test('WEBSITE_RESPONSE_JSON_SCHEMA uses lowercase object schema with required root keys', () => {
  assert.equal(WEBSITE_RESPONSE_JSON_SCHEMA.type, 'object');
  assert.deepEqual([...WEBSITE_RESPONSE_JSON_SCHEMA.required], [
    'schemaVersion',
    'site',
    'theme',
    'sections',
  ]);
  assert.equal(WEBSITE_RESPONSE_JSON_SCHEMA.properties.site.type, 'object');
  assert.equal(WEBSITE_RESPONSE_JSON_SCHEMA.properties.sections.type, 'array');
});

test('SAMPLE_PREVIEW_WEBSITE strictly passes Zod websiteSchema validation', () => {
  const result = validateWebsitePayload(JSON.stringify(SAMPLE_PREVIEW_WEBSITE));
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.site.name, 'Northwind Roasters');
    assert.ok(result.data.sections.length >= 6);
  }
});

test('summarizeWebsiteResult formats human-readable confirmation', () => {
  assert.equal(
    summarizeWebsiteResult('Northwind', 8, 'editorial'),
    'Generated Northwind (editorial) with 8 sections.'
  );
});

test('buildWebsiteEditSystemPrompt includes preservation rule and allowed enums', () => {
  const sys = buildWebsiteEditSystemPrompt();
  assert.match(sys, /Preserve every section/i);
  assert.match(sys, /"minimal"/);
  assert.match(sys, /"pricing"/);
});

test('summarizeWebsiteDiff accurately describes theme, section updates, additions, and no-ops', () => {
  assert.equal(
    summarizeWebsiteDiff(SAMPLE_PREVIEW_WEBSITE, SAMPLE_PREVIEW_WEBSITE),
    'Applied targeted review (no visible schema differences).'
  );

  const edited = {
    ...SAMPLE_PREVIEW_WEBSITE,
    theme: { ...SAMPLE_PREVIEW_WEBSITE.theme, primaryColor: '#0F766E' },
    sections: SAMPLE_PREVIEW_WEBSITE.sections.map((section, idx) =>
      idx === 1
        ? { ...section, content: { ...section.content, heading: 'New Hero Title' } }
        : section
    ),
  };
  const summary = summarizeWebsiteDiff(SAMPLE_PREVIEW_WEBSITE, edited);
  assert.match(summary, /theme/i);
  assert.match(summary, /updated hero section/i);

  const added = {
    ...SAMPLE_PREVIEW_WEBSITE,
    sections: [
      ...SAMPLE_PREVIEW_WEBSITE.sections,
      {
        id: 'faq-added',
        type: 'faq' as const,
        layout: 'list',
        content: { heading: 'FAQ' },
      },
    ],
  };
  assert.match(summarizeWebsiteDiff(SAMPLE_PREVIEW_WEBSITE, added), /added faq/i);
});

