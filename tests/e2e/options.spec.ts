import { expect, test, type Page } from "@playwright/test";

// The 11 products from scripts 018-023: options, prices, pictures, cart and
// WhatsApp message. The enquiry API and wa.me are intercepted, so nothing is
// saved or sent, on the live site either.

const NEW = [
  { slug: "step-plier", name: "Step Plier TC", price: "200.00", image: "step-plier" },
  {
    slug: "extraction-forceps-set-10-pcs",
    name: "Adult Extraction Forceps Set, 10 pcs",
    price: "900.00",
    image: "extraction-forceps-set-10-pcs",
  },
  {
    slug: "child-forceps-kit-7-pcs",
    name: "Child Extraction Forceps Kit, 7 pcs",
    price: "550.00",
    image: "child-forceps-kit-7-pcs",
  },
  {
    slug: "implant-torque-wrench",
    name: "Implant Torque Wrench",
    price: "160.00",
    image: "implant-torque-wrench",
  },
  { slug: "implant-driver", name: "Implant Driver", price: "55.00", image: "implant-driver-hand" },
  { slug: "sinus-lift-kit", name: "Sinus Lift Kit", price: "1,350.00", image: "sinus-lift-kit" },
  {
    slug: "castroviejo-needle-holder",
    name: "Castroviejo Needle Holder",
    price: "160.00",
    image: "castroviejo-needle-holder",
    from: true,
  },
  {
    slug: "root-elevators-serrated-tip",
    name: "Root Elevators, Serrated Tip",
    price: "45.00",
    image: "root-elevators",
  },
  {
    slug: "luxator",
    name: "Luxator",
    price: "45.00",
    image: "luxators",
  },
  {
    slug: "cryer-root-elevator",
    name: "Cryer Root Elevator",
    price: "45.00",
    image: "cryer-elevators",
  },
  {
    slug: "warwick-james-root-elevator",
    name: "Warwick James Root Elevator",
    price: "45.00",
    image: "warwick-james-elevators",
  },
];

const BANNED = /A9-|glux|GD50|AR9T/i;
// Of these, only the Step Plier TC may say this.
const CARBIDE = /tungsten|carbide|\bTC\b/i;

const card = (page: Page, name: string) =>
  page
    .locator("article")
    .filter({ has: page.getByRole("link", { name, exact: true }) })
    .first();

const waText = async (page: Page) =>
  decodeURIComponent(
    (await page
      .locator("main")
      .getByRole("link", { name: "Order on WhatsApp" })
      .first()
      .getAttribute("href")) ?? "",
  );

