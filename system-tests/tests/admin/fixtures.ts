import { randomUUID } from 'node:crypto';
import { test as base, expect, request, type APIRequestContext, type APIResponse, type Page, type Response } from '@playwright/test';
import { ApiClient, uniqueId } from '../../fixtures/api';
import { ADMIN_STATE, API_URL } from '../../fixtures/constants';
import type { UserInput } from '../../pages/admin/UsersPage';
import type { ExerciseInput } from '../../pages/admin/ExercisesPage';

type UserRecord = UserInput & { id: number };
type ExerciseRecord = ExerciseInput & { id: number };
type TemplateRecord = { id: number; name: string; description: string; is_public: boolean };
type Resource = 'users' | 'exercises' | 'templates';

async function json<T>(response: APIResponse): Promise<T> {
  expect(response.ok(), `${response.status()} ${response.url()}`).toBeTruthy();
  return response.json() as Promise<T>;
}

/** Datos exclusivos de un caso. Nunca busca ni elimina registros ajenos. */
export class AdminData {
  readonly key = `adm${uniqueId()}${randomUUID().slice(0, 8)}`;
  private sequence = 0;
  private readonly ids: Record<Resource, Set<number>> = {
    users: new Set(), exercises: new Set(), templates: new Set(),
  };
  private readonly pending = new Set<Promise<void>>();
  private readonly capture: (response: Response) => void;

  constructor(private readonly page: Page, private readonly api: ApiClient, private readonly http: APIRequestContext) {
    // También registra altas realizadas por UI, aunque el test falle antes de su aserción.
    this.capture = response => {
      if (response.request().method() !== 'POST' || !response.ok()) return;
      const path = new URL(response.url()).pathname;
      const resource: Resource | undefined = /\/admin\/users$/.test(path) ? 'users'
        : /\/exercises\/?$/.test(path) ? 'exercises'
        : /\/admin\/workout-templates$/.test(path) ? 'templates' : undefined;
      if (!resource) return;
      const task = response.json().then((record: { id: number }) => {
        this.ids[resource].add(record.id);
      });
      this.pending.add(task);
    };
    page.on('response', this.capture);
  }

  name(label: string) { return `${this.key} ${label} ${++this.sequence}`; }

  userInput(overrides: Partial<UserInput> = {}): UserInput {
    const username = `${this.key}u${++this.sequence}`;
    return { username, email: `${username}@example.com`, full_name: `Persona ${username}`,
      password: 'Test1234!', is_active: true, is_admin: false, ...overrides };
  }

  async createUser(overrides: Partial<UserInput> = {}) {
    const input = this.userInput(overrides);
    const record = await json<UserRecord>(await this.http.post(`${API_URL}/admin/users`, { data: input }));
    this.ids.users.add(record.id);
    // El alta actual omite is_admin; para preparar roles se utiliza el endpoint de edición.
    if (input.is_admin) {
      const promoted = await json<UserRecord>(await this.http.put(`${API_URL}/admin/users/${record.id}`, { data: { is_admin: true } }));
      return { ...promoted, password: input.password };
    }
    return { ...record, password: input.password };
  }

  async createExercise(overrides: Partial<ExerciseInput> = {}) {
    const record: ExerciseRecord = await this.api.createExercise({ name: this.name('Ejercicio'), ...overrides });
    this.ids.exercises.add(record.id);
    return record;
  }

  async createTemplate(exercises: number[] = [], overrides: Record<string, unknown> = {}) {
    const record: TemplateRecord = await this.api.createTemplate(exercises, {
      name: this.name('Plantilla'), description: this.name('Descripción'), ...overrides,
    });
    this.ids.templates.add(record.id);
    return record;
  }

  async contextState(user: Pick<UserInput, 'email' | 'password'>, baseURL: string) {
    const api = await ApiClient.login(user.email, user.password);
    try {
      const me = await api.me();
      return { cookies: [], origins: [{ origin: new URL(baseURL).origin, localStorage: [
        { name: 'token', value: api.token }, { name: 'user', value: JSON.stringify(me) },
      ] }] };
    } finally { await api.dispose(); }
  }

  async cleanup() {
    this.page.off('response', this.capture);
    const errors: unknown[] = [];
    for (const result of await Promise.allSettled(this.pending)) {
      if (result.status === 'rejected') errors.push(result.reason);
    }
    // Primero plantillas, luego ejercicios y usuarios: respeta las relaciones de la BD.
    const paths = { templates: 'admin/workout-templates', exercises: 'exercises', users: 'admin/users' };
    for (const resource of ['templates', 'exercises', 'users'] as const) {
      for (const id of this.ids[resource]) {
        try {
          const response = await this.http.delete(`${API_URL}/${paths[resource]}/${id}`);
          if (!response.ok() && response.status() !== 404) {
            errors.push(new Error(`Limpieza ${resource}/${id}: HTTP ${response.status()}`));
          }
        } catch (error) { errors.push(error); }
      }
    }
    if (errors.length) throw new AggregateError(errors, 'No se pudieron limpiar todos los datos propios del caso');
  }
}

export const test = base.extend<{ data: AdminData }>({
  storageState: ADMIN_STATE,
  data: [async ({ page }, use) => {
    const api = await ApiClient.admin();
    const http = await request.newContext({ extraHTTPHeaders: { Authorization: `Bearer ${api.token}` } });
    const data = new AdminData(page, api, http);
    try {
      await use(data);
    } finally {
      try {
        await data.cleanup();
      } finally {
        await Promise.all([http.dispose(), api.dispose()]);
      }
    }
  }, { auto: true }],
});

export { expect };
