import "server-only";
import { permanentRedirect } from "next/navigation";
import { getRedirects } from "./queries";

/**
 * Called where a product/category is not found: if the path was renamed in the
 * admin, send a permanent redirect (308, treated like 301 by search engines)
 * instead of a 404. Uses the cached redirects list (tag "redirects").
 */
export async function redirectIfMoved(path: string): Promise<void> {
  const match = (await getRedirects()).find((r) => r.from_path === path);
  if (match) permanentRedirect(match.to_path);
}
