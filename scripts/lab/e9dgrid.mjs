// E9d: the grid's pixel levels: the brightest pixel of the grid over --bg (dark and light), and a boosted crop so the lines can be seen.
//   BASE=http://localhost:4321 node scripts/lab/e9dgrid.mjs [--out out/e9c]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = a.out ?? 'out/e9c';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4321';
const b = await chromium.launch({ channel: 'chrome' });
for (const scheme of ['dark', 'light']) {
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: scheme });
  await pg.goto(`${base}/lab/backdrop?v=d`, { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important} .bd-r{display:none!important}' });
  await pg.evaluate(() => scrollTo(0, 0)); await pg.waitForTimeout(500);
  // a crop of the empty margin left of the hero text: x 0..120 (outside the rail), and one inside the wrap above the window
  const shot = await pg.screenshot({ clip: { x: 130, y: 70, width: 300, height: 90 } });
  const bg = await pg.evaluate(() => getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0, 3).map(Number));
  const stats = await pg.evaluate(async ([b64, bg]) => {
    const i = new Image(); await new Promise((r) => { i.onload = r; i.src = 'data:image/png;base64,' + b64; });
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
    const d = x.getImageData(0, 0, i.width, i.height).data; let mx = 0, n = 0;
    for (let k = 0; k < d.length; k += 4) { const m = Math.max(Math.abs(d[k] - bg[0]), Math.abs(d[k + 1] - bg[1]), Math.abs(d[k + 2] - bg[2])); if (m > mx) mx = m; if (m) n++; }
    return { maxLevelsFromBg: mx, pixelsOff: n };
  }, [shot.toString('base64'), bg]);
  console.log(scheme, 'bg', bg, JSON.stringify(stats));
  await pg.close();
}
await b.close();
