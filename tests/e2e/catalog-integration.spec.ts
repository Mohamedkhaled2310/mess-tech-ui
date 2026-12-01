import { expect, test } from '@playwright/test';
import { catalogService } from '../../src/services/catalogService';

test('catalog shows a published product returned by the live API', async ({ page }) => {
  const { items } = await catalogService.getProducts({ page: 1, pageSize: 1 });
  test.skip(!items.length, 'Requires a published product');
  await page.goto('/catalog');
  // Assert customer-visible data, allowing either server-side or client-side fetching.
  await expect(page.locator('main a[href^="/product/"]').filter({ hasText: items[0].name }).first()).toBeVisible();
});
