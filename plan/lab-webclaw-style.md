# Lab: webclaw-style home, in green

A comparison page at **`/lab/webclaw`**. The live home page (`/`) is not touched. The user compares both and picks.

Source of the style: https://webclaw.io/ (CSS pulled 2026-12-18). Their values are quoted below; ours are the green translation.

## 1. Standalone page

`src/pages/lab/webclaw.astro`, with its own `<html>`, not `Base.astro`, so the site's tokens.css/base.css do not leak in.
Styles in `src/styles/lab-webclaw.css`, scoped under `.wl` on `<html>`. Reuse `HeroReplica` (`src/components/replica/Hero.astro`) as the hero visual. It needs `replica.css` and the `window.vnocFit` script from `Base.astro`. Copy that inline script, don't import Base. Add `<meta name="robots" content="noindex">`.

## 2. Fonts (same as webclaw)

- Sans: **Geist** 400/500/600. Mono: **Geist Mono** 400/500. Accent serif: **Instrument Serif** italic, used for one or two words at most.
- Load from Google Fonts with `<link>` on this page only (no new npm deps).

## 3. Tokens

webclaw dark: bg `#100c08`, fg `#f3ebdb`, muted `#1c1610`, muted-fg `#9a8c76`, border `#f3ebdb29` (16%), hairline `#f3ebdb1c` (11%), card `#1a140d`, ink-bg `#0b0806`, accent `#ee7b36`, accent-shadow `#ee7b368c`, radius 0.
Their neutrals are all tinted toward the accent. Do the same toward green.

Ours, dark (default):
```
--background:#0b0e0c; --foreground:#e9eee4; --muted:#141a16; --muted-foreground:#8f9a8c;
--border:#e9eee429; --hairline:#e9eee41c; --card:#121813; --ink-bg:#070a08;
--accent:#53c67d;            /* "fern": hue 142, sat 50%, light 55%. Softer and a bit yellower than #2fd27a */
--accent-foreground:#07120b; --accent-shadow:#53c67d8c; --radius:0;
```
Light (`html.wl-light`): bg `#eef1ea`, fg `#171c17`, muted `#e3e8de`, muted-fg `#5f6a5d`, border `#171c172e`, hairline `#171c171f`, card `#e4e9df`, ink-bg `#dde3d6`, accent `#2b8a55`, accent-shadow `#2b8a554d`.

**Swatch switcher** (fixed bottom-right, small mono buttons) to compare accents live, sets `data-accent` on `<html>`:
- `fern` `#53c67d` (default)
- `sage` `#7fbf8e` (quieter, greyer)
- `phosphor` `#8ad46a` (old-terminal yellow-green)
- `current` `#2fd27a` (what the live site uses, for reference)
Each swatch also sets `--accent-shadow` to the color at 55% alpha. Also a dark/light toggle. Remember the choice in localStorage (try/catch).

## 4. Visual language (copy these)

- **Square corners everywhere.** 1px `--border` lines. Inner card dividers `border-dotted`.
- **Boxed column**: every section sits in `max-width:1280px`, padding-inline 16/24/32px, inside a bordered box. Sections stack with shared borders, so the page reads as one long ruled sheet.
- **Hatch spacer** between sections: 64px-tall, `border-x`, background
  `repeating-linear-gradient(45deg, transparent, transparent 2px, color-mix(in srgb, var(--border) 40%, transparent) 2px, color-mix(in srgb, var(--border) 40%, transparent) 4px)`.
- **Eyebrow label**: `font-mono 12px tracking-tight color:accent`, preceded by a 6×6 px accent square.
- **Headlines**: Geist 600, `letter-spacing:-0.025em`, `line-height:1.05`, `text-wrap:balance`. h1 36/48/60px, h2 30/36/48px. The **second clause of each heading is in the accent color** (e.g. "Read code <accent>one function at a time.</accent>").
- **Bullets / stat labels**: mono 11px muted-fg, with the 6px accent square.
- **Buttons**: primary = solid accent bg, accent-foreground text, mono 13px, height 40, square, `box-shadow: 0 0 0 1px var(--accent), 0 8px 32px -8px var(--accent-shadow)`, hover brightens the glow. Secondary = transparent, 1px border, hover bg muted.

## 5. Glow and animation

- **Pixel field** (the main glow). Hero box, top-right, `absolute; right:0; top:0; width:50%; height:100%` (2/3 × 2/3 on mobile), masked with
  `mask-image: radial-gradient(125% 105% at 100% 0%, #000 22%, transparent 72%)`.
  Inside: a grid of ~6px accent squares with 4px gaps (CSS grid or a `<canvas>`, your call; a canvas is cheaper). Each square has a random base opacity 0.08–0.3. A random subset pulses with `@keyframes wl-pixel-on {0%,100%{opacity:.22} 45%{opacity:1}}` at a random duration 2–6s and random delay. Add a soft `filter: drop-shadow(0 0 6px var(--accent-shadow))` on the container so lit pixels bloom. The field scales in from 0.85 and fades in over 900ms on load (`transform-origin: top right`).
