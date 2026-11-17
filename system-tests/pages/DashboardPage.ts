import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly path = '/dashboard';
  readonly heading: Locator;
  readonly totalWorkoutsStat: Locator;
  readonly thisWeekStat: Locator;
  readonly startNewWorkoutBtn: Locator;
  readonly completeWorkoutBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: /welcome back/i });
    this.totalWorkoutsStat = page.getByText(/total workouts/i).locator('..');
    this.thisWeekStat = page.getByText(/this week/i).locator('..');
    
    this.startNewWorkoutBtn = page.getByRole('button', { name: /start new workout/i });
    // Botón verde "Complete" que aparece en la vista activa 
    this.completeWorkoutBtn = page.getByRole('button', { name: /complete/i });
  }

  async createAndCompleteWorkout(name: string) {
    await this.page.route(/\/api\/workouts$/, async route => {
      if (route.request().method() !== 'POST') {
        await route.continue();
        return;
      }

      const canonicalUrl = route.request().url().replace(/\/workouts$/, '/workouts/');
      const response = await route.fetch({ url: canonicalUrl });
      await route.fulfill({ response });
    });

    await this.goto();
    await this.startNewWorkoutBtn.click();

    // Seleccionar "Blank Workout" si aparece el modal
    const blankOption = this.page.getByText(/blank workout/i);
    if (await blankOption.isVisible({ timeout: 2000 }).catch(() => false)) {
      await blankOption.click();
    }

    // Llenar el nombre opcional si el input está presente
    const nameInput = this.page.getByPlaceholder(/e\.g\./i);
    if (await nameInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await nameInput.fill(name);
      await this.page.getByRole('button', { name: /^start workout$/i }).click();
    }

    // 1. Esperar a que la vista activa renderice el botón "Complete" (como en la imagen)
    await this.completeWorkoutBtn.waitFor({ state: 'visible', timeout: 15000 });

    // 2. Abrir el modal de confirmación de la aplicación
    await this.completeWorkoutBtn.click();

    // 3. Confirmar la acción en el modal
    await this.page.getByRole('button', { name: /^complete workout$/i }).click();

    // 4. Esperar a que regrese al dashboard tras completarse con éxito
    await this.page.waitForURL(/dashboard/i, { timeout: 10000 });
  }
}