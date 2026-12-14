// T3b: the breadcrumb and the captions at the anchors. render(p) is called in the page at every 0.005 (and at the anchors).
//   node scripts/lab/t3bcheck.mjs [--base http://localhost:4321] [--path /lab/circle]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
await pg.goto(`${a.base ?? 'http://localhost:4321'}${a.path ?? '/lab/circle'}?p=0`, { waitUntil: 'networkidle' });
await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
const r = await pg.evaluate(() => {
  const c = window.__circle;
  const crumb = () => [...document.querySelectorAll('#circle .r-crumbs span')].filter((s) => !s.hidden && getComputedStyle(s).display !== 'none').map((s) => s.textContent).join(' › ');
  const caps = [...document.querySelectorAll('#circle .cap')];
  const at = (p) => { c.render(p); const o = caps.map((e) => +getComputedStyle(e).opacity); const m = Math.max(...o); return { crumb: crumb(), capOpacity: m, cap: o.indexOf(m), caption: caps[o.indexOf(m)].querySelector('h3').textContent }; };
  const anchors = {};
  for (const [id, p] of Object.entries(c.RAIL_ANCHOR)) anchors[id] = { p, ...at(p) };
  const scan = [];
  let last = null;
  for (let k = 0; k <= 200; k++) { const p = k / 200; const x = at(p); if (x.crumb !== last) { scan.push([p, x.crumb]); last = x.crumb; } }
  // the text either side of each change: the sample before and after, and the finest step around it
  const changes = [];
  for (let i = 1; i < scan.length; i++) {
    let lo = scan[i][0] - 0.005, hi = scan[i][0];
    for (let n = 0; n < 20; n++) { const mid = (lo + hi) / 2; (at(mid).crumb === scan[i - 1][1] ? (lo = mid) : (hi = mid)); }
    changes.push({ at: +hi.toFixed(5), from: scan[i - 1][1], to: scan[i][1] });
  }
  c.render(0);
  return { anchors, changes, scan };
});
console.log('anchor      p        cap opacity  crumb');
for (const [id, x] of Object.entries(r.anchors)) console.log(id.padEnd(10), x.p.toFixed(4), ' ', x.capOpacity.toFixed(2).padStart(6), '     ', x.crumb, '  |', x.caption);
console.log('\ncrumb changes over p 0 … 1 (sampled every 0.005, then bisected):');
for (const c of r.changes) console.log(' ', c.at, ' ', c.from, '  →  ', c.to);
await b.close();
