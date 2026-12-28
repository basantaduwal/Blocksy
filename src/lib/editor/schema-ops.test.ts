import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addSection,
  addSectionItem,
  buildUniqueSectionId,
  createBlankWebsiteSchema,
  deleteSection,
  duplicateSection,
  moveSection,
  moveSectionItem,
  removeSectionItem,
  schemasEqual,
  updateSectionContent,
  updateSectionItem,
  updateSiteMeta,
  updateThemeConfig,
} from './schema-ops';
import { validateWebsitePayload } from '../validations/website';

test('buildUniqueSectionId slugifies and deduplicates cleanly', () => {
  assert.equal(buildUniqueSectionId('Hero Banner!', []), 'hero-banner');
  assert.equal(buildUniqueSectionId('hero', ['hero']), 'hero-2');
  assert.equal(buildUniqueSectionId('hero', ['hero', 'hero-2']), 'hero-3');
});

test('createBlankWebsiteSchema passes strict Zod websiteSchema validation', () => {
  const blank = createBlankWebsiteSchema('Studio Ember', 'Warm ceramic studio in Austin.');
  const check = validateWebsitePayload(JSON.stringify(blank));
  assert.equal(check.ok, true);
  assert.equal(blank.sections[0].type, 'navbar');
  assert.equal(blank.sections[blank.sections.length - 1].type, 'footer');
});

test('moveSection reorders sections immutably and guards boundaries', () => {
  const base = createBlankWebsiteSchema('Test');
  const firstId = base.sections[0].id;
  const secondId = base.sections[1].id;

  const unchanged = moveSection(base, firstId, 'up');
  assert.equal(unchanged.sections[0].id, firstId);

  const swapped = moveSection(base, firstId, 'down');
  assert.equal(swapped.sections[0].id, secondId);
  assert.equal(swapped.sections[1].id, firstId);
  assert.equal(base.sections[0].id, firstId);
});

test('addSection, duplicateSection, and deleteSection maintain valid structure', () => {
  const base = createBlankWebsiteSchema('Test');
  const initialCount = base.sections.length;

  const added = addSection(base, 'pricing');
  assert.ok(added.newSectionId);
  assert.equal(added.schema.sections.length, initialCount + 1);
  // Inserted right before footer.
  assert.equal(added.schema.sections[added.schema.sections.length - 1].type, 'footer');
  assert.equal(added.schema.sections[added.schema.sections.length - 2].type, 'pricing');

  const dup = duplicateSection(added.schema, added.newSectionId!);
  assert.ok(dup.newSectionId);
  assert.equal(dup.schema.sections.length, initialCount + 2);
  assert.notEqual(dup.newSectionId, added.newSectionId);

  const del = deleteSection(dup.schema, dup.newSectionId!);
  assert.equal(del.schema.sections.length, initialCount + 1);

  // Cannot delete the final remaining section.
  const single = { ...base, sections: [base.sections[0]] };
  const kept = deleteSection(single, single.sections[0].id);
  assert.equal(kept.schema.sections.length, 1);
});

test('section content, item CRUD, site meta, and theme updates pass Zod validation', () => {
  let schema = createBlankWebsiteSchema('Alpha');
  const heroId = schema.sections.find((s) => s.type === 'hero')!.id;
  const featuresId = schema.sections.find((s) => s.type === 'features')!.id;

  schema = updateSectionContent(schema, heroId, { heading: 'Updated Headline' });
  schema = addSectionItem(schema, featuresId);
  const featLen = schema.sections.find((s) => s.id === featuresId)!.content.items!.length;
  schema = updateSectionItem(schema, featuresId, featLen - 1, { title: 'New Benefit' });
  schema = moveSectionItem(schema, featuresId, featLen - 1, 'up');
  schema = removeSectionItem(schema, featuresId, 0);
  schema = updateSiteMeta(schema, { tagline: 'Built with intent.' });
  schema = updateThemeConfig(schema, { primaryColor: '#0F766E', borderRadius: 'medium' });

  const check = validateWebsitePayload(JSON.stringify(schema));
  assert.equal(check.ok, true);
  assert.equal(schemasEqual(schema, schema), true);
  assert.equal(schemasEqual(schema, createBlankWebsiteSchema('Alpha')), false);
});
