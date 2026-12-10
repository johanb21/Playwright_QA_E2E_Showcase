import type { Locator, Page } from '@playwright/test';
import { ProductListComponent } from '../components/product-list.component';
import { StorePage } from './base.page';

export class CheckoutOverviewPage extends StorePage {
  protected readonly path = '/checkout-step-two.html';
  protected readonly title = 'Checkout: Overview';
  readonly lineItems: ProductListComponent;

  protected readonly summaryContainer: Locator;
  protected readonly finishButton: Locator;

  constructor(page: Page) {
    super(page);
    this.lineItems = new ProductListComponent(page);
    this.summaryContainer = page.getByTestId('checkout-summary-container');
    this.finishButton = page.getByTestId('finish');
  }

  getSummaryContainer(): Locator {
    return this.summaryContainer;
  }

  getFinishButton(): Locator {
    return this.finishButton;
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
