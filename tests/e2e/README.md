# Storefront functional and integration tests

Run from the repository root. Install the .NET 10 SDK, and configure the API's Development settings for a migrated local PostgreSQL test database (`ConnectionStrings__Default` can override the connection string). Keep CAPTCHA disabled for this local test.

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

Playwright starts the API on `localhost:5188` (or reuses a running Development API there) and starts Next.js on port `3000`, which must be free. The browser submits the real login form. The unknown-customer case needs no account. To also exercise successful login, set `E2E_CUSTOMER_EMAIL` and `E2E_CUSTOMER_PASSWORD` in the shell to an existing test customer's credentials before running. Otherwise that case is reported as skipped.

Use a published, purchasable product and its brand in the test database for the storefront scenarios. Run `npm run test:e2e -- --reporter=html` for a per-test report. See [results and coverage](RESULTS.md).
