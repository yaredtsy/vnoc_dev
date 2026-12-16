// F1: top bar screenshots (rest / scrolled, dark / light, 1440 / 390), the favicon at 16 and 32 px, the logo beside the replica's activity-bar icon, the a11y tree.
//   BASE=http://localhost:4322 node scripts/lab/f1shots.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4322';
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h] of [[1440, 900], [390, 844]]) for (const scheme of ['dark', 'light']) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
  await pg.goto(`${base}/`, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(400);
  for (const st of ['rest', 'scrolled']) {
    if (st === 'scrolled') { await pg.evaluate(() => scrollTo(0, 600)); await pg.waitForTimeout(300); }
    await pg.screenshot({ path: `out/f1b/bar-${w}-${scheme}-${st}.png`, clip: { x: 0, y: 0, width: w, height: 70 } });
  }
  const m = await pg.evaluate(() => { const r = (s) => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map((x) => +x.toFixed(1)); }; return { bar: r('.bar'), install: r('.install'), logo: r('.logo'), mark: r('.logo .mark'), fs: getComputedStyle(document.querySelector('.install')).fontSize }; });
  console.log(w, scheme, JSON.stringify(m));
  if (w === 1440 && scheme === 'dark') {
    console.log(JSON.stringify(await pg.locator('#topbar').ariaSnapshot()));
    await pg.evaluate(() => scrollTo(0, 0));
    // logo and the replica's activity-bar icon, enlarged 6x, one crop
    const mk = await pg.locator('.logo .mark').boundingBox(), ac = await pg.locator('.hero-win .r-act.glyph').first().boundingBox();
    const shotOf = async (bx) => (await pg.screenshot({ clip: { x: bx.x - 6, y: bx.y - 6, width: bx.width + 12, height: bx.height + 12 } })).toString('base64');
    const c = await b.newPage({ viewport: { width: 520, height: 240 } });
    await c.setContent(`<body style="margin:0;background:#121417;display:flex;gap:40px;padding:24px;font:12px sans-serif;color:#aaa"><figure style="margin:0"><img style="width:${(mk.width + 12) * 6}px;image-rendering:pixelated" src="data:image/png;base64,${await shotOf(mk)}"><figcaption>top bar mark (18 px)</figcaption></figure><figure style="margin:0"><img style="width:${(ac.width + 12) * 6}px;image-rendering:pixelated" src="data:image/png;base64,${await shotOf(ac)}"><figcaption>replica activity bar</figcaption></figure></body>`);
    await c.screenshot({ path: 'out/f1b/logo-vs-activity.png' });
  }
  await pg.close();
}
// favicon at 16 and 32 on light and dark
const svg = readFileSync('public/favicon.svg', 'utf8');
const uri = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
const f = await b.newPage({ viewport: { width: 360, height: 140 }, deviceScaleFactor: 1 });
await f.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;height:140px"><div style="background:#fff;display:flex;gap:24px;align-items:center;justify-content:center"><img width=16 height=16 src="${uri}"><img width=32 height=32 src="${uri}"></div><div style="background:#1f1f1f;display:flex;gap:24px;align-items:center;justify-content:center"><img width=16 height=16 src="${uri}"><img width=32 height=32 src="${uri}"></div></body>`);
await f.screenshot({ path: 'out/f1b/favicon.png' });
await b.close();
