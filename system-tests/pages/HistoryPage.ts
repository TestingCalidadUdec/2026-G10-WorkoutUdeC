import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HistoryPage extends BasePage {
  readonly path = '/history';
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly timePeriodSelect: Locator;
  readonly sortBySelect: Locator;
  readonly refreshBtn: Locator;
  readonly emptyResultsMessage: Locator;
  readonly detailHeading: Locator;

  constructor(page: Page) {
    super(page);
    // Coincide con el título "Workout History"
    this.heading = page.getByRole('heading', { name: /workout history/i });
    
    // Filtros superiores vistos en la interfaz
    this.searchInput = page.getByPlaceholder(/search workouts or exercises/i);
    this.timePeriodSelect = page.getByLabel(/time period/i);
    this.sortBySelect = page.getByLabel(/sort by/i);
    this.refreshBtn = page.getByRole('button', { name: /refresh/i });
    
    // Estados y detalles
    this.emptyResultsMessage = page.getByText(/no workouts found|no se encontraron resultados/i);
    this.detailHeading = page.getByRole('heading', { name: /workout detail|detalle/i });
  }

  /**
   * Obtiene la tarjeta contenedora de un entrenamiento específico por su nombre
   */
  getWorkoutItem(name: string): Locator {
    return this.page.locator('div').filter({ hasText: name }).filter({ hasText: /completed/i });
  }

  /**
   * Abre el detalle haciendo clic en la tarjeta del entrenamiento
   */
  async openWorkoutDetail(name: string) {
    const workoutCard = this.getWorkoutItem(name).first();
    await workoutCard.click();
  }
}