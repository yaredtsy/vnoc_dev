// E9: the circle is unchanged in the window area: G1 – G20 of the circle's window (inset 2 px) on the home page before the backdrop (BASE_A), on the lab page
// at level c (BASE_B, /lab/backdrop?v=c) and on the home page after (BASE_B, /). Differing pixels (any channel > 0) per frame, and the window's box on each; `floor` is a second load of the old build against the first (the replica's own caret and clock).
//   BASE_A=http://localhost:4323 BASE_B=http://localhost:4322 node scripts/lab/e9same.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const A = process.env.BASE_A ?? 'http://localhost:4323', B = process.env.BASE_B ?? 'http://localhost:4322';
const G = JSON.parse(readFileSync(new URL('./g.json', import.meta.url), 'utf8')).G;
const b = await chromium.launch({ channel: 'chrome' });
const cmp = await b.newPage(); await cmp.setContent('<canvas></canvas>');
async function shoot(base, path, p) {
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  await pg.goto(`${base}${path}${path.includes('?') ? '&' : '?'}p=${p}`, { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
  await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pg.evaluate(() => scrollTo(0, document.getElementById('circle').offsetTop + 2)); await pg.waitForTimeout(500);
  const r = await pg.evaluate(() => { const q = document.querySelector('#circle .circle-win').getBoundingClientRect(); return [q.left + 2, q.top + 2, q.width - 4, q.height - 4].map(Math.round); });
  const png = await pg.screenshot({ clip: { x: r[0], y: r[1], width: r[2], height: r[3] } });
  await pg.close(); return { png, r };
}
const diff = (x, y) => cmp.evaluate(async ([x, y]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const [I, J] = await Promise.all([load(x), load(y)]); if (I.width !== J.width || I.height !== J.height) return -1;
  const d = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
  const p = d(I), q = d(J); let n = 0; for (let k = 0; k < p.length; k += 4) if (p[k] !== q[k] || p[k + 1] !== q[k + 1] || p[k + 2] !== q[k + 2]) n++; return n;
}, [x.toString('base64'), y.toString('base64')]);
const rows = [];
for (let i = 0; i < G.length; i++) {
  const before = await shoot(A, '/', G[i]), before2 = await shoot(A, '/', G[i]), lab = await shoot(B, '/lab/backdrop?v=c', G[i]), home = await shoot(B, '/', G[i]);
  rows.push({ g: `G${i + 1}`, p: G[i], box: before.r.join(','), labBox: lab.r.join(','), homeBox: home.r.join(','), floor: await diff(before.png, before2.png), labVsBefore: await diff(before.png, lab.png), homeVsBefore: await diff(before.png, home.png) });
  console.log(JSON.stringify(rows.at(-1)));
}
const mx = (k) => Math.max(...rows.map((r) => r[k]));
console.log('max differing pixels over G1 – G20 (window crop 889 × 563 = 500k px): two loads of the same old build', mx('floor'), '| lab c vs old', mx('labVsBefore'), '| home now vs old', mx('homeVsBefore'));
await b.close();
