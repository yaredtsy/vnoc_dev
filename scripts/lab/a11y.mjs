// The accessibility tree of the fold area with the animation on (1440 × 900) and off (reduced motion; a phone and no JS give the same):
// only one set of headings is exposed at a time. Also the page's headings in order, and the "Skip the animation" link.
//   node scripts/lab/a11y.mjs
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const modes = {
  'animation ON (1440 × 900)': { viewport: { width: 1440, height: 900 } },
  'animation OFF (prefers-reduced-motion)': { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' },
  'animation OFF (390 × 844 phone)': { viewport: { width: 390, height: 844 } },
  'animation OFF (JavaScript disabled)': { viewport: { width: 1440, height: 900 }, javaScriptEnabled: false },
};
for (const [name, opts] of Object.entries(modes)) {
  const ctx = await b.newContext({ colorScheme: 'dark', ...opts });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
  const on = name.includes('ON');
  console.log(`\n=== ${name} ===`);
  console.log('headings (accessible, in DOM order):');
  const hs = await pg.getByRole('heading').all();
  for (const h of hs) console.log(`  ${await h.evaluate((e) => e.tagName.toLowerCase()).catch(() => '?')}  ${(await h.innerText()).replace(/\s+/g, ' ')}`.replace('undefined', ''));
  const area = pg.locator(on ? '#circle' : '.circle-static');
  console.log(`aria snapshot of ${on ? '#circle' : '.circle-static'}:`);
  console.log((await area.ariaSnapshot()).split('\n').map((l) => '  ' + l).join('\n'));
  console.log('skip link exposed:', await pg.getByRole('link', { name: 'Skip the animation' }).count());
  await ctx.close();
}
await b.close();
