import "server-only";
import { redirect } from "next/navigation";
import { getServerClient } from "@/lib/supabase/server";

/**
 * Data Access Layer for the admin portal. Every admin page and every Server
 * Action calls this: it verifies the Supabase Auth session with the Auth
 * server (getUser, not getSession) AND the admin_users allowlist via
 * is_admin(). Proxy only refreshes cookies; it is never the security check.
 */
export async function requireAdmin() {
  const supabase = await getServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || !isAdmin) redirect("/admin/login?error=not-allowed");

  return { supabase, user };
}

export type AdminContext = Awaited<ReturnType<typeof requireAdmin>>;

/** Server Action result shape shared by admin forms. */
export type ActionResult<T = undefined> =
  ({ ok: true } & (T extends undefined ? object : { data: T })) | { ok: false; error: string };

export function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}
