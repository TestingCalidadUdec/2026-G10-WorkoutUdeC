import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class AdminPage extends BasePage {
  readonly path = '/admin';
  readonly adminLink: Locator;
  readonly usersTab: Locator;
  readonly exercisesTab: Locator;
  readonly templatesTab: Locator;
  readonly form: Locator;

  constructor(page: Page) {
    super(page);
    this.adminLink = page.getByRole('link', { name: 'Admin', exact: true });
    const tabs = page.getByRole('navigation', { name: 'Tabs' });
    this.usersTab = tabs.getByRole('button', { name: /User Management/ });
    this.exercisesTab = tabs.getByRole('button', { name: /Exercise Management/ });
    this.templatesTab = tabs.getByRole('button', { name: /Workout Templates/ });
    // El formulario de los modales no tiene nombre accesible: se delimita al main.
    this.form = page.getByRole('main').locator('form');
  }

  heading(name: string) {
    return this.page.getByRole('heading', { name, exact: true });
  }

  message(text: string) {
    return this.page.getByText(text, { exact: true });
  }

  async openUsers() {
    await this.usersTab.click();
    await expect(this.heading('User Management')).toBeVisible();
  }

  async openExercises() {
    await this.exercisesTab.click();
    await expect(this.heading('Exercise Management')).toBeVisible();
  }

  async openTemplates() {
    await this.templatesTab.click();
    await expect(this.heading('Workout Templates')).toBeVisible();
  }

  protected async clickAndWaitForResponse(button: Locator, method: string, path: RegExp) {
    const [response] = await Promise.all([
      this.page.waitForResponse(response =>
        response.request().method() === method
        && response.status() !== 307
        && response.status() !== 308
        && path.test(new URL(response.url()).pathname)),
      button.click(),
    ]);
    expect(response.ok(), `${method} ${new URL(response.url()).pathname}: ${response.status()}`).toBeTruthy();
  }

  protected filterByOption(name: string) {
    // Los filtros no tienen label; su opción inicial identifica cada select sin índices.
    return this.page.getByRole('combobox').filter({
      has: this.page.getByRole('option', { name, exact: true }),
    });
  }

  statistic(label: string) {
    // Cada indicador está en un div con su etiqueta y un único valor numérico.
    return this.page.locator('div').filter({
      has: this.page.getByText(label, { exact: true }),
    }).last().getByText(/^\d+$/);
  }
}
