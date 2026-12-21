import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : process.env.PW_SINGLE_PROCESS ? 1 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    // Kiro sandbox: Chromium only starts in single-process mode (PW_SINGLE_PROCESS=1).
    ...(process.env.PW_SINGLE_PROCESS
      ? {
          launchOptions: {
            args: ["--single-process", "--no-zygote", "--disable-gpu"],
          },
        }
      : {}),
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    // Mobile first: most visitors are on Android phones.
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  // Tests run against a production build, not `next dev`.
  // Set E2E_BASE_URL to test an already running server or a preview deploy.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: process.env.E2E_SKIP_BUILD
          ? `pnpm start --port ${PORT}`
          : `pnpm build && pnpm start --port ${PORT}`,
        url: baseURL,
        reuseExistingServer: !isCI,
        timeout: 240_000,
      },
});
