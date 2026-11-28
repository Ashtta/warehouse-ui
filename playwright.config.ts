import { defineConfig } from '@playwright/test';

const baseURL = process.env.UI_BASE_URL || process.env.BASE_URL || 'http://127.0.0.1:5173';
const jsonOutput = process.env.PLAYWRIGHT_JSON_OUTPUT_FILE;
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: jsonOutput }]],
  use: { baseURL, browserName: 'chromium', headless: true, trace: 'retain-on-failure' },
});
