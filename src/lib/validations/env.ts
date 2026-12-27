import { z } from 'zod';

/**
 * Environment validation helpers.
 * Keeps public client variables strictly separated from server-only secrets.
 */

export const clientEnvSchema = z.object({
  VITE_SUPABASE_URL: z.string().url().optional(),
  VITE_SUPABASE_ANON_KEY: z.string().min(20).optional(),
});

export type ClientEnvStatus = {
  supabaseConfigured: boolean;
  missingClientVars: string[];
};

export function inspectClientEnv(env: Record<string, string | undefined>): ClientEnvStatus {
  const missingClientVars: string[] = [];
  const url = env.VITE_SUPABASE_URL?.trim();
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim();

  const hasValidUrl = Boolean(url && !url.includes('YOUR_PROJECT_REF'));
  const hasValidKey = Boolean(anonKey && !anonKey.includes('YOUR_SUPABASE_ANON_KEY'));

  if (!hasValidUrl) missingClientVars.push('VITE_SUPABASE_URL');
  if (!hasValidKey) missingClientVars.push('VITE_SUPABASE_ANON_KEY');

  return {
    supabaseConfigured: hasValidUrl && hasValidKey,
    missingClientVars,
  };
}
