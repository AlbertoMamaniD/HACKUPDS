import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: process.env.CHAMBA_TEST_URL ?? 'http://localhost:5173',
    trace: 'on-first-retry',
    launchOptions: { executablePath: process.env.CHAMBA_BROWSER_PATH }
  },
  projects: [
    { name: 'mobile-small', use: { ...devices['Pixel 5'], viewport: { width: 320, height: 640 } } },
    { name: 'mobile', use: { ...devices['Pixel 5'], viewport: { width: 375, height: 812 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } }
  ]
});
