import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { supabaseConfig } from "./config";

/**
 * Server client acting as the signed-in user (A13): RLS and the audit
 * trigger see the real auth.uid(). Use in admin pages and server actions.
 */
export async function serverClient() {
  const cfg = supabaseConfig();
  if (!cfg)
    throw new Error(
      "Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY).",
    );
  const store = await cookies();
  return createServerClient(cfg.url, cfg.anonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list)
            store.set(name, value, options);
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}
