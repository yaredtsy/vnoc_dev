// Pixel compare of two folders of PNGs with the same file names: pixels differing by more than 8 in any channel.
//   node scripts/lab/pixeldiff.mjs out/e3 out/s1 [--crop x,y,w,h]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';
const [A, B] = process.argv.slice(2, 4);
const crop = process.argv.includes('--crop') ? process.argv[process.argv.indexOf('--crop') + 1].split(',').map(Number) : null;
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage();
const res = {};
for (const f of readdirSync(A).filter((f) => f.endsWith('.png') && f !== 'sheet.png')) {
  const x = readFileSync(resolve(A, f)).toString('base64'), y = readFileSync(resolve(B, f)).toString('base64');
  res[f] = await pg.evaluate(async ([x, y, crop]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const [i1, i2] = [await load(x), await load(y)];
    if (i1.width !== i2.width || i1.height !== i2.height) return `size differs ${i1.width}x${i1.height} vs ${i2.width}x${i2.height}`;
    const [cx, cy, cw, ch] = crop ?? [0, 0, i1.width, i1.height];
    const px = (i) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); g.drawImage(i, cx, cy, cw, ch, 0, 0, cw, ch); return g.getImageData(0, 0, cw, ch).data; };
    const [d1, d2] = [px(i1), px(i2)];
    let n = 0, max = 0;
    for (let k = 0; k < d1.length; k += 4) { const m = Math.max(Math.abs(d1[k] - d2[k]), Math.abs(d1[k + 1] - d2[k + 1]), Math.abs(d1[k + 2] - d2[k + 2])); if (m > max) max = m; if (m > 8) n++; }
    return `${n} px over 8 (max channel diff ${max})`;
  }, [x, y, crop]);
}
console.log(res);
await b.close();
