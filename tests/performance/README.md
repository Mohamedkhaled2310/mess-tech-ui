# Local stack performance baseline

Run `npm run build` with `NEXT_PUBLIC_API_URL=http://localhost:5188`, then `npx playwright test --config=playwright.perf.config.ts --reporter=list`. Requires Chromium (`npx playwright install chromium`), .NET 10, a configured local test database with published products, and free ports 3000 and 5188. The config starts `next start` and a Release build of the API using Development settings. No customer credentials or order writes are used.

## Latest measurements

Desktop Chromium on loopback, Node 22.22.2, five published products. Each browser sample used a fresh context. Ready time is from navigation start in the test driver to the designated page content becoming visible. FCP is first contentful paint, not largest contentful paint. Transfer sizes cover resources reported by the browser; cross-origin entries can report zero. All frontend values below are medians of three visits.

| Page/state | Ready ms | TTFB ms | FCP ms | Resource KiB |
|---|---:|---:|---:|---:|
| Home | 694 | 18 | 612 | 425 |
| Catalog | 539 | 6 | 404 | 387 |
| Product detail | 603 | 19 | 440 | 252 |
| Login | 518 | 6 | 392 | 199 |
| Tracking form | 569 | 6 | 408 | 225 |
| Empty checkout | 512 | 7 | 464 | 234 |
| Empty comparison | 479 | 6 | 404 | 225 |
| Order-success screen | 573 | 6 | 460 | 229 |
| Orders → login | 548 | 6 | 404 | 237 |
| Admin dashboard → login | 577 | 7 | 428 | 240 |

Product images now load: the API returns externally hosted image URLs unchanged instead of prefixing them with `/uploads/`. Catalog and detail transfer more bytes than before because those images used to be blocked. The run above showed one blocked catalog image per visit: the Synology NAS image (`images.unsplash.com/photo-1597852074816-d933c4d2b988`) returns 404 from Unsplash. That row was deleted from `product_image`, and a later run showed no resource errors on any page. That product has no image until a real one is uploaded.

Home went from 502 to 425 KiB. The hero carousel used to download all four banners on first load because hidden slides overlap the visible one, so native lazy loading treats them as on screen. It now loads only the first slide, then preloads the next slide 2.5 s after each slide appears (after this measurement window). The largest remaining images on Home are `banner_voip_solutions.jpg` (77 KiB) and `banner_passive_network.jpg` (55 KiB). Mock products in `src/services/mockData.ts` use them as card thumbnails. Use small product images there.

The API benchmark warmed each endpoint once, then fetched complete bodies for 20 requests per endpoint per concurrency level. The mix includes both catalog pages, detail, related products, suggestions, categories, brands, home, banners and settings. Page 2 is empty with this dataset.

| Concurrent requests | Success / total | p50 ms | p95 ms | Maximum ms | Requests/s |
|---:|---:|---:|---:|---:|---:|
| 1 | 200 / 200 | 7 | 16 | 37 | 149 |
| 8 | 200 / 200 | 15 | 55 | 659 | 284 |

At concurrency 8, catalog page 2 had the highest endpoint p95 (206 ms), followed by product detail (69 ms). Per-endpoint percentiles are based on only 20 samples, and the tail moves noticeably between runs (detail was 204 ms in the previous baseline). Profile the queries with a representative catalog and repeat for several minutes before attributing the tail to a specific query or claiming sustained capacity.

The benchmark asserts successful API reads and browser readiness; missing assets are reported separately. It does not set an SLA. Authenticated customer/staff data, populated checkout, transactions, mobile networks, and production infrastructure need their own measurements.
