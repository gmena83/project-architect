import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright Configuration — Phase 5
 * Per TESTING.md §2: @playwright/test for E2E
 * Per TESTING.md §4: Simulate developer journey through all flows
 */

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30000,
  retries: 0,
  workers: 1, // Single-player app — serial execution
  reporter: [["list"], ["html", { open: "never" }]],

  use: {
    baseURL: "http://localhost:3000",
    screenshot: "only-on-failure",
    trace: "on-first-retry",
    headless: true,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  // Start dev server automatically
  webServer: {
    command: "npm run dev",
    port: 3000,
    reuseExistingServer: true,
    timeout: 60000,
  },
});
