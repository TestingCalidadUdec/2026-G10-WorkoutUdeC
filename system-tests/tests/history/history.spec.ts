import { test, expect } from '../../fixtures/auth';
import { ApiClient, uniqueId } from '../../fixtures/api';
import { HistoryPage } from '../../pages/HistoryPage';

test.describe('Historial, Búsqueda y Detalle (HIS)', () => {

  /**
   * HIS-01 — Búsqueda de entrenamientos por nombre
   * Precondición: usuario con dos entrenamientos de distinto nombre creados por API.
   * Entrada: texto de búsqueda coincidente con uno de los entrenamientos.
   * Resultado esperado: solo se muestra el entrenamiento coincidente y se oculta el otro.
   */
  test('HIS-01 filtra el historial al buscar por nombre', async ({ page }) => {
    const admin = await ApiClient.admin();
    const workoutTarget = `Torso Pesado ${uniqueId()}`;
    const workoutOther = `Pierna Ligera ${uniqueId()}`;

    await admin.createCompletedWorkout({ name: workoutTarget, exercises: [] });
    await admin.createCompletedWorkout({ name: workoutOther, exercises: [] });

    const historyPage = new HistoryPage(page);
    await historyPage.goto();

    await historyPage.searchInput.fill(workoutTarget);

    await expect(historyPage.getWorkoutItem(workoutTarget)).toBeVisible();
    await expect(historyPage.getWorkoutItem(workoutOther)).not.toBeVisible();
  });

  /**
   * HIS-02 — Búsqueda sin resultados (caso negativo/límite)
   * Precondición: usuario en /history.
   * Entrada: término de búsqueda inexistente.
   * Resultado esperado: se muestra el mensaje de estado vacío.
   */
  test('HIS-02 muestra mensaje vacío cuando la búsqueda no tiene coincidencias', async ({ page }) => {
    const historyPage = new HistoryPage(page);
    await historyPage.goto();

    await historyPage.searchInput.fill(`Inexistente_${uniqueId()}`);

    await expect(historyPage.emptyResultsMessage).toBeVisible();
  });

  /**
   * HIS-03 — Visualización del detalle de un entrenamiento
   * Precondición: usuario con un entrenamiento que contiene un ejercicio específico.
   * Entrada: clic para abrir el detalle del entrenamiento en /history.
   * Resultado esperado: navega a la vista de detalle y muestra el nombre del entrenamiento y sus ejercicios.
   */
  test('HIS-03 navega al detalle y muestra los ejercicios realizados', async ({ page }) => {
    const admin = await ApiClient.admin();
    const exerciseName = `Press Militar ${uniqueId()}`;
    const exercise = await admin.createExercise({ name: exerciseName });
    const workoutName = `Entreno Hombro ${uniqueId()}`;

    await admin.createCompletedWorkout({
      name: workoutName,
      exercises: [{ exercise_id: exercise.id, sets: [{ reps: 8, weight: 40 }] }]
    });

    const historyPage = new HistoryPage(page);
    await historyPage.goto();

    await historyPage.openWorkoutDetail(workoutName);

    await expect(historyPage.detailHeading).toBeVisible();
    await expect(page.getByText(workoutName)).toBeVisible();
    await expect(page.getByText(exerciseName)).toBeVisible();
  });
});