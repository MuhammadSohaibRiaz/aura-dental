import { expect, test } from "@playwright/test";

// Phase 4: enquiry cart → WhatsApp. The enquiry API and wa.me are intercepted,
// so these tests never write to the real database or open WhatsApp.

test.describe("enquiry cart", () => {
  test.beforeEach(async ({ request }) => {
    const res = await request.get("/product/coupland-elevator");
    test.skip(res.status() !== 200, "No seeded catalogue in this build");
  });

  test("empty cart shows a browse prompt", async ({ page }) => {
    await page.goto("/cart");
    await expect(page.getByText("Your enquiry cart is empty.")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("cart builds the WhatsApp order and saves the enquiry", async ({ page, context }) => {
    let saved: Record<string, unknown> | null = null;
    await context.route("**/api/enquiries", async (route) => {
      saved = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({ json: { ok: true } });
    });
    await context.route("https://wa.me/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<title>WhatsApp</title>" }),
    );

    // Product without variants (quick add from its page).
    await page.goto("/product/columbia-curette-13-14");
    await page.locator("main").getByRole("button", { name: "Add to cart" }).first().click();
    await expect(
      page.getByRole("status").filter({ hasText: "Added to your enquiry cart" }),
    ).toBeVisible();

    // Variant product: choose No. 2, quantity 2.
    await page.goto("/product/coupland-elevator");
    await page.locator("label", { hasText: "No. 2 (Fig. 2C), medium" }).click();
    await page.getByRole("button", { name: "Increase quantity" }).first().click();
    await page.locator("main").getByRole("button", { name: "Add to cart" }).first().click();

    await page.goto("/cart");
    await expect(page.getByRole("heading", { name: "3 items" })).toBeVisible();
    await expect(page.getByText("No. 2 (Fig. 2C), medium · SKU 786-303")).toBeVisible();

    // Validation: required fields.
    await page.getByRole("button", { name: "Order on WhatsApp" }).click();
    await expect(page.getByText("Please enter your name")).toBeVisible();
    await expect(page.getByLabel(/^Name/)).toBeFocused();

    await page.getByLabel(/^Name/).fill("Dr Test Lim");
    await page.getByLabel(/^Clinic/).fill("Klinik Pergigian Ujian");
    await page.getByLabel(/^City/).fill("Petaling Jaya");
    await page.getByLabel(/^State/).selectOption("Selangor");
    await page.getByLabel(/^Phone/).fill("012-345 6789");

    const popupPromise = page.waitForEvent("popup");
    await page.getByRole("button", { name: "Order on WhatsApp" }).click();
    const popup = await popupPromise;

    const url = new URL(popup.url());
    expect(url.origin + url.pathname).toBe("https://wa.me/601111860592");
    const text = url.searchParams.get("text") ?? "";
    expect(text).toContain("I'd like to order:");
    expect(text).toContain("Columbia Universal Curette 13/14 (786-906) × 1 = price on request");
    expect(text).toContain(
      "Coupland Elevator (Chisel), No. 1, 2 & 3, No. 2 (Fig. 2C), medium (786-303) × 2",
    );
    expect(text).toContain("Prices: please quote");
    expect(text).toContain("Name: Dr Test Lim");
    expect(text).toContain("Clinic: Klinik Pergigian Ujian");
    expect(text).toContain("Location: Petaling Jaya, Selangor");
    expect(text).toContain("Phone: 0123456789");
    const ref = text.match(/Ref: ([0-9A-F]{8})/)?.[1];
    expect(ref).toBeTruthy();

    await expect(page.getByText(`Ref ${ref}`)).toBeVisible();
    await expect.poll(() => saved).not.toBeNull();
    const body = saved as unknown as {
      id: string;
      channel: string;
      lines: { sku: string; qty: number }[];
      customer: { name: string; state: string };
    };
    expect(body.id.slice(0, 8).toUpperCase()).toBe(ref);
    expect(body.channel).toBe("whatsapp");
    expect(body.customer).toMatchObject({ name: "Dr Test Lim", state: "Selangor" });
    expect(body.lines.map((l) => [l.sku, l.qty])).toEqual([
      ["786-906", 1],
      ["786-303", 2],
    ]);

    // Details are remembered for the next order.
    await page.reload();
    await expect(page.getByLabel(/^Name/)).toHaveValue("Dr Test Lim");
  });
});

test.describe("enquiry API guards", () => {
  test("rejects invalid bodies and other origins without saving", async ({ request, baseURL }) => {
    const bad = await request.post("/api/enquiries", { data: { foo: 1 } });
    expect(bad.status()).toBe(400);

    const cross = await request.post("/api/enquiries", {
      data: {},
      headers: { origin: "https://evil.example" },
    });
    expect(cross.status()).toBe(403);

    // Honeypot filled: accepted silently, never stored.
    const bot = await request.post("/api/enquiries", {
      headers: { origin: baseURL ?? "" },
      data: {
        id: "3f2c1a8e-1b2c-4d5e-8f90-a1b2c3d4e5f6",
        channel: "whatsapp",
        lines: [{ kind: "product", id: "x", sku: "x", qty: 1 }],
        customer: { name: "Bot", city: "KL", state: "Selangor", phone: "0123456789" },
        website: "http://spam.example",
      },
    });
    expect(bot.status()).toBe(200);
  });
});
