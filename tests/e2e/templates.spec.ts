import { expect, test } from "@playwright/test";

// Catalogue templates. Requires scripts 015-017 in the database; skipped when the
// build ran without Supabase (CI fallback mode has no products).

const PRODUCTS = [
  { slug: "examination-set", name: "Examination Set", price: "45.00" },
  { slug: "tweezers", name: "Tweezers", price: "12.00" },
  { slug: "probe", name: "Probe", price: "12.00" },
  { slug: "mirror-handle", name: "Mirror Handle", price: "10.00" },
  { slug: "ball-burnisher", name: "Ball Burnisher", price: "14.00" },
  { slug: "weingart-plier", name: "Weingart Plier", price: "100.00" },
  { slug: "iris-scissors-straight", name: "Iris Scissors, Straight", price: "50.00" },
  { slug: "iris-scissors-curved", name: "Iris Scissors, Curved", price: "50.00" },
  { slug: "mathieu-needle-holder", name: "Mathieu Needle Holder", price: "75.00" },
];

test.describe("catalogue templates", () => {
  test.beforeEach(async ({ request }) => {
    // The sitemap lists published products; an unknown product can answer 200 before its 404.
    const sitemap = await (await request.get("/sitemaps/products.xml")).text();
    test.skip(
      !sitemap.includes("/product/examination-set"),
      "Scripts 015-017 not in this database",
    );
  });

  for (const path of ["/", "/catalogue"]) {
    test(`${path} shows the popular products with their prices`, async ({ page }) => {
      await page.goto(path);
      for (const p of PRODUCTS) {
        const card = page
          .locator("article")
          .filter({ has: page.getByRole("link", { name: p.name, exact: true }) })
          .first();
        await expect(card).toContainText(`RM ${p.price}`);
        await expect(card).toContainText("In stock");
      }
    });
  }

  for (const p of PRODUCTS) {
    test(`${p.name}: one price on page, metadata, structured data and WhatsApp`, async ({
      page,
    }) => {
      await page.goto(`/product/${p.slug}`);
      const main = page.locator("main");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.name);
      await expect(main.getByText(`RM ${p.price}`).first()).toBeVisible();
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        new RegExp(`RM ${p.price.replace(".", "\\.")}`),
      );
      const ld = await page
        .locator('script[type="application/ld+json"]')
        .evaluateAll((els) => els.flatMap((e) => [JSON.parse(e.textContent ?? "{}")].flat()));
      const offer = ld.find((x) => x["@type"] === "Product").offers;
      expect(Number(offer.price ?? offer.lowPrice)).toBe(Number(p.price));
      if (offer.highPrice) expect(Number(offer.highPrice)).toBe(Number(p.price));
      const wa = main.getByRole("link", { name: "Order on WhatsApp" }).first();
      const href = decodeURIComponent((await wa.getAttribute("href")) ?? "");
      expect(href).toMatch(/^https:\/\/wa\.me\/601111860592\?text=/);
      expect(href).toContain(`= RM ${p.price}`);
      // Internal SKUs and claims the owner ruled out never appear.
      await expect(main).not.toContainText(/A9-|tungsten|carbide/i);
      const img = main.locator("img").first();
      await expect(img).toHaveCSS("object-fit", "contain");
      expect(await img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
    });
  }

  test("examination set: the chosen size is in the WhatsApp message", async ({ page }) => {
    await page.goto("/product/examination-set");
    for (const size of ["Small", "Medium", "Large"]) {
      await page.locator("label", { hasText: size }).click();
      const wa = page.locator("main").getByRole("link", { name: "Order on WhatsApp" }).first();
      await expect
        .poll(async () => decodeURIComponent((await wa.getAttribute("href")) ?? ""))
        .toContain(`Examination Set, ${size} × 1 = RM 45.00`);
    }
  });

  test("instruments hub lists only categories with products", async ({ page }) => {
    await page.goto("/instruments");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main").getByRole("link", { name: /Scissors/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Scalers|Rubber Dam/ })).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("Ask for availability");
  });

  test("category page: breadcrumbs, grid, sort, canonical", async ({ page }) => {
    await page.goto("/instruments/surgical-scissors");
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Instruments");
    await expect(page.locator("article")).toHaveCount(3);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/instruments\/surgical-scissors$/,
    );
    await page.getByLabel("Sort").selectOption("name");
    await expect(page.locator("article h3").first()).toContainText("Curved");
  });

  test("hidden products, empty categories and deals redirect for now", async ({ request }) => {
    for (const path of [
      "/product/coupland",
      "/product/coupland-elevator",
      "/product/mathieu-needle-holder-14-cm",
      "/product/hard-wire-cutter",
      "/product/mayo-hegar-needle-holder",
      "/product/impression-tray-set-perforated-8-pcs",
      "/instruments/scalers-curettes",
      "/deals",
    ]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status(), path).toBe(307);
      expect(res.headers()["location"], path).toMatch(/\/instruments$/);
    }
  });

  test("Deals is not linked anywhere while there are none", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('a[href="/deals"]')).toHaveCount(0);
  });

  test("add to cart updates the header badge", async ({ page }) => {
    await page.goto("/product/tweezers");
    await page.getByRole("button", { name: "Add to cart" }).locator("visible=true").first().click();
    await expect(page.getByRole("link", { name: /Enquiry cart, 1 item/ })).toBeVisible();
  });

  test("sets page shows the examination set, not the old kits", async ({ page }) => {
    await page.goto("/kits");
    await expect(page.locator("article").first()).toContainText("Examination Set");
    await expect(page.locator("main")).not.toContainText(/Basic Extraction|Periodontal Curette/);
  });

  test("search finds new products and none of the hidden ones", async ({ page }) => {
    await page.goto("/search?q=scissors");
    await expect(page.locator("article").filter({ hasText: "Iris Scissors" })).toHaveCount(2);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await page.goto("/search?q=coupland");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('main a[href="/product/coupland-elevator"]')).toHaveCount(0);
  });

  for (const path of [
    "/about",
    "/contact",
    "/wholesale",
    "/shipping-returns",
    "/privacy",
    "/terms",
    "/catalogue",
  ]) {
    test(`${path} renders with one h1`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
    });
  }
});
