import { Page } from '@playwright/test';

/** Registrar ANTES de hacer clic. Espera el primer diálogo y responde según la acción. */
export function handleDialogs(page: Page, action: 'accept' | 'dismiss' = 'accept') {
  return new Promise<string>((resolve, reject) => {
    page.once('dialog', async (dialog) => {
      try {
        const message = dialog.message();
        if (action === 'accept') {
          await dialog.accept();
        } else {
          await dialog.dismiss();
        }
        resolve(message);
      } catch (error) {
        reject(error);
      }
    });
  });
}