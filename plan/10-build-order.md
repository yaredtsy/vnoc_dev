# 10. Build order: eight phases

```
build
├── P0  foundations           decisions, tokens, fonts, layout, deploy pipeline              → a blank styled site online
├── P1  static landing        hero, copy, install, status, real GIF in place of the demo     → THE LINK TO SEND (ship)
├── P2  demo data             the pipeline: pi → vnoc CLI → JSON                            → data + tests
├── P3  demo engine           frame, canvas, cards, reducer; scenes file · structure · focus · calls
├── P4  the rest of the scenes   docs · tours · agents · search
├── P5  the story             scroll wiring, /demo, /demos/pi-agent-loop, deep links, phones, reduced motion   → (ship)
├── P6  content               blog, changelog, demos gallery, RSS, OG images, post 1 and 2   → (ship)
└── P7  polish and launch     performance, a11y, copy review, analytics, launch posts        → LAUNCH
```

Each phase ends with something deployed. Each step is small enough for one commit (or one agent task) and says what "done" means.

## P0 — Foundations

| Step | Do | Done when |
|---|---|---|
| P0.1 | Answer the open questions that block design: Q1 domain, Q3 headline, Q4 "I"/"we", Q5 fonts (11) | answers written in 11 |
| P0.2 | `src/styles/tokens.css` (03 §3, both themes), `base.css` (reset, type scale 03 §4, focus ring) | a test page shows every token in both themes |
| P0.3 | Self-hosted fonts, preload, subset | 4 files, no FOUT longer than swap |
| P0.4 | `layouts/Base.astro`: head, theme script (no flash), top bar, footer, skip link | toggle works, no flash on reload |
| P0.5 | Components: Button, Badge, Keycap, InstallCommand (copy), CodeBlock, Section | a `/_kit` page (not in sitemap) shows them all |
| P0.6 | Hosting + deploy on push + preview deploys; `robots.txt`, sitemap | URL online |
| P0.7 | The banned-words check script in CI (09 §9) | CI fails on "seamless" |

## P1 — Static landing (ship)

| Step | Do | Done when |
|---|---|---|
| P1.1 | Hero (05 §2) with copy from 02 §4 | reads well on phone and desktop, both themes |
| P1.2 | The story as **static** blocks: 8 scenes' text; the stage slot shows the **real** `calls.gif` / `docs.gif` (as MP4, muted, controls, no autoplay) or stills | every scene has an anchor (`#calls`) |
| P1.3 | Install (05 §5) + `/install` page from the README | the script line copies; every link resolves |
| P1.4 | Languages, status/roadmap, who builds it (05 §6–8) | numbers and dates match the README |
| P1.5 | SEO basics, a static OG image, 404 | preview looks right in Discord |
| P1.6 | Run the copy review (02 §6) | zero banned words, every command real |

**After P1 you can stop sending videos:** the link has everything, with real footage.

## P2 — Demo data

| Step | Do | Done when |
|---|---|---|
| P2.1 | Decide the pi tree (07 Checks); `scripts/demo-data/build.mjs` step 1 (prepare a temp clone + `.vnoc/`) | temp repo where `vnoc status` works |
| P2.2 | Steps 2–3: collect nodes, calls, code, docs, terminal outputs, tour; diagrams → SVG | raw outputs saved |
| P2.3 | Step 4: rename + move, before/after | both states captured |
| P2.4 | Step 5: Shiki tokens for both files, both themes | token lines in JSON |
| P2.5 | Step 6: layouts per scene | positions in JSON, viewed in a debug page |
| P2.6 | Step 7–8: write JSON + README + data tests | `vitest` green; JSON ≤ 150 KB gz |

## P3 — Demo engine + first four scenes

