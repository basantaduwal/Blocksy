import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/src/types/database';
import { inspectClientEnv } from '@/src/lib/validations/env';

let browserClient: SupabaseClient<Database> | null = null;

export function getSupabaseClientEnvStatus() {
  return inspectClientEnv({
    VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
  });
}

/**
 * Returns a memoized browser Supabase client when VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY are configured, or null during local foundation setup.
 */
export function getSupabaseBrowserClient(): SupabaseClient<Database> | null {
  if (browserClient) {
    return browserClient;
  }

  const status = getSupabaseClientEnvStatus();
  if (!status.supabaseConfigured) {
    return null;
  }

  const url = import.meta.env.VITE_SUPABASE_URL as string;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

  browserClient = createClient<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return browserClient;
}
