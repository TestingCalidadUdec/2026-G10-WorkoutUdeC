import { APIRequestContext, APIResponse, request } from '@playwright/test';
import { ADMIN, API_URL } from './constants';

export const uniqueId = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;

export type TestUser = { email: string; username: string; password: string; full_name: string };

async function ok<T>(res: APIResponse): Promise<T> {
  if (!res.ok()) throw new Error(`${res.status()} ${res.url()}: ${await res.text()}`);
  return res.json();
}

export async function createUser(overrides: Partial<TestUser> = {}): Promise<TestUser> {
  const id = uniqueId();
  const user: TestUser = {
    email: `user${id}@example.com`, username: `user${id}`,
    password: 'Test1234!', full_name: 'Usuario Prueba', ...overrides,
  };
  const anon = await request.newContext();
  await ok(await anon.post(`${API_URL}/users/register`, { data: user }));
  await anon.dispose();
  return user;
}

export class ApiClient {
  private constructor(private ctx: APIRequestContext, readonly token: string) {}

  static async login(email: string, password: string) {
    const anon = await request.newContext();
    const { access_token } = await ok<{ access_token: string }>(
      await anon.post(`${API_URL}/auth/login`, { form: { username: email, password } }));
    await anon.dispose();
    const ctx = await request.newContext({ extraHTTPHeaders: { Authorization: `Bearer ${access_token}` } });
    return new ApiClient(ctx, access_token);
  }
  static admin() { return ApiClient.login(ADMIN.email, ADMIN.password); }

  me() { return this.ctx.get(`${API_URL}/users/me`).then(r => ok<any>(r)); }

  createExercise(o: Record<string, unknown> = {}) {
    return this.ctx.post(`${API_URL}/exercises/`, { data: {
      name: `Ejercicio ${uniqueId()}`, exercise_type: 'WEIGHT_BASED',
      muscle_group: 'Chest', equipment: 'Barbell', ...o } }).then(r => ok<any>(r));
  }

  createTemplate(exerciseIds: number[], o: Record<string, unknown> = {}) {
    return this.ctx.post(`${API_URL}/admin/workout-templates`, { data: {
      name: `Plantilla ${uniqueId()}`, description: 'Plantilla de prueba', is_public: true,
      exercises: exerciseIds.map((id, i) => ({ exercise_id: id, order_index: i, suggested_sets: 3, suggested_reps: 10 })),
      ...o } }).then(r => ok<any>(r));
  }

  async dispose() { await this.ctx.dispose(); }
}