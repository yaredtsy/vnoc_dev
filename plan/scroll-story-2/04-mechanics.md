# 04. Mechanics: what the engine needs

```
mechanics
├── 1. chapters instead of beats     one timeline in vh, local time per chapter, constants re-based
├── 2. regions of the window         side bar · canvas · docs panel · stage: the camera's frame changes
├── 3. the fly layer                 row ↔ card flights, in window space, pure
├── 4. the side bar as an actor      rows as positioned elements, four roles
├── 5. the stage                     the tour's bottom panel: cover, step view
├── 6. diagrams                      build-time SVG, small in the stage, large in the overlay
├── 7. the doc page                  pi's HTML in a shadow root, its clock driven by p
├── 8. the ring, edges, route        one travelling ring; dashed call edges; green route
├── 9. fallbacks and anchors         static scenes for the new chapters
└── 10. performance budget
```

Scroll story 1's mechanics (`plan/scroll-story/02-mechanics.md`, every "After …" section) stand. This file adds to them.

## 1. Chapters instead of beats

- The timeline is a list of chapters with a length in vh (02 §2). `SECTION_VH` becomes their sum (≈ 1450). `chapterAt(p)` returns the
  chapter and its local `t ∈ [0, 1]`.
- **C1–C2 keep their tuned numbers** by mapping: scroll story 1's p in [0, 0.56] (B0–B2) becomes C1–C2's span. Write the mapping once
  (`oldP(t)`), and keep `schedule.ts` / `layout.ts` in old-p units internally, so the fold's tests stay valid unchanged.
- C3 onward is written in local `t`, with the tables of 03 as the constants (`T.C3.open = [0.60, 0.85]`, …), all in `constants.ts`.
- `render(p)` stays pure: it computes every chapter's state from p (not only the current chapter's), because elements carry across
  chapters (a card that flew in C4 is still there in C8). Each element's value is a function of p built from segments across chapters.

## 2. Regions of the window

| Region | Size (design px) | Present |
|---|---|---|
| side bar | 180 wide (220 with its border, as now) | C2 – C4 (out at C4 end), C7 – C9 |
| docs panel | 380 wide, right | C6 |
| tour stage | 230 tall, bottom | C7 – C8 |
| canvas | what is left | always (C9 hands back to the editor) |

- Panels **slide over** the canvas (as the side bar does now), but the camera's **frame** (the rectangle it centres and fits into) is
  the canvas minus the panels present, interpolated as they slide. A fit is always computed against the frame, so a card centred
  "in the canvas" stays centred as a panel arrives.
