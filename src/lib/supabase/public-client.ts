import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./env";
import { realtimeOptions } from "./realtime-transport";
import type { Database } from "./types";

let client: SupabaseClient<Database> | null = null;

/**
 * Cookie-less anon client for catalogue reads inside `'use cache'` functions.
 * It sees exactly what RLS allows the public to see (published rows only).
 */
export function getPublicClient(): SupabaseClient<Database> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY).");
  }
  client ??= createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      headers: { "x-client-info": "aura9-site" },
      // `use cache` already caches the result. Without this, Next also keeps each
      // response in the build cache and a new deploy could ship old products.
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
    realtime: realtimeOptions,
  });
  return client;
}
