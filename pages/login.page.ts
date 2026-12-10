import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../models/shared/credentials.model';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  protected readonly path = '/';

  protected readonly usernameInput: Locator;
  protected readonly passwordInput: Locator;
  protected readonly loginButton: Locator;
  protected readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
  }

  getUsernameInput(): Locator {
    return this.usernameInput;
  }

  getPasswordInput(): Locator {
    return this.passwordInput;
  }

  getLoginButton(): Locator {
    return this.loginButton;
  }

  getErrorMessage(): Locator {
    return this.errorMessage;
  }

  // fill() clears the field before typing, so no separate clear() is needed.
  async typeUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
  }

  async typePassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickLoginButton(): Promise<void> {
    await this.loginButton.click();
  }

  async logInWith({ username, password }: Credentials): Promise<void> {
    await this.typeUsername(username);
    await this.typePassword(password);
    await this.clickLoginButton();
  }

  protected landmark(): Locator {
    return this.loginButton;
  }
}
