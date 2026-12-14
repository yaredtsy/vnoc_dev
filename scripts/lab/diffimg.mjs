// Writes out a PNG per frame of two folders: the new frame with pixels differing by > 8 painted magenta, and prints their bounding box.
//   node scripts/lab/diffimg.mjs <new dir> <old dir> <out dir> [frame names…]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const [A, B, O, ...names] = process.argv.slice(2);
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
mkdirSync(O, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage();
for (const f of names.length ? names : readdirSync(A).filter((f) => f.endsWith('.png') && f !== 'sheet.png')) {
  const x = readFileSync(resolve(A, f)).toString('base64'), y = readFileSync(resolve(B, f)).toString('base64');
  const r = await pg.evaluate(async ([x, y]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const [i1, i2] = [await load(x), await load(y)];
    const c = (i) => { const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const g = k.getContext('2d'); g.drawImage(i, 0, 0); return [k, g, g.getImageData(0, 0, i.width, i.height)]; };
    const [k1, g1, d1] = c(i1), [, , d2] = c(i2);
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
    for (let p = 0; p < d1.data.length; p += 4) {
      const m = Math.max(Math.abs(d1.data[p] - d2.data[p]), Math.abs(d1.data[p + 1] - d2.data[p + 1]), Math.abs(d1.data[p + 2] - d2.data[p + 2]));
      if (m > 8) { n++; const px = (p / 4) % i1.width, py = Math.floor(p / 4 / i1.width); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); d1.data[p] = 255; d1.data[p + 1] = 0; d1.data[p + 2] = 255; }
    }
    g1.putImageData(d1, 0, 0);
    return { n, box: n ? [x0, y0, x1, y1] : null, png: k1.toDataURL('image/png').split(',')[1] };
  }, [x, y]);
  writeFileSync(resolve(O, f), Buffer.from(r.png, 'base64'));
  console.log(f, r.n, 'px', r.box);
}
await b.close();
