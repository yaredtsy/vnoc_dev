# Scroll story 2: the full circle

Written 2026-12-13, after the first scroll story (`plan/scroll-story/`) was built and reviewed. It extends that story from four beats
to nine chapters: the same file, the same cards, one continuous camera, and it ends where it began.

**What you asked for, in order:**
1. **Focus** selects `runLoop` in the side bar (no fade-and-replace): the other rows leave and `runLoop` rises to the top. On the canvas
   the card grows and moves to the side, *then* opens its code, with a short delay after the zoom.
2. **Show Calls**: the callees don't appear from nowhere: they **lift off their rows in the side bar** and fly to the call tree.
3. **Select and read**: the selection slides to one callee, its card opens (the slice of code), then its **doc** opens: a page with
   sections and a diagram that catches the eye.
4. **Tour**: the code and doc close, the camera pulls back to show more nodes, the tour **stage pushes up from the bottom**, and the
   tour plays: the camera zooms into the first stop, then slides stop to stop; the explanation appears in the stage; at some stops a
   **Mermaid diagram opens large and closes**.
5. **Back**: the camera pulls back, every card **flies back into its row** in the side bar, the tree fills, and the window **returns to
   the code**: the end matches the start.
6. **Continuity**: no jumps. The callee we read is a node of the call tree, and the tour runs through it, so every chapter starts from
   what the last one left on screen. The content is real: pi's own doc page, pi's own tour, V-NOC's own diagrams.

```
scroll-story-2
├── README (this file)          the idea, the chain of nodes, the decisions, the status
├── 01-chain-and-data.md        WHICH nodes, doc, tour stops and diagrams, and why · what the data pipeline must add
├── 02-storyboard.md            the nine chapters by scroll length and p · captions · frames G1–G20
├── 03-choreography.md          every motion, chapter by chapter: who moves, from where, to where, in what order
├── 04-mechanics.md             what the engine needs: chapters, the fly layer, the side bar as an actor, the doc page, the stage,
│                               diagrams, the return · performance · fallbacks
├── 05-experiments.md           E4 – E8: the new risks, tried alone in the lab first, with pass criteria
├── 06-build-and-prompts.md     T1 – T8 build steps, and the prompts for Sonnet, one per step
├── 07-open-questions.md        what needs your decision
└── 08-backdrop.md              the website background: rails, joins, signals, glow (E9, T5)
```

## The chain, in one picture

Every node below is on screen when the next chapter needs it. Nothing is introduced from outside the picture.

```
 C3 focus      C4 calls                       C5 read        C6 doc               C7–C8 tour (pi's tour, stops s3–s8)        C9 back
 ─────────     ─────────────────────────      ────────────   ──────────────────   ───────────────────────────────────────    ───────
 runLoop  ──▶  runLoop ─▶ declareToolChanges   ring slides    executeToolCalls     runAgentLoop ─▶ runLoop ─▶ streamAssistant  every card
 (row rises,           ─▶ streamAssistant…     to             + doc "Sequential    ─▶ executeToolCalls ─▶ …Sequential          flies to its
  card opens)          ─▶ failToolCalls…       executeTool-   or parallel"          ─▶ executePreparedToolCall                 row; the
                       ─▶ executeToolCalls ─▶  Calls; its     (pi's HTML page,     (2 new cards lift off the side bar)         window goes
                            …Sequential        16 lines open  diagram scrubbed     diagrams open at runLoop and                back to the
                            …Parallel                         by scroll)           …Sequential                                 code
```

## Decisions

