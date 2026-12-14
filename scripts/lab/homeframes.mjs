// Frames of the fold section on the home page at fixed p (the page honours ?p= for the fold only): the section is scrolled just inside the top of the
// viewport, so the pinned stage fills it, like the lab page. Compare with scripts/lab/pixeldiff.mjs --crop.
//   node scripts/lab/homeframes.mjs [--out out/s3] [--p 0,0.1,...] [--path /]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/s3');
mkdirSync(out, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
for (const p of (a.p ?? '0,0.1,0.16,0.44,0.56,0.7,0.86,1').split(',')) {
  await pg.goto(`http://localhost:4321${a.path ?? '/'}?p=${p}`, { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
  await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pg.evaluate(() => scrollTo(0, document.getElementById('fold').offsetTop + 2));
  await pg.waitForTimeout(250);
  await pg.screenshot({ path: `${out}/p-${Number(p).toFixed(4)}.png` });
}
await b.close();
