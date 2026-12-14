# V-NOC landing site: the plan

Written 2026-12-13, from the V-NOC repository at `64b7ba1` (0.5.2), its README, `docs/16-ui-redesign/`, `docs/26-tours/`, `webview/src/tokens.css`,
the media tool's demo projects (`tools/media/demo/`, the pi film's `tours-pi/`), and pi at v1.8.0 (`language_clone/pi`).
**Nothing here is built.** The plan goes from the general (why the site exists) to the specific (which function the demo opens first, and in what order things get built).

## The tree

Read top to bottom. Each level only depends on the levels above it.

```
the site
├── 00-goal.md                  WHY      one link instead of ten videos · who it is for · what success looks like · constraints
│
├── 01-research.md              LEARN    15+ dev-tool landing pages and what people like about them · the code-understanding
│                                        tools before us (Sourcetrail, CodeSee, Swimm, CodeTour, DeepWiki) · patterns to take, to avoid
│
├── 02-voice-and-copy.md        SAY      the voice (already in the README) · words that mark "noob" or "AI slop" · what to claim,
│                                        what never to claim · the headline, sub-head and every section's copy, drafted
│
├── 03-visual-system.md         LOOK     dark-first + light · the colours (the brand green and the product's own kind colours)
│                                        · fonts · grid · motion rules · what the page must not look like
│
├── 04-site-map.md              WHERE    the pages: / · /demo · /demos/<x> · /blog · /changelog · /install · deep links per feature
│                                        ("send one link": every scene and every tour has its own URL)
│
├── 05-home-page.md             WHAT     the home page, section by section, top to bottom, with wireframes
│
├── 06-interactive-demo.md      HOW      the mock product: a scroll story with a sticky stage, 8 scenes, what moves, what you can click,
│                                        the state model, mobile, reduced motion, free play
│
├── 07-demo-data.md             WITH     pi's agent-loop.ts (952 lines, 25 functions): the nodes, the calls, the docs, the tour pi
│                                        wrote about its own loop · how the data is produced by the real `vnoc` CLI · licences
│
├── 08-blog-and-content.md      KEEP     blog, demos gallery, changelog, RSS · the first posts · embedding a demo scene in a post
│
├── 09-tech.md                  BUILD    Astro islands, React, Motion, Shiki at build time · folders · budgets · a11y · SEO · OG images
│                                        · analytics with no cookie banner · hosting
│
├── 10-build-order.md           WHEN     8 phases (P0 – P7), each with its steps, files and "done when". P1 already gives a link to send
│
└── 11-open-questions.md        ASK      what needs your decision before or during the build
```

## The decisions, in one table

| # | Decision | Why | Where |
|---|---|---|---|
| **L1** | **The product is the hero.** No video in the hero, no illustration: an interactive replica of V-NOC, driven by scroll and clickable. | Developers trust what they can poke. A video is watched once; a replica answers *their* question ("what if I click that?"). | 06 |
| **L2** | **One codebase for every scene: pi's `packages/agent/src/agent-loop.ts`** (MIT). Python alternates (httpx, openai-agents-python) come later as extra demos. | A single story that builds (file → nodes → focus → calls → docs → tour) beats eight unrelated screenshots. Developers know what an agent loop is and want to see inside one. A real tour pi wrote about this very code already exists. | 07 |
| **L3** | **The demo's data is produced by the real `vnoc` CLI**, not typed by hand: `vnoc tree/calls/code --json` and the tour file, at a pinned commit. | The mock moves differently from the product; the data must not. It also means a new demo is a script run, not a week. | 07 §4 |
| **L4** | **Say plainly that the demo is a replica, and link to a real recording beside it.** | The moment someone suspects a mock is prettier than the product, every claim on the page loses. | 02 §5, 05 |
| **L5** | **Every scene and every tour has a URL** (`/demo#tours`, `/demos/pi-agent-loop?step=4`). | That is the "one link" the site exists for (00). | 04 |
| **L6** | **The voice is the README's voice**: short plain sentences, concrete nouns, numbers, no adjectives doing the selling. | It already reads as written by an engineer. Most landing pages lose that. | 02 |
| **L7** | **The colours are the product's.** Brand green (the icon) for "you are here" and the primary action; the canvas's kind colours (function purple, class orange, folder blue, dashed call blue) as the only other hues. No gradients, no glow. | The page teaches the product's legend while you read it. | 03 |
| **L8** | **Astro, static, one React island for the demo.** Text is HTML; the demo hydrates when it scrolls into view. | Fast first paint, real SEO, and the blog can embed a scene with one tag. | 09 |
| **L9** | **Scroll triggers states; it never hijacks scrolling.** | Scroll-jacking is the most-hated pattern on dev-tool sites (01 §3). | 06 §2 |
| **L10** | **Ship a static landing first (P1), then the demo (P2–P5).** | A link to send is useful next week; the demo is useful in a month. | 10 |

## How to use this folder

- Disagree with a decision → change it in the file that owns it and in the table above. Later files refer back by number (`L4`, `C3`, `V2`).
- Each file ends with **Checks**: things to verify before depending on them.
- `11-open-questions.md` is the only list of what is waiting on you.

## Changes after the first build (2026-12-13)

The first P1 build had no product on the page (eight empty "recording to be added" boxes) and read as headings on a blank page.
What changed, and where it overrides the files above:

| # | Change | Overrides |
|---|---|---|
| **L11** | **P1 ships static replica views, not placeholders.** Each scene is a still of the replica (`src/components/replica/`), drawn from real data. P3–P5 animate between these same states. | 10 P1.2 |
| **L12** | **The replica is always the editor's dark theme**, in both page themes. The page is cool paper (light) or graphite (dark); the dark window is the one thing that draws the eye. | 03 §2 (replica followed the page theme) |
| **L13** | **Scene labels are the product's own action words, styled as a small button** (`Show Calls`, `Focus`), not mono eyebrow labels. Mono only for code. | 03 §4 label style |
| **L14** | **The demo data is real now**: `scripts/demo-data/capture.sh` ran `vnoc` (0.4.0, TypeScript driver) on a copy of pi; output in `src/demo/pi/`. | 07 §4 (until build.mjs) |

Facts the real run corrected (07 had them from reading the source):

- `runLoop` calls **4** functions (`declareToolChanges`, `streamAssistantResponse`, `failToolCallsFromTruncatedMessage`, `executeToolCalls`), not 5: it does not call itself.
- After `vnoc doc new` adds the `ID:` line, the file has **953** lines and `runLoop` is at **173–331**. `vnoc tree` counts 24 top-level functions, 2 local ones, and 10 types (shown as classes).
- The pi tour has **9** steps, not 12. Its line numbers are from before the ID line, so `src/demo/pi.ts` shifts lines ≥ 171 by one.
- The CLI's call sites are 0-based (LSP positions): add 1 for a line number.

## Scroll story (2026-12-13)

- `scroll-story/`: the file folds into a graph (built, on the home page; every tuned decision in its `02-mechanics.md` §10).
- `scroll-story-2/`: the full circle: focus → calls → read a callee's code and doc → pi's tour → back to the code (planned).
