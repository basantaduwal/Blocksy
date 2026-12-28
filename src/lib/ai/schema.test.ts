import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWebsiteGenerationSystemPrompt,
  buildWebsiteGenerationUserPrompt,
  buildWebsiteRepairPrompt,
  extractJsonPayload,
  getStylePreset,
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