- Same pixel field, at 70% opacity, behind the **final CTA**, masked `linear-gradient(to top, #000 0%, rgba(0,0,0,.8) 30%, transparent 72%)`, with a radial scrim `radial-gradient(58% 62% at 50% 50%, color-mix(in srgb,var(--background) 85%,transparent) 0%, color-mix(in srgb,var(--background) 58%,transparent) 45%, transparent 78%)` so the text stays readable.
- **Headline reveal**: each word in its own `overflow:hidden; display:inline-block; padding-bottom:.12em; margin-bottom:-.12em` wrapper. The inner span starts at `translateY(115%)` and slides to 0, staggered 60ms per word, 700ms, `cubic-bezier(.2,.8,.2,1)`.
- **Hero box enter**: `opacity 0, scale(.985)` to 1 over 600ms.
- **Section reveals**: eyebrow, h2 and cards go from `opacity 0, translateY(20px)` to 0 when they enter the viewport (IntersectionObserver, once).
- **Marquee**: language and editor names (Python, TypeScript, JavaScript, Bend, Rust (next), VS Code, Cursor, Windsurf, VSCodium, Claude Code, Codex, pi) in mono, list duplicated, `@keyframes wl-marquee {to{transform:translateX(-50%)}}` 60s linear infinite, edges masked `linear-gradient(90deg,#0000,#000 12% 88%,#0000)`.
- **Shimmer** on the accent word of the final CTA h2: `background: linear-gradient(90deg, accent, color-mix(accent 40%, white), accent)`, `background-size:200%`, `background-clip:text`, `@keyframes wl-shimmer {0%{background-position:150% 0} to{background-position:-150% 0}}` 4s.
- `@media (prefers-reduced-motion: reduce)`: no slide, marquee, pulse or shimmer. Everything is shown in its final state.
- Without JS, all content must still be visible. Gate the hidden start states on `html.js`.

## 6. Sections (V-NOC copy, webclaw layout)

Take the copy from `src/pages/index.astro` and `src/site.ts`. Don't invent claims.

1. **Nav**: sticky, bg/80 + `backdrop-filter: blur(6px)`, dashed bottom border. Logo "V-NOC" left. Mono 13px links: Docs, Install, GitHub. Right: theme toggle and a primary "Install" button.
2. **Hero** (boxed, pixel field): mono pill "Pre-release {VERSION}". h1 "Read code <accent>one function at a time.</accent>". Lede. Three mono bullets ("Free and open source", "Apache-2.0", "Python · TypeScript · JavaScript · Bend"). Buttons: "Install for VS Code" (primary) and "See it work". Under that, a bordered 4-column stat row (2 columns on mobile), `-m-px` grid, each cell border-t border-l. 34px tabular number + mono label with square: "4 languages", "3 editors", "1 CLI: vnoc", "Apache-2.0 license". Stats must be true.
3. Hatch spacer. **Replica**: `<HeroReplica />` inside a bordered box with a top bar: eyebrow "Live map" + a mono caption.
4. Hatch. **Why V-NOC**: centered eyebrow + h2 "Everything you need <accent>to read unfamiliar code</accent>". 3×2 grid of dotted-border cards, each with a small accent icon (outline, 1.5px stroke, inline SVG), title (Geist 500, 16px) and body (muted 14px). Cards: graph of folders → functions; show calls; notes survive renames; search by name/note/traceback; agents read the same map (`vnoc show`); one driver per language.
5. Hatch. **Before vs after**: two columns. Left "Without V-NOC" (muted, a small ✕ in muted-fg). Right "With V-NOC" (accent ✓). Five paired rows.
6. **Marquee** strip with border-y.
7. Hatch. **Install** ("One line"): eyebrow, h2 "Install it <accent>in one line</accent>.", then a terminal block: bg `--ink-bg`, border, mono 13px, `$` prompt in accent, the `INSTALL_SCRIPT` command, a copy button (mono 11px, bordered). Then the Marketplace / Open VSX links as secondary buttons.
8. Hatch. **Where it stands**: languages list and releases (`RELEASES`) in a two-column ruled table. Rows are hairline, mono version tags.
9. **Final CTA** (pixel field behind): eyebrow "Get started", h2 "Open a function. <accent shimmer>See what it calls.</accent>", lede, two buttons.
10. **Footer**: mono 12px, hairline top border, links + "Apache-2.0".

## 7. Checks

- `astro build` passes. `/lab/webclaw` renders at 375px with no horizontal scroll, and at 1440px.
- Contrast: muted-fg on background ≥ 4.5:1 in both themes. Accent text on background ≥ 4.5:1 in dark; in light use the light accent.
- `/` is byte-identical in behavior. Don't edit existing files except to add the new ones.
