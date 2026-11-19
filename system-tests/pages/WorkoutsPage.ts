import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class WorkoutsPage extends BasePage {
  readonly path = '/workouts';
  readonly inProgressHeading: Locator;
  readonly continueButton: Locator;
  readonly startEmptyWorkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.inProgressHeading = page.getByRole('heading', { name: 'Workout in Progress' });
    this.continueButton = page.getByRole('button', { name: 'Continue Workout', exact: true });
    this.startEmptyWorkoutButton = page.getByRole('button', { name: 'Start Empty Workout', exact: true });
  }

  async continueWorkout() {
    await this.continueButton.click();
  }
}
