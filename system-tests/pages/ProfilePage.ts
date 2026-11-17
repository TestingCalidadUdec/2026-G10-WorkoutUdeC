import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  readonly path = '/profile';
  readonly username: Locator;
  readonly email: Locator;
  readonly fullName: Locator;
  readonly currentPassword: Locator;
  readonly newPassword: Locator;
  readonly confirmNewPassword: Locator;
  readonly submit: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    // "exact" evita que "New Password" también coincida con "Confirm New Password".
    this.username = page.getByLabel('Username', { exact: true });
    this.email = page.getByLabel('Email', { exact: true });
    this.fullName = page.getByLabel('Full Name', { exact: true });
    this.currentPassword = page.getByLabel('Current Password', { exact: true });
    this.newPassword = page.getByLabel('New Password', { exact: true });
    this.confirmNewPassword = page.getByLabel('Confirm New Password', { exact: true });
    this.submit = page.getByRole('button', { name: /update profile|updating/i });
    this.successMessage = page.getByText('Profile updated successfully!');
  }

  /** Espera a que el formulario muestre los datos del usuario. */
  async waitForLoaded(username: string) {
    await expect(this.username).toHaveValue(username);
  }

  async changePassword(current: string, next: string, confirmation: string) {
    await this.currentPassword.fill(current);
    await this.newPassword.fill(next);
    await this.confirmNewPassword.fill(confirmation);
    await this.submit.click();
  }

  async expectSuccess() {
    await expect(this.successMessage).toBeVisible();
  }

  async expectError(message: string | RegExp) {
    await expect(this.page.getByText(message)).toBeVisible();
  }
}