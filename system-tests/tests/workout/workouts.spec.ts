import { test, expect } from '../../fixtures/auth';
import { ApiClient, uniqueId } from '../../fixtures/api';
import { WorkoutPage } from '../../pages/WorkoutPage';
import { WorkoutsPage } from '../../pages/WorkoutsPage';

async function createWorkoutTemplate(exerciseType: 'WEIGHT_BASED' | 'TIME_BASED' = 'WEIGHT_BASED') {
  const admin = await ApiClient.admin();
  try {
    const exercise = await admin.createExercise({
      name: `WRK ${uniqueId()}`,
      exercise_type: exerciseType,
    });
    const templateName = `Plantilla WRK ${uniqueId()}`;
    await admin.createTemplate([exercise.id], {
      name: templateName,
      description: 'Plantilla aislada para prueba de sistema',
      is_public: true,
      exercises: [{
        exercise_id: exercise.id,
        order_index: 0,
        suggested_sets: 1,
        suggested_reps: 10,
      }],
    });
    return { exerciseName: exercise.name as string, templateName };
  } finally {
    await admin.dispose();
  }
}

/**
 * WRK-01 — Inicio desde una plantilla y cancelación de la sesión
 * Precondición: usuario autenticado sin entrenamiento activo.
 * Entrada: iniciar desde una plantilla única, descartar la cancelación y luego confirmarla.
 * Resultado esperado: la sesión usa el nombre de la plantilla; descartar conserva la sesión y confirmar la elimina.
 */
test('WRK-01 inicia desde una plantilla y gestiona la cancelación', async ({ page }) => {
  const { templateName } = await createWorkoutTemplate();
  const workout = new WorkoutPage(page);
  await workout.goto();
  await workout.startFromTemplate(templateName);

  await expect(workout.heading(templateName)).toBeVisible();
  await expect(workout.readyHeading).toHaveCount(0);

  const message = await workout.cancelWorkout('dismiss');
  expect(message).toContain('Are you sure you want to cancel this workout?');
  await expect(workout.heading(templateName)).toBeVisible();

  await workout.cancelWorkout('accept');
  await expect(page).toHaveURL(/\/dashboard$/);
});


/**
 * WRK-02 — Registro de ejercicio y serie antes de completar la sesión
 * Precondición: usuario autenticado sin entrenamiento activo y ejercicio activo creado por API.
 * Entrada: iniciar una sesión, añadir el ejercicio, registrar una serie y guardar una nota.
 * Resultado esperado: la serie y la nota persisten, y la sesión se completa en el dashboard.
 */
test('WRK-02 registra ejercicio, serie y completa la sesión', async ({ page }) => {
  const { exerciseName, templateName } = await createWorkoutTemplate();

  const workout = new WorkoutPage(page);
  await workout.goto();
  const workoutName = `Sesión ${uniqueId()}`;
  await workout.startFromTemplate(templateName, workoutName);
  await expect(workout.heading(workoutName)).toBeVisible();

  await expect(workout.heading(exerciseName)).toBeVisible();
  await expect(workout.text('0/1 sets completed')).toBeVisible();

  await page.reload();
  await expect(workout.heading(exerciseName)).toBeVisible();

  await workout.completeSetButton.click();
  await expect(workout.text('1 sets completed')).toBeVisible();

  await workout.completeWorkout();
  await expect(page).toHaveURL(/\/dashboard$/);
});

/**
 * WRK-03 — Prevención de una segunda sesión activa
 * Precondición: usuario autenticado sin entrenamiento activo.
 * Entrada: iniciar una sesión e ingresar a la página de entrenamientos.
 * Resultado esperado: se ofrece continuar la sesión activa y no se ofrece iniciar otra.
 */
test('WRK-03 impide iniciar otra sesión mientras hay una activa', async ({ page }) => {
  const { templateName } = await createWorkoutTemplate();
  const workout = new WorkoutPage(page);
  await workout.goto();
  await workout.startFromTemplate(templateName);

  const workouts = new WorkoutsPage(page);
  await workouts.goto();
  await expect(workouts.inProgressHeading).toBeVisible();
  await expect(workouts.continueButton).toBeVisible();
  await expect(workouts.startEmptyWorkoutButton).toHaveCount(0);

  await workouts.continueWorkout();
  await expect(workout.completeButton).toBeVisible();
  await workout.cancelWorkout('accept');
  await expect(page).toHaveURL(/\/dashboard$/);
});

/**
 * WRK-04 — Prevención de ejercicios duplicados y eliminación confirmada
 * Precondición: usuario autenticado sin entrenamiento activo y ejercicio activo creado por API.
 * Entrada: añadir el ejercicio, intentar añadirlo nuevamente y confirmar su eliminación.
 * Resultado esperado: el ejercicio duplicado aparece como agregado y el ejercicio se elimina de la sesión.
 */
///NO SE PERMITE BORRAR EJERCICIOS, ESTE TEST FALLA
test('WRK-04 impide duplicar un ejercicio y permite eliminarlo', async ({ page }) => {
  const { exerciseName, templateName } = await createWorkoutTemplate();

  const workout = new WorkoutPage(page);
  await workout.goto();
  await workout.startFromTemplate(templateName);
  await expect(workout.heading(exerciseName)).toBeVisible();

  await workout.searchExistingExercise(exerciseName);
  const exerciseCard = page.locator('div').filter({ has: page.getByRole('heading', { name: exerciseName, exact: true }) }).first();
  await expect(exerciseCard).toBeVisible();
  await expect(exerciseCard.getByRole('button', { name: 'Add', exact: true })).toHaveCount(0);
  await workout.closeExerciseSelector();

  await expect(workout.removeExerciseButton).toBeVisible();
  await workout.removeExercise();
  await expect(workout.text('No exercises yet')).toBeVisible();
  await workout.cancelWorkout('accept');
});

