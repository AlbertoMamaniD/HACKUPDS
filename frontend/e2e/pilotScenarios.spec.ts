import { expect, test } from '@playwright/test';

test.describe('Primera Chamba — Tarija MVP & Responsive', () => {
  test('renders both pilot scenarios without horizontal scroll and blocks overlapping quotes', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Entra a Primera Chamba' })).toBeVisible();
    await page.getByRole('button', { name: 'Probar el modo demo' }).click();
    await page.getByRole('button', { name: /Soy empleador/ }).click();
    await expect(page.getByRole('heading', { name: 'Explora por oficio' })).toBeVisible();
    await page.getByRole('link', { name: 'Electricidad' }).click();
    await expect(page.getByRole('heading', { name: 'Electricidad' })).toBeVisible();
    await page.getByRole('link', { name: 'Mis solicitudes' }).click();
    await expect(page.getByText('Necesito que recojan un paquete esta tarde')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Entrego mi departamento el sábado', exact: true })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    await page.getByRole('article').filter({ hasText: 'Entrego mi departamento el sábado' })
      .getByRole('link', { name: 'Ver ofertas y asignaciones' }).click();
    await expect(page.getByRole('heading', { name: /Comparar y combinar ofertas/i })).toBeVisible();

    const selectButtons = page.getByRole('button', { name: 'Seleccionar oferta' });
    await selectButtons.nth(1).click();
    await expect(page.getByRole('button', { name: 'Tarea ya cubierta por otra selección' }).first()).toBeDisabled();
  });
});
