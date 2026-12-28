import test from 'node:test';
import assert from 'node:assert/strict';
import { formatSupabaseDbError } from './errors';

test('formatSupabaseDbError detects missing tables (42P01 and PGRST205)', () => {
  const pgErr = formatSupabaseDbError({ code: '42P01', message: 'relation "public.projects" does not exist' }, 'Fallback');
  assert.match(pgErr, /0001_initial_schema\.sql/);

  const restErr = formatSupabaseDbError(
    { code: 'PGRST205', message: "Could not find the table 'public.projects' in the schema cache" },
    'Fallback'
  );
  assert.match(restErr, /0001_initial_schema\.sql/);
});

test('formatSupabaseDbError detects RLS / permission denied errors', () => {
  const msg = formatSupabaseDbError(
    { code: '42501', message: 'new row violates row-level security policy for table "projects"' },
    'Fallback'
  );
  assert.match(msg, /permission denied/i);
});

test('formatSupabaseDbError falls back cleanly for unknown errors without leaking raw text', () => {
  const msg = formatSupabaseDbError(
    { code: 'XX000', message: 'internal pg secret detail' },
    'Unable to load projects right now.'
  );
  assert.equal(msg, 'Unable to load projects right now.');
});