test.describe("products with options", () => {
  test.beforeEach(async ({ request }) => {
    const sitemap = await (await request.get("/sitemaps/products.xml")).text();
    test.skip(!sitemap.includes("/product/luxator"), "Scripts 018-023 not in this database");
  });

  test("catalogue shows all 11 with price, stock and own picture", async ({ page }) => {
    await page.goto("/catalogue");
    for (const p of NEW) {
      const c = card(page, p.name);
      await expect(c).toContainText(`${p.from ? "From " : ""}RM ${p.price}`);
      await expect(c).toContainText("In stock");
      await expect(c.locator("img")).toHaveAttribute("src", new RegExp(p.image));
    }
    await expect(page.locator("main")).not.toContainText(BANNED);
  });

  for (const p of NEW) {
    test(`${p.name}: same price on page, metadata, structured data and WhatsApp`, async ({
      page,
    }) => {
      await page.goto(`/product/${p.slug}`);
      const main = page.locator("main");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.name);
      await expect(main.getByText(`RM ${p.price}`).first()).toBeVisible();
      await expect(main.getByText("In stock").first()).toBeVisible();
      const meta = (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
      expect(meta).toContain(`${p.from ? "From " : ""}RM ${p.price}`);
      const ld = await page
        .locator('script[type="application/ld+json"]')
        .evaluateAll((els) => els.flatMap((e) => [JSON.parse(e.textContent ?? "{}")].flat()));
      const product = ld.find((x) => x["@type"] === "Product");
      expect(Number(product.offers.price ?? product.offers.lowPrice)).toBe(
        Number(p.price.replace(",", "")),
      );
      expect(product.brand).toBeUndefined();
      expect(await waText(page)).toContain(`= RM ${p.price}`);
      await expect(main).not.toContainText(BANNED);
      if (p.slug === "step-plier")
        await expect(main).toContainText(
          "TC (tungsten carbide) orthodontic plier for making step bends in archwires. Gold-coloured handles.",
        );
      else
        await expect(page.getByRole("heading", { level: 1 }).locator("..")).not.toContainText(
          CARBIDE,
        );
      await expect(main).not.toContainText(/Aura9 mark|Photo coming soon/);
      const img = main.locator("img").first();
      await expect(img).toHaveAttribute("src", new RegExp(p.image));
      await expect(img).toHaveCSS("object-fit", "contain");
      await expect
        .poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth))
        .toBeGreaterThan(0);
    });
  }

  test("Castroviejo: the price follows the size, not the head", async ({ page }) => {
    await page.goto("/product/castroviejo-needle-holder");
    const pick = async (size: string, head: string, price: string) => {
      await page.getByRole("group", { name: "Size" }).getByText(size, { exact: true }).click();
      await page.getByRole("group", { name: "Head" }).getByText(head, { exact: true }).click();
      await expect
        .poll(() => waText(page))
        .toContain(`Castroviejo Needle Holder, ${size}, ${head} × 1 = RM ${price}`);
      await expect(page.locator("main").getByText(`RM ${price}`).first()).toBeVisible();
    };
    await pick("16 cm", "Curved", "200.00");
    await pick("16 cm", "Straight", "200.00");
    await pick("14 cm", "Straight", "160.00");
    await pick("14 cm", "Curved", "160.00");
  });

  test("Torque wrench: all three types cost the same", async ({ page }) => {
    await page.goto("/product/implant-torque-wrench");
    const group = page.getByRole("group", { name: "Type" });
    for (const t of ["10-40 Ncm, grooved end", "10-40 Ncm, textured end", "10-70 Ncm, bar type"]) {
      await group.getByText(t, { exact: true }).click();
      await expect
        .poll(() => waText(page))
        .toContain(`Implant Torque Wrench, ${t} × 1 = RM 160.00`);
    }
  });

  test("Implant driver: the picture follows the type", async ({ page }) => {
    await page.goto("/product/implant-driver");
    const img = page.locator("main img").first();
    await expect(img).toHaveAttribute("src", /implant-driver-hand/);
    await page.getByText("Hex driver", { exact: true }).click();
    await expect(img).toHaveAttribute("src", /implant-driver-hex/);
    await expect(img).toHaveAttribute("alt", /hex drivers/);
    await page.getByText("Hand driver", { exact: true }).click();
    await expect(img).toHaveAttribute("src", /implant-driver-hand/);
  });

  test("chosen options and prices reach the cart and the WhatsApp order", async ({
    page,
    context,
  }) => {
    await context.route("**/api/enquiries", (r) => r.fulfill({ json: { ok: true } }));
    await context.route("https://wa.me/**", (r) =>
      r.fulfill({ contentType: "text/html", body: "<title>WhatsApp</title>" }),
    );
    const add = async (slug: string, options: string[]) => {
      await page.goto(`/product/${slug}`);
      for (const o of options) await page.locator("label").getByText(o, { exact: true }).click();
      await page.locator("main").getByRole("button", { name: "Add to cart" }).first().click();
      await expect(
        page.getByRole("status").filter({ hasText: "Added to your enquiry cart" }),
      ).toBeVisible();
    };
    await add("step-plier", ["0.75 mm"]);
    await add("implant-driver", ["Hex driver"]);
    await add("castroviejo-needle-holder", ["16 cm", "Curved"]);

    await page.goto("/cart");
    const line = (name: string) => page.locator("main li").filter({ hasText: name }).first();
    await expect(line("Step Plier TC")).toContainText("0.75 mm");
    await expect(line("Step Plier")).toContainText("RM 200.00");
    await expect(line("Implant Driver")).toContainText("Hex driver");
    await expect(line("Implant Driver")).toContainText("RM 55.00");
    await expect(line("Implant Driver").locator("img")).toHaveAttribute(
      "src",
      /implant-driver-hex/,
    );
    await expect(line("Castroviejo")).toContainText("16 cm, Curved");
    await expect(line("Castroviejo")).toContainText("RM 200.00");

    await page.getByLabel(/^Name/).fill("Dr Test Lim");
    await page.getByLabel(/^City/).fill("Petaling Jaya");
    await page.getByLabel(/^State/).selectOption("Selangor");
    await page.getByLabel(/^Phone/).fill("012-345 6789");
    const popup = page.waitForEvent("popup");
    await page.getByRole("button", { name: "Order on WhatsApp" }).click();
    const text = new URL((await popup).url()).searchParams.get("text") ?? "";
    expect(text).toContain("• Step Plier TC, 0.75 mm × 1 = RM 200.00");
    expect(text).toContain("• Implant Driver, Hex driver × 1 = RM 55.00");
    expect(text).toContain("• Castroviejo Needle Holder, 16 cm, Curved × 1 = RM 200.00");
    expect(text).toContain("Subtotal: RM 455.00");
    expect(text).toContain("Delivery: free within Malaysia");
    expect(text).not.toMatch(BANNED);
  });

  test("search finds the right product first", async ({ page }) => {
    for (const [q, name] of [
      ["castroviejo", "Castroviejo Needle Holder"],
      ["luxator", "Luxator"],
      ["luxating elevator", "Luxator"],
      ["cryer", "Cryer Root Elevator"],
      ["warwick james", "Warwick James Root Elevator"],
      ["child forceps", "Child Extraction Forceps Kit, 7 pcs"],
      ["root elevator", "Root Elevators, Serrated Tip"],
      ["dental forceps adult", "Adult Extraction Forceps Set, 10 pcs"],
      ["extracting forceps baby", "Child Extraction Forceps Kit, 7 pcs"],
    ] as const) {
      await page.goto(`/search?q=${encodeURIComponent(q)}`);
      await expect(page.locator("article h3").first(), q).toHaveText(name);
    }
  });

  test("reopened categories are in the grid, footer and sitemap, without redirects", async ({
    page,
    request,
  }) => {
    const sitemap = await (await request.get("/sitemaps/categories.xml")).text();
    for (const [slug, count] of [
      ["implant-surgical-instruments", 2],
      ["elevators-luxators", 4],
    ] as const) {
      const path = `/instruments/${slug}`;
      expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(200);
      expect(sitemap).toContain(path);
      await page.goto("/instruments");
      await expect(page.locator("main").locator(`a[href="${path}"]`)).toContainText(
        `${count} product`,
      );
      await expect(page.locator("footer").locator(`a[href="${path}"]`)).toHaveCount(1);
      await page.goto(path);
      await expect(page.locator("article")).toHaveCount(count);
      await expect(page.locator("main")).not.toContainText(
        /Coupland|Bein|Basic Extraction Kit|coming soon/,
      );
    }
  });

  test("adult forceps set: the box photo is second", async ({ page }) => {
    await page.goto("/product/extraction-forceps-set-10-pcs");
    const img = page.locator("main img").first();
    await expect(img).toHaveAttribute("src", /10-pcs\.png/);
    await page.getByRole("button", { name: "Show image 2 of 2" }).click();
    await expect(img).toHaveAttribute("src", /10-pcs-box\.png/);
  });

  test("Luxator: old address redirects for good and the old name is gone", async ({
    page,
    request,
  }) => {
    const old = await request.get("/product/coupland-root-elevator", { maxRedirects: 0 });
    expect([301, 308]).toContain(old.status());
    expect(old.headers()["location"]).toMatch(/\/product\/luxator$/);
    await page.goto("/search?q=root%20elevator");
    await expect(page.locator("article h3").filter({ hasText: /^Luxator$/ })).toHaveCount(1);
    for (const path of [
      "/",
      "/catalogue",
      "/instruments",
      "/instruments/elevators-luxators",
      "/product/luxator",
      "/product/cryer-root-elevator",
      "/product/warwick-james-root-elevator",
      "/product/root-elevators-serrated-tip",
      "/cart",
      "/search",
      "/sitemaps/products.xml",
      "/feeds/google-merchant.xml",
      "/feeds/meta-catalog.csv",
    ])
      expect(await (await request.get(path)).text(), path).not.toMatch(/coupland/i);
  });

  test("home and kits show the sets, newest last", async ({ page }) => {
    const names = [
      "Examination Set",
      "Adult Extraction Forceps Set, 10 pcs",
      "Child Extraction Forceps Kit, 7 pcs",
      "Sinus Lift Kit",
      "Periotome Set",
      "PDL Root Elevators Set, 7 pcs",
      "Micro Surgery Instruments Set",
      "Dental Chisel Set",
    ];
    await page.goto("/");
    const section = page.locator('section[aria-labelledby="kits-heading"]');
    await expect(section.locator("article h3")).toHaveText(names);
    await page.goto("/kits");
    await expect(page.locator("article h3")).toHaveText([
      ...names,
      "Extraction Forceps Set, 10 pcs, Premium",
      "Dental Photo Contrast Set, 6 pcs",
      "Impression Trays Set, 8 pcs",
      "Composite Filling Set, 6 pcs",
    ]);
  });

  test("feeds use the picture and price of each option", async ({ request }) => {
    const feed = await (await request.get("/feeds/google-merchant.xml")).text();
    const item = (id: string) => feed.split("<item>").find((x) => x.includes(`>${id}<`)) ?? "";
    expect(item("A9-IMPLANT-DRIVER-HEX")).toContain("implant-driver-hex.png");
    expect(item("A9-CASTROVIEJO-16C")).toContain("200.00 MYR");
    expect(item("A9-CASTROVIEJO-14C")).toContain("160.00 MYR");
  });
});

test("contact email and free delivery are shown", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator("main").getByRole("link", { name: "info@aura9.my" })).toBeVisible();
  await page.goto("/shipping-returns");
  await expect(page.locator("main")).toContainText(
    "Free delivery: On every order, anywhere in Malaysia, including Sabah and Sarawak.",
  );
});

test("no page claims that the instruments carry a mark", async ({ request }) => {
  const paths: string[] = [];
  for (const s of ["pages", "categories", "products", "guides"]) {
    const xml = await (await request.get(`/sitemaps/${s}.xml`)).text();
    for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) paths.push(new URL(loc!).pathname);
  }
  expect(paths.length).toBeGreaterThan(5);
  for (const path of [...new Set(paths)]) {
    const html = await (await request.get(path)).text();
    const text = html
      .replace(/<!-- -->/g, "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ");
    expect(text, path).not.toMatch(/stamped|aura9[ -]mark|brand mark/i);
  }
});
