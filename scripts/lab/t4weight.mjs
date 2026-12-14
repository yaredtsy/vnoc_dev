// T4: page weight the circle adds over scroll story 1, gzipped (04 §10 / §14: ≤ 40 KB). Reads dist/: the home page vs the old home page (build
// src/pages/lab/oldhome.astro from `git show HEAD:src/pages/index.astro` first), the files each links, and what the circle's HTML carries (pi's page,
// the four SVGs, the rest). Fonts are the same on both pages and are left out.
//   node scripts/lab/t4weight.mjs
import { readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const gz = (b) => gzipSync(b, { level: 9 }).length;
const kb = (n) => (n / 1024).toFixed(1);
const files = (html) => ({
  js: [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map((m) => m[1]),
  css: [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]),
});
// follow static imports of a module (Astro splits shared chunks)
function jsClosure(entries) {
  const seen = new Set(); const q = [...entries];
  while (q.length) { const f = q.pop(); if (seen.has(f)) continue; seen.add(f); const src = readFileSync('dist' + f, 'utf8'); for (const m of src.matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)) q.push('/_astro/' + m[1]); for (const m of src.matchAll(/import\("\.\/([^"]+\.js)"\)/g)) q.push('/_astro/' + m[1]); }
  return [...seen];
}
const page = (p) => {
  const html = readFileSync(p); const f = files(html.toString());
  const js = jsClosure(f.js);
  return { html: gz(html), htmlRaw: html.length, js: js.map((x) => [x, gz(readFileSync('dist' + x))]), css: f.css.map((x) => [x, gz(readFileSync('dist' + x))]) };
};
const n = page('dist/index.html'), o = page('dist/lab/oldhome/index.html');
const sum = (a) => a.reduce((s, [, v]) => s + v, 0);
const names = (a) => a.map(([x, v]) => `${x.split('/').pop()} ${kb(v)}`).join(', ');
console.log('home      html', kb(n.html), '(raw', kb(n.htmlRaw), ') js', kb(sum(n.js)), '[' + names(n.js) + '] css', kb(sum(n.css)), '[' + names(n.css) + ']');
console.log('oldhome   html', kb(o.html), '(raw', kb(o.htmlRaw), ') js', kb(sum(o.js)), '[' + names(o.js) + '] css', kb(sum(o.css)), '[' + names(o.css) + ']');
const dJs = sum(n.js) - sum(o.js), dCss = sum(n.css) - sum(o.css), dHtml = n.html - o.html;
// pieces inside the HTML
const doc = readFileSync('src/demo/pi/doc-executeToolCalls.html'); const docGz = gz(doc);
const svgDir = 'src/demo/pi/diagrams'; const { readdirSync } = await import('node:fs');
const svgs = readdirSync(svgDir).filter((f) => f.endsWith('.svg')).map((f) => [f, gz(readFileSync(`${svgDir}/${f}`))]);
const svgGz = gz(Buffer.concat(svgs.map(([f]) => readFileSync(`${svgDir}/${f}`))));
console.log('pieces    pi page standalone gz', kb(docGz), '; 4 SVGs standalone gz', kb(svgGz), svgs.map(([f, v]) => `${f} ${kb(v)}`).join(', '));
console.log('delta     JS', kb(dJs), ' CSS', kb(dCss), ' HTML', kb(dHtml), ' TOTAL', kb(dJs + dCss + dHtml));
console.log('HTML delta split: pi page', kb(docGz), ' SVGs', kb(svgGz), ' rest of the circle markup (replica DOM, captions, stage code, still scenes)', kb(dHtml - docGz - svgGz));
