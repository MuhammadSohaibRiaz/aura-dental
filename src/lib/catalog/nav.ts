import "server-only";
import { getTopCategories } from "./queries";

/** Top-level category links for header, footer, 404 and home. */
export async function getCategoryNav(): Promise<{ name: string; slug: string; href: string }[]> {
  return (await getTopCategories()).map((c) => ({
    name: c.name,
    slug: c.slug,
    href: `/instruments/${c.slug}`,
  }));
}
