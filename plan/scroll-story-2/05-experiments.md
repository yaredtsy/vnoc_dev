# 05. Experiments E4 – E8

New risks, tried alone in the lab before the build depends on them. Lab page: `/lab/circle` (noindex, out of the sitemap), built
from the fold component plus the new parts. A failed experiment is a result: bring it back, change `04`, re-run.

| | Question | Pass when |
|---|---|---|
| **E4** | Does a row ↔ card flight read as one object travelling, and land without a jump? | the six checks below |
| **E5** | Does pi's page live in the replica, scoped, with its diagram scrubbed by scroll? | the six checks below |
| **E6** | Do build-time Mermaid SVGs look like V-NOC's, and open / close large cleanly? | the five checks below |
| **E7** | Do the tour's camera, ring and stage read as V-NOC's tour, stop to stop? | the six checks below |
| **E8** | Is ≈ 1450vh the right length? (by hand, you) | your call, with the numbers below |

## E4 · Row ↔ card flights (C3 side bar, C4, C9 reversed)

**Build:** the side bar rows positioned by render (roles `tree`, `focused`, `calls`), the fly layer, C3's row rise, C4's six flights,
and C9's flights home for the same six cards (a test strip of C9, not the whole chapter).

**Pass:**
1. Mid-flight frames (t = 0.3, 0.5, 0.7 of one flight) show one object, part row and part card, on an arc: never two objects, never
   a row and a card both at full opacity.
2. Handover: the frame just before and just after a landing differ by ≤ 1 px in the card's box (pixel diff of the card area).
3. A flight lands on its card while the camera is moving (C4 has the side bar leaving and the fit at the end: check the last flight).
4. C3: the `runLoop` row rises; the other rows leave and the rows below close up with no overlap at any frame (strip of 20 frames).
5. Round trip p: C4 end → C3 start → C4 end gives the same frame (pixel diff 0 over threshold 8).
6. Worst frame ≤ 20 ms during C4 (trace).

## E5 · pi's page, scrubbed (C6)

**Build:** the docs panel; pi's page in a shadow root; the port of `draw(at)` and `words(k)`; the clock driven by p; the panel scroll;
the first `<details>` opening.

**Pass:**
1. The page looks as V-NOC's docs panel draws it: compare with the film's preview (`node lib/pages-preview.mjs` in
   `../vnoc-html-film/tools/media/demo/`, frame of p2) side by side.
2. At clock 0, 4, 8, 12, 16 the diagram equals the page's own `draw(at)` in a plain browser (open the page, call its draw with the
   same `at`, screenshot the figure; pixel compare after scaling).
3. The status line text at each tick equals `words(k)` (string compare, all 17 ticks).
4. No layout is animated: bars use `scaleX`; a trace shows no Layout events during C6 scrolling.
5. The page's styles don't leak (the rest of the replica is unchanged: frames of C5 before and after adding the page are equal) and the
   page's script is not run (no `<script>` executed: check the console and that the stepper buttons are absent).
6. Scrolling back from the end of C6 to its start restores the clock to 0 (frame equal).

## E6 · Diagrams (C8)

**Build:** `scripts/demo-data/diagrams.mjs`; the four SVGs; one small in a dummy stage; the open / close flight for s4.b1 and s7.b1.

**Note (T1):** Mermaid draws labels as HTML inside `<foreignObject>`, and each SVG carries its own `<style>` scoped to
`#tour-<step>` (with dash keyframes). Check that `foreignObject` text renders and scales in Safari, and that the keyframes
don't run on a static page (or are intended).

**Pass:**
1. Each SVG matches V-NOC's own rendering of the same block: render the tour in the real extension's stage, or in V-NOC's webview test
   harness if one exists, and compare by eye (shapes, colours, font). Report what you compared against.
2. Four SVGs on one page don't collide (ids unique; each renders alone and together the same).
3. Open: the diagram travels from its small box to the fit box; at rest open, its text is sharp at 1440 × 900 (zoom the screenshot).
4. Close returns it to the exact small box (≤ 1 px).
5. Gzipped total of the four SVGs ≤ 20 KB.

## E7 · The tour (C7 – C8)

**Build:** the stage (cover + six step views), the route side bar, the two arrivals, the ring travelling on route segments, the camera
per stop, the two large diagrams, all six stops.

**Pass:**
1. G13 – G18 look as described in 02 §3.
2. Stop 4 is visibly the same card that was opened in C5 (same position in the layout family; the reader can recognise it).
3. Every step's lit lines equal the tour's `lines` shifted (+1 from raw 171, +2 from raw 517): check by reading the line numbers in the frames.
4. The camera centres each stop card in the canvas frame (not in the window): the card's centre is within 4 px of the frame's centre
   at each stop's hold.
5. Route segments start and end at card edges at every p in C7–C8 (sample 200 values, as edges.mjs does).
6. Stage text equals the tour's step text, verbatim (string compare, Mermaid block removed).

## E8 · Length and feel (by hand)

**Build nothing new:** the whole lab page C1 – C9 after E4 – E7, with the chapter rail.

**You** scroll it once at reading speed, top to bottom, in Chrome and in Safari, and once back up. Sonnet reports, to help:
the time it took at a scripted reading speed (1 screen / 2 s), each chapter's share, and a 60-frame contact sheet of the whole run.
Decide: keep 1450vh, cut (02 §4's order), or lengthen a chapter that felt rushed.
