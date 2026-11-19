import { test, expect } from './fixtures';
import { UsersPage } from '../../pages/admin/UsersPage';

/**
 * ADM-USR-01 — Alta de usuario activo
 * Precondición: administrador y correo/username únicos.
 * Entrada: datos válidos con Active marcado.
 * Resultado esperado: fila con estado y rol correctos, persistente tras recargar.
 */
test('ADM-USR-01 crea un usuario Active y conserva sus datos', async ({ page, data }) => {
  const scenario = { active: true, status: 'Active' };
  const users = new UsersPage(page);
  const input = data.userInput({ full_name: 'José Muñoz', is_active: scenario.active });
  await users.goto();
  await users.openCreate();
  await users.fill(input);
  await users.save();

  await expect(users.row(input.email)).toContainText(input.username);
  await expect(users.cell(input.email, scenario.status)).toBeVisible();
  await expect(users.cell(input.email, 'User')).toBeVisible();

  await users.reload();
  await expect(users.row(input.email)).toContainText(input.full_name);
  await expect(users.cell(input.email, scenario.status)).toBeVisible();
  await users.openEdit(input.email);
  await expect(users.username).toHaveValue(input.username);
  await expect(users.email).toHaveValue(input.email);
  await expect(users.fullName).toHaveValue(input.full_name);
  await expect(users.active).toBeChecked({ checked: scenario.active });
});

/**
 * ADM-USR-03 — Edición de identidad, rol y contraseña opcional
 * Precondición: usuario normal propio, activo y creado por API.
 * Entrada: username, correo y nombre nuevos; Admin marcado; contraseña vacía.
 * Resultado esperado: persisten los cambios y la contraseña anterior permite autenticarse.
 */
test('ADM-USR-03 edita datos y permisos sin reemplazar una contraseña vacía', async ({ page, data, baseURL }) => {
  const users = new UsersPage(page);
  const original = await data.createUser();
  const changes = data.userInput({ full_name: 'María Pérez actualizada', is_admin: true });
  await users.goto();
  await users.openEdit(original.email);
  await expect(users.password).toHaveValue('');
  await users.fill({ ...changes, password: '' });
  await users.save();

  await users.reload();
  await expect(users.row(original.email)).toHaveCount(0);
  await expect(users.row(changes.email)).toContainText(changes.username);
  await expect(users.row(changes.email)).toContainText(changes.full_name);
  await expect(users.cell(changes.email, 'Admin')).toBeVisible();
  await data.contextState({ email: changes.email, password: original.password }, baseURL!);
});

/**
 * ADM-USR-05 — Eliminación con confirmación en la fila
 * Precondición: usuario propio existente.
 * Entrada: Delete/Cancel y después Delete/Confirm.
 * Resultado esperado: cancelar conserva la fila; confirmar la elimina incluso tras recargar.
 */
test('ADM-USR-05 cancela y confirma la eliminación de un usuario propio', async ({ page, data }) => {
  const users = new UsersPage(page);
  const user = await data.createUser();
  await users.goto();
  await users.beginDelete(user.email);
  await expect(users.rowButton(user.email, 'Confirm')).toBeVisible();
  await users.cancelDelete(user.email);

  await users.reload();
  await expect(users.row(user.email)).toBeVisible();
  await users.beginDelete(user.email);
  await users.confirmDelete(user.email);

  await users.reload();
  await expect(users.row(user.email)).toHaveCount(0);
});

/**
 * ADM-USR-19 — Asignación de rol durante el alta
 * Precondición: administrador y datos únicos.
 * Entrada: crear usuario con la casilla Admin marcada.
 * Resultado esperado: rol Admin persistido, sin necesidad de una segunda edición.
 */
test('ADM-USR-19 conserva el rol Admin seleccionado al crear un usuario', async ({ page, data }) => {
  const users = new UsersPage(page);
  const input = data.userInput({ is_admin: true });
  await users.goto();
  await users.openCreate();
  await users.fill(input);
  await users.save();

  await users.reload();
  await expect(users.cell(input.email, 'Admin')).toBeVisible();
});
