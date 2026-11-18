import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RegisterData {
  fullName?: string;
  username: string;
  email: string;
  password: string;
  /** Si se omite, se usa la misma contraseña. */
  confirmPassword?: string;
}

export class RegisterPage extends BasePage {
  readonly path = '/register';
  readonly fullName: Locator;
  readonly username: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly submit: Locator;
  readonly loginLink: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    // Los labels llevan " *" en los campos obligatorios; "exact" evita que
    // "Password *" también coincida con "Confirm Password *".
    this.fullName = page.getByLabel('Full Name', { exact: true });
    this.username = page.getByLabel('Username *', { exact: true });
    this.email = page.getByLabel('Email *', { exact: true });
    this.password = page.getByLabel('Password *', { exact: true });
    this.confirmPassword = page.getByLabel('Confirm Password *', { exact: true });
    this.submit = page.getByRole('button', { name: /create account|creating account/i });
    this.loginLink = page.getByRole('link', { name: /sign in to your existing account/i });
    this.successMessage = page.getByText(/Account created successfully/);
  }

  async fill(data: RegisterData) {
    await this.fullName.fill(data.fullName ?? '');
    await this.username.fill(data.username);
    await this.email.fill(data.email);
    await this.password.fill(data.password);
    await this.confirmPassword.fill(data.confirmPassword ?? data.password);
  }

  async register(data: RegisterData) {
    await this.fill(data);
    await this.submit.click();
  }

  async expectSuccess() {
    await expect(this.successMessage).toBeVisible();
  }

  async expectError(message: string | RegExp) {
    await expect(this.page.getByText(message)).toBeVisible();
  }
}