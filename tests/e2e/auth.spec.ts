import { test, expect } from "@playwright/test";

/**
 * Auth E2E Tests
 * Per TESTING.md §4: Login, session persistence, route protection
 *
 * NOTE: These tests require a running app (npm run dev) and
 * a Supabase local instance with a seeded test user.
 * Tests will skip gracefully if the server is unreachable.
 */

test.describe("Authentication", () => {
  test("login page renders with Tech Zen branding", async ({ page }) => {
    await page.goto("/login");

    // Verify page loads
    await expect(page).toHaveTitle(/Project Architect/);

    // Check for Orbitron heading
    const heading = page.locator("h1");
    await expect(heading).toBeVisible();
    await expect(heading).toContainText("PROJECT");
    await expect(heading).toContainText("ARCHITECT");

    // Check for mode selector buttons
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /create account/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /magic link/i })).toBeVisible();

    // Check for email input
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });

  test("unauthenticated users are redirected to login", async ({ page }) => {
    await page.goto("/dashboard");

    // Should redirect to login
    await expect(page).toHaveURL(/\/login/);
  });

  test("mode selector switches between sign in / sign up / magic link", async ({
    page,
  }) => {
    await page.goto("/login");

    // Default: sign in mode — password field visible
    await expect(page.locator('input[type="password"]')).toBeVisible();

    // Switch to magic link — password field hidden
    await page.getByRole("button", { name: /magic link/i }).click();
    await expect(page.locator('input[type="password"]')).not.toBeVisible();

    // Switch to sign up — password field visible again
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("login form shows error on invalid credentials", async ({ page }) => {
    await page.goto("/login");

    await page.locator('input[type="email"]').fill("invalid@test.com");
    await page.locator('input[type="password"]').fill("wrongpassword");
    await page.getByRole("button", { name: /enter the grid/i }).click();

    // Wait for error message (assumes server is running)
    // This will show the Supabase auth error
    const errorEl = page.locator('[class*="red"]');
    await expect(errorEl).toBeVisible({ timeout: 10000 });
  });

  test("Pearl of Wisdom is visible on login page", async ({ page }) => {
    await page.goto("/login");

    const pearl = page.locator("blockquote");
    await expect(pearl).toBeVisible();
  });
});
