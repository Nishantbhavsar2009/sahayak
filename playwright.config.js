import { defineConfig } from '@playwright/test';

// BASE_URL=https://... npx playwright test   -> runs the smoke test against a deployed site.
const external = process.env.BASE_URL;
export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  use: { baseURL: external || 'http://localhost:4317', locale: 'en-IN' },
  webServer: external ? undefined : { command: 'npm run preview', port: 4317, reuseExistingServer: false },
});
