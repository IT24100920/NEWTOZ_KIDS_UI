import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT || 3100);

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  reporter: [["list"]],
  use: {
    baseURL: process.env.TEST_BASE_URL || `http://localhost:${port}`,
    // Uses the installed Google Chrome. Remove this line after running
    // `npx playwright install chromium` to use Playwright's own browser.
    channel: "chrome",
  },
  webServer: process.env.TEST_BASE_URL
    ? undefined
    : {
        command: `npm run dev -- --port ${port}`,
        url: `http://localhost:${port}`,
        reuseExistingServer: false,
        timeout: 120_000,
      },
});
