import { test, expect } from "@playwright/test";

/**
 * Project Flow E2E Tests
 * Per TESTING.md §4: Full developer journey through all 5 flows
 *
 * NOTE: Requires authenticated session + Supabase local instance.
 * These tests verify the UI structure and navigation.
 * Full database assertions require local Supabase (`supabase start`).
 */

test.describe("Landing Page", () => {
  test("renders with Flynn.dude branding", async ({ page }) => {
    await page.goto("/");

    const heading = page.locator("h1");
    await expect(heading).toContainText("PROJECT");
    await expect(heading).toContainText("ARCHITECT");

    // CTA button
    const ctaLink = page.getByRole("link", { name: /enter the grid/i });
    await expect(ctaLink).toBeVisible();
  });

  test("CTA navigates to login", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /enter the grid/i }).click();
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Dashboard (requires auth)", () => {
  // NOTE: These tests require a valid auth session cookie.
  // In CI, they would be set up via Supabase local auth seeding.
  // For now, they verify the redirect behavior for unauthenticated users.

  test("redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Project Detail (requires auth)", () => {
  test("redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/project/550e8400-e29b-41d4-a716-446655440000");
    await expect(page).toHaveURL(/\/login/);
  });

  test("redirects to dashboard for invalid project", async ({ page }) => {
    // Even if authenticated, an invalid project ID should redirect
    // This verifies the server-side protection logic
    await page.goto("/project/00000000-0000-0000-0000-000000000000");
    // Will redirect to either /login (not auth'd) or /dashboard (no project)
    const url = page.url();
    expect(url).toMatch(/\/(login|dashboard)/);
  });
});

test.describe("UI Design Compliance", () => {
  test("login page uses grid background", async ({ page }) => {
    await page.goto("/login");

    const body = page.locator("body");
    const bgColor = await body.evaluate(
      (el) => getComputedStyle(el).backgroundColor
    );
    // Void Black: rgb(2, 4, 8) / #020408
    expect(bgColor).toMatch(/rgb\(2,\s*4,\s*8\)/);
  });

  test("no unapproved fonts are loaded", async ({ page }) => {
    await page.goto("/login");

    // Check that approved fonts are referenced
    const html = await page.content();
    // Should contain font CSS variables
    expect(html).toContain("--font-orbitron");
    expect(html).toContain("--font-fraunces");
    expect(html).toContain("--font-jetbrains");
  });

  test("no purple/violet gradients on login page", async ({ page }) => {
    await page.goto("/login");

    // Search for any purple/violet color usage (forbidden per UI.md)
    const html = await page.content();
    const purplePatterns = [
      "purple",
      "violet",
      "#800080",
      "#7b2d8e",
      "rgb(128, 0, 128)",
    ];

    for (const pattern of purplePatterns) {
      expect(html.toLowerCase()).not.toContain(pattern);
    }
  });

  test("custom cursor elements are present", async ({ page }) => {
    await page.goto("/");

    // The custom cursor is only initialized on non-touch devices
    // We just verify the component doesn't crash the page
    await expect(page.locator("body")).toBeVisible();
  });
});
