import { test, expect } from './fixtures';
import { UsersPage } from '../../pages/admin/UsersPage';

for (const scenario of [
  { id: '01', active: true, status: 'Active' },
  { id: '02', active: false, status: 'Inactive' },
]) {
  /**
   * ADM-USR-01 y ADM-USR-02 — Alta activa e inactiva (particiones de estado)
   * Precondición: administrador y correo/username únicos.
   * Entrada: datos válidos con Active marcado o desmarcado.
   * Resultado esperado: fila con estado y rol correctos, persistente tras recargar.
   */
  test(`ADM-USR-${scenario.id} crea un usuario ${scenario.status} y conserva sus datos`, async ({ page, data }) => {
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
}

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
 * ADM-USR-04 — Cancelación de alta y edición
 * Precondición: usuario propio existente y otro juego de datos nuevo.
 * Entrada: completar el alta y cancelar; modificar un nombre y cancelar.
 * Resultado esperado: no se crea el alta y la edición mantiene el nombre original al recargar.
 */
test('ADM-USR-04 cancelar descarta altas y cambios sin guardar', async ({ page, data }) => {
  const users = new UsersPage(page);
  const existing = await data.createUser();
  const draft = data.userInput();
  await users.goto();
  await users.openCreate();
  await users.fill(draft);
  await users.cancel();
  await users.openEdit(existing.email);
  await users.fill({ full_name: 'Este cambio debe descartarse' });
  await users.cancel();

  await users.reload();
  await expect(users.row(draft.email)).toHaveCount(0);
  await expect(users.row(existing.email)).toContainText(existing.full_name);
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

for (const scenario of [
  { id: '06', field: 'email', message: 'The user with this email already exists in the system.' },
  { id: '07', field: 'username', message: 'The user with this username already exists in the system.' },
] as const) {
  /**
   * ADM-USR-06 y ADM-USR-07 — Unicidad de correo y username
   * Precondición: usuario propio existente.
   * Entrada: nuevo formulario con solo uno de esos campos duplicado.
   * Resultado esperado: error específico, formulario abierto y registro original sin cambios.
   */
  test(`ADM-USR-${scenario.id} rechaza un ${scenario.field} duplicado`, async ({ page, data }) => {
    const users = new UsersPage(page);
    const existing = await data.createUser();
    const input = data.userInput({ [scenario.field]: existing[scenario.field] });
    await users.goto();
    await users.openCreate();
    await users.fill(input);
    await users.saveButton.click();
    await expect(users.message(scenario.message)).toBeVisible();
    await expect(users.createHeading).toBeVisible();
    await users.cancel();

    await users.reload();
    await expect(users.row(existing.email)).toHaveCount(1);
    await expect(users.row(existing.email)).toContainText(existing.username);
    if (scenario.field === 'username') await expect(users.row(input.email)).toHaveCount(0);
  });
}

/**
 * ADM-USR-08 — Campo obligatorio vacío
 * Precondición: formulario de alta abierto.
 * Entrada: datos válidos con el nombre de usuario vacío.
 * Resultado esperado: la validación nativa impide guardar.
 */
test('ADM-USR-08 exige un nombre de usuario al crear la cuenta', async ({ page, data }) => {
  const users = new UsersPage(page);
  await users.goto();
  await users.openCreate();
  await users.fill(data.userInput({ username: '' }));
  await users.saveButton.click();
  await expect(users.createHeading).toBeVisible();
  expect(await users.username.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
});

/**
 * ADM-USR-11 — Formato inválido de correo
 * Precondición: formulario de alta abierto.
 * Entrada: correo sin arroba, resto válido.
 * Resultado esperado: validación nativa typeMismatch y formulario abierto.
 */
test('ADM-USR-11 rechaza un correo con formato inválido', async ({ page, data }) => {
  const users = new UsersPage(page);
  await users.goto();
  await users.openCreate();
  await users.fill(data.userInput({ email: 'correo-invalido' }));
  await users.saveButton.click();
  expect(await users.email.evaluate((input: HTMLInputElement) => input.validity.typeMismatch)).toBe(true);
  await expect(users.createHeading).toBeVisible();
});

/**
 * ADM-USR-12 — Nombre de usuario compuesto por espacios
 * Precondición: formulario de alta abierto.
 * Entrada: tres espacios como nombre de usuario.
 * Resultado esperado: se muestra el error y el usuario no se crea.
 */
test('ADM-USR-12 rechaza un nombre de usuario compuesto solo por espacios', async ({ page, data }) => {
  const users = new UsersPage(page);
  const input = data.userInput({ username: '   ' });
  await users.goto();
  await users.openCreate();
  await users.fill(input);
  await users.saveButton.click();
  await expect(users.message('Username is required')).toBeVisible();
  await users.cancel();

  await users.reload();
  await expect(users.row(input.email)).toHaveCount(0);
});

/**
 * ADM-USR-17 — Combinación de búsqueda, estado, rol e indicadores
 * Precondición: cuatro usuarios propios que representan ambos estados y roles.
 * Entrada: buscar por correo, nombre y usuario, luego combinar y limpiar filtros.
 * Resultado esperado: cada búsqueda muestra solo sus coincidencias y Clear restablece los filtros.
 */
test('ADM-USR-17 combina filtros y actualiza las estadísticas del panel', async ({ page, data }) => {
  const users = new UsersPage(page);
  const activeUser = await data.createUser({ full_name: data.name('Persona activa') });
  const inactiveUser = await data.createUser({ is_active: false });
  const activeAdmin = await data.createUser({ is_admin: true });
  const inactiveAdmin = await data.createUser({ is_admin: true, is_active: false });
  await users.goto();
  for (const term of [activeUser.email, activeUser.full_name, activeUser.username]) {
    await users.search.fill(term.toUpperCase());
    await expect(users.row(activeUser.email)).toBeVisible();
    await expect(users.row(inactiveUser.email)).toHaveCount(0);
  }
  await users.search.fill(data.key);
  await expect(users.statistic('Total Users')).toHaveText('4');
  await expect(users.statistic('Active Users')).toHaveText('2');
  await expect(users.statistic('Admins')).toHaveText('2');
  await users.statusFilter.selectOption('inactive');
  await users.roleFilter.selectOption('admin');
  await expect(users.row(inactiveAdmin.email)).toBeVisible();
  for (const user of [activeUser, inactiveUser, activeAdmin]) await expect(users.row(user.email)).toHaveCount(0);
  await expect(users.statistic('Total Users')).toHaveText('1');
  await expect(users.statistic('Active Users')).toHaveText('0');
  await users.statusFilter.selectOption('active');
  await users.roleFilter.selectOption('user');
  await expect(users.row(activeUser.email)).toBeVisible();
  await expect(users.row(inactiveAdmin.email)).toHaveCount(0);
  await users.clear.click();
  await expect(users.search).toHaveValue('');
  await expect(users.statusFilter).toHaveValue('');
  await expect(users.roleFilter).toHaveValue('');
  for (const user of [activeUser, inactiveUser, activeAdmin, inactiveAdmin]) await expect(users.row(user.email)).toBeVisible();
});

/**
 * ADM-USR-18 — Búsqueda sin coincidencias
 * Precondición: tabla cargada.
 * Entrada: identificador único que no corresponde a usuarios.
 * Resultado esperado: estado vacío y estadísticas a cero para la búsqueda.
 */
test('ADM-USR-18 muestra un estado vacío cuando no hay coincidencias', async ({ page, data }) => {
  const users = new UsersPage(page);
  await users.goto();
  await users.search.fill(data.name('inexistente'));
  await expect(users.message('No users found')).toBeVisible();
  await expect(users.statistic('Total Users')).toHaveText('0');
  await expect(users.statistic('Active Users')).toHaveText('0');
  await expect(users.statistic('Admins')).toHaveText('0');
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
