import type { Locator, Page } from '@playwright/test';
import type { CustomerInformation } from '../models/ui/customer.model';
import { StorePage } from './base.page';

export class CheckoutInformationPage extends StorePage {
  protected readonly path = '/checkout-step-one.html';
  protected readonly title = 'Checkout: Your Information';

  protected readonly firstNameInput: Locator;
  protected readonly lastNameInput: Locator;
  protected readonly postalCodeInput: Locator;
  protected readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
  }

  getFirstNameInput(): Locator {
    return this.firstNameInput;
  }

  getLastNameInput(): Locator {
    return this.lastNameInput;
  }

  getPostalCodeInput(): Locator {
    return this.postalCodeInput;
  }

  getContinueButton(): Locator {
    return this.continueButton;
  }

  async typeFirstName(firstName: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
  }

  async typeLastName(lastName: string): Promise<void> {
    await this.lastNameInput.fill(lastName);
  }

  async typePostalCode(postalCode: string): Promise<void> {
    await this.postalCodeInput.fill(postalCode);
  }

  async fillInCustomerInfo(customer: CustomerInformation): Promise<void> {
    await this.typeFirstName(customer.firstName);
    await this.typeLastName(customer.lastName);
    await this.typePostalCode(customer.postalCode);
  }

  async clickContinueButton(): Promise<void> {
    await this.continueButton.click();
  }
}
