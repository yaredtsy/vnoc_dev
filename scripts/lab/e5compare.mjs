// E5 check 1: pi's page in the replica's docs panel beside the film's own preview of the same page (vnoc-html-film, out/html/hf0/p2).
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
await pg.goto('http://localhost:4321/lab/circle?p=0', { waitUntil: 'networkidle' });
const P = (t) => (730 + t * 170) / 1450;
const shots = [];
for (const [name, t] of [['top', 0.2], ['figure', 0.6], ['detail', 0.9]]) {
  await pg.evaluate((p) => window.__circle.render(p), P(t));
  const f = `out/e5-compare-mine-${name}.png`;
  await pg.locator('#circle .docs').screenshot({ path: f });
  shots.push(f);
}
const film = resolve('../vnoc-html-film/tools/media/out/html/hf0/p2');
const img = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
const html = `<body style="margin:0;background:#111;color:#ddd;font:12px system-ui"><div style="display:flex;gap:16px;padding:12px;align-items:flex-start">
<figure style="margin:0"><img style="height:760px" src="${img(film + '/p2-360-full.png')}"><figcaption>the film's preview (V-NOC's pageForFrame, 360 px, Geist)</figcaption></figure>
${shots.map((f, i) => `<figure style="margin:0"><img style="height:760px" src="${img(f)}"><figcaption>the replica's panel (${['title + lead', 'diagram', 'detail'][i]})</figcaption></figure>`).join('')}</div>`;
const p2 = await b.newPage({ viewport: { width: 1500, height: 820 } });
await p2.setContent(html);
await p2.screenshot({ path: 'out/e5-check1.png' });
await b.close();
