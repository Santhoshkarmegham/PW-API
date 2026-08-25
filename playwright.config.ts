import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  features: 'src/features/**/*.feature',
  steps: ['src/fixtures/api.fixture.ts', 'src/steps/**/*.ts'],
});

export default defineConfig({
  testDir,
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'retain-on-failure',
  },
  webServer:
    process.env.ENV === 'uat'
      ? undefined
      : {
          command: 'node scripts/mock-api.cjs',
          url: 'http://127.0.0.1:3100/health',
          reuseExistingServer: true,
        },
});
