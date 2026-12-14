// T2: the eight static scenes of /lab/circle three ways (reduced motion 1440×900, JS off 1440×900, phone 390×844) → out/t2/<mode>/<scene>.png,
// plus: no horizontal page scroll, the headings the accessibility tree lists with the animation off, and the code's size on screen.
//   node scripts/lab/t2shots.mjs [--out out/t2] [--base http://localhost:4321]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const base = a.base ?? 'http://localhost:4321';
const out = resolve(a.out ?? 'out/t2');
const from = process.env.PLAYWRIGHT_FROM ?? resolve('../vnoc/tools/media');
const { chromium } = createRequire(resolve(from, 'package.json'))('playwright-core');
const IDS = ['file', 'structure', 'focus', 'calls', 'read', 'docs', 'tours', 'back'];
const modes = [
  { name: 'reduced', ctx: { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' } },
  { name: 'nojs', ctx: { viewport: { width: 1440, height: 900 }, javaScriptEnabled: false } },
  { name: 'phone', ctx: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 } },
  { name: 'phone360', ctx: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 } },
];
const browser = await chromium.launch({ channel: 'chrome' });
const report = {};
for (const m of modes) {
  mkdirSync(`${out}/${m.name}`, { recursive: true });
  const ctx = await browser.newContext({ colorScheme: 'dark', ...m.ctx });
  const page = await ctx.newPage();
  await page.goto(`${base}/lab/circle${m.name === 'phone' ? '' : ''}`, { waitUntil: m.ctx.javaScriptEnabled === false ? 'load' : 'networkidle' });
  if (m.ctx.javaScriptEnabled !== false) await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
  await page.waitForTimeout(300);
  const r = { scenes: {}, scrollW: null };
  for (const id of IDS) {
    const el = page.locator(`section#${id}`);
    await el.locator('.r-frame').screenshot({ path: `${out}/${m.name}/${id}.png` });
    if (m.ctx.javaScriptEnabled === false) continue; // no script runs: screenshots and the accessibility tree only
    await el.screenshot({ path: `${out}/${m.name}/${id}-row.png` });
    r.scenes[id] = await page.evaluate((id) => {
      const sec = document.getElementById(id);
      const fr = sec.querySelector('.r-frame').getBoundingClientRect();
      const win = sec.querySelector('.r-win').getBoundingClientRect();
      const win2 = sec.querySelector('.r-win');
      const sc = fr.width / win2.offsetWidth;
      // the rendered size of the first visible code line: its box on screen ÷ its layout box × its font size (the transforms of the ancestors count)
      const vis = [...sec.querySelectorAll('.r-code .line')].find((l) => { const b = l.getBoundingClientRect(); return b.height > 0 && b.top >= fr.top && b.bottom <= fr.bottom && b.left >= fr.left && getComputedStyle(l).visibility !== 'hidden'; });
      const host = sec.querySelector('.doc-host');
      const dpre = host && [...host.shadowRoot.querySelectorAll('pre')].find((l) => { const b = l.getBoundingClientRect(); return b.height > 0 && b.top >= fr.top && b.bottom <= fr.bottom; }); // docs: the code in pi's page (shadow DOM)
      const codePx = !vis && dpre ? +((dpre.getBoundingClientRect().height / dpre.offsetHeight) * parseFloat(getComputedStyle(dpre).fontSize)).toFixed(2) : vis ? +((vis.getBoundingClientRect().height / vis.offsetHeight) * parseFloat(getComputedStyle(vis).fontSize)).toFixed(2) : null;
      // empty area: how much of the frame the window does not cover (it must be none)
      const gap = [Math.round(fr.width - win.width), Math.round(fr.height - win.height)];
      // anything of the window's content that leaves the frame (clipped by overflow): the world's cards and the panels
      const clipped = [...sec.querySelectorAll('.r-card, .sc-docs, .sc-stage, .sc-sb')].filter((e) => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && (b.right > fr.right + 1 || b.bottom > fr.bottom + 1 || b.left < fr.left - 1 || b.top < fr.top - 1);
      }).map((e) => e.querySelector('.r-name')?.textContent || e.className);
      return { frame: [Math.round(fr.width), Math.round(fr.height)], scale: +sc.toFixed(3), codePx, gap, clipped };
    }, id);
  }
  r.scrollW = m.ctx.javaScriptEnabled === false ? ['n/a', 'n/a'] : await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  if (m.name !== 'nojs') {
    r.headings = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4')].filter((h) => h.offsetParent !== null && !h.closest('[aria-hidden="true"],[inert]')).map((h) => `${h.tagName} ${h.textContent.trim()}`));
  } else {
    r.headings = (await page.locator('body').ariaSnapshot()).split('\n').filter((l) => /heading/.test(l)).map((l) => l.trim());
  }
  report[m.name] = r;
  await ctx.close();
}
await browser.close();
writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
for (const [k, v] of Object.entries(report)) {
  console.log(`\n== ${k}: scrollWidth ${v.scrollW[0]} / innerWidth ${v.scrollW[1]}`);
  for (const [id, s] of Object.entries(v.scenes)) console.log(id.padEnd(10), `frame ${s.frame.join('×')} scale ${s.scale} code ${s.codePx}px gap ${s.gap}`, s.clipped.length ? `OUTSIDE: ${s.clipped.join(', ')}` : '');
  console.log('headings:', v.headings.join(' | '));
}
