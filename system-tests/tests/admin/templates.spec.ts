import { test, expect } from './fixtures';
import { TemplatesPage } from '../../pages/admin/TemplatesPage';

for (const scenario of [
  { id: '01', public: true, visibility: 'Public', sets: '3', reps: '8', weight: '40.5', duration: '90' },
  { id: '02', public: false, visibility: 'Private', sets: '1', reps: '1', weight: '0.5', duration: '1' },
]) {
  /**
   * ADM-TPL-01 y ADM-TPL-02 — Plantillas públicas/privadas con ejercicios de peso y tiempo
   * Precondición: dos ejercicios propios activos, uno de cada tipo.
   * Entrada: nombre, descripción, visibilidad y sugerencias (incluye mínimos de 1 y decimal).
   * Resultado esperado: tarjeta y todos los datos de los ejercicios persisten al recargar.
   */
  test(`ADM-TPL-${scenario.id} crea una plantilla ${scenario.visibility} con sugerencias persistentes`, async ({ page, data }) => {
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
}

/**
 * ADM-TPL-03 — Orden de ejercicios al crear
 * Precondición: dos ejercicios propios disponibles.
 * Entrada: agregar A/B, mover B arriba y guardar.
 * Resultado esperado: botones de borde deshabilitados y orden B/A persistido.
 */
test('ADM-TPL-03 conserva el orden elegido al crear una plantilla', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const first = await data.createExercise();
  const second = await data.createExercise();
  const name = data.name('Rutina ordenada');
  await templates.goto();
  await templates.openCreate();
  await templates.fill({ name });
  await templates.addExercise(first.name);
  await templates.addExercise(second.name);
  await expect(templates.moveButton(first.name, 'up')).toBeDisabled();
  await expect(templates.moveButton(second.name, 'down')).toBeDisabled();
  await templates.moveButton(second.name, 'up').click();
  await expect(templates.exerciseNames).toHaveText([second.name, first.name]);
  await templates.save();

  await templates.reload();
  await templates.openEdit(name);
  await expect(templates.exerciseNames).toHaveText([second.name, first.name]);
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
 * ADM-TPL-05 — Agregar y quitar ejercicios de una plantilla existente
 * Precondición: plantilla propia con A y ejercicio B disponible.
 * Entrada: agregar B, quitar A, guardar y recargar.
 * Resultado esperado: solo B permanece en la plantilla.
 */
test('ADM-TPL-05 agrega y elimina ejercicios de una plantilla existente', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const first = await data.createExercise();
  const second = await data.createExercise({ exercise_type: 'TIME_BASED' });
  const template = await data.createTemplate([first.id]);
  await templates.goto();
  await templates.openEdit(template.name);
  await templates.addExercise(second.name);
  await templates.removeExercise(first.name);
  await templates.save();

  await templates.reload();
  await expect(templates.cardText(template.name, '1 exercises')).toBeVisible();
  await templates.openEdit(template.name);
  await expect(templates.exerciseNames).toHaveText([second.name]);
});

/**
 * ADM-TPL-06 — Prevención de ejercicios duplicados en el selector
 * Precondición: dos ejercicios propios disponibles y alta de plantilla abierta.
 * Entrada: agregar A y volver a abrir el selector.
 * Resultado esperado: A ya no se ofrece, B sigue disponible y A aparece una sola vez al guardar.
 */
test('ADM-TPL-06 no permite agregar dos veces el mismo ejercicio', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const selected = await data.createExercise();
  const available = await data.createExercise();
  const name = data.name('Rutina sin duplicados');
  await templates.goto();
  await templates.openCreate();
  await templates.fill({ name });
  await templates.addExercise(selected.name);
  await templates.openExerciseSelector();
  await expect(templates.availableExercise(selected.name)).toHaveCount(0);
  await expect(templates.availableExercise(available.name)).toBeVisible();
  await templates.closeExerciseSelector();
  await templates.save();

  await templates.reload();
  await templates.openEdit(name);
  await expect(templates.exerciseNames).toHaveText([selected.name]);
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
 * ADM-TPL-08 — Búsqueda por nombre y descripción
 * Precondición: dos plantillas, con datos distintos.
 * Entrada: nombre y descripción en mayúsculas, seguidos de una búsqueda sin coincidencias.
 * Resultado esperado: aparece la coincidencia o el mensaje de estado vacío.
 */
test('ADM-TPL-08 busca por nombre y descripción y muestra el estado vacío', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const target = await data.createTemplate();
  const other = await data.createTemplate();
  await templates.goto();

  for (const term of [target.name, target.description]) {
    await templates.search.fill(term.toUpperCase());
    await expect(templates.card(target.name)).toBeVisible();
    await expect(templates.card(other.name)).toHaveCount(0);
  }
  await templates.search.fill(data.name('inexistente'));
  await expect(templates.heading('No templates found')).toBeVisible();
  await expect(templates.card(target.name)).toHaveCount(0);
  await templates.search.clear();
  await expect(templates.card(target.name)).toBeVisible();
  await expect(templates.card(other.name)).toBeVisible();
});

for (const scenario of [{ id: '10', name: '' }, { id: '11', name: '   ' }]) {
  /**
   * ADM-TPL-10 y ADM-TPL-11 — Validación de nombre obligatorio
   * Precondición: formulario de creación abierto.
   * Entrada: nombre vacío o tres espacios.
   * Resultado esperado: validación nativa o mensaje específico, sin cerrar el formulario.
   */
  test(`ADM-TPL-${scenario.id} impide guardar una plantilla sin nombre válido`, async ({ page }) => {
    const templates = new TemplatesPage(page);
    await templates.goto();
    await templates.openCreate();
    await templates.fill({ name: scenario.name });
    await templates.saveButton.click();
    if (scenario.name === '') {
      expect(await templates.name.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
    } else {
      await expect(templates.message('Template name is required')).toBeVisible();
    }
    await expect(templates.createHeading).toBeVisible();
  });
}

/**
 * ADM-TPL-12 — Cancelar alta y cambios de metadatos
 * Precondición: plantilla propia con descripción conocida.
 * Entrada: cancelar un alta y cancelar la edición de nombre/descripcion/visibilidad.
 * Resultado esperado: no existe el alta y los metadatos originales persisten.
 */
test('ADM-TPL-12 descarta un alta y la edición de datos al cancelar', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  const original = await data.createTemplate();
  const draft = data.name('Borrador');
  await templates.goto();
  await templates.openCreate();
  await templates.fill({ name: draft });
  await templates.cancel();
  await templates.openEdit(original.name);
  await templates.fill({ name: draft, description: 'Descartar', is_public: false });
  await templates.cancel();

  await templates.reload();
  await expect(templates.card(draft)).toHaveCount(0);
  await expect(templates.cardText(original.name, 'Public')).toBeVisible();
  await templates.openEdit(original.name);
  await expect(templates.description).toHaveValue(original.description);
});

/**
 * ADM-TPL-13 — Actualización de listado
 * Precondición: pestaña cargada antes de crear un registro por API.
 * Entrada: crear una plantilla propia por API y pulsar Refresh.
 * Resultado esperado: el nuevo registro aparece sin recargar toda la página.
 */
test('ADM-TPL-13 Refresh incorpora plantillas creadas después de cargar el panel', async ({ page, data }) => {
  const templates = new TemplatesPage(page);
  await templates.goto();
  const template = await data.createTemplate();
  await expect(templates.card(template.name)).toHaveCount(0);
  await templates.refresh.click();
  await expect(templates.card(template.name)).toBeVisible();
});

for (const scenario of [
  { field: 'sets', label: 'Suggested Sets', value: '-1', type: 'WEIGHT_BASED' },
  { field: 'weight', label: 'Suggested Weight (kg)', value: '-0.5', type: 'WEIGHT_BASED' },
] as const) {
  /**
   * ADM-TPL-14 — Límites inferiores de sugerencias (casos parametrizados)
   * Precondición: nueva plantilla con un ejercicio del tipo correspondiente.
   * Entrada: -1 serie o -0.5 kg.
   * Resultado esperado: rangeUnderflow impide enviar; el formulario sigue abierto.
   */
  test(`ADM-TPL-14-${scenario.field} rechaza sugerencias por debajo del mínimo`, async ({ page, data }) => {
    const templates = new TemplatesPage(page);
    const exercise = await data.createExercise({ exercise_type: scenario.type });
    await templates.goto();
    await templates.openCreate();
    await templates.fill({ name: data.name('Rutina inválida') });
    await templates.addExercise(exercise.name);
    await templates.fillSuggestions(exercise.name, { [scenario.field]: scenario.value });
    await templates.saveButton.click();
    expect(await templates.suggestion(exercise.name, scenario.label)
      .evaluate((input: HTMLInputElement) => input.validity.rangeUnderflow)).toBe(true);
    await expect(templates.createHeading).toBeVisible();
  });
}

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
