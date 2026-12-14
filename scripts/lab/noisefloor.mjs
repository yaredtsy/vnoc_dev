// The machine's own noise: rAF gaps on a blank page (no circle code), 1,621 frames per run, as many runs as asked.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const runs = Number(process.argv[2] ?? 4);
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
for (let n = 0; n < runs; n++) {
  const b = await chromium.launch({ channel: 'chrome' });
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.setContent('<!doctype html><body style="margin:0;height:20000px;background:#111"><div style="position:sticky;top:0;height:100vh;background:#222"></div>');
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => { const g = []; let last = performance.now(), y = 0; await new Promise((done) => { function tick(now) { g.push(now - last); last = now; y += 7.5; if (g.length > 1621) return done(); scrollTo(0, y); requestAnimationFrame(tick); } requestAnimationFrame(tick); }); return g.slice(2); });
  await b.close();
  const over = r.filter((x) => x > 20);
  console.log(`run ${n + 1}: worst ${Math.max(...r).toFixed(1)} ms, frames over 20 ms: ${over.length}`, over.slice(0, 5).map((x) => x.toFixed(0)).join(','));
}
