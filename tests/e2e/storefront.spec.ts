import { expect, test } from '@playwright/test';

import { catalogService } from '../../src/services/catalogService';

async function productPath() {
  const {items} = await catalogService.getProducts({pageSize: 12});
  const item = items.find(i => !i.priceHidden && i.price != null && i.stockStatus !== 'Unavailable');
  expect(item, 'requires a purchasable catalog item').toBeTruthy();
  return `/product/${encodeURIComponent(item!.slug)}`;
}

test('catalog brand filter narrows results and resets', async ({ page }) => {
  await page.goto('/catalog');
  const cards = page.locator('main a[href^="/product/"]');
  await expect(cards.first()).toBeVisible();
  const initial = await cards.evaluateAll(nodes => nodes.map(n => n.getAttribute('href')));
  const brand = (await catalogService.getBrands()).find(b => b.productCount > 0)!;
  const expected = await catalogService.getProducts({brand: [brand.slug], pageSize: 12});
  await page.getByLabel('Brand', {exact:true}).selectOption(brand.slug);
  await expect.poll(() => cards.evaluateAll(nodes => nodes.map(n => n.getAttribute('href')))).toEqual(expected.items.map(i => `/product/${encodeURIComponent(i.slug)}`));
  await page.getByRole('button', { name: 'إعادة ضبط' }).click();
  await expect.poll(() => cards.evaluateAll(nodes => nodes.map(n => n.getAttribute('href')))).toEqual(initial);
});

test('empty cart prevents checkout', async ({ page }) => {
  await page.goto('/checkout');
  await expect(page.getByRole('heading', { name: /سلة مشترياتك فارغة/ })).toBeVisible();
});

test('adding a product survives navigation to checkout and prompts for sign-in', async ({ page }) => {
  await page.goto(await productPath());
  const product = await page.locator('h1').innerText();
  await page.getByRole('button', { name: 'أضف للسلة', exact: true }).click();
  await page.goto('/checkout');
  await expect(page.getByRole('heading', { name: /تسجيل الدخول أو إنشاء حساب/ })).toBeVisible();
  await expect(page.locator('main')).toContainText(product);
});

test('compare a product, then clear the comparison', async ({ page }) => {
  await page.goto(await productPath());
  const name = await page.locator('h1').innerText();
  await page.locator('main button[title="مقارنة"]').click();
  await page.goto('/compare');
  await expect(page.getByRole('table')).toContainText(name);
  await page.getByRole('button', { name: 'مسح المقارنة', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'لا توجد أجهزة في قائمة المقارنة' })).toBeVisible();
});

test('registration form requires contact details', async ({ page }) => {
  await page.goto('/auth/login');
  await page.getByRole('button', { name: 'حساب جديد', exact: true }).click();
  const form = page.locator('form').filter({ has: page.locator('input[type=tel]') });
  await form.locator('button[type=submit]').click();
  await expect(form.locator('input:invalid')).toHaveCount(4);
});

test('unknown product URL does not offer an unrelated item for sale', async ({ page }) => {
  await page.goto('/product/no-such-e2e-product');
  await expect(page.getByRole('alert').filter({hasText:'المنتج غير موجود'})).toBeVisible();
  await expect(page.getByRole('button', { name: 'أضف للسلة', exact: true })).toHaveCount(0);
});

test('tracking an unknown order does not show confirmed shipment', async ({ page }) => {
  await page.goto('/track-order');
  await page.getByPlaceholder(/رقم الطلب/).fill('MESS-000000');
  await page.getByPlaceholder('رقم الهاتف').fill('01000000000');
  await page.getByRole('button', { name: 'بحث وتتبع' }).click();
  await expect(page.getByRole('alert').filter({hasText:'لم يتم العثور على الطلب'})).toBeVisible();
  await expect(page.getByText('خرج مع المندوب للتسليم', { exact: true })).toHaveCount(0);
});

for (const path of ['/account/profile', '/account/orders', '/admin/dashboard']) {
  test(`signed-out visitor is asked to sign in at ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('input[type=password]')).toBeVisible();
  });
}
