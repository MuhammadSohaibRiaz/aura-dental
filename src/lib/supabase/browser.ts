"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./env";
import type { Database } from "./types";

/** Browser client — ADMIN PORTAL ONLY (auth, uploads). Public pages never fetch catalogue data client-side. */
export function getBrowserClient() {
  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
}
