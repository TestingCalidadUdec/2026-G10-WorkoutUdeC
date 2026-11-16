import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { ADMIN, ADMIN_STATE } from '../../fixtures/constants';

setup('guardar sesión de admin', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(ADMIN.email, ADMIN.password);
  await expect(page).toHaveURL(/dashboard/);
  await page.context().storageState({ path: ADMIN_STATE });
});