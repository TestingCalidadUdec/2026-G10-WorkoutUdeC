import { test, expect } from './fixtures';
import { ExercisesPage, type ExerciseInput } from '../../pages/admin/ExercisesPage';

/**
 * ADM-EX-01 — Alta de un ejercicio de peso
 * Precondición: administrador y nombre único.
 * Entrada: tipo, músculo, equipo, descripción e instrucciones representativos.
 * Resultado esperado: fila correcta y todos los campos persisten al recargar y editar.
 */
test('ADM-EX-01 crea un ejercicio WEIGHT_BASED y conserva sus campos', async ({ page, data }) => {
  const scenario = { type: 'WEIGHT_BASED', label: 'Weight', muscle: 'Chest', equipment: 'Dumbbell' } as const;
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
