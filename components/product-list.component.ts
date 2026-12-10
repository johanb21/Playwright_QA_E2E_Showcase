import { expect, type Locator, type Page } from '@playwright/test';
import type { Product } from '../models/ui/product.model';
import { exactText } from '../utils/text';

/**
 * List of product cards. SauceDemo renders products with the same `inventory-item`
 * markup on the inventory, cart and checkout overview pages.
 */
export class ProductListComponent {
  protected readonly items: Locator;
  protected readonly itemNames: Locator;
  /** `has:` locators are resolved inside each item card, so this one is not scoped to `items`. */
  protected readonly nameInsideItem: Locator;

  constructor(page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.itemNames = this.items.getByTestId('inventory-item-name');
    this.nameInsideItem = page.getByTestId('inventory-item-name');
  }

  // Narrowing the item cards down to the one whose name element matches the exact name.
  protected itemNamed(name: string): Locator {
    return this.items.filter({ has: this.nameInsideItem.filter({ hasText: exactText(name) }) });
  }

  // Navigating to quantity based on specific item card context.
  protected itemQuantity(name: string): Locator {
    return this.itemNamed(name).getByTestId('item-quantity');
  }

  getItems(): Locator {
    return this.items;
  }

  getItemNamed(name: string): Locator {
    return this.itemNamed(name);
  }

  getItemQuantity(name: string): Locator {
    return this.itemQuantity(name);
  }

  /**
   * Reads the products currently listed. allTextContents() does not auto-wait,
   * so it first waits for the list to render at least one item.
   */
  async readProducts(): Promise<Product[]> {
    await expect(this.items.first()).toBeVisible();
    const names = await this.itemNames.allTextContents();
    return names.map((name) => ({ name: name.trim(), quantity: 0 }));
  }
}
