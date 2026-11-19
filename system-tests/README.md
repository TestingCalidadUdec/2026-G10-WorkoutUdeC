# Pruebas de sistema con Playwright

Pruebas de sistema (end-to-end) de **Workout Tracker**, escritas con [Playwright](https://playwright.dev/) y TypeScript. Prueban la aplicación completa (frontend React, backend FastAPI y base de datos PostgreSQL) desde la perspectiva de un usuario real, con orientación principalmente funcional.

Para el README general del sistema (cómo levantar la aplicación, arquitectura, credenciales) ver el [README de la raíz](../README.md).

---

## 1. Qué se prueba

Las pruebas se organizan por área funcional. Cada área tiene su carpeta de tests y su prefijo de identificador de caso.

| Área | Carpeta | Prefijo | Qué cubre | Responsable |
|---|---|---|---|---|
| Acceso y perfil | `tests/auth/` | `AUTH`, `PRF` | Registro, login, logout, edición de perfil y cambio de contraseña | Francisco Arentsen |
| Registro de entrenamientos | `tests/workout/` | `WRK` | Iniciar, registrar series, notas, completar y cancelar un entrenamiento | _(completar)_ |
| Plantillas, dashboard e historial | `tests/history/` | `TPL`, `DSH`, `HIS` | Plantillas, estadísticas del dashboard, búsqueda, filtros y detalle del historial | Antonella Pincheira |
| Administración | `tests/admin/` | `ADM` | CRUD de usuarios, ejercicios y plantillas desde el panel de administrador | Benjamin Poblete |

---

## 2. Requisitos

- **Docker Desktop** con Docker Compose v2.
- Puertos libres en la máquina: `5432`, `8000`, `8080` y `3000`.
- Opcional, solo para el modo local: **Node.js 20 o superior**.

Antes de la primera ejecución, crear el archivo de variables de entorno de la raíz:

```powershell
# Windows PowerShell, desde la raíz del repositorio
Copy-Item .env.example .env
```
```bash
# Linux / macOS
cp .env.example .env
```

---

## 3. Ejecución con Docker

### Windows PowerShell

```powershell
.\run-system-tests.ps1
```

### Cualquier terminal (sin scripts)

```bash
docker compose -f docker-compose.yml -f docker-compose.test.yml up -d --build --wait db backend frontend
docker compose -f docker-compose.yml -f docker-compose.test.yml run --rm --build playwright npx playwright test
```

### Qué hace

1. Levanta la base de datos, el backend y el frontend, y espera a que sus *healthchecks* estén en verde. El backend aplica las migraciones y crea el administrador por defecto al iniciar.
2. Construye la imagen de los tests y ejecuta toda la suite contra `http://frontend:8080`.
3. Deja el reporte en `system-tests/playwright-report/` y los artefactos de los tests fallidos (capturas, video, trazas) en `system-tests/test-results/`.

### Opciones útiles

Todo lo que se agregue al final se pasa a Playwright:

```powershell
.\run-system-tests.ps1 tests/auth             # solo una carpeta
.\run-system-tests.ps1 tests/auth/login.spec.ts   # solo un archivo
.\run-system-tests.ps1 -g "AUTH-03"           # solo los tests cuyo nombre contenga AUTH-03
.\run-system-tests.ps1 --repeat-each=5        # repetir cada test 5 veces
```

### Ver el reporte

```powershell
cd system-tests
npx playwright show-report
```

### Apagar la aplicación

```powershell
docker compose -f docker-compose.yml -f docker-compose.test.yml down       # conserva la base de datos
docker compose -f docker-compose.yml -f docker-compose.test.yml down -v    # borra también los datos
```

---

## 4. Ejecución local

Más rápida para escribir y depurar tests. Requiere Node.js 20+ y la aplicación levantada.

```powershell
# 1. Desde la raíz: levantar la aplicación
docker compose up -d --build --wait

# 2. Instalar dependencias (solo la primera vez)
cd system-tests
npm ci
npx playwright install chromium
Copy-Item .env.example .env

# 3. Ejecutar
npm test
```

| Comando | Qué hace |
|---|---|
| `npm test` | Ejecuta toda la suite en modo sin ventana |
| `npm run test:headed` | Ejecuta con el navegador visible |
| `npm run test:ui` | Abre la interfaz de Playwright para ejecutar y depurar tests |
| `npx playwright test tests/auth` | Ejecuta solo una carpeta |
| `npx playwright test --repeat-each=5` | Repite cada test 5 veces |
| `npx playwright codegen http://localhost:8080/login` | Graba acciones y sugiere selectores |
| `npm run report` | Abre el último reporte HTML |

Para depurar un test fallido: abrir el reporte, entrar al test y revisar la **traza** (línea de tiempo con capturas de cada paso). También se puede ver con `npx playwright show-trace <archivo trace.zip>`.

---

## 5. Estructura del proyecto

```
system-tests/
├── tests/
│   ├── setup/auth.setup.ts      Inicia sesión como admin una vez y guarda la sesión
│   ├── auth/                    Tests de acceso y perfil
│   │   ├── register.spec.ts     Registro: entradas válidas, contraseñas distintas, duplicados, validaciones
│   │   ├── login.spec.ts        Login de usuario y admin, credenciales inválidas, validaciones
│   │   ├── session.spec.ts      Logout, persistencia de la sesión y navegación entre secciones
│   │   └── profile.spec.ts      Edición de perfil y cambio de contraseña
│   ├── workout/                 Tests de registro de entrenamientos
│   ├── history/                 Tests de plantillas, dashboard e historial
│   ├── admin/                   Tests del panel de administración
│   └── examples/                Ejemplos mínimos de cómo usar los fixtures
├── pages/                       Page Objects (un archivo por página o componente)
│   ├── BasePage.ts              Clase base con lo común (navegación, logout)
│   ├── NavBar.ts                Barra de navegación superior (enlaces, saludo, logout)
│   ├── LoginPage.ts             Página de inicio de sesión
│   ├── RegisterPage.ts          Página de registro
│   ├── ProfilePage.ts           Página de perfil
│   ├── DashboardPage.ts         Dashboard y estadísticas de entrenamiento
│   ├── HistoryPage.ts           Historial y detalle de entrenamientos
│   ├── TemplatesPage.ts         Plantillas disponibles para usuarios
│   └── admin/                   Page Objects del panel de administración
│       ├── AdminPage.ts         Navegación y elementos comunes del panel
│       ├── UsersPage.ts         Gestión de usuarios
│       ├── ExercisesPage.ts     Gestión de ejercicios
│       └── TemplatesPage.ts     Gestión de plantillas
├── fixtures/
│   ├── constants.ts             URLs y credenciales leídas de variables de entorno
│   ├── api.ts                   Cliente de la API para preparar datos de prueba
│   ├── auth.ts                  Fixture: usuario nuevo ya autenticado en cada test
│   ├── dialogs.ts               Helper para los diálogos confirm() del navegador
│   ├── data.ts                  Datos de prueba únicos para formularios y comprobación de login por API
│   └── browser.ts               Helpers del navegador: token guardado y validación nativa de campos
├── playwright.config.ts         Configuración de Playwright
├── Dockerfile                   Imagen para ejecutar los tests en contenedor
└── .env.example                 Variables de entorno de los tests
```

En la raíz del repositorio: `docker-compose.test.yml` (agrega el servicio `playwright` al compose de la aplicación) y `run-system-tests.ps1` (atajo en Windows).

---

## 6. Cómo funciona la infraestructura

### Configuración (`playwright.config.ts`)

- Lee `BASE_URL` de las variables de entorno (`http://localhost:8080` en local, `http://frontend:8080` en Docker).
- Captura **traza, captura de pantalla y video solo cuando un test falla**.
- Reintentos desactivados en local, para que una prueba inestable se note en lugar de quedar escondida. Un único reintento en Docker (`CI=true`).
- Proyecto `setup`: antes de los tests, inicia sesión como administrador una vez y guarda la sesión en `.auth/admin.json`.
- Proyecto `chromium`: ejecuta los tests, dependiendo de `setup`.

### Aislamiento de datos (esto pra evitar tests inestables)

Ningún test depende de otro ni del orden de ejecución, y ninguno depende de datos que ya existan en la base. Para eso:

- **`fixtures/auth.ts`** crea por API un usuario nuevo y único (con sufijo basado en la hora) y entrega al test una página ya autenticada. Cada test trabaja con su propio usuario.
- **`fixtures/api.ts`** (`ApiClient`) crea por API los datos que el test necesita (ejercicios, plantillas, usuarios) sin pasar por la interfaz, lo que es más rápido y determinista.
- **Sesión de administrador**: se reutiliza la sesión guardada por el proyecto `setup`.
- La sesión de la aplicación se guarda en `localStorage` (`token` y `user`); los fixtures la inyectan con `storageState` en lugar de usar el formulario de login en cada test.

### Diálogos `confirm()`

Algunas acciones de la aplicación (eliminar una serie, completar o cancelar un entrenamiento, eliminar una plantilla) usan el diálogo nativo del navegador. Si ningún código lo atiende, Playwright lo rechaza automáticamente, así que se usa el helper `handleDialogs`.

Funciona en tres pasos:

1. **Registrarlo antes de hacer clic**, porque tiene que estar escuchando cuando aparezca el diálogo.
2. Hacer clic en el botón que abre el diálogo.
3. Esperar el resultado con `await` para obtener el mensaje que mostró el diálogo.

---

## 7. Guía para escribir tests (lean es importante)

### Convenciones

1. **Un archivo `.spec.ts` por funcionalidad**, dentro de la carpeta de tu área (`tests/<área>/`).
2. **Un Page Object por página o componente** en `pages/`, heredando de `BasePage`. Los tests no contienen selectores: los usan a través del Page Object.
3. **Selectores centrados en el usuario**, en este orden de preferencia: `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`. Evitar CSS y XPath. La aplicación no tiene `data-testid`.
4. **Sin esperas fijas**: prohibido `waitForTimeout`. Usar aserciones con espera automática (`expect(...).toBeVisible()`, `expect(page).toHaveURL(...)`).
5. **Datos únicos por test**: usar `uniqueId()` de `fixtures/api.ts` en nombres y correos. No asumir conteos globales (por ejemplo, "hay exactamente 5 usuarios").
6. **Independencia**: preparar los datos por API en el propio test o en un fixture, nunca depender de otro test.
7. **Casos positivos, negativos y límite** en cada funcionalidad, con entradas representativas. Los casos similares se parametrizan con un arreglo de datos.
8. **Cada test lleva un comentario de documentación** con el formato de abajo.
9. Los cambios a `playwright.config.ts`, `fixtures/` o `BasePage.ts` se avisan al resto del equipo antes de mezclarlos.

### Formato de documentación de un caso de prueba

```ts
/**
 * AUTH-03 — Registro con contraseñas que no coinciden
 * Precondición: usuario sin sesión en /register.
 * Entrada: datos válidos, pero "Confirm password" distinto de "Password".
 * Resultado esperado: se muestra un error y el usuario NO queda registrado.
 */
test('AUTH-03 rechaza el registro si las contraseñas no coinciden', async ({ page }) => {
  // ...
});
```

### Ejemplo: Page Object

```ts
// pages/RegisterPage.ts
import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  readonly path = '/register';
  readonly email: Locator;
  readonly submit: Locator;

  constructor(page: Page) {
    super(page);
    this.email = page.getByLabel(/email/i);
    this.submit = page.getByRole('button', { name: /register|sign up/i });
  }
}
```

Los `Locator` se asignan en el constructor (no como campos con inicializador) para evitar errores de orden de inicialización de TypeScript.

### Ejemplo: test de usuario normal (ya autenticado, con datos propios)

```ts
import { test, expect } from '../../fixtures/auth';

test('DSH-01 un usuario nuevo ve el dashboard', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/dashboard/);
});
```

### Ejemplo: test de administrador

```ts
import { test, expect } from '@playwright/test';
import { ADMIN_STATE } from '../../fixtures/constants';

test.use({ storageState: ADMIN_STATE });

test('ADM-01 el admin accede al panel', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/admin/);
});
```

### Ejemplo: preparar datos por API

```ts
import { ApiClient, uniqueId } from '../../fixtures/api';

const admin = await ApiClient.admin();
const ejercicio = await admin.createExercise({ name: `Press ${uniqueId()}` });
const plantilla = await admin.createTemplate([ejercicio.id]);
```

Los payloads exactos de cada endpoint están en la documentación interactiva de la API: `http://localhost:8000/docs`. Las URL con "/" final (por ejemplo `/api/exercises/`) deben llamarse con la barra, porque sin ella FastAPI responde con una redirección.

### Antes de abrir un pull request

- [ ] Los tests de tu área pasan en local.
- [ ] Pasan también en Docker (`.\run-system-tests.ps1`).
- [ ] Pasan con `--repeat-each=5` (sin tests inestables).
- [ ] No quedan `waitForTimeout`, `test.only` ni selectores CSS frágiles.
- [ ] Cada test tiene su comentario de documentación y un identificador de caso.

---

## 8. Credenciales y datos de prueba

| Dato | Valor | Origen |
|---|---|---|
| Administrador | `admin@example.com` / `admin123` | Se crea automáticamente al iniciar el backend |
| Usuarios normales | `user<id>@example.com` / `Test1234!` | Los crea cada test por API con un identificador único |

Las variables se pueden cambiar en `system-tests/.env` (`BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).

---
