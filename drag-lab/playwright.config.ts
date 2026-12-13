import { defineConfig } from '@playwright/test';

export default defineConfig({
  testMatch: 'browser.spec.ts',
  use: {
    baseURL: 'https://drag-lab.test/',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
});
