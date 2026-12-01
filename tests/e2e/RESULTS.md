# Local test results

Latest run: **24 passed, 0 failed, 1 skipped** (Chromium, Next.js development server, local .NET API and PostgreSQL). All six original regressions now pass. The additional browser test uses a controlled two-page catalog response to verify loading, pagination boundaries, and cache reuse. Successful login still requires test customer credentials. `npm run build` passed.

## Baseline before fixes

24 distinct scenarios exercised across two Playwright invocations: 17 passed, 6 failed, 1 skipped.

| Suite | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| Frontend services calling the live API | 11 | 0 | 0 |
| Browser + API (login and live catalog display) | 1 | 1 | 1 |
| Browser functional tests | 5 | 5 | 0 |

**Passed:** category, brand, banner and home-section collection reads; product pagination; listing to matching product detail; not-found responses for unknown products and orders; signed-out profile, address and order requests rejected. The browser displayed the API's invalid-login message. Brand filtering and reset, empty checkout, cart persistence into guest checkout, compare and clear, and required registration fields all worked.

| Failed scenario | Observed | Recommended change |
| --- | --- | --- |
| Catalog displays live product | A published API product was missing from the catalog. | Replace `mockProducts` in catalog and detail with the catalog service; carry backend product IDs into the cart. |
| Missing product | An invalid product URL showed an Add to Cart button for the first demo product. | Remove the fallback and render a not-found page on 404. |
| Unknown order tracking | The API returned 404, but the tracking page showed “out for delivery.” | Submit the order number and phone to `trackOrder`; render status only on success. |
| Signed-out profile | Demo profile appeared without sign-in. | Gate account pages and load the signed-in customer's profile. |
| Signed-out order history | Demo orders appeared without sign-in. | Use the same account gate and load `/api/me/orders`. |
| Signed-out admin dashboard | Dashboard rendered without sign-in. | Require a staff session before rendering; enforce roles for each backend operation. |

The account and dashboard findings concern demo screens; they do not establish access to another customer's live data. Successful login was skipped because customer test credentials were not supplied.

**Coverage gaps:** successful registration and login, address changes, checkout through order creation, coupon and stock rules, cancellation, admin edits and persistence, mobile layouts and other browsers. For repeatable write tests, seed a disposable database with a customer, staff account, available and out-of-stock products, and an order; reset it between runs. Prioritize a full purchase that reconciles the server quote, confirmation, and order history before expanding admin and device coverage.
