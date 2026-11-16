import { Page, expect } from '@playwright/test';

export abstract class BasePage {
  abstract readonly path: string;
  constructor(protected readonly page: Page) {}

  async goto() { await this.page.goto(this.path); }

  async logout() {
    await this.page.getByRole('button', { name: /logout|sign out/i }).click();
    await expect(this.page).toHaveURL(/\/login/);
  }
}