import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4322";
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 2,
  use: {
    baseURL,
    browserName: "chromium",
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
  },
  webServer: {
    command:
      "npm run build && npm run preview -- --host 127.0.0.1 --port 4322 --ignore-lock",
    url: baseURL,
    timeout: 60_000,
    env: { ASTRO_TELEMETRY_DISABLED: "1" },
  },
});
