import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

async function submitLogin(page: Page, email: string, password: string) {
  await page.goto('/auth/login');
  const form = page.locator('form').filter({ has: page.locator('input[type=password]') });
  await form.locator('input[type=email]').fill(email);
  await form.locator('input[type=password]').fill(password);
  const response = page.waitForResponse(r => r.url() === 'http://localhost:5188/api/auth/login' && r.request().method() === 'POST');
  await form.locator('button[type=submit]').click();
  return response;
}

test('login displays the API error for an unknown customer', async ({ page }) => {
  const response = await submitLogin(page, `${randomUUID()}@example.invalid`, 'UnknownCustomer123!');
  expect(response.status()).toBe(401);
  const problem = await response.json();
  const message = problem.detail || problem.title;
  expect(message).toBeTruthy();
  await expect(page.getByRole('alert').filter({ hasText: message })).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/login$/);
});

test('an existing customer can sign in and reach their profile', async ({ page }) => {
  const { E2E_CUSTOMER_EMAIL: email, E2E_CUSTOMER_PASSWORD: password } = process.env;
  test.skip(!email || !password, 'Requires credentials for a local test customer');
  const response = await submitLogin(page, email!, password!);
  expect(response.status()).toBe(200);
  await expect(page).toHaveURL(/\/account\/profile$/);
  const sessionEmail = await page.evaluate(() => JSON.parse(localStorage.getItem('mes_user') || 'null')?.email);
  expect(sessionEmail?.toLowerCase()).toBe(email!.toLowerCase());
});
