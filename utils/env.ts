/**
 * Base URLs of the applications under test. Single source of truth for playwright.config.ts,
 * the page objects and the API client. Override them per run with environment variables, e.g.
 * SAUCE_DEMO_URL=https://staging.example.com npm run test:ui
 */
export const SAUCE_DEMO_URL = process.env.SAUCE_DEMO_URL ?? 'https://www.saucedemo.com';
export const RESTFUL_BOOKER_URL = process.env.RESTFUL_BOOKER_URL ?? 'https://restful-booker.herokuapp.com';
