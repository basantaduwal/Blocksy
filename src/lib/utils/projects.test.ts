import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDuplicateProjectName,
  filterAndSortProjects,
  getProjectCounts,
  SAMPLE_PREVIEW_PROJECTS,
  suggestProjectNameFromPrompt,
} from './projects';

test('getProjectCounts tallies each status accurately', () => {
  const counts = getProjectCounts(SAMPLE_PREVIEW_PROJECTS);
  assert.deepEqual(counts, { all: 4, draft: 2, published: 1, archived: 1 });
});

test('filterAndSortProjects filters by search and status and sorts reliably', () => {
  const drafts = filterAndSortProjects(SAMPLE_PREVIEW_PROJECTS, {
    search: '',
    status: 'draft',
    sort: 'updated_desc',
  });
  assert.equal(drafts.length, 2);
  assert.equal(drafts[0]?.name, 'Hearth & Bean Roastery');

  const searched = filterAndSortProjects(SAMPLE_PREVIEW_PROJECTS, {
    search: 'workflow',
    status: 'all',
    sort: 'name_asc',
  });
  assert.equal(searched.length, 1);
  assert.equal(searched[0]?.name, 'Relay Grid Launch Page');

  const byName = filterAndSortProjects(SAMPLE_PREVIEW_PROJECTS, {
    search: '',
    status: 'all',
    sort: 'name_asc',
  });
  assert.equal(byName[0]?.name, 'Atelier Kibo Archive');
  assert.equal(byName[byName.length - 1]?.name, 'Relay Grid Launch Page');
});

test('buildDuplicateProjectName appends copy suffix while respecting 120 char limit', () => {
  assert.equal(buildDuplicateProjectName('Nordic Frame'), 'Nordic Frame (Copy)');
  const longName = 'A'.repeat(120);
  const dup = buildDuplicateProjectName(longName);
  assert.equal(dup.length, 120);
  assert.equal(dup.endsWith(' (Copy)'), true);
});

test('suggestProjectNameFromPrompt creates concise readable names', () => {
  assert.equal(
    suggestProjectNameFromPrompt('Create a minimal editorial photography portfolio'),
    'Minimal editorial photography portfolio'
  );
  assert.equal(suggestProjectNameFromPrompt('   '), 'Untitled Website');
});