| Step | Do | Done when |
|---|---|---|
| P3.1 | `state/` types, reducer, presets, tests (06 §5) | every action tested |
| P3.2 | `Frame`, `ActivityBar`, `StructureTree` | tree from data, keyboard works |
| P3.3 | `Canvas` (camera transform, dot grid), `NodeCard` (anatomy as the real card), `CallEdge` (SVG dashed) | static presets render correctly |
| P3.4 | Scene `file` (code view, auto-scroll, counter) | matches 06 §4 |
| P3.5 | Scene `structure` with the FLIP split (Motion) | smooth at 60 fps on a mid laptop; reduced motion = fade |
| P3.6 | Scene `focus` (crumbs, step out) | |
| P3.7 | Scene `calls` (▸ open, Explore, camera follows, call-site line lit) | can reach depth 3 as in 07 §2 |
| P3.8 | A debug page `/_demo` with buttons for every scene | used for review against the real extension (06 Checks) |

## P4 — The rest of the scenes

| Step | Do | Done when |
|---|---|---|
| P4.1 | `DocsPanel` (rendered / file toggle), scene `docs` with the 3 beats, Undo | rename + move play and replay |
| P4.2 | `TourRoute`, `TourStage`, tour map with the green route, cover, all 12 steps, diagrams | Prev/Next, keys, ring, camera |
| P4.3 | `Terminal` with typing, Skip, the agent list; scene `agents` | outputs are verbatim from the pipeline |
| P4.4 | `SearchBox` + `search.ts`; scene `search` | results equal saved `vnoc find` results |
| P4.5 | Review every scene side by side with the real extension; fix words and anatomy | written list of differences, all closed or accepted |

## P5 — The story (ship)

| Step | Do | Done when |
|---|---|---|
| P5.1 | Scroll wiring (IntersectionObserver → scene events), sticky stage, static pre-hydration frame | no CLS; back-scroll works |
| P5.2 | Deep links: `/#scene`, `?scene=`, `?step=`, copy-link buttons, URL follows state in free play | every link in 04 §2 opens the right state |
| P5.3 | `/demo` (free play, menu, banner) and `/demos/pi-agent-loop` (tour mode, licence notice) | |
| P5.4 | Phone layout (per-scene stages, tabs), tablet decision | usable on a small phone |
| P5.5 | Reduced motion pass, keyboard pass, screen reader pass (VoiceOver) | 06 §8 holds |
| P5.6 | The "this is a replica" section + recording dialog (05 §4) | |
| P5.7 | Replace the P1 GIFs in the story with the island | Lighthouse ≥ 95 mobile still |

## P6 — Content (ship)

| Step | Do | Done when |
|---|---|---|
| P6.1 | `@astrojs/mdx`, collections (blog, changelog, demos), `prose.css` | |
| P6.2 | Blog index + post page + `DemoScene`, `TourPlayer`, `Recording`, `Terminal`, `Note` components | a test post embeds a scene |
| P6.3 | Changelog page (+ entries back to 0.1), RSS | feed validates |
| P6.4 | `/demos` gallery | |
| P6.5 | OG images: per page, per scene, per tour step | tested in Discord, Slack, X |
| P6.6 | Write post 1 (Introducing V-NOC) and post 2 (pi's tour by pi) | copy review passed |

## P7 — Polish and launch

| Step | Do | Done when |
|---|---|---|
| P7.1 | Budgets (09 §4) measured and met | numbers written in 09 |
| P7.2 | Analytics events (09 §7) | events visible in the dashboard |
| P7.3 | Cross-browser: Safari, Firefox, Chrome; iOS Safari, Android Chrome | no broken scene |
| P7.4 | Final copy review with fresh eyes (or a friend who has never seen V-NOC: can they say what it does after 30 s?) | yes |
| P7.5 | Link the site from the README, the Marketplace listing, Open VSX, GitHub "website", Discord | |
| P7.6 | Launch (08 §4): Show HN, Reddit, agent communities, X/Bluesky clip | |

## Order of risk

The riskiest part is the scene 2 split animation and the tour stage looking as good as the product: build P3.5 and P4.2 early in their phases and
show them to someone before polishing the rest. If time is short, cut in this order: search scene → agents typing (show static output) →
rename/move beat (keep the note) → phone-specific stages (fall back to stills with a "best on desktop" line).
