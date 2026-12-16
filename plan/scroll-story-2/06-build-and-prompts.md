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

## P-E4b · E4 fixes (after review)

```
Continue E4 in /Users/yared/Documents/Programing/rust/vnoc-landing (src/components/circle/, /lab/circle). Your E4 report was reviewed
against the frames. Read plan/scroll-story-2/04-mechanics.md §11 "After E4" (accepted proposals and the review's decisions) and the
updated G5 / G6 rows in 02-storyboard.md §3. Then:

1. C3 ends zoomed in: camera zoom ≈ 1.15 at C3's end, runLoop open in the left third of the canvas frame. Measure runLoop's code
   size on screen at G5 at 1440 × 900 (target ≥ 10.5 px) and report it with the card's on-screen width.
2. C4 zooms out first (t 0.00 – 0.14, while the child rows appear), then the flights start on a still camera; the side bar leaves
   and the camera fits at the end, as now. Re-time if needed and report the new flight windows.
3. Flights arc above the open card and never overlap any visible card: control point ≥ 40 design px above the card's top; the morph
   to the card face is complete by 0.45 of the flight. Add the check to scripts/lab/e4check.mjs: for every flight in C4 and the C9
   strip, 200 samples, the flying box never intersects a visible card's box (report the minimum clearance in px).
4. Keep everything that passed (C1 – C2 equality, handover ≤ 2 px, round trip, performance).

Verify:
- frames G4, G5, G6 (p 0.3647) and G7 into out/e4b; strips out/e4b-c3 (30 frames) and out/e4b-c4 (40 frames)
- E4 checks 1 – 6 again on the final code, plus the clearance check above.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each change pass / fail with evidence (numbers for 1 and 3),
any proposed change to plan/scroll-story-2/04-mechanics.md (don't edit the plan), files changed. Do not commit.
```

---

## P-E5 · pi's page in the docs panel

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, read plan/scroll-story-2/: README, 01-chain-and-data (§1, §2), 02-storyboard
(C5, C6), 03-choreography (§3, §4), 04-mechanics (§2, §7), 05-experiments (E5). Read pi's page:
../vnoc-html-film/tools/media/demo/pages-pi/p2-execute-tool-calls.html (all of it, including its script).

Task: experiment E5 on /lab/circle (src/components/circle/), after C4 (E4 passed: read 04-mechanics §11 and "After E4b"). C5's
ring and flights follow the same rules (no motion over a visible card; transforms only).
1. C5 (03 §3): runLoop closes; one ring element travels along the edge to executeToolCalls; the camera pans; executeToolCalls opens
   (16 lines, 532 and 534 lit, footer ▾ 2 calls · 1 doc).
2. The docs panel and the camera frame (04 §2): the panel slides in, the frame shrinks, the open card stays in view.
3. The `1 doc` chip on executeToolCalls' card footer (04 §11; tree.json has the count).
4. pi's page in a shadow root (04 §7): its own styles, its script NOT run, --vnoc-* set to the replica's dark values; the port of
   draw(at) (bars by scaleX, transform-box fill-box) and words(k); the clock driven by p as 03 §4; the panel scroll; the first
   <details> opening; the file chip at the foot.

Verify:
- frames G8, G9, G10, G11, G12 (out/e5); a 40-frame strip of C6 (out/e5-c6)
- E5 checks 1–6 (05). For check 2, render pi's page alone in Playwright and get its own picture at at = 0, 4, 8, 12, 16 (draw is inside
  an IIFE: step it with its own Back / Next buttons, or inject a hook in a scratch copy, never in the shipped page), and compare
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
In /Users/yared/Documents/Programing/rust/vnoc-landing, E4–E6 passed review. Read plan/scroll-story-2/: 02-storyboard (C5–C9),
03-choreography (§5–§8), 04-mechanics (§2, §5, §6, §8, §11, §12), 05-experiments (E7).

Task: experiment E7 and chapter C9 on /lab/circle, joining E4, E5 and E6 into one timeline C1–C9.
0. First, the two carry-overs from E5 (04 §12): pi's page uses the UI sans for --vnoc-font and the mono only for --vnoc-mono; the
   status line stays in view while the clock plays (sticky at the panel top if needed), empty at clock 0. Re-render G10 and G11.
   Then bring E6's diagram code (src/components/diagrams/) into the circle's stage; keep /lab/diagrams working.
