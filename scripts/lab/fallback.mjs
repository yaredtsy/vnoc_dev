// E3: the fallbacks. Reduced motion, no JS and a phone window show the four static scenes (no pinning); the normal window shows the sequence.
//   node scripts/lab/fallback.mjs [--out out/e3-fallback]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/e3-fallback');
mkdirSync(out, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const cases = {
  reduced: { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' },
  nojs: { viewport: { width: 1440, height: 900 }, javaScriptEnabled: false },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  normal: { viewport: { width: 1440, height: 900 } },
};
for (const [name, opts] of Object.entries(cases)) {
  const ctx = await b.newContext({ colorScheme: 'dark', ...opts });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:4321/lab/fold', { waitUntil: 'networkidle' });
  if (name !== 'nojs') await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
  await pg.waitForTimeout(300);
  // (page.evaluate does not run with JavaScript disabled, so ask the locators)
  const info = { foldShown: await pg.locator('#fold').isVisible(), staticShown: await pg.locator('.fold-static').isVisible(), stepsShown: await pg.locator('.fold-static .step').count() };
  console.log(name, JSON.stringify(info));
  await pg.screenshot({ path: `${out}/${name}-full.png`, fullPage: name !== 'normal' });
  await ctx.close();
}
await b.close();
