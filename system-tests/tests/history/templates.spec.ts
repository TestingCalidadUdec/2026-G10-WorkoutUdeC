import { test, expect } from '../../fixtures/auth';
import { ApiClient, uniqueId } from '../../fixtures/api';
import { TemplatesPage } from '../../pages/TemplatesPage';

 /**
   * TPL-01 — Visualización de la lista de plantillas
   * Precondición: usuario autenticado y plantilla creada por API usando ApiClient.admin().
   * Entrada: navegación a /templates.
   * Resultado esperado: la plantilla de prueba aparece listada correctamente en la interfaz.
   */

test('TPL-01 muestra la lista de plantillas disponibles', async ({ page }) => {
  const admin = await ApiClient.admin();
  const exercise = await admin.createExercise({ name: `Ejercicio ${uniqueId()}` });
  const templateName = `Rutina Test ${uniqueId()}`;
  
  const template = await admin.createTemplate([exercise.id], { name: templateName, is_public: true });

  const templatesPage = new TemplatesPage(page);
  await templatesPage.ensureTemplateInList(template);
  await templatesPage.goto();

  await expect(templatesPage.heading).toBeVisible();
  await expect(templatesPage.getTemplateCard(templateName)).toBeVisible();
});


/**
   * TPL-02 — Previsualización y cierre de una plantilla
   * Precondición: usuario autenticado con una plantilla existente creada por API.
   * Entrada: clic en la tarjeta para abrir el modal y posterior clic en el botón de cierre.
   * Resultado esperado: se muestra la previsualización y el modal se cierra correctamente.
   */

test('TPL-02 permite previsualizar una plantilla y cerrarla', async ({ page }) => {
  const admin = await ApiClient.admin();
  const exercise = await admin.createExercise({ name: `Ejercicio Preview ${uniqueId()}` });
  const templateName = `Rutina Preview ${uniqueId()}`;
  
  const template = await admin.createTemplate([exercise.id], { name: templateName, is_public: true });

  const templatesPage = new TemplatesPage(page);
  await templatesPage.ensureTemplateInList(template);
  await templatesPage.goto();

  await templatesPage.clickPreview(templateName);
  await expect(templatesPage.previewModal).toBeVisible();

  await templatesPage.closePreviewBtn.first().click();
  await expect(templatesPage.previewModal).not.toBeVisible();
});

/**
   * TPL-03 — Iniciar un entrenamiento a partir de una plantilla
   * Precondición: usuario autenticado con una plantilla existente creada por API.
   * Entrada: previsualizar plantilla y hacer clic en iniciar entrenamiento.
   * Resultado esperado: se inicializa el entrenamiento basado en la plantilla y redirige.
   */
test('TPL-03 inicia un entrenamiento desde una plantilla', async ({ page }) => {
  const admin = await ApiClient.admin();
  const exercise = await admin.createExercise({ name: `Ejercicio Start ${uniqueId()}` });
  const templateName = `Rutina Iniciar ${uniqueId()}`;
  
  const template = await admin.createTemplate([exercise.id], { name: templateName, is_public: true });

  const templatesPage = new TemplatesPage(page);
  await templatesPage.ensureTemplateInList(template);
  await templatesPage.goto();

  // Opción A: Clic en el botón "Start" de la tarjeta directamente
  await templatesPage.clickStartTemplateCard(templateName);
  
  // Valida que redirige a la vista activa del entrenamiento
  await expect(page).toHaveURL(/\/workout$/);
});