1. C7 (03 §5): docs panel out, pull back, the stage pushes up with the cover, the route side bar, two flights from route rows, the
   non-stop cards dim, green route segments draw.
2. C8 (03 §6): six stops; the ring on the route; the camera slides and centres each stop in the canvas frame (zoom in on stop 1);
   the stage's code pane and text per step; the two large diagrams open and close.
3. C9 (03 §7): the stage leaves; route → tree; nine flights home in the given order; edges and route retract; the editor returns at
   line 1 with the tree kept.
4. The chapter rail in the caption column (02 §1), and the captions of C5–C9.

Verify:
- frames G1–G20 (out/e7; all twenty, full size, opened); strips: C7 30 frames, C8 60 frames, C9 40 frames
- the clearance check of e4check.mjs over every flight in C4, C7 and C9 (≥ 12 px from any visible card)
- E7 checks 1–6 (05); worst frame and render(p) worst over a full scroll (trace); round trip 1 → 0 → 1 at G20 (pixel diff)
- for E8: the time of a scripted scroll at 1 screen / 2 s, each chapter's share, and a 60-frame contact sheet of the whole run.

[the closing paragraph]
```

---

## P-E7b · E7 fixes (after review)

```
Continue on /lab/circle in /Users/yared/Documents/Programing/rust/vnoc-landing. Your E7 report was reviewed against the frames.
Read plan/scroll-story-2/04-mechanics.md §13 "After E7" (accepted proposals and the three fixes). Then:

1. The 417 ms frame at the first large-diagram open: warm the diagrams at load as §13 says; measure 3 cold page loads, each a full
   scroll (worst frame each). If any is still > 20 ms, switch the build-time render to htmlLabels: false (scripts/demo-data/
   diagrams.mjs), re-render the four SVGs, and show s4.b1 open next to V-NOC's own (out/e6/vnoc-s4.b1-large.png) so the change in
   look can be judged.
2. C6 layout: contain the status overlay (fixed size, contain: strict or layout paint size). Report Layout events per frame during
   the clock (max ms each; target ≤ 1).
3. render(p) worst 3.2 ms: find where (per chapter worst), fix or explain. Target ≤ 2 ms.
4. Apply the accepted frame values (G7 0.42, G9 0.495, G15 0.755, G16 0.815, G17 0.870) wherever scripts use them.

