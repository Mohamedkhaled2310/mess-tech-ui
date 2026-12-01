import { expect, test } from '@playwright/test';
import { catalogService as catalog } from '../../src/services/catalogService';
import { orderService } from '../../src/services/orderService';
import { authService } from '../../src/services/authService';

// These call the shipped TypeScript services over HTTP; no request interception.
test.describe('Frontend service + live API', () => {
  for (const method of ['getCategories', 'getBrands', 'getBanners', 'getHomeSections'] as const) {
    test(method, async () => {
      expect(Array.isArray(await catalog[method]())).toBe(true);
    });
  }
  test('product pagination', async () => {
    const page = await catalog.getProducts({ page: 1, pageSize: 2 });
    expect(page).toMatchObject({ page: 1, pageSize: 2, totalCount: expect.any(Number), items: expect.any(Array) });
    expect(page.items.length).toBe(Math.min(page.totalCount, 2));
  });
  test('browse from listing to matching detail', async () => {
    const { items } = await catalog.getProducts({ pageSize: 1 });
    test.skip(!items.length, 'Requires a published product');
    const detail = await catalog.getProductBySlug(items[0].slug);
    expect(detail.slug).toBe(items[0].slug);
  });
  test('unknown product returns not found', async () => {
    await expect(catalog.getProductBySlug('no-such-e2e-product')).rejects.toMatchObject({ status: 404 });
  });
  test('unknown order cannot be tracked', async () => {
    await expect(orderService.trackOrder({ orderNumber: 'MESS-000000', phone: '01000000000' })).rejects.toMatchObject({ status: 404 });
  });
  for (const [name, call] of Object.entries({ profile: () => authService.getProfile(), addresses: () => authService.getAddresses(), orders: () => orderService.getMyOrders() })) {
    test(`signed-out ${name} request`, async () => {
      await expect(call()).rejects.toMatchObject({ status: 401 });
    });
  }
});
