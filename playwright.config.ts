import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  webServer: {
    command: 'npm run build && npm run preview -- --port 4322 --ignore-lock',
    port: 4322,
    reuseExistingServer: false, // never test against a running `npm run dev` (4321)
    timeout: 180_000,
  },
  use: { baseURL: 'http://localhost:4322', channel: 'chrome' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 360, height: 780 } } },
  ],
});
