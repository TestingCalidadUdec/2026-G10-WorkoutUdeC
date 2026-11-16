import { test as base } from '@playwright/test';
import { ApiClient, createUser, TestUser } from './api';

export const test = base.extend<{ account: TestUser }>({
  account: async ({}, use) => { await use(await createUser()); },

  storageState: async ({ account, baseURL }, use) => {
    const api = await ApiClient.login(account.email, account.password);
    const me = await api.me();
    await api.dispose();
    await use({
      cookies: [],
      origins: [{ origin: new URL(baseURL!).origin, localStorage: [
        { name: 'token', value: api.token },
        { name: 'user', value: JSON.stringify(me) },
      ] }],
    });
  },
});
export { expect } from '@playwright/test';