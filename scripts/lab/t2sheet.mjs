// T2 sheets (--out out/t2b): phone-sheet.png (the eight phone scenes) and side-by-side.png (static scene | animated settled frame, desktop).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const O = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'out/t2';
const IDS = ['file', 'structure', 'focus', 'calls', 'read', 'docs', 'tours', 'back'];
const G = { file: 0, structure: 0.23, focus: 0.311, calls: 0.42, read: 0.495, docs: 0.615, tours: 0.66, back: 1 };
const img = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
const b = await chromium.launch({ channel: 'chrome' });
const shot = async (html, w, file) => { const p = await b.newPage({ viewport: { width: w, height: 400 } }); await p.setContent(html); await p.screenshot({ path: file, fullPage: true }); await p.close(); };
const css = 'body{margin:0;background:#111;color:#ddd;font:12px system-ui}main{display:grid;gap:8px;padding:8px}figure{margin:0}img{display:block;width:100%}';
await shot(`<style>${css}main{grid-template-columns:repeat(4,1fr)}</style><main>${IDS.map((i) => `<figure><img src="${img(`${O}/phone/${i}.png`)}"><figcaption>${i}</figcaption></figure>`).join('')}</main>`, 1600, `${O}/phone-sheet.png`);
const names = { file: 'p-0.0000', structure: 'p-0.2300', focus: 'p-0.3110', calls: 'p-0.4200', read: 'p-0.4950', docs: 'p-0.6150', tours: 'p-0.6600', back: 'p-1.0000' };
await shot(`<style>${css}main{grid-template-columns:1fr 1fr}</style><main>${IDS.map((i) => `<figure><img src="${img(`${O}/reduced/${i}.png`)}"><figcaption>static ${i}</figcaption></figure><figure><img src="${img(`${O}/anim/${names[i]}.png`)}"><figcaption>animated p = ${G[i]}</figcaption></figure>`).join('')}</main>`, 1500, `${O}/side-by-side.png`);
await b.close();
