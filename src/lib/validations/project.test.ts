import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createProjectSchema,
  isSafeThumbnailUrl,
  projectIdSchema,
  updateProjectSchema,
} from './project';

test('createProjectSchema accepts valid project payload and defaults status to draft', () => {
  const parsed = createProjectSchema.safeParse({
    name: 'Studio Portfolio',
    description: 'Minimal portfolio for client work.',
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.status, 'draft');
    assert.equal(parsed.data.name, 'Studio Portfolio');
  }
});

test('createProjectSchema rejects short or oversized names', () => {
  assert.equal(createProjectSchema.safeParse({ name: 'A' }).success, false);
  assert.equal(createProjectSchema.safeParse({ name: '   ' }).success, false);
  assert.equal(createProjectSchema.safeParse({ name: 'x'.repeat(121) }).success, false);
});

test('updateProjectSchema requires at least one field and checks status allowlist', () => {
  assert.equal(updateProjectSchema.safeParse({}).success, false);
  assert.equal(updateProjectSchema.safeParse({ status: 'published' }).success, true);
  assert.equal(updateProjectSchema.safeParse({ status: 'deleted' }).success, false);
});

test('projectIdSchema enforces UUID format', () => {
  assert.equal(projectIdSchema.safeParse('00000000-0000-4000-8000-000000000101').success, true);
  assert.equal(projectIdSchema.safeParse('../etc/passwd').success, false);
  assert.equal(projectIdSchema.safeParse('not-a-uuid').success, false);
});

test('isSafeThumbnailUrl allows relative paths and http(s) URLs while blocking unsafe schemes', () => {
  assert.equal(isSafeThumbnailUrl('/images/example-portfolio.jpg'), true);
  assert.equal(isSafeThumbnailUrl('https://cdn.example.com/thumb.png'), true);
  assert.equal(isSafeThumbnailUrl('//evil.example.com/x.png'), false);
  assert.equal(isSafeThumbnailUrl('javascript:alert(1)'), false);
  assert.equal(isSafeThumbnailUrl('data:image/svg+xml,<svg/>'), false);
});
