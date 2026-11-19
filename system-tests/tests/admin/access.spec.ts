import { test, expect } from './fixtures';
import { AdminPage } from '../../pages/admin/AdminPage';

/**
 * ADM-ACC-01 — Navegación del administrador
 * Precondición: sesión administrativa reutilizada del setup.
 * Entrada: abrir usuarios, ejercicios, plantillas y volver a usuarios.
 * Resultado esperado: URL administrativa, enlace y contenido de cada pestaña visibles.
 */
test('ADM-ACC-01 permite al administrador navegar por las tres secciones', async ({ page }) => {
  const admin = new AdminPage(page);
  await admin.goto();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(admin.adminLink).toBeVisible();
  await expect(admin.heading('User Management')).toBeVisible();
  await admin.openExercises();
  await admin.openTemplates();
  await admin.openUsers();
  await expect(admin.heading('Users')).toBeVisible();
});

/**
 * ADM-ACC-04 — Acceso directo con rol de usuario
 * Precondición: usuario normal nuevo y contexto autenticado con sus credenciales reales.
 * Entrada: visitar /admin directamente.
 * Resultado esperado: vuelve a /dashboard, sin enlace Admin ni pestañas administrativas.
 */
test('ADM-ACC-04 impide acceder al panel a un usuario sin permisos', async ({ data, browser, baseURL }) => {
  const user = await data.createUser();
  const context = await browser.newContext({
    baseURL, storageState: await data.contextState(user, baseURL!),
  });
  try {
    const page = await context.newPage();
    const admin = new AdminPage(page);
    await admin.goto();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(admin.adminLink).toHaveCount(0);
    await expect(admin.usersTab).toHaveCount(0);
    await expect(admin.exercisesTab).toHaveCount(0);
    await expect(admin.templatesTab).toHaveCount(0);
  } finally {
    await context.close();
  }
});
