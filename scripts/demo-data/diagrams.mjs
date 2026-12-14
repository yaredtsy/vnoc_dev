// Renders the tour's Mermaid blocks to SVG at build time, with V-NOC's own setup (webview/src/tour/text.ts: drawDiagram =
// initialize({ startOnLoad: false, securityLevel: "strict", theme }) then render(id, source); mermaidTheme = "dark" on a dark theme).
// Mermaid is used here only: the page ships the SVG, never the library (plan/scroll-story-2/04 §6).
//
//   node scripts/demo-data/diagrams.mjs        → src/demo/pi/diagrams/<step>.svg
//
// Mermaid comes from V-NOC's webview bundle (MERMAID_JS, default ../vnoc/webview/node_modules/mermaid/dist/mermaid.min.js, 12.3.0:
// the version V-NOC pins). Playwright comes from PLAYWRIGHT_FROM, as in scripts/lab/frames.mjs.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const mermaidJs = resolve(process.env.MERMAID_JS ?? resolve(root, '../vnoc/webview/node_modules/mermaid/dist/mermaid.min.js'));
const from = process.env.PLAYWRIGHT_FROM ?? resolve(root, '../vnoc/tools/media');
const { chromium } = createRequire(resolve(from, 'package.json'))('playwright-core');

const IDS = ['s4.b1', 's6.b1', 's7.b1', 's8.b1'];
const out = resolve(root, 'src/demo/pi/diagrams');
mkdirSync(out, { recursive: true });

const steps = readFileSync(resolve(root, 'src/demo/pi/tour.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.type === 'step');
const sources = IDS.map((id) => {
  const step = steps.find((s) => s.id === id);
  const m = step?.text.match(/```mermaid\n([\s\S]*?)```/);
  if (!m) throw new Error(`no Mermaid block in step ${id}`);
  return [id, m[1]];
});

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.setContent('<!doctype html><body style="background:#1e1e1e"></body>');
await page.addScriptTag({ content: readFileSync(mermaidJs, 'utf8') });
const mermaid = await page.evaluate(() => typeof __esbuild_esm_mermaid_nm.mermaid.default.render);
if (mermaid !== 'function') throw new Error('mermaid did not load');
for (const [id, source] of sources) {
  const svg = await page.evaluate(async ([src, n, html]) => {
    const m = __esbuild_esm_mermaid_nm.mermaid.default;
    // HTML_LABELS=0 renders the labels as SVG <text> (no <foreignObject>; 04 §13's fallback). The default is V-NOC's own setup (HTML labels), whose
    // output is byte-identical to V-NOC's. Measured in E7b: SVG text does not change the cold-run frame times, so the default stands.
    m.initialize(html ? { startOnLoad: false, securityLevel: 'strict', theme: 'dark' } : { startOnLoad: false, securityLevel: 'strict', theme: 'dark', htmlLabels: false, flowchart: { htmlLabels: false } });
    const { svg } = await m.render(`tour-${n}`, src);
    return svg;
  }, [source, id.replace('.', '-'), process.env.HTML_LABELS !== '0']);
  if (!svg.trim().startsWith('<svg')) throw new Error(`diagram ${id} did not render`);
  writeFileSync(resolve(out, `${id}.svg`), svg.trim() + '\n');
  console.log(id, svg.length, 'bytes');
}
await browser.close();
