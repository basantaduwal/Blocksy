import test from 'node:test';
import assert from 'node:assert/strict';
import {
  emailInputSchema,
  promptInputSchema,
  validateWebsitePayload,
} from './website';
import { inspectClientEnv } from './env';
import { slugify, truncateText } from '../utils/format';

const validSampleWebsite = {
  schemaVersion: '1.0' as const,
  site: {
    name: 'Lens & Light',
    type: 'photography-portfolio',
    description: 'Editorial photography portfolio for studio and travel assignments.',
  },
  theme: {
    style: 'minimal' as const,
    fontHeading: 'Bricolage Grotesque',
    fontBody: 'DM Sans',
    primaryColor: '#1F2937',
    backgroundColor: '#FFFFFF',
    textColor: '#111827',
    borderRadius: 'medium' as const,
  },
  sections: [
    {
      id: 'hero-1',
      type: 'hero' as const,
      layout: 'centered',
      alignment: 'center' as const,
      content: {
        heading: 'Capturing quiet moments',
        description: 'Architectural and portrait photography across Europe.',
        button: {
          label: 'View work',
          href: '#gallery',
          variant: 'primary' as const,
        },
      },
    },
  ],
};

test('validateWebsitePayload accepts a valid structured schema', () => {
  const result = validateWebsitePayload(JSON.stringify(validSampleWebsite));
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.site.name, 'Lens & Light');
    assert.equal(result.data.sections.length, 1);
  }
});

test('validateWebsitePayload rejects malformed JSON cleanly', () => {
  const result = validateWebsitePayload('{ invalid json');
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.match(result.errors[0], /JSON parse error/i);
  }
});

test('validateWebsitePayload rejects unsafe javascript: button URLs', () => {
  const unsafe = structuredClone(validSampleWebsite);
  unsafe.sections[0].content.button.href = 'javascript:alert(1)';
  const result = validateWebsitePayload(JSON.stringify(unsafe));
  assert.equal(result.ok, false);
});

test('validateWebsitePayload rejects unknown section types and extra keys', () => {
  const invalid = {
    ...validSampleWebsite,
    sections: [
      {
        id: 'custom-1',
        type: 'raw-script',
        layout: 'full',
        content: { heading: 'Oops' },
      },
    ],
  };
  const result = validateWebsitePayload(JSON.stringify(invalid));
  assert.equal(result.ok, false);
});

test('email and prompt schemas reject empty or malformed inputs', () => {
  assert.equal(emailInputSchema.safeParse('not-an-email').success, false);
  assert.equal(emailInputSchema.safeParse('team@blocksy.app').success, true);
  assert.equal(promptInputSchema.safeParse('too short').success, false);
  assert.equal(
    promptInputSchema.safeParse('Build a clean bakery website with menu and contact form.').success,
    true
  );
});

test('inspectClientEnv flags placeholder Supabase values as unconfigured', () => {
  const status = inspectClientEnv({
    NEXT_PUBLIC_SUPABASE_URL: 'https://YOUR_PROJECT_REF.supabase.co',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY',
  });
  assert.equal(status.supabaseConfigured, false);
  assert.deepEqual(status.missingClientVars, [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ]);
});

test('format utilities produce clean slugs and truncated labels', () => {
  assert.equal(slugify('Blocksy — AI Studio!'), 'blocksy-ai-studio');
  assert.equal(truncateText('Hello World', 5), 'Hell…');
});
