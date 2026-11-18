import { test, expect } from './fixtures';
import { ADMIN } from '../../fixtures/constants';
import { AdminPage } from '../../pages/admin/AdminPage';
import { LoginPage } from '../../pages/LoginPage';
import { UsersPage } from '../../pages/admin/UsersPage';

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
 * ADM-ACC-02 — Protección de la cuenta propia en la tabla
 * Precondición: administrador autenticado.
 * Entrada: localizar su propia cuenta, sin modificarla.
 * Resultado esperado: muestra Your Account y no ofrece editar ni eliminar esa fila.
 */
test('ADM-ACC-02 no ofrece eliminar ni editar al administrador conectado', async ({ page }) => {
  const users = new UsersPage(page);
  await users.goto();
  await expect(users.row(ADMIN.email)).toContainText('Your Account');
  await expect(users.rowButton(ADMIN.email, 'Delete')).toHaveCount(0);
  await expect(users.rowButton(ADMIN.email, 'Edit')).toHaveCount(0);
});

test.describe('Visitante sin sesión', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  /**
   * ADM-ACC-03 — Acceso directo sin autenticación
   * Precondición: contexto sin cookies ni localStorage.
   * Entrada: visitar /admin directamente.
   * Resultado esperado: redirección a /login, formulario visible y panel ausente.
   */
  test('ADM-ACC-03 redirige al login al visitante que intenta abrir admin', async ({ page }) => {
    const admin = new AdminPage(page);
    await admin.goto();
    await expect(page).toHaveURL(/\/login$/);
    await expect(new LoginPage(page).submit).toBeVisible();
    await expect(admin.usersTab).toHaveCount(0);
  });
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
