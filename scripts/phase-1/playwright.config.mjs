import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const origin = 'http://127.0.0.1:8788';
const channel = process.env.LQ_CHROMIUM_CHANNEL;
export default defineConfig({
  testDir: '.',
  testMatch: 'browser.spec.mjs',
  outputDir: '../../test-results/phase-1',
  timeout: 35_000,
  workers: 1,
  reporter: [['list'], ['json', { outputFile: 'test-results/phase-1-results.json' }]],
  use: { baseURL: origin, viewport: { width: 1280, height: 960 }, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', ...(channel ? { channel } : {}) } },
    ...(process.env.LQ_FIREFOX === '1' ? [{ name: 'firefox', use: { browserName: 'firefox' } }] : []),
  ],
  webServer: {
    command: 'node scripts/phase-1/local.mjs',
    cwd: root,
    url: origin + '/api/ready',
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
  },
});