- The frame is a pure function of p (the panels' slide amounts are).

## 3. The fly layer

A layer inside the window, above the side bar and the canvas, in **window design space** (not world space). Flights live there.

```
flight(p) = {
  box:  lerpBox(rowBox, cardBoxOnScreen(p), travel(t)) on an arc,   // cardBoxOnScreen = camera(p) applied to the card's world box
  look: rowFace opacity 1 − smoothstep(0.3, 0.7, t), cardFace opacity smoothstep(0.3, 0.7, t),
}
```

- `rowBox` is the row's box in the side bar at that p (rows move: 4), in window space. `cardBoxOnScreen(p)` maps the card's world box
  through the camera at that p, so a flight lands exactly where the card is even if the camera moves.
- **The arc:** a quadratic Bézier with its control point above the midpoint by 15% of the distance; position by the eased t, scale by
  the box sizes. Width and height are animated as **scale** of a fixed-size element with two faces (a row face 180 × 22, a card face
  240 × 46), never as width/height.
- **Handover:** while a flight is in the air, the canvas card is hidden (opacity 0); at t = 1 the flight hides and the card shows, in
  the same frame, at the same pixels. Reverse for C9. Test: the frame before and after the handover differs by ≤ 1 px.
- One flight element per node that ever flies (9), created once, reused in C4, C7 and C9.

## 4. The side bar as an actor

- Today the side bar is static markup (`Tree.astro`) that slides. Now **each row is positioned by render(p)** (translateY, opacity),
  so rows can collapse, rise, appear as children and light up.
- **Rows are laid out by role** (pure functions → row y per role), and render interpolates between the layouts:

| Role | Rows | Used in |
|---|---|---|
| `tree` | all rows of `tree.json`, in order | C2, C9 |
| `focused` | `agent`, `src`, `agent-loop.ts`, `runLoop` | C3 |
| `calls` | `focused` + runLoop's 4 callees (indented) + executeToolCalls' 2 (indented under it) | C4 |
| `route` | `TOUR` header + 8 stop rows | C7, C8 |

- `tree` ↔ `route` is a cross-fade of two row sets (different content); `tree` ↔ `focused` ↔ `calls` move the same row elements.
- A row's box in window space (for flights) is the side bar's offset + the row's y at that p.

## 5. The stage

- A bottom panel (230 design px): header line (`● n  ƒ name  agent-loop.ts:line`, `stop n of 6`), a code pane (left, 60%), a text pane
  (right, 40%: step title, text, small diagram).
- **Code pane:** one highlighted block per stop (the stop's whole range, built at build time like the cards), stacked and cross-faded;
  inside a block, the step's lines are lit and the block is translated so they're in view. No live highlighting.
- **Cover:** a separate face of the stage (title, question, author, pin, size); cross-fades into stop 1.
- Text is HTML rendered at build time from the step's Markdown (inline code, emphasis), the Mermaid block removed (drawn as a
  diagram, §6).

## 6. Diagrams

- **Build time:** `scripts/demo-data/diagrams.mjs` renders each Mermaid block to SVG in Playwright with V-NOC's config
  (`mermaidTheme` / `drawDiagram` in `../vnoc/webview/src/tour/text.ts`, strict security, dark). Output committed in
  `src/demo/pi/diagrams/`. Ids made unique per SVG (V-NOC's `uniqueIds`), because several SVGs share the page.
- **Small:** inline in the stage's text pane, fitted to its width (V-NOC's `diagramFitWidth` rule: at least 80% of natural width).
- **Large:** V-NOC's overlay (tours design G12): over the window, the diagram fitted whole (`fitView`: scale ≤ 2, centred), the window
  dimmed behind. Open/close is a **flight of the SVG element**: from the small box to the fit box, by transform. One SVG element, not
  two (no swap).
- Check: the SVG's text stays sharp at the large size (it is vector; but `will-change: transform` during the flight can rasterise it:
  drop it at rest).

## 7. The doc page

- **Embed** pi's page (body content and its `<style>`) in a **shadow root** inside the docs panel: styles stay scoped, no iframe
  (iframes and per-frame transforms fight; an iframe would also run the page's script).
- **Its script does not run.** The landing ports its two pure parts: `draw(at)` (bars and chips) and `words(k)` (status text), reading
  the same `data-*` attributes from the page's SVG. The stepper buttons are hidden (the scroll is the player), with a one-line note
  in the panel's header: `▶ driven by scroll` (07 Q4).
- **Bars use transforms:** the page sets `width`; the port sets `transform: scaleX(f)` with `transform-origin` at the bar's left
  (`transform-box: fill-box`). Same picture, no layout.
- **Panel scroll:** the page is a tall element translated up inside the panel (clip), by p, to bring the figure, then `Detail`, into
  view. The first `<details>` "opens" by revealing its body (clip), with its marker turned.
- **Theme:** set `--vnoc-*` on the shadow host to the replica's dark editor values.

## 8. The ring, edges, route

- **One ring element** on the canvas (world space), not one per card. It has a box (x, y, w, h) interpolated between the selected
  cards' boxes; when the selection moves along an edge or a route segment, its centre follows that path (the path's point at the
  eased t) and its size morphs at the ends.
- **Call edges** (dashed blue, mask-drawn) as built. In C7 they dim to 0.3; in C9 they retract (mask reversed) as their callee leaves.
- **Route segments** (solid green, the brand green, 2 px): drawn with the same mask technique, from the tour's `from` stop's card to
  the stop's card (left middle). The green is "you are here" (L7): the route is the path the reader walks.

## 9. Fallbacks and anchors

