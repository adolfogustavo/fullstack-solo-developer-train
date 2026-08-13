import { defineConfig, devices } from '@playwright/test';

export const testOTP = '123456';

export default defineConfig({
  testDir: './src',
  testMatch: '**/tests/e2e/*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:6174',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: `TEST_OTP=${testOTP} ADMIN_EMAIL=admin@e2e.com NODE_ENV=test BACKEND_PORT=4002 bun run start:test`,
      url: 'http://localhost:4002/health',
      cwd: '../backend',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'bun run start -- --port 6174',
      url: 'http://localhost:6174',
      reuseExistingServer: !process.env.CI,
      env: { VITE_API_URL: 'http://localhost:4002' },
    },
  ],
});
