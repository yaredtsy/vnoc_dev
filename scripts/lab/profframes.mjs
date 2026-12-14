// A scripted scroll with ?prof: the section breakdown of every frame whose render(p) took more than 1.2 ms.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/circle?prof', { waitUntil: 'networkidle' });
await pg.waitForTimeout(800);
const slow = await pg.evaluate(async () => {
  const total = document.getElementById('circle').offsetHeight - innerHeight;
  const out = []; let y = 0;
  scrollTo(0, 0);
  await new Promise((done) => { function tick() { const ms = window.__circle.stats().lastMs; if (y > 0 && ms > 1.2) out.push({ p: +(y / total).toFixed(4), ms: +ms.toFixed(2), sections: window.__circle.prof().filter((s) => s[1] > 0.15) }); y += 7.5; if (y > total) return done(); scrollTo(0, y); requestAnimationFrame(tick); } requestAnimationFrame(tick); });
  return out;
});
console.log(JSON.stringify(slow));
await b.close();
