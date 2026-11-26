import { expect, test } from "@playwright/test";

// Phase 3 templates. Requires the seeded catalogue (scripts 010-011); skipped when
// the build ran without Supabase (CI fallback mode has no products).

test.describe("catalogue templates", () => {
  test.beforeEach(async ({ request }) => {
    const res = await request.get("/product/coupland-elevator");
    test.skip(res.status() !== 200, "No seeded catalogue in this build");
  });

  test("instruments hub lists categories", async ({ page }) => {
    await page.goto("/instruments");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByRole("link", { name: /Extraction Forceps/ }).first()).toBeVisible();
  });

  test("category page: breadcrumbs, grid, sort, canonical", async ({ page }) => {
    await page.goto("/instruments/extraction-forceps");
    await expect(page.getByRole("heading", { level: 1, name: "Extraction Forceps" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Instruments");
    await expect(page.locator("article")).toHaveCount(4);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/instruments\/extraction-forceps$/,
    );
    await page.getByLabel("Sort").selectOption("name");
    await expect(page.locator("article h3").first()).toContainText("Extraction Forceps Fig. 1");
  });

  test("empty category is noindex with a WhatsApp prompt", async ({ page }) => {
    await page.goto("/instruments/scalpel-handles");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("link", { name: "Ask on WhatsApp" })).toBeVisible();
  });

  test("product page: variants change SKU and WhatsApp message", async ({ page }) => {
    await page.goto("/product/coupland-elevator");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByText("Request quote").first()).toBeVisible();
    await page.locator("label", { hasText: "No. 3 (Fig. 3C), wide" }).click();
    await expect(page.getByRole("radio", { name: "No. 3 (Fig. 3C), wide" })).toBeChecked();
    const wa = page.locator("main").getByRole("link", { name: "Order on WhatsApp" }).first();
    const href = decodeURIComponent((await wa.getAttribute("href")) ?? "");
    expect(href).toMatch(/^https:\/\/wa\.me\/601111860592\?text=/);
    expect(href).toContain("786-304");
    expect(href).toContain("No. 3");
  });

  test("add to cart updates the header badge", async ({ page }) => {
    await page.goto("/product/columbia-curette-13-14");
    await page.getByRole("button", { name: "Add to cart" }).locator("visible=true").first().click();
    await expect(page.getByRole("link", { name: /Enquiry cart, 1 item/ })).toBeVisible();
  });

  test("kits page lists kit contents", async ({ page }) => {
    await page.goto("/kits");
    await expect(page.locator("#basic-extraction-kit")).toContainText("Coupland");
  });

  test("search finds by figure number and SKU", async ({ page }) => {
    await page.goto("/search?q=fig%2018");
    await expect(page.locator("article").first()).toContainText("Fig. 18");
    await page.goto("/search?q=786-906");
    await expect(page.locator("article").first()).toContainText("Columbia");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  for (const path of [
    "/about",
    "/contact",
    "/wholesale",
    "/shipping-returns",
    "/privacy",
    "/terms",
    "/deals",
    "/catalogue",
  ]) {
    test(`${path} renders with one h1`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
    });
  }
});
