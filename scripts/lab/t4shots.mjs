// T4: the chapter rail (seven labels, one line) and the caption chips, opened at the read / docs anchors, at 1440 and at the narrowest animated width (768).
// Writes out/t4/rail-<w>-<anchor>.png (the caption column and the rail) and prints the rail's geometry and each chip's box.
//   BASE=http://localhost:4322 node scripts/lab/t4shots.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4321';
mkdirSync('out/t4', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h] of [[1440, 900], [1400, 900], [1280, 800], [1024, 768], [768, 1024]]) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, colorScheme: 'dark' });
  for (const id of ['structure', 'calls', 'read', 'docs', 'tours', 'back']) {
    await pg.goto(`${base}/#${id}`, { waitUntil: 'networkidle' });
    await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
    await pg.waitForTimeout(900);
    const info = await pg.evaluate(() => {
      const rail = document.querySelector('#circle .rail'), links = [...rail.querySelectorAll('a')];
      const r = rail.getBoundingClientRect(), vp = document.querySelector('#circle .circle-win')?.getBoundingClientRect();
      const cap = [...document.querySelectorAll('#circle .cap')].find((c) => +getComputedStyle(c).opacity > 0.99);
      const chip = cap?.querySelector('.action')?.getBoundingClientRect();
      return { labels: links.map((a) => a.textContent), lit: links.filter((a) => a.classList.contains('on')).map((a) => a.textContent), rows: new Set(links.map((a) => Math.round(a.getBoundingClientRect().top))).size,
        railRight: Math.round(r.right), railBottom: Math.round(r.bottom), winTop: vp && Math.round(vp.top), winLeft: vp && Math.round(vp.left), chip: chip && `${Math.round(chip.width)}×${Math.round(chip.height)}`, cap: cap?.dataset.cap, overflowX: document.documentElement.scrollWidth > innerWidth };
    });
    console.log(w, id.padEnd(9), JSON.stringify(info));
    const st = await pg.locator('#circle .stage').boundingBox();
    if (id === 'read' || id === 'docs') await pg.screenshot({ path: `out/t4/rail-${w}-${id}.png`, clip: { x: 0, y: Math.max(0, st.y), width: Math.min(w, 1440), height: Math.min(h - Math.max(0, st.y), st.height) } });
  }
  await pg.close();
}
await b.close();
