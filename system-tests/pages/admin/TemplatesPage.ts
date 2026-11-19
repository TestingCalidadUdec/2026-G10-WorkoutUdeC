import { expect, type Locator, type Page } from '@playwright/test';
import { handleDialogs } from '../../fixtures/dialogs';
import { AdminPage } from './AdminPage';

export type Suggestions = { sets?: string; reps?: string; weight?: string; duration?: string };

export class TemplatesPage extends AdminPage {
  readonly search: Locator;
  readonly createButton: Locator;
  readonly refresh: Locator;
  readonly createHeading: Locator;
  readonly editHeading: Locator;
  readonly name: Locator;
  readonly description: Locator;
  readonly publicOption: Locator;
  readonly privateOption: Locator;
  readonly saveButton: Locator;
  readonly selectHeading: Locator;
  readonly selector: Locator;
  readonly exerciseNames: Locator;

  constructor(page: Page) {
    super(page);
    this.search = page.getByPlaceholder('Search templates...', { exact: true });
    this.createButton = page.getByRole('main').getByRole('button', { name: 'Create Template', exact: true });
    this.refresh = page.getByRole('button', { name: 'Refresh', exact: true });
    this.createHeading = this.heading('Create New Template');
    this.editHeading = this.heading('Edit Template');
    this.name = this.form.getByLabel(/^Template Name/);
    this.description = this.form.getByLabel('Description', { exact: true });
    this.publicOption = this.form.getByRole('radio', { name: 'Public', exact: true });
    this.privateOption = this.form.getByRole('radio', { name: 'Private', exact: true });
    this.saveButton = this.form.getByRole('button', { name: /^(Create|Update) Template$/ });
    this.selectHeading = this.heading('Select Exercise');
    // Tarjetas y modales carecen de roles accesibles: sus títulos/contenidos
    // identifican el contenedor mínimo, sin clases de Tailwind ni XPath.
    this.selector = page.locator('div').filter({ has: this.selectHeading }).filter({
      has: page.getByText(/^(Weight-based|Time-based|No more exercises available to add)$/),
    }).last();
    this.exerciseNames = this.form.getByRole('heading', { level: 4 });
  }

  async goto() {
    await super.goto();
    await this.openTemplates();
    await expect(this.refresh).toBeVisible();
  }

  async reload() {
    await this.page.reload();
    await this.openTemplates();
    await expect(this.refresh).toBeVisible();
  }

  card(name: string) {
    return this.page.locator('div').filter({ has: this.heading(name) }).filter({
      has: this.page.getByText(/^\d+ exercises$/),
    }).last();
  }

  cardText(name: string, text: string) {
    return this.card(name).getByText(text, { exact: true });
  }

  exerciseCard(name: string) {
    return this.form.locator('div').filter({
      has: this.page.getByRole('heading', { name, exact: true, level: 4 }),
    }).filter({ has: this.page.getByRole('spinbutton') }).last();
  }

  suggestion(name: string, label: string) {
    const card = this.exerciseCard(name);
    // Las etiquetas de sugerencias no tienen htmlFor: asociar por texto y contenedor.
    return card.locator('div').filter({ has: this.page.getByText(label, { exact: true }) })
      .filter({ has: this.page.getByRole('spinbutton') }).last().getByRole('spinbutton');
  }

  async openCreate() {
    await this.createButton.click();
    await expect(this.createHeading).toBeVisible();
  }

  async openEdit(name: string) {
    await this.card(name).getByRole('button', { name: 'Edit template', exact: true }).click();
    await expect(this.editHeading).toBeVisible();
  }

  async fill(data: { name?: string; description?: string; is_public?: boolean }) {
    if (data.name !== undefined) await this.name.fill(data.name);
    if (data.description !== undefined) await this.description.fill(data.description);
    if (data.is_public !== undefined) {
      await (data.is_public ? this.publicOption : this.privateOption).check();
    }
  }

  async openExerciseSelector() {
    await this.form.getByRole('button', { name: 'Add Exercise', exact: true }).click();
    await expect(this.selector).toBeVisible();
  }

  availableExercise(name: string) {
    return this.selector.getByRole('heading', { name, exact: true, level: 4 });
  }

  async closeExerciseSelector() {
    // Dentro del selector hay un único botón: cerrar (sin nombre accesible).
    await this.selector.getByRole('button').click();
    await expect(this.selectHeading).toBeHidden();
  }

  async addExercise(name: string) {
    await this.openExerciseSelector();
    const option = this.availableExercise(name);
    if (await this.editHeading.isVisible()) {
      await this.clickAndWaitForResponse(option, 'POST', /\/admin\/workout-templates\/\d+\/exercises$/);
    } else {
      await option.click();
    }
    await expect(this.selectHeading).toBeHidden();
    await expect(this.exerciseCard(name)).toBeVisible();
  }

  async fillSuggestions(name: string, values: Suggestions) {
    const labels = { sets: 'Suggested Sets', reps: 'Suggested Reps', weight: 'Suggested Weight (kg)', duration: 'Suggested Duration (sec)' };
    for (const key of Object.keys(values) as (keyof Suggestions)[]) {
      await this.suggestion(name, labels[key]).fill(values[key]!);
    }
  }

  async removeExercise(name: string) {
    const removeButton = this.exerciseCard(name).getByRole('button', { name: 'Remove exercise', exact: true });
    if (await this.editHeading.isVisible()) {
      await this.clickAndWaitForResponse(removeButton, 'DELETE', /\/admin\/workout-templates\/\d+\/exercises\/\d+$/);
    } else {
      await removeButton.click();
    }
    await expect(this.exerciseCard(name)).toHaveCount(0);
  }

  moveButton(name: string, direction: 'up' | 'down') {
    return this.exerciseCard(name).getByRole('button', { name: `Move ${direction}`, exact: true });
  }

  async save() {
    const method = await this.editHeading.isVisible() ? 'PUT' : 'POST';
    await this.clickAndWaitForResponse(this.saveButton, method, /\/admin\/workout-templates(?:\/\d+)?$/);
    await expect(this.form).toBeHidden();
  }

  async cancel() {
    await this.form.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(this.form).toBeHidden();
  }

  async delete(name: string, action: 'accept' | 'dismiss') {
    const dialog = handleDialogs(this.page, action);
    const deleteButton = this.card(name).getByRole('button', { name: 'Delete template', exact: true });
    if (action === 'accept') {
      await this.clickAndWaitForResponse(deleteButton, 'DELETE', /\/admin\/workout-templates\/\d+$/);
      await expect(this.card(name)).toHaveCount(0);
    } else {
      await deleteButton.click();
    }
    return dialog;
  }
}
