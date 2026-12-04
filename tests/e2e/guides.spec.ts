import { expect, test } from "@playwright/test";

// Phase 6: buying guides (MDX), Article JSON-LD, guides sitemap and internal links.

const FORCEPS = "/guides/how-to-choose-dental-extraction-forceps";

test("guides hub lists the published guides", async ({ page }) => {
  await page.goto("/guides");
  await expect(page.getByRole("heading", { level: 1, name: "Buying guides" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /^How to choose dental extraction forceps/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /^Perforated vs solid impression trays/ }),
  ).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/guides$/);
});

test("guide article: one H1, breadcrumbs, Article JSON-LD, internal links", async ({ page }) => {
  await page.goto(FORCEPS);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText("extraction forceps");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Guides");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new RegExp(`${FORCEPS}$`),
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");

  const types = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((els) => els.flatMap((e) => [JSON.parse(e.textContent ?? "{}")].flat()));
  const article = types.find((t) => t["@type"] === "Article");
  expect(article?.headline).toContain("extraction forceps");
  expect(article?.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(article?.reviewedBy).toBeUndefined(); // only once a real reviewer is named

  // MDX renders the table and links to categories / products.
  await expect(page.locator("table")).toBeVisible();
  await expect(
    page.locator("article").getByRole("link", { name: "Extraction Forceps" }).first(),
  ).toHaveAttribute("href", "/instruments/extraction-forceps");
  await expect(page.getByText("About this guide.")).toBeVisible();
});

test("guide links back from category and product pages", async ({ page, request }) => {
  const res = await request.get("/product/coupland-elevator");
  test.skip(res.status() !== 200, "No seeded catalogue in this build");

  await page.goto("/instruments/extraction-forceps");
  await expect(
    page.getByRole("complementary", { name: "Buying guide" }).getByRole("link"),
  ).toHaveAttribute("href", FORCEPS);

  await page.goto("/product/extraction-forceps-fig-17-upper-molars-right");
  await expect(
    page.getByRole("complementary", { name: "Buying guide" }).getByRole("link"),
  ).toHaveAttribute("href", FORCEPS);
});

test("sitemap index includes the guides sitemap", async ({ request }) => {
  const index = await (await request.get("/sitemap.xml")).text();
  expect(index).toContain("/sitemaps/guides.xml");
  const guides = await (await request.get("/sitemaps/guides.xml")).text();
  expect(guides).toContain(FORCEPS);
  expect(guides).toContain("/guides/perforated-vs-solid-impression-trays");
});

test("guide OG image renders", async ({ page, request }) => {
  await page.goto(FORCEPS);
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toBeTruthy();
  const res = await request.get(new URL(og!).pathname);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
});
