// How the page flows around the fold section: the intro above it, the story steps below it, at 1440 × 900 (animated) and 390 × 844 (static scenes).
//   node scripts/lab/joins.mjs [--out out/s3-joins]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/s3-joins');
mkdirSync(out, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const hide = 'astro-dev-toolbar{display:none!important}';
const shots = async (pg, tag, points) => {
  await pg.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: hide });
  await pg.waitForTimeout(500);
  for (const [name, fn] of Object.entries(points)) {
    const y = await pg.evaluate(fn);
    await pg.evaluate((y) => scrollTo(0, y), y);
    await pg.waitForTimeout(400);
    await pg.screenshot({ path: `${out}/${tag}-${name}.png` });
    console.log(tag, name, 'scrollY', Math.round(y));
  }
};
const d = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
await shots(d, 'desktop', {
  'before-fold': () => document.getElementById('fold').offsetTop - 520,
  'fold-start': () => document.getElementById('fold').offsetTop,
  'fold-end': () => { const s = document.getElementById('fold'); return s.offsetTop + s.offsetHeight - innerHeight; },
  'after-fold': () => { const s = document.getElementById('fold'); return s.offsetTop + s.offsetHeight - 380; },
});
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
const ph = await ctx.newPage();
await shots(ph, 'phone', {
  'before-scenes': () => document.querySelector('.fold-static').getBoundingClientRect().top + scrollY - 560,
  'after-scenes': () => { const e = document.querySelector('.fold-static').getBoundingClientRect(); return e.bottom + scrollY - 500; },
});
await b.close();
