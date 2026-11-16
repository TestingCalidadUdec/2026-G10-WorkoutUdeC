import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test('la página de login carga', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await expect(login.submit).toBeVisible();
});