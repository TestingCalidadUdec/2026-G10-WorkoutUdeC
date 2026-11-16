import { Page } from '@playwright/test';

/** Registrar ANTES de hacer clic. Devuelve la lista de mensajes vistos. */
export function handleDialogs(page: Page, action: 'accept' | 'dismiss' = 'accept') {
  const messages: string[] = [];
  page.on('dialog', async (d) => {
    messages.push(d.message());
    await (action === 'accept' ? d.accept() : d.dismiss());
  });
  return messages;
}