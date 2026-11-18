import { expect, type Locator, type Page } from '@playwright/test';
import { AdminPage } from './AdminPage';

export type UserInput = {
  username: string;
  email: string;
  password: string;
  full_name: string;
  is_active: boolean;
  is_admin: boolean;
};

export class UsersPage extends AdminPage {
  readonly table: Locator;
  readonly search: Locator;
  readonly statusFilter: Locator;
  readonly roleFilter: Locator;
  readonly clear: Locator;
  readonly createHeading: Locator;
  readonly editHeading: Locator;
  readonly username: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly fullName: Locator;
  readonly active: Locator;
  readonly administrator: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByRole('table');
    this.search = page.getByPlaceholder('Search users by name, username, or email...');
    this.statusFilter = this.filterByOption('All Status');
    this.roleFilter = this.filterByOption('All Roles');
    this.clear = page.getByRole('button', { name: 'Clear', exact: true });
    this.createHeading = this.heading('Create New User');
    this.editHeading = page.getByRole('heading', { name: /^Edit User/ });
    this.username = this.form.getByLabel(/^Username/);
    this.email = this.form.getByLabel(/^Email/);
    this.password = this.form.getByLabel(/^Password/);
    this.fullName = this.form.getByLabel('Full Name', { exact: true });
    this.active = this.form.getByRole('checkbox', { name: 'Active', exact: true });
    this.administrator = this.form.getByRole('checkbox', { name: 'Admin', exact: true });
    this.saveButton = this.form.getByRole('button', { name: 'Save', exact: true });
    this.cancelButton = this.form.getByRole('button', { name: 'Cancel', exact: true });
  }

  async goto() {
    await super.goto();
    await expect(this.table).toBeVisible();
  }

  async reload() {
    await this.page.reload();
    await expect(this.table).toBeVisible();
  }

  row(email: string) {
    return this.table.getByRole('row').filter({
      has: this.page.getByRole('cell', { name: email, exact: true }),
    });
  }

  cell(email: string, text: string) {
    return this.row(email).getByRole('cell', { name: text, exact: true });
  }

  rowButton(email: string, name: string) {
    return this.row(email).getByRole('button', { name, exact: true });
  }

  async openCreate() {
    await this.page.getByRole('button', { name: 'Add User', exact: true }).click();
    await expect(this.createHeading).toBeVisible();
  }

  async openEdit(email: string) {
    await this.rowButton(email, 'Edit').click();
    await expect(this.editHeading).toBeVisible();
  }

  async fill(data: Partial<UserInput>) {
    if (data.username !== undefined) await this.username.fill(data.username);
    if (data.email !== undefined) await this.email.fill(data.email);
    if (data.full_name !== undefined) await this.fullName.fill(data.full_name);
    if (data.password !== undefined) await this.password.fill(data.password);
    if (data.is_active !== undefined) await this.active.setChecked(data.is_active);
    if (data.is_admin !== undefined) await this.administrator.setChecked(data.is_admin);
  }

  async save() {
    const method = await this.editHeading.isVisible() ? 'PUT' : 'POST';
    await this.clickAndWaitForResponse(this.saveButton, method, /\/admin\/users(?:\/\d+)?$/);
    await expect(this.form).toBeHidden();
  }

  async cancel() {
    await this.cancelButton.click();
    await expect(this.form).toBeHidden();
  }

  async beginDelete(email: string) {
    await this.rowButton(email, 'Delete').click();
  }

  async cancelDelete(email: string) {
    await this.rowButton(email, 'Cancel').click();
  }

  async confirmDelete(email: string) {
    await this.clickAndWaitForResponse(this.rowButton(email, 'Confirm'), 'DELETE', /\/admin\/users\/\d+$/);
    await expect(this.row(email)).toHaveCount(0);
  }
}
