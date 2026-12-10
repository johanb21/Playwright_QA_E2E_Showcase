import { expect, test } from '../../fixtures';
import type { CustomerInformation } from '../../models/ui/customer.model';
import { TestData } from '../../test-data';
import { storageStatePath } from '../../utils/auth-state';

test.describe('SauceDemo: Checkout Test Suite', () => {
  //Starting logged in as standard_user (session saved by auth.setup.ts).
  test.use({ storageState: storageStatePath(TestData.sauceDemoUsers().standard.username) });

  let customer: CustomerInformation;

  test.beforeEach(async ({ inventoryPage }) => {
    //Defining customer and opening the inventory.
    customer = TestData.customer();
    await inventoryPage.open();
  });

  test('completes the purchase of two distinct products and confirms the order', async ({
    page,
    inventoryPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    //ADDING PRODUCTS TO CART.
    await expect(page).toHaveURL(inventoryPage.getUrl());
    await expect(inventoryPage.header.getTitle()).toBeVisible();
    const selectedProducts = await inventoryPage.addRandomProductsToCart(2);

    await inventoryPage.header.openCart();
    await cartPage.waitUntilLoaded();
    await expect(page).toHaveURL(cartPage.getUrl());
    await expect(cartPage.header.getTitle()).toBeVisible();

    //PROCEEDING TO CHECKOUT.
    await cartPage.clickCheckoutButton();
    await checkoutInformationPage.waitUntilLoaded();
    await expect(page).toHaveURL(checkoutInformationPage.getUrl());
    await expect(checkoutInformationPage.header.getTitle()).toBeVisible();

    //FILLING IN CUSTOMER INFO.
    await checkoutInformationPage.fillInCustomerInfo(customer);
    await checkoutInformationPage.clickContinueButton();
    await checkoutOverviewPage.waitUntilLoaded();
    await expect(page).toHaveURL(checkoutOverviewPage.getUrl());
    await expect(checkoutOverviewPage.header.getTitle()).toBeVisible();

    //Validating that only the selected products reach the order summary.
    await expect(checkoutOverviewPage.lineItems.getItems()).toHaveCount(selectedProducts.length);
    for (const product of selectedProducts) {
      //Validating that the correct product is added.
      await expect(checkoutOverviewPage.lineItems.getItemNamed(product.name)).toBeVisible();
      //Validating that specifically 1 instance of the product was added.
      await expect(checkoutOverviewPage.lineItems.getItemQuantity(product.name)).toBeVisible();
      await expect(checkoutOverviewPage.lineItems.getItemQuantity(product.name)).toHaveText(product.quantity.toString());
    }
    await expect(checkoutOverviewPage.getSummaryContainer()).toBeVisible();

    //FINALIZING PAYMENT.
    await checkoutOverviewPage.finish();
    await checkoutCompletePage.waitUntilLoaded();
    await expect(page).toHaveURL(checkoutCompletePage.getUrl());
    await expect(checkoutCompletePage.header.getTitle()).toBeVisible();

    //VALIDATING COMPLETION AND CART DISPOSAL.
    await expect(checkoutCompletePage.getConfirmationHeader()).toHaveText('Thank you for your order!');
    await expect(checkoutCompletePage.header.getCartBadge()).toHaveCount(0);
  });
});
