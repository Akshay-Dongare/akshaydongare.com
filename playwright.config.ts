import { existsSync } from "node:fs";
import { chromium, defineConfig, devices } from "@playwright/test";

// Browser tests against the production build, because what they guard only shows there: the pre-paint scripts,
// hydration falling back to a client render, and the chunks the first load fetches. The dev server differs in all three.
const PORT = 3100;

// A cloud container ships one Chromium, for the Playwright release its image was built with, and cannot download
// another. Once Dependabot moves @playwright/test past that release the browser it expects is missing, so the specs
// launch the shipped one. Anywhere else, CI included, there is no /opt/pw-browsers and nothing changes.
const PREINSTALLED = "/opt/pw-browsers/chromium";
const executablePath = !existsSync(chromium.executablePath()) && existsSync(PREINSTALLED) ? PREINSTALLED : undefined;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a spec that passes on a second try is a flake to fix, not a pass.
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    launchOptions: { executablePath },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
