import { test, expect } from '@playwright/test';
import { createUser, uniqueId } from '../../fixtures/api';
import { storedToken } from '../../fixtures/browser';
import { ADMIN } from '../../fixtures/constants';
import { LoginPage } from '../../pages/LoginPage';
import { NavBar } from '../../pages/NavBar';

test.describe('Inicio de sesión', () => {
    let login: LoginPage;

    test.beforeEach(async ({ page }) => {
        login = new LoginPage(page);
        await login.goto();
    });

    /**
   * AUTH-08 — Login válido de un usuario normal
   * Precondición: usuario creado por API.
   * Entrada: correo y contraseña correctos.
   * Resultado esperado: redirección a /dashboard, saludo con su nombre y sesión guardada.
   */
    test('AUTH-08 usuario normal inicia sesión correctamente', async ({ page }) => {
        const user = await createUser();

        await login.login(user.email, user.password);

        await expect(page).toHaveURL(/\/dashboard$/);
        await expect(new NavBar(page).welcome(user.full_name)).toBeVisible();
        expect(await storedToken(page)).not.toBeNull();
    });

    /**
   * AUTH-09 — Login válido del administrador
   * Entrada: credenciales del admin creado automáticamente al iniciar el backend.
   * Resultado esperado: redirección a /dashboard y el enlace "Admin" visible en la barra.
   */
    test('AUTH-09 administrador inicia sesión y ve el enlace Admin', async ({ page }) => {
        await login.login(ADMIN.email, ADMIN.password);

        await expect(page).toHaveURL(/\/dashboard$/);
        await expect(new NavBar(page).link('Admin')).toBeVisible();
    });

    /**
     * AUTH-10 — Contraseña incorrecta
     * Precondición: usuario creado por API.
     * Entrada: correo correcto con una contraseña equivocada.
     * Resultado esperado: mensaje "Incorrect email or password", se permanece en /login
     *   y no se guarda ninguna sesión.
     */
    test('AUTH-10 rechaza una contraseña incorrecta', async ({ page }) => {
        const user = await createUser();

        await login.login(user.email, 'ClaveIncorrecta1!');

        await login.expectError('Incorrect email or password');
        await expect(page).toHaveURL(/\/login$/);
        expect(await storedToken(page)).toBeNull();
    });

    /**
     * AUTH-11 — Correo no registrado
     * Entrada: un correo con formato válido que no existe en el sistema.
     * Resultado esperado: el mismo mensaje genérico,
     *   se permanece en /login y no se guarda ninguna sesión.
     */
    test('AUTH-11 rechaza un correo no registrado', async ({ page }) => {
        await login.login(`noexiste${uniqueId()}@example.com`, 'Test1234!');

        await login.expectError('Incorrect email or password');
        await expect(page).toHaveURL(/\/login$/);
        expect(await storedToken(page)).toBeNull();
    });
});