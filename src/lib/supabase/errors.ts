export interface SupabaseErrorLike {
  code?: string | null;
  message?: string | null;
  details?: string | null;
}

/**
 * Translates common PostgreSQL / PostgREST error codes into actionable,
 * non-leaky messages suitable for API responses.
 */
export function formatSupabaseDbError(
  error: SupabaseErrorLike | null | undefined,
  fallback: string
): string {
  if (!error) return fallback;

  const code = (error.code ?? '').trim();
  const msg = (error.message ?? '').toLowerCase();

  // Missing table / PostgREST schema cache miss
  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    (msg.includes('relation') && msg.includes('does not exist'))
  ) {
    return 'Database tables are not set up yet. Run supabase/migrations/0001_initial_schema.sql in your Supabase SQL Editor, then click Try again.';
  }

  // Missing column / stale schema
  if (code === '42703' || code === 'PGRST204' || msg.includes('could not find the')) {
    return 'Database schema is out of date. Re-run supabase/migrations/0001_initial_schema.sql in your Supabase SQL Editor.';
  }

  // Row Level Security or privilege denial
  if (code === '42501' || msg.includes('row-level security') || msg.includes('permission denied')) {
    return 'Database permission denied. Confirm the Row Level Security policies in supabase/migrations/0001_initial_schema.sql are applied in Supabase.';
  }

  if (code === '23505') {
    return 'A record with that value already exists.';
  }

  if (code === '23503') {
    return 'A related database record is missing. Refresh and try again.';
  }

  if (code === '22P02') {
    return 'Invalid input format.';
  }

  return fallback;
}
