import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));

if (!process.env.GLOAMING_BROWSER_DSN) {
  throw new Error('Set GLOAMING_BROWSER_DSN to an empty or disposable PostgreSQL database.');
}

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.mjs',
  use: {
    baseURL: 'http://127.0.0.1:18093',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: 'node catalog-fixture.mjs',
      url: 'http://127.0.0.1:18092/search/shows',
    },
    {
      command: 'go run ./cmd/queue',
      cwd: root,
      url: 'http://127.0.0.1:18093/login.html',
      timeout: 60_000,
      env: {
        SLATE_ADDR: '127.0.0.1:18093',
        SLATE_CATALOG: 'http://127.0.0.1:18092',
        GLOAMING_DSN: process.env.GLOAMING_BROWSER_DSN,
        GLOAMING_POSTERS: fileURLToPath(new URL('test-results/posters', import.meta.url)),
        GLOAMING_ANILIST: 'off',
        GLOAMING_WIKIDATA: 'off',
        GLOAMING_REDIS: 'off',
        GLOAMING_KAFKA: 'off',
        GLOAMING_SMTP: 'off',
        GLOAMING_SEED: 'off',
      },
    },
  ],
});
