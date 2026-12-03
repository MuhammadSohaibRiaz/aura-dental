import { expect, test } from "@playwright/test";

// Phase 4b: admin portal.

test.describe("admin access guard", () => {
  for (const path of ["/admin", "/admin/products", "/admin/quick-edit", "/admin/enquiries"]) {
    test(`${path} redirects signed-out visitors to the login page`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/login$/);
      await expect(page.getByRole("heading", { name: /admin/i })).toBeVisible();
    });
  }

  test("CSV export is not downloadable when signed out", async ({ request }) => {
    const res = await request.get("/admin/enquiries/export", { maxRedirects: 0 });
    expect([302, 303, 307, 308]).toContain(res.status());
    expect(res.headers()["location"]).toContain("/admin/login");
  });

  test("admin pages are never indexed", async ({ request }) => {
    const res = await request.get("/admin/login");
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
  });

  test("wrong password shows an error", async ({ page }) => {
    test.skip(!process.env.NEXT_PUBLIC_SUPABASE_URL, "Supabase not configured");
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill("nobody@example.com");
    await page.getByLabel("Password").fill("definitely-wrong");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.locator("form").getByRole("alert")).toContainText(
      /wrong email or password|invalid/i,
    );
  });
});

// Full edit → live page cycle. Writes to the real database, so it only runs
// when an admin login is provided:  ADMIN_TEST_EMAIL / ADMIN_TEST_PASSWORD.
// It creates its own draft product and deletes it at the end.
test.describe("admin edit updates the live site", () => {
  test.describe.configure({ mode: "serial" });
  const email = process.env.ADMIN_TEST_EMAIL;
  const password = process.env.ADMIN_TEST_PASSWORD;

  test("create → publish → rename (301) → delete", async ({ page, browserName }, info) => {
    test.skip(!email || !password, "Set ADMIN_TEST_EMAIL and ADMIN_TEST_PASSWORD to run");
    // Only against a deployed site the owner points it at (PLAYWRIGHT_BASE_URL):
    // local runs and CI never sign in with the real admin account.
    test.skip(
      !process.env.PLAYWRIGHT_BASE_URL,
      "Runs only against the live site (PLAYWRIGHT_BASE_URL)",
    );
    test.skip(info.project.name !== "desktop" || browserName !== "chromium", "Runs once");
    test.setTimeout(120_000);

    const stamp = Date.now().toString(36);
    const name = `E2E Test Instrument ${stamp}`;
    const slug = `e2e-test-instrument-${stamp}`;

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: "Sign in" }).click();
    // Fail fast with a clear reason if the account is not on the allowlist.
    const notAllowed = page.getByText("This account is not on the admin list");
    const dashboard = page.getByRole("heading", { level: 1, name: "Dashboard" });
    await expect(notAllowed.or(dashboard)).toBeVisible({ timeout: 20_000 });
    expect(
      await notAllowed.isVisible(),
      `${email} is not in admin_users: run scripts/sql/script_013 with this email`,
    ).toBe(false);

    // Create (published).
    await page.goto("/admin/products/new");
    await page.getByLabel("Product name *").fill(name);
    await expect(page.getByLabel("URL slug *")).toHaveValue(slug);
    await page.getByLabel("SKU / catalogue code *").fill(`E2E-${stamp}`);
    await page.getByLabel("Category *").selectOption({ label: "Extraction Forceps" });
    await page.getByLabel("Price (RM)").fill("12.50");
    await page.getByLabel("Published (visible on the site)").check();
    await page.getByRole("button", { name: "Create product" }).click();
    await expect(page.getByText("Saved. The live page is updated.")).toBeVisible();
    const editUrl = page.url().split("?")[0]!;

    // Live page shows it immediately (updateTag).
    await page.goto(`/product/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page.getByText("RM 12.50").first()).toBeVisible();

    // Rename slug → old URL redirects.
    await page.goto(editUrl);
    await page.getByLabel("URL slug *").fill(`${slug}-renamed`);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Saved. The live page is updated.")).toBeVisible();
    const res = await page.goto(`/product/${slug}`);
    expect(page.url()).toContain(`/product/${slug}-renamed`);
    expect(res?.status()).toBe(200);

    // Delete (clean up) → URL goes to the category.
    await page.goto(editUrl);
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Delete" }).click();
    await expect(page).toHaveURL(/\/admin\/products\?deleted=1/);
    await page.goto(`/product/${slug}-renamed`);
    expect(page.url()).toContain("/instruments/extraction-forceps");
  });
});
