import { expect, test } from '@playwright/test';

test('catalog loads the next bounded page and reuses the cached first page', async ({page}) => {
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  const requested: number[] = [];
  await page.route('**/api/products?**', async route => {
    const params = new URL(route.request().url()).searchParams;
    const n = Number(params.get('page')), size = Number(params.get('pageSize'));
    requested.push(n);
    if (n === 2) await waiting;
    await route.fulfill({json: {page: n, pageSize: size, totalCount: size + 1, items: Array.from({length:n === 1 ? size : 1}, (_, i) => ({id:`${n}-${i}`, slug:`item-${n}-${i}`, name:`Item ${n}-${i}`}))}});
  });
  await page.goto('/catalog');
  const previous = page.getByRole('button', {name:'السابق'}), next = page.getByRole('button', {name:'التالي'});
  await expect(previous).toBeDisabled();
  await next.click();
  try { await expect(page.getByRole('status').filter({hasText:'جار تحميل المنتجات'})).toBeVisible(); } finally { release(); }
  await expect(page.getByRole('link', {name:'Item 2-0', exact:true})).toBeVisible();
  await expect(next).toBeDisabled();
  await previous.click();
  await expect(previous).toBeDisabled();
  expect(requested).toEqual([1, 2]);
});
