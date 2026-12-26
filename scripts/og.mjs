// Draws the share card, public/og.png (1200×630), in the look of the home page's hero (plan/hero-graph.md).
// Run: node scripts/og.mjs [out.png]   Playwright comes from the vnoc repo, as in scripts/lab (PLAYWRIGHT_FROM to change it).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');

const font = (pkg, w) => `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString('base64')}`;
const mark = readFileSync('src/components/hero/HeroGraph.astro', 'utf8').match(/const mark = '([^']+)'/)[1];
const cube = '<svg class="cube" viewBox="0 0 24 24"><path d="M12 2.5l8.5 4.75v9.5L12 21.5l-8.5-4.75v-9.5z"/><path d="M3.5 7.25L12 12l8.5-4.75M12 12v9.5"/></svg>';
const bars = (...w) => w.map((x) => `<i style="width:${x}%"></i>`).join('');

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Geist; font-weight: 500; src: url(${font('geist-sans', 500)}) }
@font-face { font-family: Geist; font-weight: 600; src: url(${font('geist-sans', 600)}) }
@font-face { font-family: Geist; font-weight: 400; src: url(${font('geist-sans', 400)}) }
@font-face { font-family: Mono; src: url(${font('geist-mono', 400)}) }
:root { --bg: #0b0e0c; --fg: #e9eee4; --mut: #8f9a8c; --line: #e9eee429; --card: #121813; --up: #1d231e; --ac: #53c67d; --fn: #b180d7 }
* { box-sizing: border-box; margin: 0 }
body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: var(--bg); color: var(--fg); font-family: Geist; -webkit-font-smoothing: antialiased }
.grid { position: absolute; inset: 0; background: linear-gradient(#e9eee422 1px, transparent 1px) 0 14px / 100px 100px, linear-gradient(90deg, #e9eee422 1px, transparent 1px) -1px 0 / 100px 100px; mask-image: radial-gradient(ellipse 62% 62% at 50% 50%, rgb(0 0 0 / .35) 25%, #000) }
.cell { position: absolute; width: 99px; height: 99px; background: var(--ac); opacity: .07 }
svg.w { position: absolute; inset: 0; fill: none; stroke-width: 2.5 }
.box { position: absolute; border: 1px solid var(--line); border-radius: 6px }
.root { left: 56px; top: 84px; width: 620px; height: 462px; background: var(--card) }
.root::before { content: ''; position: absolute; inset: -1px auto -1px -1px; width: 6px; background: var(--ac); border-radius: 5px 0 0 5px }
.rh { display: flex; align-items: center; gap: 14px; height: 68px; padding: 0 28px 0 38px; border-bottom: 1px solid var(--line); font: 600 26px Geist }
.rh svg { width: 28px; fill: var(--ac) } .rh span { margin-left: auto; font: 20px Mono; color: var(--mut) }
h1 { padding: 78px 0 0 38px; font: 600 80px/1.02 Geist; letter-spacing: -.028em } h1 b { display: block; margin-top: 10px; font-weight: 600; font-size: 61px; line-height: 1.1; white-space: nowrap; color: var(--ac) }
.sub { padding: 28px 0 0 40px; font: 400 25px/1.4 Geist; color: var(--mut) }
.up { background: var(--up); box-shadow: inset 0 1px 0 #ffffff12, 0 4px 8px #0008, 0 24px 40px -10px #000b, 0 48px 64px -24px #000c }
.fn { left: 768px; top: 84px; width: 376px; height: 136px; padding: 28px 28px 0; border-color: var(--ac); box-shadow: inset 0 1px 0 #ffffff12, 0 0 0 1px #53c67d59, 0 0 44px -10px #53c67d8c, 0 24px 40px -10px #000b }
.name { display: flex; align-items: center; gap: 13px; font: 600 25px/1 Geist; letter-spacing: -.012em }
.cube { width: 25px; fill: none; stroke: var(--fn); stroke-width: 1.5; stroke-linejoin: round }
i { display: block; height: 7px; margin-top: 11px; background: #e9eee445 } .fn .name { margin-bottom: 21px } .fn i { height: 6px }
.note { left: 768px; top: 282px; width: 376px; height: 264px; padding: 24px 28px; overflow: hidden }
.t { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; font: 600 22px/1.2 Geist; letter-spacing: -.015em; white-space: nowrap }
.tag { font: 17px/1 Mono; color: var(--ac); border: 1.5px solid var(--ac); border-radius: 99px; padding: 6px 14px }
.tb { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 22px; border: 1px solid var(--line) } .tb u { height: 40px; padding: 16px 16px 0; border: 0 solid var(--line); border-left-width: 1px; border-top-width: 1px; margin: -1px 0 0 -1px; text-decoration: none } .tb i { margin: 0 }
</style>
<div class="grid"></div><div class="cell" style="left:700px;top:215px"></div><div class="cell" style="left:600px;top:-85px;opacity:.04"></div><div class="cell" style="left:1100px;top:515px;opacity:.05"></div>
<svg class="w" viewBox="0 0 1200 630"><path d="M676 152H768" stroke="#7a8078"/><path d="M956 220V282" stroke="#3a8557"/></svg>
<div class="box root"><div class="rh"><svg viewBox="0 0 256 256"><path d="${mark}"/></svg>V-NOC<span>vnoc.dev</span></div>
<h1>A graph-based<b>coding environment</b></h1><p class="sub">Your code and its docs in one connected graph</p></div>
<div class="box up fn"><div class="name">${cube}executeToolCalls</div>${bars(78, 56, 66)}</div>
<div class="box up note"><div class="t">Sequential or parallel<span class="tag">doc</span></div>${bars(94, 80)}
<div class="tb">${[46, 58, 40, 56, 44, 52, 38, 60, 46].map((w) => `<u><i style="width:${w}%"></i></u>`).join('')}</div></div>`;

const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(html);
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: process.argv[2] ?? 'public/og.png' });
await b.close();
