import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/src/types/database';

/**
 * Creates a request-scoped Supabase client for server-side Express handlers.
 * Pass the caller's Bearer JWT so PostgreSQL Row Level Security (RLS) enforces
 * strict per-user project ownership. Never import this file in client bundles.
 */
export function createSupabaseServerClient(accessToken?: string): SupabaseClient<Database> | null {
  const url = process.env.VITE_SUPABASE_URL?.trim();
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey || url.includes('YOUR_PROJECT_REF') || anonKey.includes('YOUR_SUPABASE_ANON_KEY')) {
    return null;
  }

  return createClient<Database>(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: accessToken
      ? {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      : undefined,
  });
}