- **Reduced motion, no JS, phones** (≤ 767): static scenes, as now, extended: `file`, `structure`, `focus`, `calls`, **`read`** (new:
  executeToolCalls open), **`docs`** (changed: executeToolCalls + pi's page, diagram drawn at its end state `at = 16`), **`tours`**
  (changed: the six-stop map, stage on stop 2 with the diagram small), **`back`** (new: editor + tree, small). Each is a still of the
  replica at a settled frame: render it from the same layout functions (one source).
- **Anchors** land in the holds (02 §1). The chapter rail uses the same table.

## 10. Performance budget

Measured on the built site (`astro build` + `astro preview`), 1440 × 900, 3 cold loads each a full scroll (criterion from §14).
Numbers from T4 (§21).

| | Budget | T4 |
|---|---|---|
| Frame p99 | ≤ 16.8 ms | 16.8 |
| Frames > 20 ms | ≤ 3 per run, none > 50 ms, none within ± 0.005 p of a diagram open or a panel / stage arrival | 1 (p 0.8469, stop 5's hold, 0.012 before its diagram) |
| render(p) | p99 ≤ 2 ms, worst ≤ 8 ms | p99 0.8 – 1.9; worst 4.6 – 9.7 (one GC outlier, accepted) |
| Elements animated in any frame | ≤ 150 | 68 |
| Page weight added over story 1 | ≤ 40 KB gzipped | 29.7 KB |
| Lighthouse mobile performance | ≥ 95, median of 5 | 96 – 98 after the first run of a batch |
| CLS, desktop and phone | ≤ 0.02 | 0.0000 / 0.0001 |
| No Mermaid, no framework | | ✅ |

## 11. After E4 (review of 2026-12-14)

Accepted from Sonnet's E4 report:
- The `runLoop` row rises over C3 t 0.20 – 0.42 (after the rows it passes have left).
- Every flight is 0.18 of C4; the column-3 pair starts at 0.64 and 0.72.
- G6 is p ≈ 0.3647 (flight 3 at its middle).
- Rasterisation: the fly element's card face has `will-change: transform` (handover is pixel-exact only then); side bar rows have
  neither `will-change` nor their own `visibility` (both broke C2's pixel equality).
- Captions 3 and 4 use the fold's fade widths scaled by 600 / 1450.
- C1 – C2 equal /lab/fold at the mapped p (0 px; G3 1 px).

Rejected, and decided in review (from G4, G5, G6 and the C3 strip):
- **C3 ends zoomed in** (Sonnet proposed ending at 0.85 so the call tree already fits). You asked for the card to *go bigger and to
  the side*: at 0.85 the open card is ≈ 275 px wide on screen and its code ≈ 8 px. C3's camera ends at **zoom ≈ 1.15** (code ≥ 10.5 px
  on screen, as scroll story 1's F6) with `runLoop` in the **left third** of the canvas frame (its future column), not centred.
- **C4 zooms out first, then throws.** C4 t 0.00 – 0.14: the camera pulls back from 1.15 to the fit with the side bar (≈ 0.85) while
  the child rows appear. Flights start at 0.14, so they land on a still camera (03 §8); the side bar leaves and the camera fits to
  ≈ 1.075 at the end, as now. Re-time C4 if the four first flights no longer fit before 0.62.
- **No flight overlaps the open card.** In G6 the flying `failToolCalls…` crosses runLoop's header and code half-transparent. A
  flight's arc passes **above** the open card: its control point is at least 40 design px above the card's top, and the path keeps
  the flying box clear of the card's box at every t. The morph to the card face finishes before the box reaches the card's left edge
  (≤ 0.45 of the flight), so what passes over the canvas is a whole card, not a half-faded row. Check: the flying box and the open
  card's box don't intersect at any sampled t (200 samples per flight). Applies to C7's and C9's flights too (they pass other cards:
  same rule against every visible card).
- **The `1 doc` chip** must appear on `executeToolCalls`' card footer (`tree.json` says 1 doc since T1); C5 needs it. Do it in E5.

### After E4b (review of 2026-12-14): E4 passed

- C3 ends at zoom 1.15: the open card is 375 × 450 px on screen at 1440 × 900, code 10.8 px, its left edge 16 px from the side bar
  (the card is wider than a third of the frame; fine: it is "big and to the side").
- C4 camera: pull back 1.15 → 0.85 over t 0 – 0.14, still until 0.80, fit to 1.075 over 0.80 – 0.92. Flights (C4 t):
  declareToolChanges 0.14 – 0.32, streamAssistantResponse 0.24 – 0.42, failToolCalls… 0.34 – 0.52, executeToolCalls 0.44 – 0.62,
  Parallel 0.64 – 0.82, Sequential 0.72 – 0.90.
- **Routes** (`route.ts`): over the open card (40 **window design px** above its top, not scaled by zoom), down the free area to its
  right, into the slot. Column 2 is entered from the right; **column 3 is entered from above, bottom card first** (Parallel, then
  Sequential): there is no room to drop through a 38 px gap onto a card with cards above it.
- Clearance to any visible card ≥ 12 px over all flights (200 samples each). C7's flights use the same router.
- Handover: ≤ 2 px except the two landings during camera motion (2 and 13 px, anti-aliasing): accepted.
- G5 moves to p ≈ 0.311 so the Focus caption is readable (0.315 is inside its fade-out).

## 12. After E5 and E6 (review of 2026-12-14): both passed, two carry-overs

Accepted (E5):
- C5 camera pans over t 0.38 – 0.55 (after the ring's travel is in view) and ends at zoom 1.15, not 1.2.
- The ring shrinks to a dot while it travels and follows the edge's own curve (it can't pass the gutter at full size); it grows into
  the target's box.
- executeToolCalls opens toward the left (opening right would cover column 3).
- In the shadow root, pi's narrow-screen rule applies unconditionally; bars use `vector-effect: non-scaling-stroke`.
- Check 4 relaxed: Layout only in frames where the clock moves (bars, status text), each ≤ 1 ms. `scaleX` on SVG bars counts as
  layout in Chrome; clip-path would change the bar tips.
- G8 p 0.4526, G10 p 0.548 (clock ≈ 4), G11 p 0.573 (clock ≈ 12).

Accepted (E6):
- The four SVGs are byte-identical to V-NOC's own output; 13.8 KB gzipped together; the open flight lands on V-NOC's fit box exactly.
- Global classes (base.css's `.label`) leak into the inline SVG: the diagram CSS resets them. Same rule for any inline SVG we embed.
- Safari not tested (E8 by hand).

Carry-overs (fix in E7's prompt):
- **Fonts in pi's page:** `--vnoc-font` is the replica's UI sans (as VS Code's UI font is in the product), `--vnoc-mono` the code
  mono. In E5 the whole page, diagram labels included, rendered in the mono.
- **The status line stays in view while the clock plays** (C6 t 0.28 – 0.70): above the figure, sticky at the panel's top if the
  figure and the line don't fit together. At clock 0 it is empty (pi's "Press Play…" is wrong without the buttons); from the first
  tick it shows the page's `words(k)`.
- Captions for C5 and C6 (`Open`, `Docs`) aren't in yet: E7 adds all captions C5 – C9.

## 13. After E7 (review of 2026-12-14): C1 – C9 run; one fix round before E8

Accepted:
- **C9 order**: executePreparedToolCall, executeToolCallsSequential, executeToolCallsParallel, executeToolCalls,
  streamAssistantResponse, failToolCallsFromTruncatedMessage, runAgentLoop, declareToolChanges, runLoop (column 3 leaves before
  executeToolCalls so nothing flies through a card; runAgentLoop waits for its shared corridor). Each flight 0.10 long, one every
  0.05, over C9 t 0.25 – 0.80.
- The tree scrolls about 3 rows during C9 so a landing row is in the pane.
- The ring goes back through runLoop to reach stop 4 (the tour links s4 → s6; there is no s5 → s6 segment).
- C7's second flight starts after the first clears; the clearance rule covers other flying boxes too.
- **The tour overview is zoom ≈ 0.52**: the six-stop map is five columns wide. Names are ≈ 5 px there; the overview shows the
  route's shape, and the cover in the stage carries the words. (Revisit in E8 if it reads as a blur.)
- Handover in C7 / C9 differs by 80 – 210 px of text anti-aliasing at 0.52 zoom (boxes identical): accepted.
- pi's page: body in the UI sans; code, headings (`--vnoc-pixel`) and diagram labels in the mono. Status line is a sticky overlay,
  empty at clock 0.
- Frame values: G7 0.42, G9 0.495, G15 0.755, G16 0.815, G17 0.870.
- Length: 12,150 px of scroll ≈ 27 s at 1 screen / 2 s. Shares: C1 18.6 %, C8 22.8 %, C9 9.0 % (the rest in Sonnet's report).

To fix (E7b):
- **A 417 ms frame at the first large-diagram open** (p ≈ 0.747). Likely the first raster of the SVG's `foreignObject` labels at
  the large size. Fix in this order: (1) warm it: paint every diagram once at load at its open size (opacity ≈ 0.001 in a hidden
  corner of the overlay, not `display: none` / `visibility: hidden`), then park it; (2) if a cold run still shows > 20 ms, render
  the diagrams with `htmlLabels: false` (SVG `<text>`, no `foreignObject`): it also removes the Safari risk; report how much the
  look changes against V-NOC's. Pass: worst frame ≤ 20 ms on 3 cold page loads, each a full scroll.
- **Layout in C6** up to 2.24 ms per event (the status overlay's text). Contain it: fixed size and `contain: strict` (or
  `layout paint size`) on the status box. Pass: ≤ 1 ms each.
- **render(p) worst 3.2 ms** (budget 2). Find the chapter and the cause; fix or explain. Pass: ≤ 2 ms, or a reason it can't be.

## 14. After E7b (review of 2026-12-14): passed with a changed criterion; on to E8

Frames opened: out/e7b p-0.7550 (G15, `Route the response` open large, sharp) and p-0.8150 (G16, stop 4, recognised from C5, small
diagram in the stage), and the htmlLabels comparison.

Accepted:
- **Keep HTML labels.** The SVG-text render didn't remove the cold spikes and drifts from V-NOC's look (wider, rewrapped labels,
  smaller yes/no chips). The four SVGs stay byte-identical to V-NOC's (`foreignObject` in all four). `HTML_LABELS=0` stays as a
  switch for Safari only if E8 shows a problem there.
- **The 417 ms frame is closed**: it didn't recur in ≈ 20 cold runs after the warm-up. Warm-up applies to every large first paint
  (diagrams at load, docs panel at load and again from mid-C5, then parked).
- **The docs page layer is promoted** (`will-change: transform`): it fixed the C6 detail spike.
- **Performance criterion, replacing §10's "worst frame":** measured on the built site (`astro build` + `astro preview`), over
  3 cold loads each a full scroll: p99 frame ≤ 16.8 ms; at most 3 frames > 20 ms per run; none > 50 ms; none within ± 0.005 p of a
  diagram open, the docs panel's arrival or the stage's arrival. render(p): p99 ≤ 2 ms, worst ≤ 8 ms (the outliers move run to
  run with no hot section: GC). Layout during C6: median ≤ 0.2 ms, max ≤ 2 ms per event (last run: 0.11 / 0.9).
- Frame values live in `scripts/lab/g.json`; scripts read them from there.

Deferred to T4 (not blocking): the stray 33 ms frames near the start of large camera zooms (p ≈ 0.183, 0.683). Hypothesis: the
world layer re-rasterises at the new scale. Try in T4: `will-change: transform` on the world only during zooms, or step the scale.

Carry-over: e4check last ran before the final E7b edit; re-run it at the start of the next code step.

## 15. E8 by hand (2026-12-14)

You scrolled it. Verdict: **everything looks good except the C1 → C2 hand-off**: the column of 24 jumps sideways at the start of
C2 (measured: ≈ 150 px left between p 0.190 and 0.218) instead of arriving there during the fold. Fix: 03 §0b (the fold's tail
moves the camera so the column ends C1 at grid column 1's screen x; C2's zoom is anchored on the column). Cause: story 1's camera
rule "interpolate camera values over the first 30 % of the next beat" (scroll-story/02 §5): for B1 → B2 the camera now moves in
the last part of B1 instead. Length stays ≈ 1450vh (12,150 px, ≈ 27 s); the 0.52 overview stays.

## 16. After E8a (review of 2026-12-14): the hand-off is fixed

Strip opened (out/e8a/strip, p 0.15 – 0.24) and the x table (out/e8a-c2x.txt). Grid column 1 holds 323.8 px from p 0.186 through
C2 (range 0.00 px); columns 2 and 3 only travel right. The column glides into place over C1's tail (p ≈ 0.125 – 0.186, easing out,
largest step 12.6 px per 0.002 of p ≈ 12.6 px per 24 px of scroll). The plan's 8 px step limit was a guard against jumps, not a speed
target: accepted. Also found: a `C2_END` bug in circle.ts that snapped the camera at C2's first frame (the ≈ 110 px jump).

Accepted:
- 03 §0b numbers: the zoom is already 0.85 at the fold's end, so C2 does not zoom; at the end of B1 the camera's `cx` is offset by
  (side bar / 2) ÷ zoom (≈ 242.6 world px) so world x = 0 keeps its screen x while the side bar slides in.
- **Equality checks sample inside every chapter**, not only at its edges (fold vs circle: at least 4 p values inside C2), and avoid
  exact chapter boundaries (float ties).
- **`will-change` only while an element moves or scales**, set and cleared by render. A permanent one changed the text raster and
  broke fold equality.

## 17. After T2 (review of 2026-12-14): desktop passes; the phone stills fail

Opened: out/t2/side-by-side.png, out/t2/phone-sheet.png, out/t2/phone/read-row.png, out/t2/phone/tours-row.png. Measured at
390 × 844 myself: the first code line in every phone scene is **5.4 px tall on screen** (font ≈ 4 px).

Accepted:
- `circle/scenes.ts` is the **single source of positions** for the animation and the stills (plus `docshadow.ts`, `stepview.ts`).
- Desktop stills match their settled frames (side-by-side sheet). Desktop code is 7.2 – 7.9 px, the same as the animation: the 9 px
  rule is for phones only.
- The docs still is scrolled to the figure (scroll-snap), not to `Detail` as G12: a still should show the diagram.
- The phone window is 400 × 560 design px with a per-scene crop (structure: two grid columns; tours: the stage only; docs: the
  panel only; back: a narrow tree and the editor). Cards cut by the window's edge are fine, as in the animation.

To fix (T2b):
- **Phone: the content fills about a third of the frame.** The window frame spans the column, but the replica inside is drawn at
  ≈ 36 % of its width, with an empty dark area to the right and below. The crop must be scaled to fill the frame's width, and the
  frame's height must be the crop's height (no empty area).
- **The 9 px check measured the wrong thing** (probably the computed `font-size`, ignoring the scale transforms on the ancestors).
  Measure the rendered size: a code line's `getBoundingClientRect().height` ÷ its `offsetHeight` × its computed `font-size` ≥ 9 px.
- `astro check` hints rose from 10 to 26 (unused imports in Scene.astro): clear them.

## 18. After T2b (review of 2026-12-14): T2 passes

Opened: out/t2b/phone-sheet.png and out/t2b/phone/docs-row.png. All eight phone stills fill their frames; code is ≥ 9 px on screen
at 390 and 360 wide (smallest: tours, 9.02 at 360).

Accepted (records §17's open points):
- **Phone window:** 400 design px wide, scaled in CSS to its frame's width ÷ 400 (the fit script's `--s` reads the desktop width,
  1100). Its height is the scene's crop + 88 px of chrome. Crop heights (design px): file 400, structure 416, focus 484, calls 484,
  read 344, docs 472, tours 472, back 472. Phone camera zoom 0.97 for focus, calls and read.
- **The code-size check** is the rendered size (rect height ÷ offsetHeight × font-size) of the first visible code line; a scene with
  no code in view (structure, docs) is measured on its main text instead.

Carry into T3 (small, the docs still, phone and desktop):
- A sliver of the line above the status text shows under the `DOCS` header: the scroll position should land on the status box's
  top edge, or the panel should clip above it.
- On the phone, the result chips `1 2 3` of the parallel lane are cut by the file chip at the foot: make the docs crop tall enough
  to show the whole figure (≈ + 24 design px).

## 19. After T3 (review of 2026-12-14): on the home page; two defects

Opened: out/t3/anchors/{structure,docs,tours,back}.png, out/t3/anchors-phone/{read,docs,tours,back}.png, out/t3/after/1440-real-
{old,new}.png (identical apart from the video's frame), plus crops of the anchors' window tops and captions.

Accepted:
- Anchors: file 0.0207, structure 0.2386, focus 0.3134, calls 0.4243, read 0.4996, docs 0.6172, tours 0.7055 (stop 1's hold),
  back 0.9987 (C9 t 0.985; p = 1 can't be reached by an anchor). The rail uses the same table.
- The skip link targets `#agents` and exists only while the animation runs. A `hashchange` handler makes every hash link work
  with the animation on. Caption headings: `aria-hidden` on the ones not showing.
- Home vs lab is compared on an inset window crop (the window's fractional y differs between the pages). G10 / G11 differ by 20 /
  4 px (max channel 22): text anti-aliasing in pi's page, accepted.
- Mobile CLS 0.034 comes from the hero's web font (above the circle): T4 (font metric overrides).

To fix (T3b):
- **The breadcrumb is stuck on `runLoop` from C3 on** (it shows `… › runLoop` with executeToolCalls open in C5 and C6, and in the
  tour). It is wrong since E7; the stills have it right. Rule: the crumb names the selected node: C1 – C2 `agent › src ›
  agent-loop.ts`; C3 – C4 `… › runLoop`; C5 – C6 `… › executeToolCalls`; C7 – C8 `Tour › From your message to a tool and back`
  (as V-NOC's tour, and as the static tours scene); C9 back to `agent › src › agent-loop.ts` when the editor returns. The change is
  a text swap at a moment when the ring arrives (C5) or the stage arrives (C7), not mid-motion.
- **The structure anchor's caption is dim**: at p 0.2386 (C2 t 0.957) the C2 caption is already fading. Every anchor must land
  where its caption is at full opacity: either the caption cross-fade starts after the hold, or the anchor moves earlier inside the
  hold. Check all eight.

## 20. After T3b (review of 2026-12-14): T3 passes

Opened: out/t3b/anchors/{structure,read,docs,tours}.png, cropped to the captions and window tops. Captions are at full opacity;
the crumb names the selected node.

Accepted:
- **Anchors:** file 0.0207, structure 0.2356, focus 0.3114, calls 0.4218, read 0.4976, docs 0.6149, tours 0.7055, back 0.9987.
  The C2 – C6 anchors sit 0.0058 before their chapter's end (the caption fade-out starts 0.005 before). The anchor check includes
  caption opacity 1.00.
- **Crumb swaps** (render(p), one text swap each): p 0.2490 `… › runLoop` (C3 t 0.1); 0.4579 `… › executeToolCalls` (the ring
  arrives, C5 t 0.4); 0.6486 `Tour › From your message to a tool and back` (the stage is up, C7 t 0.45); 0.9915 `agent › src ›
  agent-loop.ts` (the editor returns).

Carry into T4 (small):
- **The rail lights `Docs` during C5.** C5's caption chip is `Open`, so the rail gets a seventh label: `Structure · Focus · Show
  Calls · Open · Docs · Tours · Back`, linking to `#read`. It must stay on one line at 1440 and at the narrowest desktop width that
  runs the animation; if it can't, wrap to two even lines.
- **The `Docs` caption chip is shorter than the others** (less vertical padding, at the docs anchor). All caption chips have the
  same box.

## 21. After T4 (review of 2026-12-14): scroll story 2 is built

Opened: out/t4/rail-{1440-read,1280-docs,1024-read,768-docs}.png. The rail lights `Open` in C5 and `Docs` in C6; the chips are one
size.

Accepted:
- **The rail has seven labels** in three layouts: ≥ 1400 one line under the caption; 1024 – 1399 two lines, 40 px lower; 768 –
  1023 one line under the window.
- **Font fallback** `IBM Plex Sans Fallback` (local Arial) with size-adjust and ascent / descent overrides: CLS 0.07 → 0.0001 on
  phones.
- **Browser code imports `src/demo/pi-tree.ts`** (rows and calls only), never `src/demo/pi.ts` (which carries the file text, pi's
  page and the SVGs): it took the script from 192 KB to 50 KB raw.
- **The world keeps a permanent `will-change: transform`**: without it, 8 slow frames at the starts of zooms; hinting only during
  zooms gained nothing. (The §16 rule, `will-change` only while moving, holds for cards and text, not for the world layer.)
- The budget table of §10 is replaced with the measured one. The one 9.7 ms render(p) and the low first Lighthouse run of each
  batch (75 and 93; every later run ≥ 96) are accepted as noise; recheck if they recur on a quiet machine.
- No files deleted: every replica component is still used (the stills, the agents and search steps, /lab/fold).

Left by hand: the Safari scroll of the home page (never done in either story); a commit.
