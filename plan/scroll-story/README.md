# The scroll story: a file folds into a graph

Written 2026-12-13. The one animated moment of the home page (L1, the "wow" in 01 §5). It replaces scenes 1–4 of the static story
(`file`, `structure`, `focus`, `calls`); scenes 5–8 stay as they are.

**What you asked for, in order:** show the big file → as you scroll, each function turns into a node → every function is a card →
focus on one card → zoom out slowly → the call tree appears.

```
scroll-story
├── README (this file)        the idea, the decisions, the status, how to work with Sonnet
├── 01-storyboard.md          the five beats, by scroll progress: what is on screen, what moves, the captions, frames
├── 02-mechanics.md           how: one progress value, render(p), the rolling fold, the camera, cards that are reused, edges
├── 03-experiments.md         E1 – E3: the risky parts, tried alone first, with pass / fail criteria
├── 04-build-steps.md         S1 – S7: from the passing experiments to the home page
├── 05-prompts.md             the prompts to give Sonnet, one per experiment and step, copy-paste ready
└── 06-review.md              how to check a result: frames at fixed progress values, fps, Safari, phone, reduced motion
```

## The idea in one picture

```
 scroll ▼     p = 0            0.15             0.45              0.60            0.75              1.0
           ┌──────────┐    ┌──────────┐    ┌──────────────┐  ┌──────────┐   ┌──────────┐     ┌──────────────────┐
           │ 1 import │    │ ▣ agentL │    │ ▣ ▣ ▣        │  │          │   │          │     │ ▣runLoop ─▶ ▣     │
           │ 2 …      │    │ ▣ agentL │    │ ▣ ▣ ▣        │  │ ▣runLoop │   │ ▣runLoop │     │   │      ─▶ ▣     │
           │ ...code  │ →  │ 172 asyn │ →  │ ▣ ▣ ▣  tree  │→ │  code…   │ → │  code…   │  →  │   │      ─▶ ▣ ─▶ ▣│
           │ ...code  │    │ ...code  │    │ ▣ ▣ ▣        │  │          │   │       ─▶ │     │   ▼      ─▶ ▣ ─▶ ▣│
           └──────────┘    └──────────┘    └──────────────┘  └──────────┘   └──────────┘     └──────────────────┘
            B0 the file     B1 functions     B2 every function  B3 focus        B4 zoom out, the call tree
            scrolls by      fold into cards  is a card (grid)   on runLoop      (the callees are the same cards)
```

## Decisions

| # | Decision | Why |
|---|---|---|
| **A1** | **Scroll-scrubbed, on a pinned stage.** A tall section (≈ 600vh) with a sticky full-height stage; scroll position → one progress value `p` ∈ [0, 1]. The page scrolls at native speed; nothing is hijacked. Scrolling back plays it backwards. | You asked for a transformation driven by scrolling. Scrubbing is not scroll-jacking (L9 still holds): the wheel moves the page as always. |
| **A2** | **`render(p)` is a pure function.** Every element's transform and opacity is computed from `p` alone, from keyframes computed once at load. No timers, no state, no tweens. | Frame-exact review (`?p=0.42` freezes a frame), trivial reverse, no drift, testable. |
| **A3** | **The whole file is in the DOM, highlighted at build time**, split into one group per function and one per gap between functions. | Measured: 954 lines → 196 KB HTML, 11 KB gzipped, ~5,000 spans. Cheap enough; and the folding needs the real lines. |
| **A4** | **The rolling fold.** The camera reads down the file; each function folds into its card as it passes the fold line, so the file gets shorter as you go and ends as a column of 24 cards. | It is the literal picture of what V-NOC does to a file, and it keeps every function visible at the moment it changes. |
| **A5** | **Cards are reused, never respawned.** The 24 cards of B2 are the same elements that become the focus card and the callee cards of B4. | The eye follows one object (M3). It also says something true: the call tree is made of the same nodes. |
| **A6** | **Vanilla TypeScript + Astro markup, no React, no animation library** for this section. | The work is ~100 transforms per frame from a lookup; a framework adds weight and a render cycle without helping. The interactive free play (06 §7) stays React later and can reuse the data. |
| **A7** | **Transforms and opacity only** (plus `clip-path` on the folding blocks). Never animate width, height, top or left. | 60 fps on a mid laptop; the only paint-heavy property is the fold's clip, and only on the one or two blocks folding at a time. |
| **A8** | **Reduced motion and no-JS get the static scenes** already built (`src/components/replica/Scene.astro`, scenes 1–4). | They exist, they are correct, and they are what a reader without the animation needs. |
| **A9** | **Experiments first, in a lab page** (`/lab/scroll-story`, not linked, `noindex`), then into the home page. | The fold (E1) is the risk; it is tried alone before anything depends on it. |

## Status

| Part | State |
|---|---|
| Data (file, functions, calls) | ✅ real, in `src/demo/pi/` (from `vnoc`) |
| Static scenes for fallback | ✅ built |
| Frame tool (`scripts/lab/frames.mjs`) | ✅ written, see 06 |
| E1 rolling fold | ✅ passed after E1b (02 §10) |
| E2 grid → focus → call tree | ✅ passed after E2b (02 §10) |
| E3 performance and devices | ✅ passed (phones → static scenes); Safari by hand pending |
| S1 – S3 build | ✅ done (with P4b) |
| S4 – S7 build | ✅ done (review of 2026-12-13); polish list in 02 §10 "After S4–S7" |

## How to work with Sonnet

1. Give Sonnet **one prompt at a time** from `05-prompts.md`, in order. Each one is self-contained: it names the files to read, what to build, the limits, and what "done" means.
2. Each prompt ends with **"report back"**: Sonnet must reply with the frames it rendered (paths), the numbers it measured and anything it changed from the plan.
3. Bring the report (and the frames) back here for review against `06-review.md`. A step is done when its pass criteria hold, not when the code runs.
4. If an experiment fails its criteria, don't patch forward: bring the result back and we change the mechanics in `02` first.

## Next: scroll story 2

`plan/scroll-story-2/` extends this story into nine chapters (select a callee and read its code and doc, pi's tour, then every card
flies back to the side bar and the window returns to the code). This folder stays the record of what was built and tuned; story 2
builds on it.
