import { defineConfig } from '@playwright/test';

export default defineConfig({
  testMatch: 'browser.spec.ts',
  use: {
    baseURL: 'http://drag-lab.test/',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
});
