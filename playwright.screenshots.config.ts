import { defineConfig } from "@playwright/test";

const PORT = 4337;

// Generates the screenshots in public/screenshots/ for the web manifest and the
// README rather than asserting anything. It always builds and serves its own
// copy on its own port, never reusing a running server, so the images cannot
// come from a stale or different build. HIKAM_BRANCH=main keeps the preview
// banner out of the images.
export default defineConfig({
  testDir: "./tests/screenshots",
  testMatch: "*.screenshots.ts",
  reporter: "list",
  workers: 1,
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: "chromium",
    reducedMotion: "reduce",
    // The API is answered from fixtures with page.route, which a service worker would bypass.
    serviceWorkers: "block",
    locale: "en-GB",
    timezoneId: "UTC",
  },
  webServer: {
    command: `bun run build && bunx astro preview --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { HIKAM_BRANCH: "main" },
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
