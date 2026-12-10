import type { Locator, Page } from '@playwright/test';
import { ProductListComponent } from '../components/product-list.component';
import { StorePage } from './base.page';

export class CartPage extends StorePage {
  protected readonly path = '/cart.html';
  protected readonly title = 'Your Cart';
  readonly lineItems: ProductListComponent;

  protected readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.lineItems = new ProductListComponent(page);
    this.checkoutButton = page.getByTestId('checkout');
  }

  getCheckoutButton(): Locator {
    return this.checkoutButton;
  }

  async clickCheckoutButton(): Promise<void> {
    await this.checkoutButton.click();
  }
}
