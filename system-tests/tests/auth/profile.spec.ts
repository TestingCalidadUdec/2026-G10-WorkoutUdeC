import { test, expect } from '../../fixtures/auth';
import { storedToken } from '../../fixtures/browser';
import { canLoginViaApi } from '../../fixtures/data';
import { NavBar } from '../../pages/NavBar';
import { ProfilePage } from '../../pages/ProfilePage';

test.describe('Perfil de usuario', () => {
    let profile: ProfilePage;

    test.beforeEach(async ({ page, account }) => {
        profile = new ProfilePage(page);
        await profile.goto();
        await profile.waitForLoaded(account.username);
    });

    /**
     * PRF-01 — Actualizar el nombre completo
     * Entrada: un nombre nuevo con tildes y guion.
     * Resultado esperado: mensaje de éxito, la barra muestra el nuevo nombre y el cambio
     *   se mantiene al recargar la página.
     */
    test('PRF-01 actualiza el nombre completo', async ({ page, account }) => {
        const nombre = 'María José Núñez-Pérez';

        await profile.fullName.fill(nombre);
        await profile.submit.click();

        await profile.expectSuccess();
        await expect(new NavBar(page).welcome(nombre)).toBeVisible();

        await page.reload();
        await profile.waitForLoaded(account.username);
        await expect(profile.fullName).toHaveValue(nombre);
    });

    /**
     * PRF-02 — Cambio de contraseña exitoso (valor límite: 6 caracteres, el mínimo permitido)
     * Entrada: contraseña actual correcta y una nueva de exactamente 6 caracteres, confirmada.
     * Resultado esperado: mensaje de éxito, los campos de contraseña quedan vacíos y,
     *   por API, la contraseña nueva funciona y la antigua ya no.
     */
    test('PRF-02 cambia la contraseña con el largo mínimo permitido', async ({ account }) => {
        const nueva = 'abc123';

        await profile.changePassword(account.password, nueva, nueva);

        await profile.expectSuccess();
        await expect(profile.currentPassword).toHaveValue('');
        await expect(profile.newPassword).toHaveValue('');
        await expect(profile.confirmNewPassword).toHaveValue('');
        expect(await canLoginViaApi(account.email, nueva)).toBe(true);
        expect(await canLoginViaApi(account.email, account.password)).toBe(false);
    });

    /**
   * PRF-03 — Validaciones del cambio de contraseña
   * Entrada (tres casos): sin contraseña actual; confirmación distinta; nueva de 5 caracteres
   *   (límite inferior, justo bajo el mínimo de 6).
   * Resultado esperado: se muestra el error correspondiente y la contraseña NO cambia.
   */
    const validacionesDeContrasena = [
        {
            caso: 'sin contraseña actual',
            usaClaveActual: false,
            nueva: 'NuevaClave456!',
            confirmacion: 'NuevaClave456!',
            error: 'Current password is required to change password',
        },
        {
            caso: 'confirmación distinta',
            usaClaveActual: true,
            nueva: 'NuevaClave456!',
            confirmacion: 'NuevaClave789!',
            error: 'New passwords do not match',
        },
        {
            caso: 'nueva de 5 caracteres',
            usaClaveActual: true,
            nueva: 'abc12',
            confirmacion: 'abc12',
            error: 'New password must be at least 6 characters',
        },
    ];

    test('PRF-03 valida la contraseña actual, la confirmación y el largo mínimo', async ({ page, account }) => {
        for (const c of validacionesDeContrasena) {
            await page.reload(); 
            await profile.waitForLoaded(account.username);

            await profile.changePassword(c.usaClaveActual ? account.password : '', c.nueva, c.confirmacion);

            await profile.expectError(c.error);
            await expect(profile.successMessage, c.caso).toBeHidden();
        }
        expect(await canLoginViaApi(account.email, account.password)).toBe(true);
    });

    /**
   * PRF-04 — Contraseña actual incorrecta
   * Entrada: contraseña actual equivocada y una nueva válida.
   * Resultado esperado: error "Current password is incorrect", el usuario sigue en /profile
   *  con su sesión activa y la contraseña no cambia.
   */
    test('PRF-04 rechaza una contraseña actual incorrecta', async ({ page, account }) => {
        await profile.changePassword('ClaveActualEquivocada1!', 'NuevaClave456!', 'NuevaClave456!');

        await profile.expectError('Current password is incorrect');
        await expect(page).toHaveURL(/\/profile$/);
        expect(await storedToken(page)).not.toBeNull();
        expect(await canLoginViaApi(account.email, account.password)).toBe(true);
        expect(await canLoginViaApi(account.email, 'NuevaClave456!')).toBe(false);
    });
});