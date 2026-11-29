// Owner: devops-engineer (config) / qa-tester (tests) · Requirements: N1, N4, N6
// Browser tests run against the built app (vite preview) with every /api/* call mocked by page.route.
// Uses the pre-installed Chromium when present (no `playwright install` needed).
import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";

const preinstalled = "/opt/pw-browsers/chromium";
const executablePath = process.env.CHROMIUM_PATH ?? (existsSync(preinstalled) ? preinstalled : undefined);

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:4173",
    trace: "off",
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npx vite preview --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
