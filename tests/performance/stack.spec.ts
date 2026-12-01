import { test, expect } from '@playwright/test';

const api = 'http://localhost:5188';
function percentile(values: number[], p: number) {
  return Math.round([...values].sort((a,b) => a-b)[Math.ceil(values.length*p)-1]);
}
async function firstProduct() {
  const r = await fetch(`${api}/api/products?pageSize=1`);
  expect(r.status).toBe(200);
  const data = await r.json();
  console.log(`Published catalog: ${data.totalCount} products`);
  expect(data.items[0]?.slug).toBeTruthy();
  return encodeURIComponent(data.items[0].slug);
}

test('public API mixed reads', async () => {
  const slug = await firstProduct();
  const paths = ['/api/products?pageSize=12', '/api/products?page=2&pageSize=12', `/api/products/${slug}`, `/api/products/${slug}/related`, '/api/products/suggestions?q=sw', '/api/categories', '/api/brands', '/api/home', '/api/banners', '/api/settings'];
  const get = async (path: string) => {
    const r = await fetch(api+path, {signal: AbortSignal.timeout(10_000)});
    await r.arrayBuffer();
    return r.status;
  };
  for (const path of paths) expect(await get(path),path).toBe(200);
  for (const concurrency of [1, 8]) {
    const samples = paths.map(() => [] as number[]), errors: string[] = [];
    let next = 0;
    const start = performance.now();
    await Promise.all(Array.from({length: concurrency}, async () => {
      while (next < paths.length * 20) {
        const i = next++ % paths.length, t = performance.now();
        try {
          const status = await get(paths[i]);
          if (status !== 200) errors.push(`${paths[i]}: ${status}`);
          else samples[i].push(performance.now()-t);
        } catch (e) { errors.push(String(e)); }
      }
    }));
    const all = samples.flat();
    console.log({concurrency, successes: all.length, errors: errors.length, requestsPerSecond: Math.round(next*1000/(performance.now()-start)), p50ms: percentile(all,.5), p95ms: percentile(all,.95), maxMs: Math.round(Math.max(...all))});
    console.table(paths.map((path,i) => ({path,p50:percentile(samples[i],.5),p95:percentile(samples[i],.95)})));
    expect(errors).toEqual([]);
  }
});

test('fresh-browser route timings', async ({browser}) => {
  const slug = await firstProduct();
  const targets = [
    ['/', 'main a[href^="/product/"]'], ['/catalog', 'main a[href^="/product/"]'], [`/product/${slug}`, 'main input[type=number]'],
    ['/auth/login', 'input[type=password]'], ['/track-order','main input[type=tel]'], ['/checkout','main h2'], ['/compare','main h2'], ['/order-success','main h1'],
    ['/account/orders','input[type=password]'], ['/admin/dashboard','input[type=password]'],
  ];
  const problems: string[] = [];
  for (const [path, ready] of targets) {
    const times: number[] = [], ttfbs: number[] = [], paints: number[] = [], bytes: number[] = [];
    const failures = new Map<string, number>();
    for (let i=0; i<3; i++) {
      const context = await browser.newContext({baseURL:'http://localhost:3000'});
      const page = await context.newPage();
      const fail = (url: string, reason: string) => { const key = `${new URL(url).pathname} ${reason}`; failures.set(key, (failures.get(key)||0)+1); };
      page.on('response', r => { if (r.status()>=400) fail(r.url(), String(r.status())); });
      page.on('requestfailed', r => { if (!r.failure()?.errorText.includes('ABORTED')) fail(r.url(), r.failure()?.errorText || 'failed'); });
      const start = performance.now();
      try {
        await page.goto(path, {waitUntil:'domcontentloaded'});
        await page.locator(ready).first().waitFor({timeout:15_000});
        times.push(performance.now()-start);
        await page.waitForLoadState('load');
        await page.waitForTimeout(500); // fixed observation window for paint and resource entries
        const metrics = await page.evaluate(() => ({ttfb: (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).responseStart,
          fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
          bytes: (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).reduce((s,e)=>s+e.transferSize,0)}));
        ttfbs.push(metrics.ttfb); if (metrics.fcp) paints.push(metrics.fcp); bytes.push(metrics.bytes/1024);
      } catch(e) { problems.push(`${path}: ${String(e)}`); } finally { await context.close(); }
    }
    console.log({path, samples:times.length, readyMs:times.map(Math.round), medianReady:percentile(times,.5), medianTTFB:percentile(ttfbs,.5), medianFCP:percentile(paints,.5), medianResourceKiB:percentile(bytes,.5), resourceErrors:Object.fromEntries(failures)});
  }
  expect(problems).toEqual([]);
});
