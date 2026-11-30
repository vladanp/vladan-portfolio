import { defineConfig, devices } from "@playwright/test";

const testURL = "http://127.0.0.1:4321";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30000,
  forbidOnly: !!process.env.CI,
  expect: {
    timeout: 10000,
  },
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ["list"],
    ...(process.env.CI ? [["github"] as const] : []),
    ["html", { open: "never" }],
  ],
  use: {
    baseURL: testURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop-chrome",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 5"] },
    },
    {
      name: "desktop-webkit",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "mobile-webkit",
      use: { ...devices["iPhone 13"] },
    },
  ],
  webServer: {
    command: "astro build && astro preview --host 127.0.0.1 --port 4321",
    env: {
      ASTRO_OUT_DIR: ".astro-test-dist",
      SITE_URL: `${testURL}/`,
    },
    url: testURL,
    reuseExistingServer: false,
    timeout: 120000,
  },
  outputDir: "./e2e-results",
});
