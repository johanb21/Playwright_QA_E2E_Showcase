import type { Locator, Page } from '@playwright/test';
import { StorePage } from './base.page';

export class CheckoutCompletePage extends StorePage {
  protected readonly path = '/checkout-complete.html';
  protected readonly title = 'Checkout: Complete!';

  protected readonly confirmationHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.confirmationHeader = page.getByTestId('complete-header');
  }

  getConfirmationHeader(): Locator {
    return this.confirmationHeader;
  }
}
