// The card's box just before and just after a landing, written as PNGs (flight showing / card showing), scaled 4×.
//   node scripts/lab/handover.mjs <name> <p> <outdir>
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
const [name, ps, outd] = process.argv.slice(2);
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: Number(process.env.DSF ?? 3) });
await pg.goto('http://localhost:4321/lab/circle?p=0', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
if (process.env.CSS) await pg.addStyleTag({ content: process.env.CSS });
mkdirSync(outd, { recursive: true });
const p = Number(ps);
await pg.evaluate((p) => window.__circle.render(p), p + 1e-6);
const r = await pg.evaluate((name) => { const e = document.querySelector(`.cardslot[data-card="${name}"] .cardface`).getBoundingClientRect(); return { x: e.x, y: e.y, w: e.width, h: e.height }; }, name);
const clip = { x: Math.floor(r.x) - 3, y: Math.floor(r.y) - 3, width: Math.ceil(r.w) + 8, height: Math.ceil(r.h) + 8 };
for (const [k, d] of [['before', -1e-7], ['after', 1e-7]]) { await pg.evaluate((p) => window.__circle.render(p), p + d); writeFileSync(`${outd}/${k}.png`, await pg.screenshot({ clip })); }
console.log(JSON.stringify(clip));
await b.close();
