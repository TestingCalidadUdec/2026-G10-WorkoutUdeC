import { Locator, Page } from '@playwright/test';

/** Token JWT que la aplicación guarda en localStorage. */
export function storedToken(page: Page): Promise<string | null> {
  return page.evaluate(() => window.localStorage.getItem('token'));
}

/**
 * Estado de la validación nativa del navegador de un campo:
 * 'valueMissing' (atributo required vacío) y 'typeMismatch' (type="email" con formato inválido).
 */
export function nativeValidity(
  field: Locator,
): Promise<{ valueMissing: boolean; typeMismatch: boolean }> {
  return field.evaluate((el) => {
    const input = el as HTMLInputElement;
    return {
      valueMissing: input.validity.valueMissing,
      typeMismatch: input.validity.typeMismatch,
    };
  });
}