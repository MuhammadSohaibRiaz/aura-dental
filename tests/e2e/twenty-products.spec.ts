import { expect, test, type Page } from "@playwright/test";

// The 20 products from scripts 024-026. The enquiry API and wa.me are
// intercepted, so nothing is saved or sent, on the live site either.

type P = {
  slug: string;
  name: string;
  price: string;
  unit?: "each" | "per set";
  image: string;
  options?: string[];
  says?: string;
};

const PRODUCTS: P[] = [
  {
    slug: "periotome-set",
    name: "Periotome Set",
    price: "580.00",
    unit: "per set",
    image: "periotome-set",
  },
  {
    slug: "pdl-root-elevators-set-7-pcs",
    name: "PDL Root Elevators Set, 7 pcs",
    price: "1,380.00",
    unit: "per set",
    image: "pdl-root-elevators-set-7-pcs",
    says: "Metal case included.",
  },
  {
    slug: "micro-surgery-instruments-set",
    name: "Micro Surgery Instruments Set",
    price: "1,580.00",
    unit: "per set",
    image: "micro-surgery-instruments-set",
  },
  {
    slug: "dental-chisel-set",
    name: "Dental Chisel Set",
    price: "1,380.00",
    unit: "per set",
    image: "dental-chisel-set",
    says: "Metal case included.",
  },
  {
    slug: "extraction-forceps-set-10-pcs-premium",
    name: "Extraction Forceps Set, 10 pcs, Premium",
    price: "1,180.00",
    unit: "per set",
    image: "extraction-forceps-set-10-pcs-premium",
  },
  {
    slug: "dental-photo-contrast-set-6-pcs",
    name: "Dental Photo Contrast Set, 6 pcs",
    price: "245.00",
    unit: "per set",
    image: "dental-photo-contrast-set",
  },
  {
    slug: "impression-trays-set-8-pcs",
    name: "Impression Trays Set, 8 pcs",
    price: "105.00",
    unit: "per set",
    image: "impression-trays-set-8-pcs",
  },
  {
    slug: "composite-filling-set-6-pcs",
    name: "Composite Filling Set, 6 pcs",
    price: "175.00",
    unit: "per set",
    image: "composite-filling-set-6-pcs",
  },
  {
    slug: "medicine-cup",
    name: "Medicine Cup",
    price: "12.00",
    unit: "each",
    image: "medicine-cup",
    says: "Price is for 1 cup.",
  },
  {
    slug: "siqveland-matrix-retainer",
    name: "Siqveland Matrix Retainer",
    price: "22.00",
    unit: "each",
    image: "siqveland-matrix-retainer",
    options: ["Narrow", "Wide"],
  },
  {
    slug: "root-extraction-forceps",
    name: "Root Extraction Forceps",
    price: "95.00",
    unit: "each",
    image: "root-extraction-forceps-upper-lower",
    options: ["Upper", "Lower"],
  },
  {
    slug: "orthodontic-height-gauge",
    name: "Orthodontic Height Gauge",
    price: "32.00",
    unit: "each",
    image: "orthodontic-height-gauge",
    options: ["2.0/2.5/3.0/3.5 mm", "3.5/4.0/4.5/5.0 mm", "4.0/4.5/5.0/6.0 mm"],
    says: "Price is for 1 gauge.",
  },
  { slug: "universal-plier", name: "Universal Plier", price: "115.00", image: "universal-plier" },
  {
    slug: "orthodontic-hard-wire-cutter",
    name: "Hard Wire Cutter",
    price: "125.00",
    image: "hard-wire-cutter",
  },
  {
    slug: "periosteal-elevator-molt-9",
    name: "Periosteal Elevator Molt 9",
    price: "23.00",
    image: "periosteal-elevator-molt-9",
  },
  {
    slug: "universal-scissors",
    name: "Universal Scissors",
    price: "23.00",
    image: "universal-scissors",
  },
  {
    slug: "mayo-hegar-needle-holder-tc-18cm",
    name: "Mayo Hegar Needle Holder TC, 18 cm",
    price: "125.00",
    image: "mayo-hegar-needle-holder-tc-18cm",
    says: "TC (tungsten carbide) needle holder",
  },
  { slug: "nasal-speculum", name: "Nasal Speculum", price: "60.00", image: "nasal-speculum" },
  {
    slug: "scalpel-handle-no-3",
    name: "Scalpel Handle No. 3",
    price: "10.00",
    image: "scalpel-handle-no-3",
    says: "Handle only, blades not included.",
  },
  { slug: "plaster-cutter", name: "Plaster Cutter", price: "85.00", image: "plaster-cutter" },
];

const REOPENED = [
  "extraction-forceps",
  "periosteal-elevators",
  "retractors",
  "scalpel-handles",
  "matrix-retainers",
  "impression-trays",
  "instrument-trays",
  "restorative-filling-instruments",
  "lab-instruments",
];

const BANNED = /A9-|aura9 mark|stamped|certified|\bCE\b|\bISO\b|Photo coming soon/i;
const CARBIDE = /tungsten|carbide|\bTC\b/i;