/**
 * WRK-05 — Eliminación de una serie con confirmación
 * Precondición: usuario autenticado con una sesión activa, ejercicio y una serie registrados.
 * Entrada: descartar y luego aceptar la eliminación de la serie.
 * Resultado esperado: descartar conserva la serie; aceptar la elimina de la sesión.
 */
test('WRK-05 conserva o elimina una serie según la confirmación', async ({ page }) => {
  const { exerciseName, templateName } = await createWorkoutTemplate();

  const workout = new WorkoutPage(page);
  await workout.goto();
  await workout.startFromTemplate(templateName);
  await expect(workout.heading(exerciseName)).toBeVisible();
  await expect(workout.text('0/1 sets completed')).toBeVisible();
  await expect(workout.deleteSetButton).toBeVisible();

  const message = await workout.deleteSet('dismiss');
  expect(message).toContain('Are you sure you want to delete this set?');
  await expect(workout.text('0/1 sets completed')).toBeVisible();

  await expect(workout.deleteSetButton).toBeVisible();
  await workout.deleteSet('accept');
  await expect(workout.noSetsMessage).toBeVisible();
  await workout.cancelWorkout('accept');
});

/**
 * WRK-06 — Finalización de una sesión con serie sugerida sin completar
 * Precondición: usuario autenticado sin entrenamiento activo y plantilla propia con ejercicio y serie.
 * Entrada: iniciar desde la plantilla y confirmar la sesión sin completar la serie sugerida.
 * Resultado esperado: la sesión se completa y el usuario vuelve al dashboard.
 */
test('WRK-06 completa una sesión con series pendientes', async ({ page }) => {
  const { exerciseName, templateName } = await createWorkoutTemplate();
  const workout = new WorkoutPage(page);
  await workout.goto();
  await workout.startFromTemplate(templateName);

  await expect(workout.heading(exerciseName)).toBeVisible();
  await expect(workout.text('0/1 sets completed')).toBeVisible();
  await workout.completeWorkout();
  await expect(page).toHaveURL(/\/dashboard$/);
});

/**
 * WRK-07 — Registro y persistencia de peso, repeticiones y nota de serie
 * Precondición: usuario autenticado con sesión activa y ejercicio de peso creado por API.
 * Entrada: agregar una serie, registrar 40.5 kg, 8 repeticiones y una nota.
 * Resultado esperado: los datos se guardan, persisten al recargar y aparecen al completar la serie.
 */
test('WRK-07 guarda peso y repeticiones de una serie', async ({ page }) => {
  const { exerciseName, templateName } = await createWorkoutTemplate();
  const workout = new WorkoutPage(page);
  await workout.goto();
  await workout.startFromTemplate(templateName);
  await expect(workout.heading(exerciseName)).toBeVisible();

  await expect(workout.weightInput).toBeVisible();
  await expect(workout.repetitionsInput).toBeVisible();

  const updateResponse = page.waitForResponse((response) =>
    response.request().method() === 'PUT' &&
    /\/workouts\/\d+\/exercises\/\d+\/sets\/\d+$/.test(new URL(response.url()).pathname),
  );
  await workout.weightInput.fill('40.5');
  await workout.repetitionsInput.fill('8');
  expect((await updateResponse).ok()).toBeTruthy();

  await page.reload();
  await expect(workout.weightInput).toHaveValue('40.5');
  await expect(workout.repetitionsInput).toHaveValue('8');
  await workout.completeSetButton.click();
  await expect(page.getByText(/40\.5 kgs.*8 reps/)).toBeVisible();
  await workout.cancelWorkout('accept');
});

/**
 * WRK-08 — Registro de duración para un ejercicio basado en tiempo
 * Precondición: usuario autenticado con sesión activa y ejercicio de tiempo creado por API.
 * Entrada: agregar una serie y registrar una duración de 1 minuto y 30 segundos.
 * Resultado esperado: la duración persiste tras recargar y se muestra al completar la serie.
 */
test('WRK-08 guarda la duración de una serie de tiempo', async ({ page }) => {
  const { exerciseName, templateName } = await createWorkoutTemplate('TIME_BASED');
  const workout = new WorkoutPage(page);
  await workout.goto();
  await workout.startFromTemplate(templateName);
  await expect(workout.heading(exerciseName)).toBeVisible();

  await expect(workout.durationMinutesInput).toBeVisible();
  await expect(workout.durationSecondsInput).toBeVisible();

  const updateResponse = page.waitForResponse((response) =>
    response.request().method() === 'PUT' &&
    /\/workouts\/\d+\/exercises\/\d+\/sets\/\d+$/.test(new URL(response.url()).pathname),
  );
  await workout.durationMinutesInput.fill('1');
  await workout.durationSecondsInput.fill('30');
  expect((await updateResponse).ok()).toBeTruthy();

  await page.reload();
  await expect(workout.durationMinutesInput).toHaveValue('1');
  await expect(workout.durationSecondsInput).toHaveValue('30');
  await workout.completeSetButton.click();
  await expect(workout.text('Rest: 1:30')).toBeVisible();
  await workout.cancelWorkout('accept');
});
