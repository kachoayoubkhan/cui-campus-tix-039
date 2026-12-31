import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const baseURL = 'http://localhost:3219';
const chrome = existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe');

export default defineConfig({
  testDir: './e2e',
  timeout: 100_000,
  expect: { timeout: 15000 },
  workers: 1,
  reporter: 'list',
  use: {
    baseURL, channel: chrome ? 'chrome' : undefined,
    viewport: {width: 1440, height: 960}, screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node node_modules/next/dist/bin/next dev -p 3219 -H 127.0.0.1',
    url: baseURL,
    timeout: 120000,
    reuseExistingServer: false,
    env: {NEXTAUTH_URL: baseURL, API_BASE_URL: baseURL + '/api/v1',
      NEXTAUTH_SECRET: randomUUID(), BOOKING_TEST_ID: randomUUID(), NEXT_TELEMETRY_DISABLED: '1'},
  },
});