| # | Decision | Why |
|---|---|---|
| **K1** | **`executeToolCalls` is the node we read** (code + doc), and the tour's stops s3–s8 are the tour we play. | It is in the call tree (column 2), it is short (16 lines: "read only the slice you need" is true on screen), pi already wrote an HTML doc for it with a diagram, and pi's tour passes through it (stop s6). One node ties C4, C5, C6 and C8 together. (01 §1) |
| **K2** | **The doc is pi's real HTML page `Sequential or parallel`**, from the HTML docs film, attached with `vnoc doc new … --html`. Its diagram's clock (0 → 16) is driven by scroll. | It is a real V-NOC 0.5.1 doc (HTML docs, "a doc can be a page with diagrams"), it is about this exact function, and its diagram is already a pure function of a clock. Scrubbing it is the "fancy" moment, and it's true. (01 §2) |
| **K3** | **The tour plays 6 stops, all in `agent-loop.ts`** (s3 `runAgentLoop` … s8 `executePreparedToolCall`), one step each. Stops s1, s2 (in `agent.ts`) are named on the cover only. | 6 nodes, as you asked; staying in one file keeps the camera continuous; 4 of the 6 are already on the canvas. (01 §3) |
| **K4** | **Two diagrams open large**: `Route the response` (s4, `runLoop`) and `Process each call` (s7, `executeToolCallsSequential`). The others stay small in the stage. | Two is enough to show the feature; more slows the tour. These two explain the two functions the reader has already seen opened. (01 §4) |
| **K5** | **Mermaid is rendered at build time to SVG**, with V-NOC's own diagram theme. No Mermaid library on the page. | The library is ~600 KB; the diagrams never change. (04 §6) |
| **K6** | **The side bar is an actor.** Its rows and the canvas cards are one object in two looks: a row lifts off and becomes a card (C4, C8), a card lands and becomes a row (C9). | You asked for nodes to come *from* the side bar and go *back* to it. It is also true: they are the same nodes. (03, 04 §3) |
| **K7** | **The side bar changes role with the product's own panels**: structure tree (C2) → focused tree (C3) → hidden while the call tree needs the room (end of C4–C6) → tour route (C7–C8) → structure tree again, filling (C9). | Each is a real V-NOC side bar state; none is invented for the page. |
| **K8** | **The end frame is the start frame plus the map**: the editor on `agent-loop.ts` at line 1, as in F1, with the structure tree in the side bar. | "Full circle" without pretending nothing happened: same file, now with a map. (07 Q1) |
| **K9** | **One pinned stage, about 1450vh, with a chapter rail and anchors.** A skip link before it; each chapter has its own anchor (`#structure`, `#focus`, `#calls`, `#docs`, `#tours`). | Continuity needs one camera. The rail and anchors keep a long scrub navigable. E8 tests whether the length is right. (02 §1) |
| **K10** | **Everything from scroll story 1 stands** unless a file here overrides it: `render(p)` pure, transforms / opacity / clip-path only, reused cards, the fold, captions as headings, phones and reduced motion get static scenes. | It works and it's tested. |

## Status

| Part | State |
|---|---|
| Scroll story 1 (C1–C2, most of C3–C4) | ✅ built, on the home page |
| Data for C5–C8: doc page, tour, diagrams, extra calls | ✅ T1 done (vnoc 0.5.2; file now 954 lines, two `ID:` lines) |
| E4 row ↔ card flight | ✅ passed after E4b (04 §11) |
| E5 the doc page in the replica, scrubbed | ✅ passed (2 carry-overs into E7, 04 §12) |
| E6 diagrams: build-time SVG, open and close | ✅ passed (04 §12) |
| E7 tour camera and stage | ✅ passed after E7b (04 §13, §14; perf criterion changed to p99) |
| E8 length and feel (by hand) | ✅ length kept; C1 → C2 jump fixed in E8a (04 §16) |
| T2 – T4 build | ✅ T2, T3, T4 (04 §17 – §21): **scroll story 2 is on the home page** |
| Left by hand | Safari scroll of the home page; commit |
| F1 top bar: real logo, compact Install | ✅ F1 and F1b (one mark: top bar, favicon, replica activity bar, touch icon on #121417) |
| Carry into T5 | home vs /lab/circle now differs in every G frame (14 – 904 px), also with the old icon: trace it (likely a page offset since F1 or E9), make it 0 again |
| E9 website backdrop (08) | ✅ visible after E9b (08 §7); ▶ 06 §P-E9c adds level d, the neon grid (08 §8); then you compare c / d, tune, pick; then T5 |

## How to work with Sonnet

Same as scroll story 1: one prompt at a time from `06-build-and-prompts.md`; each ends with "report back"; bring the report here; a
step is done when its pass criteria hold in frames I have opened, not when the code runs. A failed experiment changes `04` before
anything is patched forward.
