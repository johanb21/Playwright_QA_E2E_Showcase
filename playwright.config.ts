import { defineConfig, devices } from '@playwright/test';
import { SAUCE_DEMO_URL } from './utils/env';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI, // a stray test.only fails the CI run instead of silently skipping the rest
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 8_000 },

  /**
   *  - list:  terminal output
   *  - html:  HTML report with traces and screenshots -> reports/html/index.html
   *  - github: inline failure annotations in GitHub Actions (CI only)
   */
  reporter: [
    ...(isCI ? [['github'] as const] : []),
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
  ],
  outputDir: 'test-results',

  use: {
    // page.getByTestId('x') resolves to [data-test="x"], the attribute SauceDemo uses.
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },

  projects: [
    {
      // Request-only specs: no browser is launched because they never use `page`.
      name: 'api',
      testDir: './tests/api',
    },
    {
      // Logs in once and saves the browser state for the UI specs (Playwright's cy.session).
      name: 'ui-setup',
      testDir: './tests/ui',
      testMatch: /.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: SAUCE_DEMO_URL, viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      dependencies: ['ui-setup'],
      use: { ...devices['Desktop Chrome'], baseURL: SAUCE_DEMO_URL, viewport: { width: 1280, height: 800 } },
    },
  ],
});
