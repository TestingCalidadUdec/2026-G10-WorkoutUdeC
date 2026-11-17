import { test, expect } from '../../fixtures/auth';
import { storedToken } from '../../fixtures/browser';
import { NavBar } from '../../pages/NavBar';

test.describe('Sesión del usuario', () => {
    /**
     * AUTH-12 — Cierre de sesión
     * Precondición: usuario autenticado en /dashboard.
     * Resultado esperado: "Logout" lleva a /login, borra el token y, al intentar volver
     *   al dashboard, la app vuelve a pedir inicio de sesión.
     */
    test('AUTH-15 el logout cierra la sesión', async ({ page }) => {
        await page.goto('/dashboard');

        await new NavBar(page).logout();

        expect(await storedToken(page)).toBeNull();
        await page.goto('/dashboard');
        await expect(page).toHaveURL(/\/login$/);
    });

    /**
     * AUTH-13 — La sesión persiste al recargar la página
     * Resultado esperado: tras recargar, el usuario sigue en /dashboard con su saludo.
     */
    test('AUTH-16 la sesión se mantiene al recargar', async ({ page, account }) => {
        await page.goto('/dashboard');
        const nav = new NavBar(page);
        await expect(nav.welcome(account.full_name)).toBeVisible();

        await page.reload();

        await expect(page).toHaveURL(/\/dashboard$/);
        await expect(nav.welcome(account.full_name)).toBeVisible();
    });
});