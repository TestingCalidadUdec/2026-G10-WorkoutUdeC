export const BASE_URL = process.env.BASE_URL ?? 'http://localhost:8080';
export const API_URL = `${BASE_URL}/api`;
export const ADMIN = {
  email: process.env.ADMIN_EMAIL ?? 'admin@example.com',
  password: process.env.ADMIN_PASSWORD ?? 'admin123',
};
export const ADMIN_STATE = '.auth/admin.json';