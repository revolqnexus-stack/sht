import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { supabaseConfig } from "./config";

/**
 * Anonymous client for public, cacheable reads: no cookies, no session.
 * Returns null when Supabase is not configured.
 */
export function publicClient(): SupabaseClient | null {
  const cfg = supabaseConfig();
  if (!cfg) return null;
  return createClient(cfg.url, cfg.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
