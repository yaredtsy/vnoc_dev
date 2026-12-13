# 09. Tech

```
tech
├── 1. stack                  what is already installed, what to add, what not to add
├── 2. how the page is made   static HTML + one island
├── 3. folders
├── 4. budgets                weight, speed, layout shift
├── 5. accessibility and SEO
├── 6. link previews (OG images)
├── 7. analytics with no cookie banner
├── 8. hosting and deploys
└── 9. testing
```

## 1. Stack

| Already in `package.json` | Add | Don't add |
|---|---|---|
| Astro 7, `@astrojs/react`, React 19, `@astrojs/sitemap` | `@astrojs/mdx` (posts), `@astrojs/rss`, `motion` (layout/FLIP animations in the island), `@fontsource/ibm-plex-sans` + `-mono`, `satori` + `@resvg/resvg-js` (OG images, build only), `vitest` (reducer tests), `@playwright/test` (a few page checks) | Tailwind (optional — plain CSS with tokens is enough for one designer; add only if you prefer it), a UI kit, React Flow, GSAP, Three.js, a CMS, a client-side highlighter, any tracking script that sets cookies |

Shiki is already inside Astro (code blocks); the demo's highlighting is done by the data pipeline (07 §4), so the browser ships none.
Mermaid is used **only at build time** (diagrams → SVG); it is never shipped to the browser.

## 2. How the page is made

- Every page is static HTML (`output: "static"`). All copy is in `.astro` files, so it's in the HTML: fast, indexable, works without JS.
- **One React island**: `<Demo client:visible data="pi-agent-loop" mode="story" />`. Modes: `story` (home), `free` (`/demo`), `scene` (blog embed), `tour` (`/demos/<x>`).
- The story's text blocks are Astro markup; they tell the island which scene is active through a tiny script (IntersectionObserver → a `CustomEvent("scene", { detail })`), so the text never waits for React.
- Before hydration the stage slot holds a static, server-rendered frame (scene 1's code, from the same data) with the same size → no layout shift.
- Theme: a 5-line inline script in `<head>` sets `data-theme` before paint (no flash). The island reads the same attribute.
- Use Astro's View Transitions / ClientRouter only if it doesn't fight the island; not needed at launch.

## 3. Folders

```
src/
├── pages/
│   ├── index.astro             the home page
│   ├── demo.astro              free play
│   ├── demos/index.astro       gallery          demos/[slug].astro   one demo
│   ├── install.astro
│   ├── blog/index.astro        blog/[...slug].astro
│   ├── changelog.astro
│   ├── rss.xml.ts
│   └── og/[...slug].png.ts     OG images at build time
├── layouts/Base.astro           head, top bar, footer, theme script
├── components/                  Astro: Hero, StoryStep, InstallCommand, Keycap, ReleaseTable, Footer, TopBar …
├── demo/                        the React island
│   ├── Demo.tsx                 entry, mode switch
│   ├── state/                   reducer.ts, presets.ts, types.ts (+ tests)
│   ├── stage/                   Frame, ActivityBar, StructureTree, Canvas, NodeCard, CallEdge, DocsPanel,
│   │                            TourStage, TourRoute, Terminal, SearchBox, ReplicaLabel
│   ├── motion.ts                durations and easings (M2), reduced-motion switch
│   ├── search.ts                the tiny query language over the prepared nodes
│   └── data/pi-agent-loop.json  generated (07), + README with versions and licences
├── content/
│   ├── config.ts                collections: blog, changelog, demos
│   ├── blog/*.mdx   changelog/*.md   demos/*.md (gallery metadata)
├── styles/tokens.css  base.css  prose.css
scripts/demo-data/build.mjs      the pipeline (07 §4)
public/fonts  public/media (real recordings, mp4 + poster)
plan/                            this folder
```

## 4. Budgets

| Measure | Budget | How |
|---|---|---|
| Home HTML + CSS | ≤ 60 KB gzipped | tokens + base, no framework CSS |
| Fonts | ≤ 4 files, ≤ 120 KB total, 2 preloaded | Latin subsets |
| JS before the story is near | 0 KB (except the theme snippet) | `client:visible` |
| Demo island JS | ≤ 120 KB gzipped (React + Motion + components) | measure with `astro build` output; drop Motion for CSS if it's over |
| Demo data | ≤ 150 KB gzipped | fetched with the island |
| LCP (mobile, 4G) | < 2.0 s | the hero is text |
| CLS | < 0.02 | static stage frame |
| Interaction | no long task > 100 ms on scene change | precomputed layouts; no layout reads in loops |
| Lighthouse | ≥ 95 on all four, mobile | checked each phase |

## 5. Accessibility and SEO

- Semantic landmarks, one `h1`, headings in order; skip link; visible focus (`--brand` ring); contrast per V3; the demo per 06 §8.
- `prefers-reduced-motion` and `prefers-color-scheme` respected; a theme toggle with an accessible name.
- SEO: per-page `<title>` and description, canonical URLs, sitemap (installed), `robots.txt`, JSON-LD `SoftwareApplication` on the home page
  (name, operating systems, `offers: price 0`, license, softwareVersion — no ratings), `BlogPosting` on posts.
- Words people search for, used naturally in the copy: *code graph*, *call graph*, *VS Code extension*, *code documentation*, *code tour*, *coding agents*.

## 6. Link previews (OG images)

The site exists to be sent as a link (L5), so previews matter as much as the page.

- One generated image per page and per scene / tour step: 1200×630, the brand glyph, the title, and for scenes a still of that scene's stage.
- Built with Satori → PNG at build time (`src/pages/og/…`). Scene stills: render the stage presets server-side (same components, static) or
  capture them once with Playwright in the data pipeline — choose the easier when P5 starts.
- Test each in Discord, Slack, X and iMessage before launch.

## 7. Analytics with no cookie banner

- **Plausible** (hosted, paid) or **Umami** (self-host / cloud free tier) or **Cloudflare Web Analytics** (free, if hosting on Cloudflare): cookieless, no consent banner needed.
- Events: `scene_view` (id), `demo_interact` (scene, action), `copy_install`, `click_install` (target), `play_recording`, `tour_step` (n), `outbound` (GitHub, Discord).
- No session recording, no fingerprinting. Say so in a one-line privacy note in the footer.

## 8. Hosting and deploys

- Static hosting: **Cloudflare Pages** (fast, free, analytics included) or Netlify / Vercel / GitHub Pages. Any works; pick one (11, Q2).
- Deploy on push to `main`; preview deploys for branches (useful for reviewing copy).
- A daily scheduled rebuild (CI cron) refreshes the GitHub star count and latest release.
- Node version from `package.json` engines; yarn (the repo uses yarn with `.yarn/`).
- Dev server per `AGENTS.md`: `astro dev --background`, `astro dev stop|status|logs`.

## 9. Testing

| What | Tool | When |
|---|---|---|
| reducer: every action, every preset reachable, reset works | Vitest | every commit |
| data: every id in presets exists in the JSON (07 §4 step 8) | Vitest | every data rebuild |
| search over the prepared nodes returns what `vnoc find` returned | Vitest, expected results saved by the pipeline | every data rebuild |
| pages render, links resolve, no console errors, anchors land | Playwright | before deploy |
| a screenshot per scene, both themes, desktop + phone | Playwright, reviewed by eye | each phase |
| copy has none of the banned words (02 §3) | a small script grepping `src/` | CI |

## Checks

- [ ] Confirm Motion's bundle size with only `motion/react` layout features; fall back to hand-written FLIP if over budget.
- [ ] Astro 7 specifics (content collections config file location, MDX integration version) against https://docs.astro.build before P0.
