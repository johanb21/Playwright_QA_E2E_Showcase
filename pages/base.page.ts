import { expect, type Locator, type Page } from '@playwright/test';
import { HeaderComponent } from '../components/header.component';
import { SAUCE_DEMO_URL } from '../utils/env';

export abstract class BasePage {
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  /** Full URL the page is expected at: baseURL + path. */
  getUrl(): string {
    return new URL(this.path, SAUCE_DEMO_URL).href;
  }

  /**
   * SauceDemo is a single-page app on a static host: deep links such as /inventory.html
   * get HTTP 404, but the app still loads and renders the route. page.goto() only throws on
   * network errors, not on HTTP status codes, and waitUntilLoaded() is what proves the page
   * is really there.
   */
  async open(): Promise<void> {
    await this.page.goto(this.path);
    await this.waitUntilLoaded();
  }

  /**
   * Synchronisation point for page transitions: the URL has changed AND the page's own
   * landmark is rendered. Both are web-first assertions that retry until they pass or time out.
   */
  async waitUntilLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(this.getUrl());
    await expect(this.landmark()).toBeVisible();
  }

  protected abstract landmark(): Locator;
}

/** A page behind the login: it has the shared header and a page title. */
export abstract class StorePage extends BasePage {
  readonly header: HeaderComponent;
  protected abstract readonly title: string;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
  }

  /** Besides the URL, the header title must show this page's own title. */
  override async waitUntilLoaded(): Promise<void> {
    await super.waitUntilLoaded();
    await expect(this.header.getTitle()).toHaveText(this.title);
  }

  protected landmark(): Locator {
    return this.header.getTitle();
  }
}
