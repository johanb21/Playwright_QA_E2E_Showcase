import { test as base } from '@playwright/test';
import { RestfulBookerClient } from '../api/restful-booker.client';
import { RESTFUL_BOOKER_URL } from '../utils/env';

interface ApiFixtures {
  bookerApi: RestfulBookerClient;
}

/**
 * Gives each test a RestfulBookerClient on its own request context. The context has its own
 * base URL, independent of the project's baseURL, and is disposed after the test.
 */
export const test = base.extend<ApiFixtures>({
  bookerApi: async ({ playwright }, use) => {
    const requestContext = await playwright.request.newContext({ baseURL: RESTFUL_BOOKER_URL });
    await use(new RestfulBookerClient(requestContext));
    await requestContext.dispose();
  },
});
