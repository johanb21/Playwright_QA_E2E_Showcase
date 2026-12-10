import { expect, test } from '../../fixtures';
import type { UsersData } from '../../models/shared/test-data.model';
import { TestData } from '../../test-data';

test.describe('SauceDemo: Login Test Suite', () => {
  let users: UsersData;

  test.beforeEach(async ({ loginPage }) => {
    users = TestData.sauceDemoUsers();
    await loginPage.open();
  });

  test('should successfully login a standard user', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.logInWith(users.standard);

    await expect(page).toHaveURL(inventoryPage.getUrl());
    await expect(inventoryPage.header.getTitle()).toHaveText('Products');
    await expect(inventoryPage.products.getItems()).not.toHaveCount(0);
  });

  test('should prevent a locked user from logging in (negative test case)', async ({ page, loginPage }) => {
    await loginPage.logInWith(users.lockedOut);

    await expect(loginPage.getErrorMessage()).toBeVisible();
    await expect(loginPage.getErrorMessage()).toHaveText('Epic sadface: Sorry, this user has been locked out.');
    await expect(page).toHaveURL(loginPage.getUrl());
  });
});
