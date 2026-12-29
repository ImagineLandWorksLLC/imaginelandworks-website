import { defineConfig } from "@playwright/test";

// Browser tests against the built site: run `npm run build` first.
export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  use: { baseURL: "http://localhost:4330", reducedMotion: "reduce" },
  webServer: { command: "node e2e/serve.mjs", url: "http://localhost:4330/", reuseExistingServer: !process.env.CI },
});
