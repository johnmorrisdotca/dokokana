import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  use: { baseURL: "http://127.0.0.1:9526" },
  webServer: { command: "node scripts/dev.mjs 9526", url: "http://127.0.0.1:9526", reuseExistingServer: false },
});
