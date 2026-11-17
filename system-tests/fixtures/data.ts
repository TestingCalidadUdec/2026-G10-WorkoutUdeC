import { ApiClient, uniqueId } from './api';

export interface NewUserData {
  fullName: string;
  username: string;
  email: string;
  password: string;
}

/** Datos únicos para registrar un usuario por la interfaz. */
export function buildUserData(overrides: Partial<NewUserData> = {}): NewUserData {
  const id = uniqueId();
  return {
    fullName: 'Usuario de Prueba',
    username: `user${id}`,
    email: `user${id}@example.com`,
    password: 'Test1234!',
    ...overrides,
  };
}

/** Correos con formato inválido que el navegador rechaza en un campo type="email". */
export const INVALID_EMAILS = ['sin-arroba', 'usuario@', '@dominio.com', 'dos@@dominio.com'];

/** Comprueba por API si las credenciales permiten iniciar sesión. */
export async function canLoginViaApi(email: string, password: string): Promise<boolean> {
  try {
    const api = await ApiClient.login(email, password);
    await api.dispose();
    return true;
  } catch {
    return false;
  }
}