import { test, expect } from './fixtures';
import { ExercisesPage, type ExerciseInput } from '../../pages/admin/ExercisesPage';

for (const scenario of [
  { id: '01', type: 'WEIGHT_BASED', label: 'Weight', muscle: 'Chest', equipment: 'Dumbbell' },
  { id: '02', type: 'TIME_BASED', label: 'Time', muscle: 'Core', equipment: 'Bodyweight' },
] as const) {
  /**
   * ADM-EX-01 y ADM-EX-02 — Alta de ejercicios de peso y tiempo
   * Precondición: administrador y nombre único.
   * Entrada: tipo, músculo, equipo, descripción e instrucciones representativos.
   * Resultado esperado: fila correcta y todos los campos persisten al recargar y editar.
   */
  test(`ADM-EX-${scenario.id} crea un ejercicio ${scenario.type} y conserva sus campos`, async ({ page, data }) => {
    const exercises = new ExercisesPage(page);
    const input: ExerciseInput = {
      name: data.name('Ejercicio válido'), exercise_type: scenario.type,
      muscle_group: scenario.muscle, equipment: scenario.equipment,
      description: 'Ejercicio con descripción y acentos: extensión',
      instructions: 'Mantener la técnica.\nControlar la respiración.', is_active: true,
    };
    await exercises.goto();
    await exercises.openCreate();
    await exercises.fill(input);
    await exercises.save();

    await expect(exercises.cell(input.name, scenario.label)).toBeVisible();
    await expect(exercises.cell(input.name, scenario.muscle)).toBeVisible();
    await expect(exercises.cell(input.name, scenario.equipment)).toBeVisible();

    await exercises.reload();
    await exercises.openEdit(input.name);
    await expect(exercises.name).toHaveValue(input.name);
    await expect(exercises.type).toHaveValue(input.exercise_type);
    await expect(exercises.muscle).toHaveValue(input.muscle_group);
    await expect(exercises.equipment).toHaveValue(input.equipment);
    await expect(exercises.description).toHaveValue(input.description);
    await expect(exercises.instructions).toHaveValue(input.instructions);
    await expect(exercises.active).toBeChecked();
  });
}

/**
 * ADM-EX-03 — Edición completa de un ejercicio
 * Precondición: ejercicio propio de peso creado por API.
 * Entrada: nuevo nombre, tipo tiempo, músculo, equipo e instrucciones.
 * Resultado esperado: desaparece el nombre anterior y los cambios persisten.
 */
test('ADM-EX-03 edita los datos y cambia el tipo de un ejercicio', async ({ page, data }) => {
  const exercises = new ExercisesPage(page);
  const original = await data.createExercise();
  const changes: ExerciseInput = {
    name: data.name('Ejercicio actualizado'), exercise_type: 'TIME_BASED',
    muscle_group: 'Cardio', equipment: 'Bike', description: 'Pedaleo controlado',
    instructions: 'Mantener un ritmo constante.', is_active: true,
  };
  await exercises.goto();
  await exercises.openEdit(original.name);
  await exercises.fill(changes);
  await exercises.save();

  await exercises.reload();
  await expect(exercises.row(original.name)).toHaveCount(0);
  await expect(exercises.cell(changes.name, 'Time')).toBeVisible();
  await exercises.openEdit(changes.name);
  await expect(exercises.muscle).toHaveValue('Cardio');
  await expect(exercises.equipment).toHaveValue('Bike');
  await expect(exercises.description).toHaveValue(changes.description);
  await expect(exercises.instructions).toHaveValue(changes.instructions);
});

/**
 * ADM-EX-04 — Cancelar formularios sin guardar
 * Precondición: ejercicio propio existente.
 * Entrada: alta nueva cancelada y edición de descripción cancelada.
 * Resultado esperado: no aparece el alta y permanece la descripción original.
 */
test('ADM-EX-04 cancelar no crea ni modifica ejercicios', async ({ page, data }) => {
  const exercises = new ExercisesPage(page);
  const original = await data.createExercise({ description: 'Descripción original' });
  const draft = data.name('Borrador');
  await exercises.goto();
  await exercises.openCreate();
  await exercises.fill({ name: draft });
  await exercises.cancel();
  await exercises.openEdit(original.name);
  await exercises.fill({ description: 'Cambio descartado' });
  await exercises.cancel();

  await exercises.reload();
  await expect(exercises.row(draft)).toHaveCount(0);
  await exercises.openEdit(original.name);
  await expect(exercises.description).toHaveValue('Descripción original');
});

/**
 * ADM-EX-05 — Eliminar con confirmación en la fila
 * Precondición: ejercicio propio sin plantillas ni entrenamientos asociados.
 * Entrada: Delete/Cancel y Delete/Confirm.
 * Resultado esperado: cancelar conserva el ejercicio, confirmar lo elimina de forma persistente.
 */
test('ADM-EX-05 cancela y confirma la eliminación de un ejercicio', async ({ page, data }) => {
  const exercises = new ExercisesPage(page);
  const exercise = await data.createExercise();
  await exercises.goto();
  await exercises.beginDelete(exercise.name);
  await exercises.cancelDelete(exercise.name);

  await exercises.reload();
  await expect(exercises.row(exercise.name)).toBeVisible();
  await exercises.beginDelete(exercise.name);
  await exercises.confirmDelete(exercise.name);

  await exercises.reload();
  await expect(exercises.row(exercise.name)).toHaveCount(0);
});

