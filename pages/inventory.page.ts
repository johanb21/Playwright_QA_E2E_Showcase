import { expect, test, type Locator, type Page } from '@playwright/test';
import { ProductListComponent } from '../components/product-list.component';
import type { Product } from '../models/ui/product.model';
import { sampleSize } from '../utils/random';
import { StorePage } from './base.page';

export class InventoryPage extends StorePage {
  protected readonly path = '/inventory.html';
  protected readonly title = 'Products';
  readonly products: ProductListComponent;

  constructor(page: Page) {
    super(page);
    this.products = new ProductListComponent(page);
  }

  /** Each card's button has a product-specific data-test (e.g. add-to-cart-sauce-labs-backpack), hence the prefix match. */
  protected addToCartButton(productName: string): Locator {
    return this.products.getItemNamed(productName).getByTestId(/^add-to-cart/);
  }

  protected removeButton(productName: string): Locator {
    return this.products.getItemNamed(productName).getByTestId(/^remove/);
  }

  getAddToCartButton(productName: string): Locator {
    return this.addToCartButton(productName);
  }

  getRemoveButton(productName: string): Locator {
    return this.removeButton(productName);
  }

  async availableProducts(): Promise<Product[]> {
    return this.products.readProducts();
  }

  /** Adds a product and waits for its button to flip to "Remove", which confirms the cart was updated. */
  async addToCart(productName: string): Promise<void> {
    await test.step(`Add "${productName}" to the cart`, async () => {
      await this.addToCartButton(productName).click();
      await expect(this.removeButton(productName)).toBeVisible();
    });
  }

  /**
   * Picks `count` different products at random from the ones listed, adds them to the cart
   * and returns them, so the spec can check the cart and checkout against what was picked.
   */
  async addRandomProductsToCart(count: number): Promise<Product[]> {
    const listed = await this.availableProducts();
    const available = listed.filter((product, index) => listed.findIndex((p) => p.name === product.name) === index);
    if (available.length < count) {
      throw new Error(`Need ${count} distinct products, but only ${available.length} are listed`);
    }
    const selected = sampleSize(available, count);
    test.info().annotations.push({
      type: 'Selected products',
      description: selected.map((product) => product.name).join(', '),
    });
    for (const product of selected) {
      await this.addToCart(product.name);
      product.quantity += 1;
    }
    return selected;
  }
}
