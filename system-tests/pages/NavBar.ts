import { expect, Locator, Page } from '@playwright/test';

/** Barra de navegación superior que muestran todas las páginas autenticadas. */
export class NavBar {
  private readonly nav: Locator;
  readonly logoutButton: Locator;

  constructor(private readonly page: Page) {
    this.nav = page.getByRole('navigation');
    this.logoutButton = this.nav.getByRole('button', { name: 'Logout' });
  }

  /** Enlace de la barra: Dashboard, Profile, Workouts, History o Admin. */
  link(name: string): Locator {
    return this.nav.getByRole('link', { name, exact: true });
  }

  welcome(displayName: string): Locator {
    return this.nav.getByText(`Welcome, ${displayName}!`, { exact: true });
  }

  async logout() {
    await this.logoutButton.click();
    await expect(this.page).toHaveURL(/\/login$/);
  }
}