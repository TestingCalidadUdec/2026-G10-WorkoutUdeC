import { test, expect } from './fixtures';
import { TemplatesPage } from '../../pages/admin/TemplatesPage';

/**
 * ADM-TPL-01 — Plantilla pública con ejercicios de peso y tiempo
 * Precondición: dos ejercicios propios activos, uno de cada tipo.
 * Entrada: nombre, descripción, visibilidad y sugerencias con peso decimal.
 * Resultado esperado: tarjeta y todos los datos de los ejercicios persisten al recargar.
 */
test('ADM-TPL-01 crea una plantilla Public con sugerencias persistentes', async ({ page, data }) => {
  const scenario = { public: true, visibility: 'Public', sets: '3', reps: '8', weight: '40.5', duration: '90' };
  const templates = new TemplatesPage(page);
  const weight = await data.createExercise();
  const timed = await data.createExercise({ exercise_type: 'TIME_BASED', muscle_group: 'Core', equipment: 'Bodyweight' });
  const name = data.name('Rutina mixta');
  const description = 'Sesión de fuerza y estabilidad: extensión controlada.';
  await templates.goto();
  await templates.openCreate();
  await templates.fill({ name, description, is_public: scenario.public });
  await templates.addExercise(weight.name);
  await templates.fillSuggestions(weight.name, { sets: scenario.sets, reps: scenario.reps, weight: scenario.weight });
  await templates.addExercise(timed.name);
  await templates.fillSuggestions(timed.name, { sets: scenario.sets, duration: scenario.duration });
  await templates.save();

  await expect(templates.cardText(name, scenario.visibility)).toBeVisible();
  await expect(templates.cardText(name, '2 exercises')).toBeVisible();

  await templates.reload();
  await expect(templates.cardText(name, scenario.visibility)).toBeVisible();
  await templates.openEdit(name);
  await expect(templates.name).toHaveValue(name);
  await expect(templates.description).toHaveValue(description);
  await expect(scenario.public ? templates.publicOption : templates.privateOption).toBeChecked();
  await expect(templates.exerciseNames).toHaveText([weight.name, timed.name]);
  await expect(templates.suggestion(weight.name, 'Suggested Sets')).toHaveValue(scenario.sets);
  await expect(templates.suggestion(weight.name, 'Suggested Reps')).toHaveValue(scenario.reps);
  await expect(templates.suggestion(weight.name, 'Suggested Weight (kg)')).toHaveValue(scenario.weight);
  await expect(templates.suggestion(timed.name, 'Suggested Duration (sec)')).toHaveValue(scenario.duration);
});

/**
 * ADM-TPL-04 — Edición de nombre, descripción y visibilidad
 * Precondición: plantilla pública propia con un ejercicio.
 * Entrada: nuevo nombre/descripcion y visibilidad privada.
 * Resultado esperado: datos nuevos persistidos, manteniendo su ejercicio.
 */
test('ADM-TPL-04 edita los datos y la visibilidad sin perder ejercicios', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const exercise = await data.createExercise();
  const original = await data.createTemplate([exercise.id]);
  const name = data.name('Plantilla actualizada');
  await templates.goto();
  await templates.openEdit(original.name);
  await templates.fill({ name, description: 'Descripción actualizada', is_public: false });
  await templates.save();

  await templates.reload();
  await expect(templates.card(original.name)).toHaveCount(0);
  await expect(templates.cardText(name, 'Private')).toBeVisible();
  await expect(templates.cardText(name, '1 exercises')).toBeVisible();
  await templates.openEdit(name);
  await expect(templates.description).toHaveValue('Descripción actualizada');
  await expect(templates.exerciseNames).toHaveText([exercise.name]);
});

/**
 * ADM-TPL-07 — Eliminación con diálogo nativo
 * Precondición: plantilla propia con ejercicio asociado.
 * Entrada: descartar y luego aceptar confirmación de Delete template.
 * Resultado esperado: descartar conserva plantilla/contenido y aceptar la elimina tras recargar.
 */
test('ADM-TPL-07 respeta la cancelación y confirmación de eliminación', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const exercise = await data.createExercise();
  const template = await data.createTemplate([exercise.id]);
  await templates.goto();
  expect(await templates.delete(template.name, 'dismiss')).toContain('Are you sure you want to delete this template?');

  await templates.reload();
  await expect(templates.cardText(template.name, '1 exercises')).toBeVisible();
  expect(await templates.delete(template.name, 'accept')).toContain('This action cannot be undone.');

  await templates.reload();
  await expect(templates.card(template.name)).toHaveCount(0);
});

/**
 * ADM-TPL-15 — Peso cero como límite válido del formulario
 * Precondición: alta con ejercicio de peso.
 * Entrada: peso sugerido 0 kg (min=0), una serie y una repetición.
 * Resultado esperado: cero se conserva al guardar, recargar y editar.
 */
test('ADM-TPL-15 conserva un peso sugerido de cero kilos', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const exercise = await data.createExercise();
  const name = data.name('Rutina peso cero');
  await templates.goto();
  await templates.openCreate();
  await templates.fill({ name });
  await templates.addExercise(exercise.name);
  await templates.fillSuggestions(exercise.name, { sets: '1', reps: '1', weight: '0' });
  await templates.save();

  await templates.reload();
  await templates.openEdit(name);
  await expect(templates.suggestion(exercise.name, 'Suggested Weight (kg)')).toHaveValue('0');
});

/**
 * ADM-TPL-16 — Persistencia del reordenamiento al editar
 * Precondición: plantilla propia existente con ejercicios A/B.
 * Entrada: mover B arriba y pulsar Update Template.
 * Resultado esperado: el orden B/A persiste tras recargar.
 */
test('ADM-TPL-16 guarda el nuevo orden al editar una plantilla existente', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const first = await data.createExercise();
  const second = await data.createExercise();
  const template = await data.createTemplate([first.id, second.id]);
  await templates.goto();
  await templates.openEdit(template.name);
  await templates.moveButton(second.name, 'up').click();
  await expect(templates.exerciseNames).toHaveText([second.name, first.name]);
  await templates.save();

  await templates.reload();
  await templates.openEdit(template.name);
  await expect(templates.exerciseNames).toHaveText([second.name, first.name]);
});

/**
 * ADM-TPL-17 — Persistencia de sugerencias al editar
 * Precondición: plantilla propia existente con sugerencias conocidas.
 * Entrada: cambiar series a 4, repeticiones a 6 y peso a 22.5 kg; actualizar.
 * Resultado esperado: las tres sugerencias nuevas persisten al recargar.
 */
test('ADM-TPL-17 guarda las sugerencias modificadas en una plantilla existente', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const exercise = await data.createExercise();
  const template = await data.createTemplate([exercise.id]);
  await templates.goto();
  await templates.openEdit(template.name);
  await templates.fillSuggestions(exercise.name, { sets: '4', reps: '6', weight: '22.5' });
  await templates.save();

  await templates.reload();
  await templates.openEdit(template.name);
  await expect(templates.suggestion(exercise.name, 'Suggested Sets')).toHaveValue('4');
  await expect(templates.suggestion(exercise.name, 'Suggested Reps')).toHaveValue('6');
  await expect(templates.suggestion(exercise.name, 'Suggested Weight (kg)')).toHaveValue('22.5');
});
