import { test, expect } from '../../fixtures/auth';
import { uniqueId } from '../../fixtures/api';
import { DashboardPage } from '../../pages/DashboardPage';

test.describe('Dashboard y Estadísticas (DSH)', () => {

  /**
   * DSH-01 — Estado inicial del dashboard para usuario nuevo
   * Precondición: usuario nuevo sin entrenamientos registrados.
   * Entrada: navegación a /dashboard.
   * Resultado esperado: se muestran las tarjetas de métricas con valor 0.
   */
  test('DSH-01 muestra estadísticas en cero para un usuario nuevo', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await expect(dashboard.heading).toBeVisible();
    await expect(dashboard.totalWorkoutsStat).toContainText('0');
  });

  /**
   * DSH-02 — Actualización de estadísticas tras completar un entrenamiento
   * Precondición: usuario nuevo autenticado.
   * Entrada: creación y finalización de un entrenamiento desde el dashboard.
   * Resultado esperado: el contador de "Total Workouts" se incrementa a "1".
   */
  test('DSH-02 refleja el incremento de entrenamientos completados', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const workoutName = `Sesión ${uniqueId()}`;

    await dashboard.createAndCompleteWorkout(workoutName);
    await dashboard.goto();

    await expect(dashboard.totalWorkoutsStat).toContainText('1');
    await expect(dashboard.thisWeekStat).toContainText('1');
  });
});