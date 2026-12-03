import { expect, test } from "@playwright/test";

// Phase 1 smoke tests. Category, product and cart → wa.me tests are added in Phases 3–4.

test("home renders with one h1, lang en-MY and a canonical", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-MY");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /^https?:\/\/[^/]+\/?$/,
  );
});

test("404 page has no canonical and is noindex", async ({ page }) => {
  await page.goto("/missing-page-for-canonical-check");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("header exposes search, cart and WhatsApp", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header").first();
  await expect(
    header.getByRole("searchbox", { name: "Search instruments" }).first(),
  ).toBeAttached();
  await expect(header.getByRole("link", { name: /enquiry cart/i })).toBeVisible();
  const wa = header.locator('a[href^="https://wa.me/"]').locator("visible=true").first();
  await expect(wa).toBeVisible();
  await expect(wa).toHaveAttribute("rel", /noopener/);
});

test("search form submits to /search with the query", async ({ page }) => {
  await page.goto("/");
  const box = page.getByRole("searchbox", { name: "Search instruments" }).locator("visible=true");
  await box.fill("fig 18r");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=fig\+18r/);
});

test("promo bar dismissal persists across reloads without layout shift", async ({ page }) => {
  await page.goto("/");
  const bar = page.locator("#promo-bar");
  await expect(bar).toBeVisible();
  await page.getByRole("button", { name: "Dismiss announcement" }).click();
  await expect(bar).toBeHidden();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-promo-dismissed", "");
  await expect(bar).toBeHidden();
});

test("unknown URL returns 404 with search and categories", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Popular categories" })).toBeVisible();
});

test("robots.txt disallows cart, search and admin", async ({ request }) => {
  const body = await (await request.get("/robots.txt")).text();
  for (const path of ["/cart", "/search", "/admin"]) expect(body).toContain(`Disallow: ${path}`);
});

test("hero offers the PDF catalogue download", async ({ page, request }) => {
  await page.goto("/");
  const link = page.locator("main").getByRole("link", { name: /Download catalogue/ });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("download", "");
  const href = (await link.getAttribute("href")) ?? "";
  const res = await request.head(href);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/pdf");
});
