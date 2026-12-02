import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/**
 * Demo mode: when the Supabase env vars are absent, the app runs fully
 * offline against localStorage (see src/lib/store.ts). Add the two env
 * vars from .env.example plus the migration in supabase/migrations/ to
 * switch to a real Supabase backend — no code changes needed.
 */
export const isDemoMode = !url || !publishableKey;

export const supabase: SupabaseClient | null = isDemoMode
  ? null
  : createClient(url as string, publishableKey as string);
