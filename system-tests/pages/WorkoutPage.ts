import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { handleDialogs } from '../fixtures/dialogs';

export class WorkoutPage extends BasePage {
  readonly path = '/workout';
  readonly readyHeading: Locator;
  readonly startButton: Locator;
  readonly workoutName: Locator;
  readonly templateOption: (name: string) => Locator;
  readonly addExerciseButton: Locator;
  readonly exerciseSearch: Locator;
  readonly addExerciseAction: Locator;
  readonly addedExercise: Locator;
  readonly doneAddingExercises: Locator;
  readonly addSetButton: Locator;
  readonly completeSetButton: Locator;
  readonly deleteSetButton: Locator;
  readonly cancelButton: Locator;
  readonly completeButton: Locator;
  readonly confirmCompleteButton: Locator;
  readonly removeExerciseButton: Locator;
  readonly confirmRemoveExerciseButton: Locator;
  readonly exerciseNotes: Locator;
  readonly saveExerciseNotesButton: Locator;
  readonly noSetsMessage: Locator;
  readonly weightInput: Locator;
  readonly repetitionsInput: Locator;
  readonly durationMinutesInput: Locator;
  readonly durationSecondsInput: Locator;
  readonly setNotesInput: Locator;

  constructor(page: Page) {
    super(page);
    this.readyHeading = page.getByRole('heading', { name: 'Ready to start your workout?' });
    this.startButton = page.getByRole('button', { name: 'Start Workout', exact: true });
    this.workoutName = page.getByLabel('Workout Name (Optional)');
    this.templateOption = (name) => page.getByRole('radio', { name: new RegExp(name) });
    this.addExerciseButton = page.getByRole('button', { name: 'Add Exercise', exact: true });
    this.exerciseSearch = page.getByLabel('Search Exercises');
    this.addExerciseAction = page.getByRole('button', { name: 'Add', exact: true });
    this.addedExercise = page.getByText('Added', { exact: true });
    this.doneAddingExercises = page.getByRole('button', { name: 'Done', exact: true });
    this.addSetButton = page.getByRole('button', { name: 'Add Set', exact: true });
    this.completeSetButton = page.getByRole('button', { name: 'Complete set' });
    this.deleteSetButton = page.getByRole('button', { name: 'Delete set' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel', exact: true });
    this.completeButton = page.getByRole('button', { name: 'Complete', exact: true });
    this.confirmCompleteButton = page.getByRole('button', { name: 'Complete Workout', exact: true });
    this.removeExerciseButton = page.getByRole('button', { name: 'Remove exercise' });
    this.confirmRemoveExerciseButton = page.getByRole('button', { name: 'Remove Exercise', exact: true });
    this.exerciseNotes = page.getByLabel('Exercise Notes');
    this.saveExerciseNotesButton = page.getByRole('button', { name: 'Save', exact: true });
    this.noSetsMessage = page.getByText('No sets added yet. Click "Add Set" to start tracking.', { exact: true });
    this.weightInput = page.getByRole('spinbutton', { name: 'Weight (kg)' });
    this.repetitionsInput = page.getByRole('spinbutton', { name: 'Repetitions' });
    this.durationMinutesInput = page.getByRole('spinbutton', { name: 'Duration minutes' });
    this.durationSecondsInput = page.getByRole('spinbutton', { name: 'Duration seconds' });
    this.setNotesInput = page.getByRole('textbox', { name: 'Set notes' });
  }

  heading(name: string) {
    return this.page.getByRole('heading', { name, exact: true });
  }

  text(content: string) {
    return this.page.getByText(content, { exact: true });
  }

  async startFromTemplate(templateName: string, name?: string) {
    await this.startButton.first().click();
    if (name) await this.workoutName.fill(name);
    await this.templateOption(templateName).check();
    await this.startButton.last().click();
  }

  async addExercise(name: string) {
    await this.addExerciseButton.click();
    await this.exerciseSearch.fill(name);
    await this.addExerciseAction.click();
  }

  async searchExistingExercise(name: string) {
    await this.addExerciseButton.click();
    await this.exerciseSearch.fill(name);
  }

  async closeExerciseSelector() {
    await this.doneAddingExercises.click();
  }

  async editExerciseNotes(notes: string) {
    await this.page.getByRole('button', { name: 'Exercise notes' }).click();
    await this.exerciseNotes.fill(notes);
    await this.saveExerciseNotesButton.click();
  }

  async openExerciseNotes() {
    await this.page.getByRole('button', { name: 'Exercise notes' }).click();
  }

  async cancelWorkout(action: 'accept' | 'dismiss') {
    const messagePromise = handleDialogs(this.page, action); // registrar ANTES de hacer clic
    await this.cancelButton.click();
    return await messagePromise;
  }

  async removeExercise() {
    await this.removeExerciseButton.click();
    const confirmation = this.page.getByRole('heading', { name: 'Remove Exercise?' });
    await confirmation.waitFor({ state: 'visible' });
    await this.confirmRemoveExerciseButton.click();
  }

  async deleteSet(action: 'accept' | 'dismiss') {
    const dialogPromise = this.page.waitForEvent('dialog');
    await this.deleteSetButton.click();
    const dialog = await dialogPromise;
    const message = dialog.message();
    await dialog[action]();
    return message;
  }

  async completeWorkout() {
    await this.completeButton.click();
    await this.confirmCompleteButton.click();
  }
}
