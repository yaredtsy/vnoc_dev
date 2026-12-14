# 06. Build order and prompts for Sonnet

## Order

| Step | What | Depends on | Done when |
|---|---|---|---|
| **T1** | Data: the pipeline additions (01 §5), `pi.ts` exports | — | files in `src/demo/pi/`, from the real CLI; tests for the new exports |
| **E4** | Row ↔ card flights, chapters timeline, C3 + C4 (+ a C9 strip) in `/lab/circle` | T1 (tree.json with 2 docs) | E4's checks |
| **E5** | pi's page in the docs panel, scrubbed (C5 + C6) | T1 | E5's checks |
| **E6** | Diagrams: build-time SVG, open / close | T1 | E6's checks |
| **E7** | The tour: stage, route, camera, arrivals, diagrams (C7 + C8) | E4, E5, E6 | E7's checks |
| **C9** | Back: the full return and the editor (part of E7's prompt) | E7 | G19, G20 |
| **E8** | Length and feel: you scroll it | all above | your decision recorded in 02 |
| **T2** | Static scenes for the new chapters (04 §9) | E8 | reduced motion / no JS / phone show 8 scenes |
| **T3** | Home page: replace story 1 with the circle; anchors; the chapter rail; a11y (headings, skip link, one heading set) | T2 | anchors land in holds; a11y dump |
| **T4** | Clean-up: Lighthouse, budgets (04 §10), word check, plan status | T3 | Lighthouse ≥ 95 mobile, CLS ≤ 0.02 desktop |

The home page keeps scroll story 1 until T3. All new code goes in `src/components/circle/`, importing the fold's pure modules.

Every prompt below ends the same way. Keep this paragraph in each:

> Open every image you cite after your last code edit, and list them; re-render anything older. Run `yarn vitest run`, `astro check`
> and `astro build` at the end and give their last lines. Report back: each check pass / fail with evidence (frames, numbers), any
> proposed change to `plan/scroll-story-2/04-mechanics.md` (don't edit the plan), files changed. Do not commit.

---

## P-T1 · Data for the circle

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, read plan/scroll-story-2/README.md and 01-chain-and-data.md (all of it).
Task: step T1, the data the new chapters need, produced by the real vnoc CLI like the rest of src/demo/pi/.

1. Extend scripts/demo-data/capture.sh as 01 §5 says: attach pi's HTML page to executeToolCalls with
   `vnoc doc new packages/agent/src/agent-loop.ts::executeToolCalls --title "Sequential or parallel" --html` and write the page
   (../vnoc-html-film/tools/media/demo/pages-pi/p2-execute-tool-calls.html) under the frontmatter vnoc writes; re-run vnoc tree;
   add vnoc calls for runAgentLoop and executeToolCallsSequential. Run it (pi checkout: ../language_clone/pi at v1.8.0; tour:
   src/demo/pi/tour.jsonl or the film's copy). Check `vnoc --version` first and say which version you used.
2. Write scripts/demo-data/diagrams.mjs: read the Mermaid blocks of steps s4.b1, s6.b1, s7.b1, s8.b1 from tour.jsonl and render
   each to SVG with V-NOC's own Mermaid setup (../vnoc/webview/src/tour/text.ts: mermaidTheme, drawDiagram, uniqueIds; strict
   security; the dark theme), in Playwright (scripts/lab/frames.mjs shows how this repo gets Playwright). Mermaid may be used by the
   script (a dev dependency is fine) but must NOT ship to the page. Output: src/demo/pi/diagrams/<step>.svg.
3. Extend src/demo/pi.ts: docExecute { title, html }, tourStops (the six rows of 01 §3: stop id, node, shifted lines, from-line,
   step id, title, text without the Mermaid block, diagram id or null), diagram(id), and the two new call lists.
4. Check 01 §5's "Check": the tour's from-lines 133, 252, 280, 532, 570 against the vnoc calls call sites (0-based + 1). Report
   every mismatch.
5. Unit tests for the new exports (lines shifted, Mermaid removed from text, six stops in order, every diagram id has a file).

[the closing paragraph]
```

---

## P-E4 · Flights: the side bar and the canvas are one

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, scroll story 1 is built (src/components/fold/, on the home page). Read
plan/scroll-story/02-mechanics.md §10 (what was tuned), then plan/scroll-story-2/: README, 02-storyboard (C1–C4, C9), 03-choreography
(§1, §2, §7, §8), 04-mechanics (§1–§4, §8), 05-experiments (E4).

First, a regression check: T1 changed the demo file (954 lines, a second ID: line at 518), and scroll story 1 on the home page
reads it. Render /lab/fold at the eight F values into out/t1-fold and compare with out/s1 (pixel diff, threshold 8). Expect small
differences only (the 954 count, line numbers from 518 on, the fold schedule shifted by one line). Open every frame that differs
and report what changed; if a fold frame or a card looks wrong (not just renumbered), stop and report before going on.

Task: experiment E4 on a new lab page src/pages/lab/circle.astro (noindex, out of the sitemap like /lab/fold), with the new code in
src/components/circle/ importing the fold's pure modules (do not change src/components/fold/ or the home page).
1. The chapter timeline of 04 §1: chapters in vh, chapterAt(p), C1–C2 mapped onto the existing tuned B0–B2 (C1 is 270vh = old B0–B1,
   so in C1 the new p is old p × 600 / 1450; C2 maps old 0.45–0.56 onto its 80vh plus a hold). Frames must equal /lab/fold's at the
   mapped p: pixel compare new p 0, 0.066, 0.182 and G3 against /lab/fold at 0, 0.16, 0.44 and 0.56.
2. The side bar rows positioned by render(p), roles tree / focused / calls (04 §4).
3. C3 exactly as 03 §1: row selected, other rows leave and close up, runLoop row rises; card grows and moves left with the camera;
   the beat; then the code opens.
4. The fly layer (04 §3) and C4 as 03 §2: child rows appear, six flights on arcs with the row → card morph, edges drawing on landing,
   then the side bar leaves and the camera fits.
5. A test strip of C9's flights home for the same six cards (03 §7, flights only; the rest of C9 comes later). Put it at the end of
   the lab timeline for now.
6. ?p=, ?debug (show the chapter name and local t) keep working.

Verify:
- node scripts/lab/frames.mjs --path /lab/circle --p <G1,G2,G3,G4,G5,G6,G7 from 02 §3> --out out/e4
- a 30-frame strip of C3 and a 40-frame strip of C4 (out/e4-c3, out/e4-c4), and 20 frames of the C9 strip (out/e4-c9)
- E4 checks 1–6 (05), with the numbers asked there.

[the closing paragraph]
```

---

## P-E5 · pi's page in the docs panel

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, read plan/scroll-story-2/: README, 01-chain-and-data (§1, §2), 02-storyboard
(C5, C6), 03-choreography (§3, §4), 04-mechanics (§2, §7), 05-experiments (E5). Read pi's page:
../vnoc-html-film/tools/media/demo/pages-pi/p2-execute-tool-calls.html (all of it, including its script).

Task: experiment E5 on /lab/circle (src/components/circle/). If E4 is not merged yet, build E5 on its own lab page
/lab/circle-docs starting from the C4 end state (the call tree), so the two can be reviewed separately.
1. C5 (03 §3): runLoop closes; one ring element travels along the edge to executeToolCalls; the camera pans; executeToolCalls opens
   (16 lines, 532 and 534 lit, footer ▾ 2 calls · 1 doc).
2. The docs panel and the camera frame (04 §2): the panel slides in, the frame shrinks, the open card stays in view.
3. pi's page in a shadow root (04 §7): its own styles, its script NOT run, --vnoc-* set to the replica's dark values; the port of
   draw(at) (bars by scaleX, transform-box fill-box) and words(k); the clock driven by p as 03 §4; the panel scroll; the first
   <details> opening; the file chip at the foot.

Verify:
- frames G8, G9, G10, G11, G12 (out/e5); a 40-frame strip of C6 (out/e5-c6)
- E5 checks 1–6 (05). For check 2, render pi's page alone in Playwright, call its own draw(at) for at = 0, 4, 8, 12, 16, and compare
  the figure with yours.

[the closing paragraph]
```

---

## P-E6 · Diagrams, small and large

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, read plan/scroll-story-2/01-chain-and-data (§4), 03-choreography (§6, the
large diagram), 04-mechanics (§6), 05-experiments (E6). The SVGs come from T1 (src/demo/pi/diagrams/).

Task: experiment E6 on a small lab page /lab/diagrams: a dummy stage (230 tall, the text pane on the right) with each of the four
diagrams small, and the open / close flight to V-NOC's overlay for s4.b1 and s7.b1, driven by ?p= (0 → 1 = open, hold, close).
Compare against V-NOC's own rendering: find how ../vnoc renders a tour step's Mermaid (webview/src/tour/), and render the same block
there (a test harness, a storybook, the media tool's tour film frames in ../vnoc-pi-film or ../vnoc-tour-film, whichever exists);
say what you compared against.

Verify: E6 checks 1–5 (05), frames out/e6 (each diagram small; s4.b1 and s7.b1 at open t = 0, 0.12, 0.25, 0.5, 0.88, 1).

[the closing paragraph]
```

---

## P-E7 · The tour, and the way back

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, E4–E6 passed review. Read plan/scroll-story-2/: 02-storyboard (C7–C9),
03-choreography (§5–§8), 04-mechanics (§2, §5, §6, §8), 05-experiments (E7).

Task: experiment E7 and chapter C9 on /lab/circle, joining E4, E5 and E6 into one timeline C1–C9.
1. C7 (03 §5): docs panel out, pull back, the stage pushes up with the cover, the route side bar, two flights from route rows, the
   non-stop cards dim, green route segments draw.
2. C8 (03 §6): six stops; the ring on the route; the camera slides and centres each stop in the canvas frame (zoom in on stop 1);
   the stage's code pane and text per step; the two large diagrams open and close.
3. C9 (03 §7): the stage leaves; route → tree; nine flights home in the given order; edges and route retract; the editor returns at
   line 1 with the tree kept.
4. The chapter rail in the caption column (02 §1), and the captions of C5–C9.

Verify:
- frames G1–G20 (out/e7; all twenty, full size, opened); strips: C7 30 frames, C8 60 frames, C9 40 frames
- E7 checks 1–6 (05); worst frame and render(p) worst over a full scroll (trace); round trip 1 → 0 → 1 at G20 (pixel diff)
- for E8: the time of a scripted scroll at 1 screen / 2 s, each chapter's share, and a 60-frame contact sheet of the whole run.

[the closing paragraph]
```

---

## P-T2 · Static scenes for the new chapters

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, the circle passed E4–E8. Read plan/scroll-story-2/04-mechanics §9.
Task: step T2. Extend the static scenes (src/components/replica/Scene.astro) with read, docs (changed), tours (changed) and back,
each a still of the replica at its chapter's settled frame, rendered from the same layout functions as the animation. Wire them into
the circle's fallback (reduced motion, no JS, phones ≤ 767 px). pi's page in the static docs scene shows the diagram at its end
state (at = 16), without its script.

Verify: screenshots with reduced motion, with JS disabled, and at 390 × 844: all eight scenes, nothing clipped; the a11y tree with
the animation off lists eight headings in order.

[the closing paragraph]
```

---

## P-T3 · On the home page

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, read plan/scroll-story-2/02-storyboard §1 and 06 (T3), and
plan/scroll-story/02-mechanics.md §10 "After S1–S3" and "After S4–S7" (the page-level decisions that still hold).
Task: step T3. Replace the fold section on the home page with the circle (static scenes 5 docs and 6 tours are now part of it;
7 agents and 8 search stay after it). Anchors #structure, #focus, #calls, #docs, #tours, #back land in their chapters' holds;
the chapter rail scrolls to them; the skip link jumps past the section; captions are headings, one heading set exposed at a time;
the joins keep --story-gap.

Verify: anchors at 1440 × 900 (screenshots, the p they land on) and 390 × 844 (static scenes); the a11y dump with the animation on
and off; frames of the home page at G1–G20 equal the lab's (pixel compare of the window area).

[the closing paragraph]
```

---

## P-T4 · Clean-up and numbers

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, the circle is on the home page. Read plan/scroll-story-2/04-mechanics §10.
Task: step T4. Lighthouse mobile and desktop on the built site; the budgets of 04 §10 measured (worst frame, render(p), elements
animated per frame, page weight added); node scripts/check-words.mjs; keep /lab pages noindex and out of the sitemap; remove dead
code from src/components/fold/ that the circle replaced (keep what it imports).

Verify: a table of every budget with its number and pass / fail; Lighthouse scores and CLS.

[the closing paragraph]
```
