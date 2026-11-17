import { test, expect } from '../../fixtures/auth';
import { ApiClient, uniqueId } from '../../fixtures/api';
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
   * Precondición: usuario con 1 entrenamiento completado registrado por API.
   * Entrada: navegación a /dashboard.
   * Resultado esperado: el contador de entrenamientos refleja "1".
   */
  test('DSH-02 refleja el incremento de entrenamientos completados', async ({ page }) => {
    const admin = await ApiClient.admin();
    const exercise = await admin.createExercise({ name: `Pullup ${uniqueId()}` });
    
    await admin.createCompletedWorkout({
      name: `Sesión ${uniqueId()}`,
      exercises: [{ exercise_id: exercise.id, sets: [{ reps: 10, weight: 0 }] }]
    });

    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await expect(dashboard.totalWorkoutsStat).toContainText('1');
  });
});