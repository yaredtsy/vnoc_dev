// Renders frames of a scroll-scrubbed page at fixed progress values (the page must honour ?p=<0..1>), and a contact sheet.
//
//   node scripts/lab/frames.mjs --path /lab/fold --p 0,0.1,0.22,0.44 [--out out/frames] [--w 1440 --h 900] [--scheme dark]
//   node scripts/lab/frames.mjs --path /lab/fold --range 0.12:0.45:40          (40 evenly spaced frames, sheet only)
//
// Needs the dev server (astro dev --background) and Google Chrome. Playwright comes from playwright-core: set PLAYWRIGHT_FROM to a
// folder whose node_modules has it (default: the V-NOC repo's tools/media, which already does).
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const base = args.base ?? 'http://localhost:4321';
const path = args.path ?? '/lab/fold';
const out = resolve(args.out ?? 'out/frames');
const W = Number(args.w ?? 1440), H = Number(args.h ?? 900);
const scheme = args.scheme ?? 'dark';
let ps;
if (args.range) {
  const [a, b, n] = args.range.split(':').map(Number);
  ps = Array.from({ length: n }, (_, i) => +(a + ((b - a) * i) / (n - 1)).toFixed(4));
} else {
  ps = (args.p ?? '0,0.1,0.16,0.44,0.56,0.7,0.86,1').split(',').map(Number);
}

const from = process.env.PLAYWRIGHT_FROM ?? resolve('../vnoc/tools/media');
const require = createRequire(resolve(from, 'package.json'));
const { chromium } = require('playwright-core');

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: W, height: H }, colorScheme: scheme });
const files = [];
for (const p of ps) {
  const url = `${base}${path}${path.includes('?') ? '&' : '?'}p=${p}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
  await page.waitForTimeout(150);
  const file = `${out}/p-${p.toFixed(4)}.png`;
  await page.screenshot({ path: file });
  files.push({ p, file });
  if (!args.range) console.log(file);
}

// Contact sheet: every frame, labelled with its p, in one image.
const cols = ps.length > 12 ? 8 : 4;
const cellW = 360, cellH = Math.round((cellW * H) / W);
const cells = files
  .map(({ p, file }) => `<figure><img src="data:image/png;base64,${readFileSync(file).toString('base64')}"><figcaption>p = ${p}</figcaption></figure>`)
  .join('');
const html = `<!doctype html><style>body{margin:0;background:#111;color:#ddd;font:12px system-ui}
main{display:grid;grid-template-columns:repeat(${cols},${cellW}px);gap:8px;padding:8px}figure{margin:0}
img{width:${cellW}px;height:${cellH}px;display:block}figcaption{padding:2px 0}</style><main>${cells}</main>`;
writeFileSync(`${out}/sheet.html`, html);
const sheet = await browser.newPage({ viewport: { width: cols * (cellW + 8) + 8, height: 400 } });
await sheet.setContent(html);
await sheet.screenshot({ path: `${out}/sheet.png`, fullPage: true });
console.log(`${out}/sheet.png`);
await browser.close();