Verify:
- the trace numbers above (3 cold runs); frames G15 and G17 (out/e7b), opened; if htmlLabels changed, also G15 next to V-NOC's.
- the full checks still pass: e7check, clearance, round trip at G20, C1–C2 equality.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each fix pass / fail with numbers, any proposed change to
plan/scroll-story-2/04-mechanics.md (don't edit the plan), files changed. Do not commit.
```

---

## P-E8a · The column lands where the grid starts (after E8)

```
Continue on /lab/circle in /Users/yared/Documents/Programing/rust/vnoc-landing. E8 (scrolled by hand) passed except one thing:
at the start of C2 the column of 24 slides ≈ 150 px left (p 0.190 → 0.218) before the grid spreads, which reads as a correction.
Read plan/scroll-story-2/03-choreography.md §0b and 04-mechanics.md §15. Then:

0. Re-run scripts/lab/e4check.mjs on the current code first (it last ran before E7b's final edit) and give its numbers.
1. Move the B1 → B2 camera change into C1's tail (03 §0b): the column ends C1, at its hold, at the screen x of grid column 1 as
   C2 starts spreading. Anchor C2's zoom on the column's left edge so grid column 1 keeps its screen x through C2.
2. Do it in the shared code so scroll story 1 (/lab/fold and the home page) gets the same fix; C1–C2 equality between /lab/fold
   and /lab/circle must still hold.

Verify:
- the screen x of three cards (one per grid column, e.g. the first card of each) at every 0.002 of p from 0.150 to 0.241, on
  /lab/circle, as a table: grid column 1 never moves left in C2 (± 1 px), and no card moves left in C2; in C1 the x changes only
  inside the fold's tail, smoothly (no step > 8 px between samples).
- a 20-frame strip from p 0.15 to 0.24 (out/e8a/strip), and frames G2 and G3 (out/e8a), opened.
- C1–C2 equality /lab/fold vs /lab/circle; e7check; round trip at G20; the home page's F3 and F4 frames, opened.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: the x table, pass / fail per check, any proposed change to the
plan (don't edit the plan), files changed. Do not commit.
```

---

## P-T2 · Static scenes for the new chapters

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, the circle passed E4–E8 (E8a fixed the C1 → C2 hand-off). Read
plan/scroll-story-2/04-mechanics.md §9 and §16, and 02-storyboard.md §2 (each chapter's settled frame and caption).

Task: step T2, the static scenes for reduced motion, no JS and phones (≤ 767 px).
1. Extend src/components/replica/Scene.astro to eight scenes in this order: file, structure, focus, calls, read (new:
   executeToolCalls open, 520–535, calls at 532 and 534 lit), docs (changed: executeToolCalls + the docs panel with pi's page, its
   diagram drawn at its end state at = 16, the first <details> open, no script run), tours (changed: the six-stop map with the
   green route, the stage on stop 2 with Route the response small, the route side bar), back (new: the editor on agent-loop.ts at
   line 1 + the full structure tree).
2. Each scene is a still of the replica at its chapter's settled frame (the G frame of that chapter), computed from the same layout
   functions as the animation: one source of positions, no hand-placed copies. Each scene has its chapter's caption as a heading.
3. Wire them into /lab/circle's fallback, the same way the fold does now (reduced motion, no JS, ≤ 767 px).

Verify:
- screenshots of all eight scenes three ways (reduced motion at 1440 × 900, JS disabled at 1440 × 900, phone at 390 × 844) in
  out/t2/, opened: nothing clipped, text legible at phone width (code ≥ 9 px on screen), no horizontal page scroll.
- each desktop static scene next to its animated settled frame (G3, G5, G7, G9, G12, G13 or G15, G20): same layout, as a
  side-by-side sheet, opened.
- the a11y tree with the animation off lists the eight headings in order, once each.
- the animated page is unchanged: C1–C2 fold vs circle equality (sampled inside each chapter, 04 §16), e7check, round trip at G20.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each check pass / fail with evidence (frames, numbers), any
proposed change to plan/scroll-story-2/04-mechanics.md (don't edit the plan), files changed. Do not commit.
```

---

## P-T2b · Phone stills (after review)

```
Continue on the T2 static scenes in /Users/yared/Documents/Programing/rust/vnoc-landing. Desktop passed review; the phone scenes
did not. Read plan/scroll-story-2/04-mechanics.md §17. Then:

1. Phone (≤ 767 px): scale each scene's crop to fill the window frame's width, and make the frame's height the crop's height. Today
   the replica fills about a third of the frame (see out/t2/phone/read-row.png), and the first code line measures 5.4 px tall on
   screen at 390 × 844.
2. Replace the code-size check with the rendered size: for the first visible code line of each scene,
   getBoundingClientRect().height ÷ offsetHeight × computed font-size. It must be ≥ 9 px in every phone scene. If a crop can't reach
   9 px at 390 wide, crop it tighter (fewer columns or lines), don't shrink the text.
3. Clear the new astro check hints (unused imports in Scene.astro), back to 10 or fewer.

Verify:
- the rendered code size of all eight phone scenes at 390 × 844 and at 360 × 740, as a table.
- out/t2b/phone/*.png at 390 × 844 (each scene with its caption), every one opened after the last edit; no horizontal page scroll;
  no empty area inside a window frame.
- desktop is unchanged: the side-by-side sheet re-rendered (out/t2b/side-by-side.png), opened; e7check and the fold vs circle
  equality still pass.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each check pass / fail with evidence (frames, numbers), any
proposed change to plan/scroll-story-2/04-mechanics.md (don't edit the plan), files changed. Do not commit.
```

---

## P-T3 · On the home page

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, the circle passed E4–E8 and T2 on /lab/circle. Read
plan/scroll-story-2/02-storyboard.md §1, 04-mechanics.md §9, §16 and §18, 07-open-questions.md (Q8, Q9), and
plan/scroll-story/02-mechanics.md §10 "After S1–S3" and "After S4–S7" (the page-level decisions that still hold).

Task 0: the two docs-still carry-overs in 04 §18 (the sliver under the DOCS header; the phone docs crop showing the whole figure).

Task: step T3. On the home page (src/pages/index.astro), replace the fold section (<Fold /> and its gate) with the circle.
- The static story scenes 5 (docs) and 6 (tours) are now part of the circle: remove them from the static story on desktop; 7
  (agents) and 8 (search) stay after it, unchanged. The joins between sections keep --story-gap.
- Anchors #structure, #focus, #calls, #docs, #tours, #back land in their chapters' holds (02 §1); the chapter rail scrolls to them;
  any old link to #docs or #tours on the page or in the nav still lands somewhere sensible.
- The skip link jumps past the whole section. Captions are headings, and only one heading set is exposed at a time (animation on:
  the live caption; off: the eight static scenes).
- The fallback (reduced motion, no JS, ≤ 767 px) shows the eight static scenes from T2.

Verify:
- each anchor at 1440 × 900: a screenshot and the p it lands on (must be inside that chapter's hold); and at 390 × 844 (the static
  scene it lands on).
- the rail: click each label, the p it lands on.
- the a11y dump of the home page with the animation on and off (headings in order, each once; the skip link target).
- home page vs /lab/circle, window area, at G1–G20 (g.json): pixel diff per frame; the page's own frames at G1, G7, G13, G20
  opened.
- the sections after the circle (agents, search, install) look as before: screenshots opened; no layout shift at the join (CLS on
  load and while scrolling past the section, from a trace).

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each check pass / fail with evidence (frames, numbers), any
proposed change to plan/scroll-story-2/04-mechanics.md (don't edit the plan), files changed. Do not commit.
```

---

## P-T3b · Breadcrumb and anchor captions (after review)

```
Continue in /Users/yared/Documents/Programing/rust/vnoc-landing. T3 was reviewed against the anchor screenshots. Read
plan/scroll-story-2/04-mechanics.md §19. Two fixes, in the shared circle code (home page and /lab/circle both):

1. The window's breadcrumb follows the selected node, as §19 lists per chapter. Today it stays "agent › src › agent-loop.ts ›
   runLoop" from C3 to C9 (out/t3/anchors/docs.png, tours.png, read.png). Swap the text at the moment the ring reaches
   executeToolCalls (C5), when the stage arrives (C7), and when the editor returns (C9); never mid-flight.
2. Every anchor lands where its caption is at full opacity. Today the structure anchor (p 0.2386) shows the C2 caption fading.
   Measure the caption's opacity at each of the eight anchors; fix by moving the cross-fade after the hold or the anchor earlier
   inside it.

Verify:
- a table: for each anchor, its p, the crumb text, the caption opacity (all 1.00).
- the crumb text at every 0.005 of p over C1–C9: list each p where it changes, and the text either side.
- anchor screenshots at 1440 × 900 re-rendered (out/t3b/anchors), all eight opened.
- e7check; home vs lab (inset window crop) at G1–G20; the fold vs circle equality.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each check pass / fail with evidence (frames, numbers), any
proposed change to plan/scroll-story-2/04-mechanics.md (don't edit the plan), files changed. Do not commit.
```

---

## P-T4 · Clean-up and numbers

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, the circle is on the home page and T3 passed. Read
plan/scroll-story-2/04-mechanics.md §10, §14 (the performance criterion that replaced §10's worst frame), §19 and §20.

Task 0: the carry-overs. (a) 04 §20: the rail gets a seventh label, Open, linking to #read and lit during C5; the Docs caption
chip gets the same box as the other chips. (b) 04 §19: the hero's web font shifts the layout on phones (CLS 0.034): fix with
font metric overrides on the fallback (size-adjust, ascent-override, descent-override) or an equivalent, not by hiding text.

Task: step T4.
1. Budgets on the built site (astro build + astro preview), each with its number, as a table: the frame criterion of 04 §14
   (3 cold loads, full scroll); render(p) p99 and worst; the most elements animated in any frame (budget ≤ 150); page weight the
   circle adds over scroll story 1, gzipped (budget ≤ 40 KB), split into JS, CSS, pi's page, the SVGs and the stage code.
2. The 33 ms frames at the start of large zooms (04 §14, deferred to here): try will-change: transform on the world only while
   the zoom changes; keep it if the cold runs improve, report either way.
3. Lighthouse, mobile and desktop, on the built home page: the four scores and CLS. Targets: ≥ 95 mobile performance, CLS ≤ 0.02
   on desktop and phone.
4. node scripts/check-words.mjs; /lab pages still noindex and out of the sitemap.
5. Remove dead code: whatever in src/components/fold/ and src/components/replica/ the home page no longer uses (keep what the
   circle imports and what /lab/fold needs, or delete /lab/fold too if nothing else needs it, and say which). Remove scripts/lab/
   check scripts only if they no longer run; list what you kept.

Verify: the budget table; Lighthouse numbers; the rail at 1440 and at the narrowest animated width (screenshots, opened); the
docs anchor's chip (opened); e7check, the anchor table (t3bcheck) and home vs lab after the clean-up.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each check pass / fail with evidence (frames, numbers), any
proposed change to plan/scroll-story-2/04-mechanics.md (don't edit the plan), files changed and files deleted. Do not commit.
```

---

## P-E9 · The website backdrop, three levels

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, scroll story 2 is on the home page (T4 passed). The user wants the website's
background to have lines and quiet animation instead of being blank. Read plan/scroll-story-2/08-backdrop.md (all of it) and
04-mechanics.md §10 and §21.

Task: experiment E9 on a new page /lab/backdrop (noindex, out of the sitemap): the home page's content with the backdrop added,
switchable by ?v=a | b | c (08 §5). Build the backdrop as one component (src/components/backdrop/) that the home page can take
later with one line; don't change the home page yet.
1. L1 (08 §2): the rails on the content edges, the joins at section boundaries with the + marks, the hero's masked dot grid.
2. L2: the signals on rails and joins: CSS keyframes on transform only, seeded timing (repeatable), at most 4 in the DOM, paused
   when off screen, when the tab is hidden and while the circle is pinned.
3. L3: the glow behind the hero window and the circle's window; in the circle its colour follows the chapter as 08 §2 says,
   written by render(p) as one opacity pair.
4. 08 §4's rules: reduced motion, no JS, phones, light mode.

Verify:
- screenshots at 1440 × 900 of each level (a, b, c) at: the hero, the circle at G5 (blue glow) and G14 (green glow), the join
  between the circle and "real", and install: out/e9/, all opened; the same in light mode for level c; phone 390 × 844 for c.
- a 3-second clip or 12-frame strip of one rail signal and one join signal (out/e9/signal), opened.
- text contrast unchanged: no backdrop pixel under any text box (check every text element's box against the rails and joins).
- budgets: 3 cold full scrolls on the built site for level c (04 §10's table); render(p) p99 before / after; gzipped weight added;
  CLS at 1440 and 390; signals paused while pinned (count running animations at G7 and G14: 0).
- the circle is unchanged in the window area: /lab/backdrop?v=a vs the home page, inset window crop, G1–G20.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each check pass / fail with evidence (frames, numbers), any
proposed change to plan/scroll-story-2/08-backdrop.md (don't edit the plan), files changed. Do not commit.
```

---

## P-F1 · The real logo, and a lighter Install button in the top bar

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, two small fixes in the top bar (src/components/TopBar.astro), from the user's
review of the home page.

1. The logo. The top bar draws a placeholder glyph ("●<" in text). Use V-NOC's real mark: the three-node "share" icon from the
   extension, ../vnoc/extension/media/vnoc.svg (one path, viewBox 0 0 256 256, fill currentColor). Inline it as an SVG, 18 px,
   coloured var(--brand), vertically centred with the "V-NOC" word, aria-hidden (the link keeps its aria-label). It is the same mark
   the replica's activity bar shows, so check they match.
   The site favicon (public/favicon.svg) is still Astro's default: replace it with the same mark in the brand green (#2fd27a), and
   make sure it reads at 16 px on light and dark browser tabs. Also give the site an apple-touch-icon (180 × 180 PNG) made from
   ../vnoc/extension/media/icon.png.
2. The Install button. In the 56 px bar it is a full-size 40 px button (the hero's size), which looks heavy and crowds the bar's
   edges, and the nav already has an "Install" link right beside it. Make it a compact bar button: 32 px tall, 14 px text, 12 px side
   padding, radius 6, same green. Remove the nav's "Install" text link (the button is the bar's Install). Keep the button's target
   /install. On phones (≤ 640) the button stays, at the same compact size.

Verify: screenshots of the top bar at 1440 and 390, dark and light, at rest and scrolled (out/f1/), opened; the favicon rendered at
16 and 32 px on a light and a dark background (out/f1/favicon.png), opened; the logo next to the replica's activity-bar icon (one
crop), opened; the a11y tree of the top bar (link names). No layout shift (CLS at 1440 and 390 unchanged).

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each check pass / fail with evidence, files changed. Do not
commit.
```

---

## P-E9b · Backdrop: visible, with sliders (after review)

```
Continue on /lab/backdrop in /Users/yared/Documents/Programing/rust/vnoc-landing. E9 was reviewed: it works, but at normal viewing
it still reads as blank, which is what the user asked to change. Read plan/scroll-story-2/08-backdrop.md §6 (accepted proposals and
the changes). Then:

1. L1 stronger: rails and joins at 100 % of --border in dark as in light; the + marks at --text-faint 35 %.
2. Move the dot grid to the side margins: outside each rail, full page height, 24 px dots as the replica canvas draws them,
   masked to fade toward the rail; remove the hero's in-band dots. Nothing may reach text (re-run the text check).
3. The glow at 12 %.
4. With ?debug: a small fixed panel with sliders for rail opacity, dot opacity, glow strength and signal interval (s), the current
   values printed, changing CSS variables live (no reload). Without ?debug, no panel and no cost.

Verify:
- out/e9b/: hero, circle G5 and G14, join circle → real, install; at 1440 and 1280, dark; hero and install in light; phone 390;
  all opened. Also a pixel measure: how many levels above --bg the rails, the dots and the glow's brightest pixel are.
- the text check (0 pixels under text, all 7 configurations); CLS 1440 / 390; weight added (budget 4 KB gz); 3 cold scrolls of
  level c on the built site (04 §10).
- the debug panel: one screenshot with it open, opened.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each check pass / fail with evidence, any proposed change to
plan/scroll-story-2/08-backdrop.md (don't edit the plan), files changed. Do not commit.
```

---

## P-F1b · One mark everywhere (after review)

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, F1 (top bar logo, compact Install, favicon) passed review. Two follow-ups:

1. The replica's activity-bar icon (src/components/replica/Window.astro, the 'glyph' r-act, and anywhere the circle draws the same
   icon) is a hand-drawn approximation. In real VS Code that slot shows the extension's view-container icon, which is
   ../vnoc/extension/media/vnoc.svg (package.json viewsContainers → "icon": "media/vnoc.svg"). Use that exact path, at the size the
   activity bar draws its icons (24 px box, as now), coloured by the existing .on / off rules.
2. The apple-touch-icon: iOS fills transparency with black. Flatten it onto the site's dark background #121417, with the mark at
   about 70 % of the square, centred (180 × 180).

Verify: out/f1b/logo-vs-activity.png (now the same shape), opened; frames G1, G5, G14, G20 of the home page (out/f1b), opened, and
the home vs /lab/circle inset-window comparison (both pages change together, so it stays 0 apart from §19's G10/G11);
public/apple-touch-icon.png opened. Run yarn vitest run, astro check and astro build at the end and give their last lines. Report
back: pass / fail with evidence, files changed. Do not commit.
```

---

## P-E9c · Level d: neon grid (and the glow edge)

```
Continue on /lab/backdrop in /Users/yared/Documents/Programing/rust/vnoc-landing. E9b passed review. The user asked for one more
option: a grid with neon lights moving. Read plan/scroll-story-2/08-backdrop.md §7 and §8. Then:

0. §7's defect: the glow's clipped edge is hard (a vertical edge at x ≈ 493 at G5, and its top edge): fade it with a mask
   gradient over the last ≈ 48 px. Applies to level c and d.
1. Level d (?v=d), as §8 says: the fixed grid layer with its vignette; the neon lights routed along the grid with turns, seeded,
   at most 5, transform only, bloom static; paused while the circle is pinned, off screen, or the tab hidden; light mode, reduced
   motion and phone rules.
2. The neon paths never cross a text box in view (pick paths against the boxes); the grid is the one exception to the "nothing
   under text" rule, so measure contrast instead.
3. Sliders in the ?debug panel for d: grid opacity, cell size, number of lights, light speed.

Verify:
- out/e9c/: level d at the hero, the circle at G5 and G14, join circle → real, install; 1440 dark, 1440 light, 390; all opened.
  Also level c at G5 to show the faded glow edge, opened.
- a 16-frame strip of the neon over 3 s (out/e9c/neon-strip.png), opened: lights travel and turn at intersections.
- contrast: every text element's contrast ratio with level d vs without (min, and the largest drop in %); neon paths crossing
  text boxes: 0 over a full scroll at 1440 and 390.
- 3 cold scrolls of level d on the built site (04 §10's frame criterion); render(p) p99; weight added for d (report it; budget
  6 KB gz for d); CLS 1440 / 390; running animations while pinned at G7 and G14: 0.

Open every image you cite after your last code edit, and list them; re-render anything older. Run yarn vitest run, astro check
and astro build at the end and give their last lines. Report back: each check pass / fail with evidence, any proposed change to
plan/scroll-story-2/08-backdrop.md (don't edit the plan), files changed. Do not commit.
```
