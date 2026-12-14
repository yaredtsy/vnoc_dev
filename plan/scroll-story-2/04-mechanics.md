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

| | Budget |
|---|---|
| Worst frame, desktop 1440 × 900 | ≤ 20 ms (as now) |
| render(p) | ≤ 2 ms worst (now 0.8): more elements, same rule: write only changed strings |
| Elements animated in any frame | ≤ 150 (cull by chapter: elements of chapters far from p get `visibility: hidden`) |
| Page weight added | ≤ 40 KB gzipped (pi's page ≈ 6 KB gz, 4 SVGs ≈ 15 KB gz, stage code blocks ≈ 10 KB gz) |
| No Mermaid, no framework | |