const priceText = (p: P) => `RM ${p.price}${p.unit ? ` ${p.unit}` : ""}`;
const waLink = (page: Page) =>
  page.locator("main").getByRole("link", { name: "Order on WhatsApp" }).first();
const waText = async (page: Page) =>
  decodeURIComponent((await waLink(page).getAttribute("href")) ?? "");
const addButton = (page: Page) =>
  page.locator("main").getByRole("button", { name: "Add to cart" }).first();
const added = (page: Page) =>
  page.getByRole("status").filter({ hasText: "Added to your enquiry cart" });

test.describe("20 products of January 2027", () => {
  test.beforeEach(async ({ request }) => {
    const sitemap = await (await request.get("/sitemaps/products.xml")).text();
    test.skip(!sitemap.includes("/product/plaster-cutter"), "Scripts 024-026 not in this database");
  });

  test("the site has 40 products: catalogue and sitemap", async ({ page, request }) => {
    const sitemap = await (await request.get("/sitemaps/products.xml")).text();
    expect(sitemap.match(/<loc>/g)).toHaveLength(40);
    await page.goto("/catalogue");
    await expect(page.locator("article")).toHaveCount(40);
    const names = await page.locator("article h3").allTextContents();
    expect(new Set(names).size).toBe(40);
    for (const p of PRODUCTS) {
      const c = page
        .locator("article")
        .filter({ has: page.getByRole("link", { name: p.name, exact: true }) });
      await expect(c).toHaveCount(1);
      await expect(c).toContainText(priceText(p));
      await expect(c).toContainText("In stock");
      await expect(c.locator("img")).toHaveAttribute("src", new RegExp(`${p.image}\\.png`));
      await expect(c.locator("img")).toHaveCSS("object-fit", "contain");
      if (p.options) await expect(c.getByRole("link", { name: "Choose option" })).toBeVisible();
    }
    await expect(page.locator("main")).not.toContainText(/castroviejo scissors/i);
  });

  for (const p of PRODUCTS) {
    test(`${p.name}: price, metadata, structured data, WhatsApp, photo`, async ({ page }) => {
      await page.goto(`/product/${p.slug}`);
      const main = page.locator("main");
      const h1 = page.getByRole("heading", { level: 1 });
      await expect(h1).toHaveText(p.name);
      await expect(main.getByText(`RM ${p.price}`).first()).toBeVisible();
      await expect(h1.locator("..")).toContainText(priceText(p));
      await expect(main.getByText("In stock").first()).toBeVisible();
      if (p.says) await expect(h1.locator("..")).toContainText(p.says);
      const meta = (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
      expect(meta).toContain(priceText(p));
      const ld = await page
        .locator('script[type="application/ld+json"]')
        .evaluateAll((els) => els.flatMap((e) => [JSON.parse(e.textContent ?? "{}")].flat()));
      const product = ld.find((x) => x["@type"] === "Product");
      const price = Number(p.price.replace(",", ""));
      expect(Number(product.offers.price ?? product.offers.lowPrice)).toBe(price);
      if (product.offers.highPrice) expect(Number(product.offers.highPrice)).toBe(price);
      expect(product.brand).toBeUndefined();
      expect(await waText(page)).toContain(`= RM ${p.price}`);
      await expect(main).not.toContainText(BANNED);
      const own = `${await h1.locator("..").innerText()} ${meta} ${JSON.stringify(product)}`;
      if (p.slug.startsWith("mayo-hegar")) expect(own).toMatch(CARBIDE);
      else expect(own).not.toMatch(CARBIDE);
      const img = main.locator("img").first();
      await expect(img).toHaveAttribute("src", new RegExp(`${p.image}\\.png`));
      await expect(img).toHaveCSS("object-fit", "contain");
      expect(((await img.getAttribute("alt")) ?? "").length).toBeGreaterThan(20);
      await expect
        .poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth))
        .toBeGreaterThan(0);
    });
  }

  for (const p of PRODUCTS.filter((x) => x.options)) {
    test(`${p.name}: an option must be chosen first`, async ({ page, context }) => {
      await context.route("https://wa.me/**", (r) =>
        r.fulfill({ contentType: "text/html", body: "<title>WhatsApp</title>" }),
      );
      await page.goto(`/product/${p.slug}`);
      await expect(page.locator("main input[type=radio]")).toHaveCount(p.options!.length);
      await expect(page.locator("main input[type=radio]:checked")).toHaveCount(0);
      await addButton(page).click();
      const ask = page.locator("main").getByText("Please choose an option first.");
      await expect(ask).toBeVisible();
      await expect(added(page)).toHaveCount(0);
      await waLink(page).click();
      expect(context.pages()).toHaveLength(1);
      for (const o of p.options!) {
        await page.locator("label").getByText(o, { exact: true }).click();
        await expect(ask).toHaveCount(0);
        await expect.poll(() => waText(page)).toContain(`${p.name}, ${o} × 1 = RM ${p.price}`);
      }
      await addButton(page).click();
      await expect(added(page)).toBeVisible();
    });
  }

  test("phone: the bottom bar also asks for an option", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/product/root-extraction-forceps");
    await page.getByRole("button", { name: "Add to cart" }).last().click();
    await expect(page.locator("main").getByText("Please choose an option first.")).toBeInViewport();
    await expect(added(page)).toHaveCount(0);
  });

  test("chosen options reach the cart and the WhatsApp order", async ({ page, context }) => {
    await context.route("**/api/enquiries", (r) => r.fulfill({ json: { ok: true } }));
    await context.route("https://wa.me/**", (r) =>
      r.fulfill({ contentType: "text/html", body: "<title>WhatsApp</title>" }),
    );
    for (const [slug, option] of [
      ["root-extraction-forceps", "Lower"],
      ["siqveland-matrix-retainer", "Wide"],
      ["orthodontic-height-gauge", "3.5/4.0/4.5/5.0 mm"],
      ["medicine-cup", ""],
    ] as const) {
      await page.goto(`/product/${slug}`);
      if (option) await page.locator("label").getByText(option, { exact: true }).click();
      await addButton(page).click();
      await expect(added(page)).toBeVisible();
    }
    await page.goto("/cart");
    const line = (name: string) => page.locator("main li").filter({ hasText: name }).first();
    await expect(line("Root Extraction Forceps")).toContainText("Lower");
    await expect(line("Root Extraction Forceps")).toContainText("RM 95.00");
    await expect(line("Siqveland Matrix Retainer")).toContainText("Wide");
    await expect(line("Siqveland Matrix Retainer")).toContainText("RM 22.00");

    await page.getByLabel(/^Name/).fill("Dr Test Lim");
    await page.getByLabel(/^City/).fill("Petaling Jaya");
    await page.getByLabel(/^State/).selectOption("Selangor");
    await page.getByLabel(/^Phone/).fill("012-345 6789");
    const popup = page.waitForEvent("popup");
    await page.getByRole("button", { name: "Order on WhatsApp" }).click();
    const text = new URL((await popup).url()).searchParams.get("text") ?? "";
    expect(text).toContain("• Root Extraction Forceps, Lower × 1 = RM 95.00");
    expect(text).toContain("• Siqveland Matrix Retainer, Wide × 1 = RM 22.00");
    expect(text).toContain("• Orthodontic Height Gauge, 3.5/4.0/4.5/5.0 mm × 1 = RM 32.00");
    expect(text).toContain("• Medicine Cup × 1 = RM 12.00");
    expect(text).toContain("Subtotal: RM 161.00");
  });

  test("every new product is found by its name and key search words", async ({ page }) => {
    const searches: [string, string][] = [
      ...PRODUCTS.map((p): [string, string] => [p.name, p.name]),
      ["photographic ruler", "Dental Photo Contrast Set, 6 pcs"],
      ["contraster", "Dental Photo Contrast Set, 6 pcs"],
      ["wire cutter", "Hard Wire Cutter"],
      ["molt 9", "Periosteal Elevator Molt 9"],
      ["bandage scissors", "Universal Scissors"],
      ["premium forceps", "Extraction Forceps Set, 10 pcs, Premium"],
      ["siqveland", "Siqveland Matrix Retainer"],
    ];
    test.slow();
    for (const [q, name] of searches) {
      await page.goto(`/search?q=${encodeURIComponent(q)}`);
      await expect(page.locator("article h3").first(), q).toHaveText(name);
    }
  });

  test("the 9 reopened categories show their product, without redirects or old texts", async ({
    page,
    request,
  }) => {
    const sitemap = await (await request.get("/sitemaps/categories.xml")).text();
    await page.goto("/instruments");
    for (const slug of REOPENED) {
      const path = `/instruments/${slug}`;
      await expect(page.locator("main").locator(`a[href="${path}"]`), slug).toContainText(
        "1 product",
      );
      await expect(page.locator("footer").locator(`a[href="${path}"]`)).toHaveCount(1);
      expect(sitemap).toContain(path);
    }
    await expect(page.locator("main").locator('a[href="/kits"]')).toContainText("12 products");
    for (const slug of REOPENED) {
      expect((await request.get(`/instruments/${slug}`, { maxRedirects: 0 })).status()).toBe(200);
      await page.goto(`/instruments/${slug}`);
      await expect(page.locator("article")).toHaveCount(1);
      await expect(page.locator("main")).not.toContainText(
        /Aura9|PDF catalogue|Coupland|Basic Extraction Kit|Tofflemire|Langenbeck|being added|coming soon/,
      );
    }
  });

  test("guides no longer say that these products are not listed", async ({ request }) => {
    for (const g of [
      "how-to-choose-dental-extraction-forceps",
      "perforated-vs-solid-impression-trays",
    ])
      expect(await (await request.get(`/guides/${g}`)).text()).not.toContain("not listed on the");
  });
});
