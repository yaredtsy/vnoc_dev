// render(p) cost in steady state: 400 calls around each p (p moves a little each call so every write is real), per chapter's busiest p.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/circle?p=0', { waitUntil: 'networkidle' });
const r = await pg.evaluate(() => {
  const ps = { C1: 0.1, C2: 0.21, C3: 0.27, C4: 0.36, C5: 0.46, C6: 0.56, C7_flights: 0.652, C7_segs: 0.665, C8_stop2: 0.73, C8_diagram: 0.756, C9_flights: 0.95, C9_end: 0.99 };
  const out = {};
  for (const [k, p0] of Object.entries(ps)) {
    for (let i = 0; i < 60; i++) window.__circle.render(p0 + i * 1e-5); // warm
    const t = [];
    for (let i = 0; i < 400; i++) { const a = performance.now(); window.__circle.render(p0 + (i % 40) * 2e-5); t.push(performance.now() - a); }
    t.sort((x, y) => x - y);
    out[k] = { mean: +(t.reduce((s, x) => s + x, 0) / t.length).toFixed(3), p99: +t[Math.floor(t.length * 0.99)].toFixed(3), max: +t.at(-1).toFixed(3) };
  }
  return out;
});
console.log(JSON.stringify(r));
await b.close();
