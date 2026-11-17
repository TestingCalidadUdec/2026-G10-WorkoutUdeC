import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly path = '/dashboard';
  readonly heading: Locator;
  readonly totalWorkoutsStat: Locator;
  readonly thisWeekStat: Locator;
  readonly totalExercisesStat: Locator;
  readonly startNewWorkoutBtn: Locator;
  readonly recentWorkoutsSection: Locator;

  constructor(page: Page) {
    super(page);
    // Coincide con "Welcome back, System Administrator!"
    this.heading = page.getByRole('heading', { name: /welcome back/i });
    
    // Estadísticas individuales en Your Stats
    this.totalWorkoutsStat = page.getByText(/total workouts/i).locator('..');
    this.thisWeekStat = page.getByText(/this week/i).locator('..');
    this.totalExercisesStat = page.getByText(/total exercises/i).locator('..');

    // Botones de acciones rápidas (Quick Actions)
    this.startNewWorkoutBtn = page.getByRole('button', { name: /start new workout/i });
    
    // Sección de entrenamientos recientes
    this.recentWorkoutsSection = page.getByText(/recent workouts/i);
  }

  // Obtener un elemento de la lista de entrenamientos recientes por su nombre
  getRecentWorkoutItem(name: string): Locator {
    return this.page.getByRole('article').filter({ hasText: name }); // O usa un contenedor general si no son articles
  }
}