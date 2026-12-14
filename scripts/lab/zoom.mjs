// A zoomed crop of one element at a given p: node scripts/lab/zoom.mjs <p> <selector> <out.png> [dsf]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const [p, sel, out, dsf] = process.argv.slice(2);
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: Number(dsf ?? 3) });
await pg.goto(`http://localhost:4321/lab/circle?p=${p}`, { waitUntil: 'networkidle' });
await pg.locator(sel).first().screenshot({ path: out });
await b.close();
