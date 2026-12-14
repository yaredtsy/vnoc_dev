// Tab to the "Skip the animation" link (animation on, 1440 × 900): it appears below the top bar; Enter jumps to #docs.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
mkdirSync('out/s6-skip', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
await pg.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
let n = 0;
while (n++ < 40) { await pg.keyboard.press('Tab'); if (await pg.evaluate(() => document.activeElement?.textContent?.trim()) === 'Skip the animation') break; }
await pg.waitForTimeout(400);
console.log('tabs to reach it:', n, '| scrollY', Math.round(await pg.evaluate(() => scrollY)));
await pg.screenshot({ path: 'out/s6-skip/focused.png' });
await pg.keyboard.press('Enter'); await pg.waitForTimeout(600);
const r = await pg.evaluate(() => ({ hash: location.hash, docsTop: Math.round(document.getElementById('docs').getBoundingClientRect().top), p: +window.__fold.p().toFixed(3) }));
console.log('after Enter', JSON.stringify(r));
await pg.screenshot({ path: 'out/s6-skip/after-enter.png' });
await b.close();
