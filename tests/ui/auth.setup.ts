import { expect, test as setup } from '../../fixtures';
import { TestData } from '../../test-data';
import { storageStatePath } from '../../utils/auth-state';

/**
 * Logs the standard user in through
 * the UI once and saves the browser state, which the cart and checkout specs load with
 * test.use({ storageState }) instead of logging in again on every test.
 */
setup('log in as standard_user and save the session', async ({ loginPage, inventoryPage, context }) => {
  const { standard } = TestData.sauceDemoUsers();

  await loginPage.open();
  await loginPage.logInWith(standard);
  await inventoryPage.waitUntilLoaded();

  //Validating the session cookie before saving it.
  const sessionCookie = (await context.cookies()).find((cookie) => cookie.name === 'session-username');
  expect(sessionCookie?.value, 'session-username cookie').toBe(standard.username);

  await context.storageState({ path: storageStatePath(standard.username) });
});
