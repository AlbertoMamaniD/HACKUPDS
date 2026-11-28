import { expect, test } from '@playwright/test';

test.describe('Primera Chamba — Tarija MVP & Responsive', () => {
  test('renders both pilot scenarios without horizontal scroll and blocks overlapping quotes', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Cuéntanos qué necesitas resolver en Tarija/i })).toBeVisible();
    await expect(page.getByText('Necesito que recojan un paquete esta tarde')).toBeVisible();
    await expect(page.getByText('Entrego mi departamento el sábado')).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    await page.getByText('Entrego mi departamento el sábado').click();
    await expect(page.getByRole('heading', { name: /Comparar y combinar ofertas/i })).toBeVisible();

    const selectButtons = page.getByRole('button', { name: 'Seleccionar oferta' });
    await selectButtons.nth(1).click();
    await expect(page.getByRole('button', { name: 'Tarea ya cubierta por otra selección' })).toBeDisabled();
  });
});
