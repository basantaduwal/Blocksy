import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from '@/src/types/database';
import { createSupabaseServerClient } from './server';

export type AuthenticatedRequestResult =
  | { ok: true; supabase: SupabaseClient<Database>; user: User }
  | { ok: false; status: 401 | 503; message: string };

/**
 * Authenticates an API Route Handler via the caller's Supabase Bearer JWT.
 * Returns a request-scoped client so PostgreSQL Row Level Security enforces ownership.
 */
export async function authenticateSupabaseRequest(
  request: Request
): Promise<AuthenticatedRequestResult> {
  const authHeader = request.headers.get('authorization') ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const token = match?.[1]?.trim();

  const probeClient = createSupabaseServerClient();
  if (!probeClient) {
    return {
      ok: false,
      status: 503,
      message: 'Supabase environment keys are not configured.',
    };
  }

  if (!token) {
    return {
      ok: false,
      status: 401,
      message: 'Sign in required to access projects.',
    };
  }

  const supabase = createSupabaseServerClient(token);
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      message: 'Supabase environment keys are not configured.',
    };
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return {
      ok: false,
      status: 401,
      message: 'Your session is invalid or expired. Please sign in again.',
    };
  }

  return { ok: true, supabase, user: data.user };
}
