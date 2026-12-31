import { defineConfig, devices } from "@playwright/test";

// Browser tests for the built site (run `npm run build` first). E2E_BASE_URL points them at a
// server that is already running, such as an older build to compare against.
const PORT = 4329;
const external = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 4,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: external ?? `http://localhost:${PORT}`, trace: "retain-on-failure" },
  webServer: external
    ? undefined
    : {
        command: `npx astro preview --port ${PORT} --ignore-lock`,
        url: `http://localhost:${PORT}/`,
        reuseExistingServer: !process.env.CI,
      },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Headless Chromium reports no mouse, which switches off every hover style.
        launchOptions: {
          args: [
            "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
          ],
        },
      },
    },
    { name: "phone", use: devices["Pixel 7"] },
    // The smaller cross-browser set: tests tagged @cross.
    { name: "firefox", use: devices["Desktop Firefox"], grep: /@cross/ },
    { name: "webkit", use: devices["Desktop Safari"], grep: /@cross/ },
  ],
});
