import { expect, type Locator, type Page } from '@playwright/test';
import { AdminPage } from './AdminPage';

export type ExerciseInput = {
  name: string;
  exercise_type: 'WEIGHT_BASED' | 'TIME_BASED';
  muscle_group: string;
  equipment: string;
  description: string;
  instructions: string;
  is_active: boolean;
};

export class ExercisesPage extends AdminPage {
  readonly table: Locator;
  readonly search: Locator;
  readonly typeFilter: Locator;
  readonly muscleFilter: Locator;
  readonly equipmentFilter: Locator;
  readonly statusFilter: Locator;
  readonly clear: Locator;
  readonly createHeading: Locator;
  readonly editHeading: Locator;
  readonly name: Locator;
  readonly type: Locator;
  readonly muscle: Locator;
  readonly equipment: Locator;
  readonly description: Locator;
  readonly instructions: Locator;
  readonly active: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByRole('table');
    this.search = page.getByPlaceholder('Search exercises...', { exact: true });
    this.typeFilter = this.filterByOption('All Types');
    this.muscleFilter = this.filterByOption('All Muscles');
    this.equipmentFilter = this.filterByOption('All Equipment');
    this.statusFilter = this.filterByOption('All Status');
    this.clear = page.getByRole('button', { name: 'Clear', exact: true });
    this.createHeading = this.heading('Create New Exercise');
    this.editHeading = this.heading('Edit Exercise');
    this.name = this.form.getByLabel(/^Exercise Name/);
    this.type = this.form.getByLabel(/^Exercise Type/);
    this.muscle = this.form.getByLabel('Muscle Group', { exact: true });
    this.equipment = this.form.getByLabel('Equipment', { exact: true });
    this.description = this.form.getByLabel('Description', { exact: true });
    this.instructions = this.form.getByLabel('Instructions', { exact: true });
    this.active = this.form.getByRole('checkbox', { name: 'Active (visible to users)', exact: true });
    this.saveButton = this.form.getByRole('button', { name: 'Save', exact: true });
  }

  async goto() {
    await super.goto();
    await this.openExercises();
    await expect(this.table).toBeVisible();
  }

  async reload() {
    await this.page.reload();
    await this.openExercises();
    await expect(this.table).toBeVisible();
  }

  row(name: string) {
    return this.table.getByRole('row').filter({ has: this.page.getByText(name, { exact: true }) });
  }

  cell(name: string, text: string) {
    return this.row(name).getByRole('cell', { name: text, exact: true });
  }

  async openCreate() {
    await this.page.getByRole('button', { name: 'Add Exercise', exact: true }).click();
    await expect(this.createHeading).toBeVisible();
  }

  async openEdit(name: string) {
    await this.row(name).getByRole('button', { name: 'Edit', exact: true }).click();
    await expect(this.editHeading).toBeVisible();
  }

  async fill(data: Partial<ExerciseInput>) {
    if (data.name !== undefined) await this.name.fill(data.name);
    if (data.exercise_type !== undefined) await this.type.selectOption(data.exercise_type);
    if (data.muscle_group !== undefined) await this.muscle.selectOption(data.muscle_group);
    if (data.equipment !== undefined) await this.equipment.selectOption(data.equipment);
    if (data.description !== undefined) await this.description.fill(data.description);
    if (data.instructions !== undefined) await this.instructions.fill(data.instructions);
    if (data.is_active !== undefined) await this.active.setChecked(data.is_active);
  }

  async save() {
    const method = await this.editHeading.isVisible() ? 'PUT' : 'POST';
    await this.clickAndWaitForResponse(this.saveButton, method, /\/exercises(?:\/\d+)?\/?$/);
    await expect(this.form).toBeHidden();
  }

  async cancel() {
    await this.form.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(this.form).toBeHidden();
  }

  async beginDelete(name: string) {
    await this.row(name).getByRole('button', { name: 'Delete', exact: true }).click();
  }

  async cancelDelete(name: string) {
    await this.row(name).getByRole('button', { name: 'Cancel', exact: true }).click();
  }

  async confirmDelete(name: string) {
    const confirm = this.row(name).getByRole('button', { name: 'Confirm', exact: true });
    await this.clickAndWaitForResponse(confirm, 'DELETE', /\/exercises\/\d+$/);
    await expect(this.row(name)).toHaveCount(0);
  }
}
