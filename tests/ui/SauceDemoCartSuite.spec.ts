import { expect, test } from '../../fixtures';
import { TestData } from '../../test-data';
import { storageStatePath } from '../../utils/auth-state';

test.describe('SauceDemo: Cart Test Suite', () => {
  //Starting logged in as standard_user (session saved by auth.setup.ts).
  test.use({ storageState: storageStatePath(TestData.sauceDemoUsers().standard.username) });

  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.open();
  });

  test('should add 2 distinct products to the cart dynamically', async ({ page, inventoryPage, cartPage }) => {
    await expect(page).toHaveURL(inventoryPage.getUrl());
    await expect(inventoryPage.header.getTitle()).toBeVisible();
    const selectedProducts = await inventoryPage.addRandomProductsToCart(2);
    //Validating Cart preview.
    await expect(inventoryPage.header.getCartBadge()).toHaveText('2');

    await inventoryPage.header.openCart();
    await cartPage.waitUntilLoaded();
    await expect(page).toHaveURL(cartPage.getUrl());
    await expect(cartPage.header.getTitle()).toBeVisible();

    //Validating products added: exactly the 2 selected, no more.
    expect(selectedProducts, 'distinct products selected').toHaveLength(2);
    await expect(cartPage.lineItems.getItems()).toHaveCount(selectedProducts.length);
    for (const product of selectedProducts) {
      //Validating product info and that 1 instance of each product was added.
      await expect(cartPage.lineItems.getItemNamed(product.name)).toBeVisible();
      await expect(cartPage.lineItems.getItemQuantity(product.name)).toHaveText(product.quantity.toString());
    }
  });
});
