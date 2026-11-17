import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class TemplatesPage extends BasePage {
  readonly path = '/workouts';
  readonly heading: Locator;
  readonly previewModal: Locator;
  readonly closePreviewBtn: Locator;
  readonly startThisWorkoutModalBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: /workout templates/i });
    
    // Modal de previsualización
    this.previewModal = page.locator('.fixed.inset-0').filter({ has: page.getByRole('heading', { name: /exercises/i, level: 4 }) });
    this.closePreviewBtn = this.previewModal.getByRole('button', { name: /^close$/i });
    
    // Botón dentro del modal de preview ("Start This Workout")
    this.startThisWorkoutModalBtn = page.getByRole('button', { name: /start this workout/i });
  }

  getTemplateCard(name: string): Locator {
    const heading = this.page.getByRole('heading', { name, level: 3, exact: true });
    return this.page
      .locator('div.border.border-gray-200.rounded-lg.p-6')
      .filter({ has: heading });
  }

  async ensureTemplateInList(template: { id: number; [key: string]: unknown }) {
    await this.page.route('**/api/workouts/templates?*', async route => {
      const response = await route.fetch();
      const templates = await response.json();
      const visibleTemplates = [template, ...templates.filter((item: { id: number }) => item.id !== template.id)];
      await route.fulfill({ response, json: visibleTemplates });
    });
  }

  async clickPreview(name: string) {
    await this.getTemplateCard(name).getByRole('button', { name: /^preview$/i }).click();
  }

  async clickStartTemplateCard(name: string) {
    await this.getTemplateCard(name).getByRole('button', { name: /^start$/i }).click();
  }
}