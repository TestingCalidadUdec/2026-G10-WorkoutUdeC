import { test, expect } from '@playwright/test';
import { createUser } from '../../fixtures/api';
import { nativeValidity } from '../../fixtures/browser';
import { buildUserData, canLoginViaApi } from '../../fixtures/data';
import { LoginPage } from '../../pages/LoginPage';
import { NavBar } from '../../pages/NavBar';
import { RegisterPage } from '../../pages/RegisterPage';

test.describe('Registro de usuarios', () => {
    let register: RegisterPage;

    test.beforeEach(async ({ page }) => {
        register = new RegisterPage(page);
        await register.goto();
    });

    /**
   * AUTH-01 — Registro sin nombre completo
   * Precondición: usuario sin sesión en /register.
   * Entrada: username, correo y contraseña válidos; "Full Name" vacío.
   * Resultado esperado: mensaje de éxito, redirección a /login y la cuenta queda creada
   *   (se puede iniciar sesión con ella por API).
   */
    test('AUTH-01 registro exitoso sin nombre completo', async ({ page }) => {
        const data = buildUserData({ fullName: '' });

        await register.register(data);

        await register.expectSuccess();
        await expect(page).toHaveURL(/\/login$/);
        expect(await canLoginViaApi(data.email, data.password)).toBe(true);
    });

    /**
   * AUTH-02 — Registro con caracteres especiales
   * Entrada: nombre con tildes, ñ, apóstrofe y guion; contraseña con espacios y símbolos.
   * Resultado esperado: el registro se completa y la contraseña con símbolos funciona
   *   para iniciar sesión.
   */
    test('AUTH-02 registro exitoso con caracteres especiales', async ({ page }) => {
        const data = buildUserData({
        fullName: "María José O'Connor-Núñez",
        password: 'mi clave #2026 !',
        });

        await register.register(data);

        await register.expectSuccess();
        await expect(page).toHaveURL(/\/login$/); // la app redirige tras aprox. 2 s
        expect(await canLoginViaApi(data.email, data.password)).toBe(true);
    });

    /**
     * AUTH-03 — Registro con contraseñas que no coinciden
     * Entrada: datos válidos, pero "Confirm Password" difiere de "Password" de cuatro formas:
     *   último carácter distinto, otra capitalización, espacio al final y texto distinto.
     * Resultado esperado: en todos los casos error "Passwords do not match", se permanece
     *   en /register y la cuenta NO se crea.
     */
    const confirmacionesDistintas = ['Test1234?', 'test1234!', 'Test1234! ', 'OtraClave999'];

    test('AUTH-03 rechaza contraseñas que no coinciden', async ({ page }) => {
        const data = buildUserData();

            for (const confirmacion of confirmacionesDistintas) {
            await register.goto(); // página limpia en cada entrada, sin mensajes anteriores
            await register.register({ ...data, confirmPassword: confirmacion });

            await register.expectError('Passwords do not match');
            await expect(page).toHaveURL(/\/register$/);
        }
        expect(await canLoginViaApi(data.email, data.password)).toBe(false);
    });

    /**
   * AUTH-04 — Registro con un correo ya registrado
   * Precondición: existe un usuario (creado por API).
   * Entrada: formulario válido que reutiliza el correo del usuario existente.
   * Resultado esperado: error del backend y la cuenta original queda intacta
   *   (conserva su contraseña; la del formulario no la reemplaza).
   */
    test('AUTH-04 rechaza un correo ya registrado', async ({ page }) => {
        const existente = await createUser();
        // Contraseña distinta a la del usuario existente, para distinguir cuál quedó guardada.
        const data = buildUserData({ email: existente.email, password: 'OtraClave789!' });

        await register.register(data);

        await register.expectError('The user with this email already exists in the system');
        await expect(page).toHaveURL(/\/register$/);
        expect(await canLoginViaApi(existente.email, existente.password)).toBe(true);
        expect(await canLoginViaApi(existente.email, data.password)).toBe(false);
    });

    /**
     * AUTH-05 — Registro con un username ya registrado
     * Precondición: existe un usuario (que es creado por API).
     * Entrada: formulario válido con correo nuevo pero el username del usuario existente.
     * Resultado esperado: error del backend y la cuenta nueva NO se crea.
     */
    test('AUTH-05 rechaza un username ya registrado', async ({ page }) => {
        const existente = await createUser();
        const data = buildUserData({ username: existente.username });

        await register.register(data);

        await register.expectError('The user with this username already exists in the system');
        await expect(page).toHaveURL(/\/register$/);
        expect(await canLoginViaApi(data.email, data.password)).toBe(false);
    });

    /**
     * AUTH-06 — Campos obligatorios vacíos
     * Entrada: formulario válido, dejando vacío uno por uno username, email, password
     *   y confirmPassword.
     * Resultado esperado: la validación nativa del navegador bloquea el envío
     *  y se permanece en /register.
     */
    const camposObligatorios = ['username', 'email', 'password', 'confirmPassword'] as const;

    test('AUTH-06 no permite enviar con un campo obligatorio vacío', async ({ page }) => {
            for (const campo of camposObligatorios) {
            await register.goto();
            await register.fill(buildUserData());
            await register[campo].fill('');

            await register.submit.click();

            expect(await nativeValidity(register[campo]), `campo vacío: ${campo}`).toMatchObject({
                valueMissing: true,
        });
            await expect(page).toHaveURL(/\/register$/);
            await expect(register.successMessage).toBeHidden();
        }
    });

    /**
     * AUTH-07 — Flujo completo: registro y luego inicio de sesión manual
     * Entrada: datos válidos únicos.
     * Resultado esperado: tras el registro y la redirección a /login, las mismas credenciales
     *   permiten entrar al dashboard, donde aparece el saludo con el nombre registrado.
     */
    test('AUTH-07 flujo completo: registrarse e iniciar sesión', async ({ page }) => {
        const data = buildUserData();

        await register.register(data);
        await register.expectSuccess();
        await expect(page).toHaveURL(/\/login$/);

        await new LoginPage(page).login(data.email, data.password);

        await expect(page).toHaveURL(/\/dashboard$/);
        await expect(new NavBar(page).welcome(data.fullName)).toBeVisible();
    });
});