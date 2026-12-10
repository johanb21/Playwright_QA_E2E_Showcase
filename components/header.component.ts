import type { Locator, Page } from '@playwright/test';

/** Primary + secondary header shared by every page behind the login. */
export class HeaderComponent {
  protected readonly title: Locator;
  protected readonly cartLink: Locator;
  /** Only rendered while the cart has items. */
  protected readonly cartBadge: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  getTitle(): Locator {
    return this.title;
  }

  getCartLink(): Locator {
    return this.cartLink;
  }

  getCartBadge(): Locator {
    return this.cartBadge;
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
