import "server-only";
import { permanentRedirect, redirect } from "next/navigation";
import { getCatalog, getRedirects } from "./queries";

/** Where hidden products, empty categories and an empty deals page send visitors. */
const BROWSE_PATH = "/instruments";

/**
 * Called where a product/category is not found: if the path has a redirect,
 * follow it instead of showing a 404. Renames made in the admin are permanent
 * (308); products hidden for now are temporary (307). Uses the cached
 * redirects list (tag "redirects").
 */
export async function redirectIfMoved(path: string): Promise<void> {
  const match = (await getRedirects()).find((r) => r.from_path === path);
  if (!match) return;
  if (match.status_code === 307) redirect(match.to_path);
  permanentRedirect(match.to_path);
}

/**
 * Temporary redirect for a section with nothing to show. It stops by itself
 * once products are published. Skipped when the site runs without a database.
 */
export async function redirectWhenEmpty(count: number): Promise<void> {
  if (count === 0 && (await getCatalog()).source === "supabase") redirect(BROWSE_PATH);
}
