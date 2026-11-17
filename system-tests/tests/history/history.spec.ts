import { test, expect } from '../../fixtures/auth';
import { uniqueId } from '../../fixtures/api';
import { DashboardPage } from '../../pages/DashboardPage';
import { HistoryPage } from '../../pages/HistoryPage';

test.describe('Historial, Búsqueda y Detalle (HIS)', () => {

  /**
   * HIS-01 — Búsqueda de entrenamientos por nombre
   * Precondición: usuario con dos entrenamientos completados de distinto nombre.
   * Entrada: texto de búsqueda coincidente con uno de los entrenamientos.
   * Resultado esperado: solo se muestra el entrenamiento coincidente y se oculta el otro.
   */
  test('HIS-01 filtra el historial al buscar por nombre', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const workoutTarget = `Torso Pesado ${uniqueId()}`;
    const workoutOther = `Pierna Ligera ${uniqueId()}`;

    await dashboard.createAndCompleteWorkout(workoutTarget);
    await dashboard.createAndCompleteWorkout(workoutOther);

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
   * HIS-03 — Filtrado por período de tiempo (Time Period)
   * Precondición: usuario con un entrenamiento completado hoy.
   * Entrada: selección de un rango de tiempo en el desplegable "Time Period".
   * Resultado esperado: el entrenamiento creado hoy sigue visible al filtrar por período reciente.
   */
  test('HIS-03 permite filtrar el historial por período de tiempo', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const workoutName = `Entreno Semana ${uniqueId()}`;
    await dashboard.createAndCompleteWorkout(workoutName);

    const historyPage = new HistoryPage(page);
    await historyPage.goto();

    await historyPage.timePeriodSelect.selectOption({ index: 1 });
    await historyPage.refreshBtn.click();

    await expect(historyPage.getWorkoutItem(workoutName)).toBeVisible();
  });

  /**
   * HIS-04 — Ordenamiento del historial (Sort by)
   * Precondición: usuario con entrenamientos creados en el historial.
   * Entrada: cambio de criterio en el desplegable "Sort by".
   * Resultado esperado: el desplegable actualiza su criterio y mantiene visibles los registros.
   */
  test('HIS-04 permite cambiar el criterio de ordenamiento del historial', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const workoutName = `Entreno Orden ${uniqueId()}`;
    await dashboard.createAndCompleteWorkout(workoutName);

    const historyPage = new HistoryPage(page);
    await historyPage.goto();

    await historyPage.sortBySelect.selectOption({ index: 1 });
    await historyPage.refreshBtn.click();

    await expect(historyPage.getWorkoutItem(workoutName)).toBeVisible();
  });

  /**
   * HIS-05 — Visualización del detalle de un entrenamiento
   * Precondición: usuario con un entrenamiento completado.
   * Entrada: clic para abrir el detalle del entrenamiento en /history.
   * Resultado esperado: navega a la vista de detalle y muestra el nombre del entrenamiento.
   */
  test('HIS-05 navega al detalle del entrenamiento seleccionado', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const workoutName = `Entreno Detalle ${uniqueId()}`;
    await dashboard.createAndCompleteWorkout(workoutName);

    const historyPage = new HistoryPage(page);
    await historyPage.goto();

    await historyPage.openWorkoutDetail(workoutName);

    await expect(historyPage.detailHeading).toBeVisible();
    await expect(historyPage.detailHeading).toHaveText(workoutName);
  });
});