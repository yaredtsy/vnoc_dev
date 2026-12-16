// E9: screenshots of the backdrop (plan/scroll-story-2/08 §5) on /lab/backdrop: the three levels, the circle at G5 and G14, the joins, light mode, a phone.
//   --v c|d: the level for every section but `levels`; level c's circle shots are named circle-c-G5 …
//   BASE=http://localhost:4321 node scripts/lab/e9shots.mjs [--out out/e9]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = a.out ?? 'out/e9'; mkdirSync(out, { recursive: true });
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4321';
const b = await chromium.launch({ channel: 'chrome' });
async function open(w, h, scheme, q) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
  await pg.goto(`${base}/lab/backdrop?${q}`, { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
  if (w >= 768) await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pg.waitForTimeout(500);
  return pg;
}
const at = async (pg, sel, dy = 0) => { await pg.evaluate(([s, d]) => scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY + d), [sel, dy]); await pg.waitForTimeout(400); };
const shot = (pg, n) => pg.screenshot({ path: `${out}/${n}.png` }).then(() => console.log(`${out}/${n}.png`));
const V = a.v ?? 'c';
const only = a.only?.split(',');
const want = (n) => !only || only.includes(n);
if (want('levels')) for (const v of ['a', 'b', 'c', 'd']) { const pg = await open(1440, 900, 'dark', `v=${v}`); await shot(pg, `hero-${v}`); await pg.close(); }
if (want('circle')) for (const [n, p] of [['G5', 0.311], ['G14', 0.70]]) {
  const pg = await open(1440, 900, 'dark', `v=${V}&p=${p}`);
  await pg.evaluate(() => scrollTo(0, document.getElementById('circle').offsetTop + 2)); await pg.waitForTimeout(500);
  await shot(pg, `circle-${V === 'c' ? 'c-' : ''}${n}`); await pg.close();
}
if (want('joins')) {
  const pg = await open(1440, 900, 'dark', `v=${V}`);
  await at(pg, '.story', -120); await shot(pg, 'join-circle-story');
  await at(pg, '#real', -120); await shot(pg, 'join-real');
  await at(pg, '#install', -120); await shot(pg, 'join-install');
  await pg.close();
}
if (want('light')) {
  const pg = await open(1440, 900, 'light', `v=${V}`);
  await shot(pg, 'light-hero'); await at(pg, '#install', -120); await shot(pg, 'light-install'); await pg.close();
}
if (want('phone')) {
  const pg = await open(390, 844, 'dark', `v=${V}`);
  await shot(pg, 'phone-hero'); await at(pg, '#install', -120); await shot(pg, 'phone-install'); await pg.close();
}
if (want('w1280')) { const pg = await open(1280, 800, 'dark', `v=${V}`); await shot(pg, 'hero-1280'); await at(pg, '#install', -120); await shot(pg, 'install-1280'); await pg.close(); }
if (want('debug')) { const pg = await open(1440, 900, 'dark', `v=${V}&debug`); await pg.waitForSelector('[aria-label="Backdrop tuning"]');
  await pg.evaluate(() => { const i = document.querySelector('[aria-label="Backdrop tuning"] input'); i.value = '0.5'; i.dispatchEvent(new Event('input')); });
  console.log('rail var after slider', await pg.evaluate(() => document.documentElement.style.getPropertyValue('--bd-rail')), await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bd-line')));
  await shot(pg, 'debug-panel'); await pg.close();
  const q = await open(1440, 900, 'dark', `v=${V}`); console.log('panel without ?debug:', await q.evaluate(() => !!document.querySelector('[aria-label="Backdrop tuning"]'))); await q.close(); }
await b.close();
