import "server-only";
import { mainNav, type NavLink } from "@/config/navigation";
import { getActiveCategories, getCatalog, getDeals } from "./queries";
import { categoryHref, SETS_CATEGORY } from "./summary";

/** Links to categories with products, for header, footer and 404. */
export async function getCategoryNav(): Promise<{ name: string; slug: string; href: string }[]> {
  return (await getActiveCategories()).map((c) => ({
    name: c.name,
    slug: c.slug,
    href: categoryHref(c.slug),
  }));
}

/** Main menu without sections that are empty right now (Deals, Sets & Kits). */
export async function getMainNav(): Promise<NavLink[]> {
  const [{ products, kits }, deals] = await Promise.all([getCatalog(), getDeals()]);
  const hidden = new Set<string>();
  if (deals.products.length + deals.kits.length === 0) hidden.add("/deals");
  if (kits.length === 0 && !products.some((p) => p.categorySlug === SETS_CATEGORY))
    hidden.add("/kits");
  return mainNav.filter((l) => !hidden.has(l.href));
}
