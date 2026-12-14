// Home page at 1440 × 900 around the fold section: before it (intro + the window arriving), the stage at F8 (anchor #calls), and the join
// after it (F8 leaving, the docs scene below).   node scripts/lab/joins2.mjs [--out out/s5]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/s5');
mkdirSync(out, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: Number(a.w ?? 1440), height: Number(a.h ?? 900) }, colorScheme: 'dark' });
await pg.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
const shots = {
  'before-fold': () => document.getElementById('fold').offsetTop - 57 - 330,
  'f8-pinned': () => document.getElementById('fold').offsetTop - 57 + 0.985 * (document.getElementById('fold').offsetHeight - innerHeight + 57),
  'join-after-fold': () => document.getElementById('fold').offsetTop + document.getElementById('fold').offsetHeight - innerHeight + 330,
};
for (const [name, fn] of Object.entries(shots)) {
  const y = await pg.evaluate(fn);
  await pg.evaluate((y) => scrollTo(0, y), y);
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: `${out}/${name}.png` });
  console.log(name, Math.round(y), 'p =', await pg.evaluate(() => +window.__fold.p().toFixed(3)));
}
await b.close();