for (const scenario of [{ id: '06', name: '' }, { id: '07', name: '   ' }]) {
  /**
   * ADM-EX-06 y ADM-EX-07 — Nombre vacío y compuesto por espacios
   * Precondición: alta abierta.
   * Entrada: nombre vacío o tres espacios.
   * Resultado esperado: validación nativa o mensaje de aplicación, sin cerrar el formulario.
   */
  test(`ADM-EX-${scenario.id} exige un nombre no vacío para el ejercicio`, async ({ page }) => {
    const exercises = new ExercisesPage(page);
    await exercises.goto();
    await exercises.openCreate();
    await exercises.fill({ name: scenario.name });
    await exercises.saveButton.click();
    if (scenario.name === '') {
      expect(await exercises.name.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
    } else {
      await expect(exercises.message('Exercise name is required')).toBeVisible();
    }
    await expect(exercises.createHeading).toBeVisible();
  });
}

/**
 * ADM-EX-09 — Búsqueda por descripción
 * Precondición: dos ejercicios, solo uno con el texto buscado.
 * Entrada: descripción en mayúsculas y luego un texto sin coincidencias.
 * Resultado esperado: se distingue la coincidencia del estado vacío.
 */
test('ADM-EX-09 busca por descripción y muestra el estado vacío', async ({ page, data }) => {
  const exercises = new ExercisesPage(page);
  const term = data.name('Texto buscado');
  const target = await data.createExercise({ description: term });
  const other = await data.createExercise();
  await exercises.goto();
  await exercises.search.fill(term.toUpperCase());
  await expect(exercises.row(target.name)).toBeVisible();
  await expect(exercises.row(other.name)).toHaveCount(0);

  await exercises.search.fill(data.name('inexistente'));
  await expect(exercises.message('No exercises found')).toBeVisible();
  await expect(exercises.statistic('Total Exercises')).toHaveText('0');
});

/**
 * ADM-EX-11 — Filtros combinados e indicadores
 * Precondición: tres ejercicios propios con tipos, grupos y equipos diferentes.
 * Entrada: prefijo propio + tipo, músculo, equipo y estado; luego Clear.
 * Resultado esperado: subconjunto correcto y estadísticas correspondientes, sin conteos globales.
 */
test('ADM-EX-11 combina filtros y permite limpiarlos', async ({ page, data }) => {
  const exercises = new ExercisesPage(page);
  const target = await data.createExercise({ muscle_group: 'Chest', equipment: 'Dumbbell' });
  const otherMuscle = await data.createExercise({ muscle_group: 'Back', equipment: 'Barbell' });
  const timed = await data.createExercise({ exercise_type: 'TIME_BASED', muscle_group: 'Core', equipment: 'Bodyweight' });
  await exercises.goto();
  await exercises.search.fill(data.key);
  await expect(exercises.statistic('Total Exercises')).toHaveText('3');
  await expect(exercises.statistic('Weight-Based')).toHaveText('2');
  await expect(exercises.statistic('Time-Based')).toHaveText('1');
  await exercises.typeFilter.selectOption('WEIGHT_BASED');
  await expect(exercises.row(timed.name)).toHaveCount(0);
  await exercises.muscleFilter.selectOption('Chest');
  await exercises.equipmentFilter.selectOption('Dumbbell');
  await exercises.statusFilter.selectOption('active');
  await expect(exercises.row(target.name)).toBeVisible();
  await expect(exercises.row(otherMuscle.name)).toHaveCount(0);
  await expect(exercises.statistic('Total Exercises')).toHaveText('1');
  await exercises.statusFilter.selectOption('inactive');
  await expect(exercises.message('No exercises found')).toBeVisible();
  await expect(exercises.statistic('Total Exercises')).toHaveText('0');
  await exercises.clear.click();
  for (const filter of [exercises.search, exercises.typeFilter, exercises.muscleFilter, exercises.equipmentFilter, exercises.statusFilter]) {
    await expect(filter).toHaveValue('');
  }
  for (const exercise of [target, otherMuscle, timed]) await expect(exercises.row(exercise.name)).toBeVisible();
});

/**
 * ADM-EX-13 — Administración de ejercicios inactivos
 * Precondición: ejercicio propio activo.
 * Entrada: desmarcar Active, guardar, recargar y filtrar Inactive.
 * Resultado esperado: el administrador puede encontrar el ejercicio inactivo para gestionarlo.
 */
test('ADM-EX-13 permite gestionar un ejercicio desactivado después de recargar', async ({ page, data }) => {
  const exercises = new ExercisesPage(page);
  const exercise = await data.createExercise();
  await exercises.goto();
  await exercises.openEdit(exercise.name);
  await exercises.fill({ is_active: false });
  await exercises.save();

  await expect(exercises.cell(exercise.name, 'Inactive')).toBeVisible();

  await exercises.reload();
  await exercises.search.fill(exercise.name);
  await exercises.statusFilter.selectOption('inactive');
  await expect(exercises.cell(exercise.name, 'Inactive')).toBeVisible();
});
