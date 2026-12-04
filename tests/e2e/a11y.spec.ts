import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Phase 8: WCAG 2.2 AA audit (axe-core) on every public URL in the sitemaps,
// plus the cart, search and 404 pages. Runs on mobile and desktop.

async function sitemapPaths(request: import("@playwright/test").APIRequestContext) {
  const index = await (await request.get("/sitemap.xml")).text();
  const maps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  const paths = new Set<string>();
  for (const map of maps) {
    const xml = await (await request.get(map)).text();
    for (const m of xml.matchAll(/<url><loc>([^<]+)<\/loc>/g)) paths.add(new URL(m[1]!).pathname);
  }
  return [...paths, "/cart", "/search?q=forceps", "/this-page-does-not-exist"];
}

test("every public page passes axe (WCAG 2.2 AA)", async ({ page, request }) => {
  test.setTimeout(240_000);
  const paths = await sitemapPaths(request);
  expect(paths.length).toBeGreaterThan(10);

  const failures: string[] = [];
  for (const path of paths) {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const v of violations) {
      failures.push(
        `${path}: [${v.impact}] ${v.id}: ${v.help} (${v.nodes
          .slice(0, 3)
          .map((n) => n.target.join(" "))
          .join(", ")})`,
      );
    }
  }
  expect(failures, failures.join("\n")).toEqual([]);
});
