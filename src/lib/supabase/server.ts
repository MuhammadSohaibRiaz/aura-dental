import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseUrl } from "./env";
import { realtimeOptions } from "./realtime-transport";
import type { Database } from "./types";

/**
 * Cookie-aware client for the admin portal (Server Components, Server
 * Functions, Route Handlers). Acts as the signed-in admin, so RLS applies.
 * Never use inside 'use cache' (it reads cookies).
 */
export async function getServerClient() {
  const cookieStore = await cookies();
  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    realtime: realtimeOptions,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          for (const { name, value, options } of toSet) cookieStore.set(name, value, options);
        } catch {
          // Called from a Server Component: cookies are read-only there.
          // Session refresh is handled in src/proxy.ts (Phase 4b).
        }
      },
    },
  });
}
