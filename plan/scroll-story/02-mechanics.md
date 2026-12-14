# 02. Mechanics

```
mechanics
├── 1. progress                 scroll → p, and ?p= for review
├── 2. the DOM                  groups, cards, edges, camera layer
├── 3. render(p)                keyframes, segments, easing
├── 4. the rolling fold (B1)    the column layout as a function of p
├── 5. the camera               one transform; how it follows
├── 6. grid, focus, call tree   positions per beat; reused cards; the open card
├── 7. edges                    dashed lines that draw
├── 8. performance rules
└── 9. fallbacks                reduced motion, no JS, resize
```

## 1. Progress

```ts
const section = document.getElementById('fold')!;
function progress(): number {
  const r = section.getBoundingClientRect();
  const total = section.offsetHeight - innerHeight;
  return clamp(-r.top / total, 0, 1);
}
```

- On `scroll` (passive) and `resize`, request one animation frame; in it, read `p` once and call `render(p)`. Never read layout inside `render`.
- **`?p=0.42` in the URL** freezes progress at that value and ignores scroll (for review and screenshots). **`?debug`** shows a small fixed slider and the current `p` and beat name.

## 2. The DOM

Rendered by Astro at build time (no client-side highlighting):

```
section#fold (height: 600vh)
└── div.stage (position: sticky; top: 0; height: 100vh)
    ├── div.captions                      four caption blocks, stacked, opacity driven by p
    └── div.window [data-fit, 1100×700]   the replica chrome (title bar, activity bar, side bar: hidden until B2)
        └── div.viewport (overflow: hidden)
            └── div.world                 ← THE CAMERA: one transform: translate(x, y) scale(s)
                ├── div.fold-col          the file, as groups, absolutely positioned (y set by render)
                │   ├── div.gap[data-i]   lines between functions (imports, types, comments)
                │   └── div.fn[data-fn="runLoop"]
                │       ├── div.code      its highlighted lines (with line numbers)
                │       └── div.stripe    the kind stripe in the gutter
                ├── div.cards             24 cards, absolutely positioned, one per function (same anatomy as Card.astro)
                │   └── div.card[data-fn] header (icon, name, lines) · body (code, for runLoop only) · footer chips
                └── svg.edges             6 edges: path.edge (dashed) + mask path for drawing
```

- Highlight the file once with Astro's Shiki (`dark-plus`) and **split the HTML by line** into the groups, using the line ranges from `tree.json` (functions) and the spaces between them (gaps). Line numbers come from the file (`--start` counter, as `CodeLines.astro`).
- A function group and its card are separate elements. During the fold the code group fades out while the card fades in at the same place (a cross-fade), so neither needs to change shape in layout.

## 3. render(p)

Every animated property is `value(p)`, built from **segments**:

```ts
type Seg = { from: number; to: number; a: number; b: number; ease?: (t: number) => number };
const at = (segs: Seg[], p: number) => { /* find the segment containing p (or the nearest), return lerp(a, b, ease(t)) */ };
```

- Keyframes are computed **once** at load (and on resize of the window frame, which only changes the scale, not the design-space numbers) into plain arrays.
- `render(p)` then does, for each element, a handful of `at()` lookups and one `style.transform = …` / `style.opacity = …`. Write only if the value changed (cache the last string).
- Easing: `easeInOutCubic` for travel, `easeOutCubic` for arrivals, linear for the camera's reading scroll.
- A small `beat(p)` helper returns `B0…B4` for captions and the debug overlay.

## 4. The rolling fold (B1)

The file is a column. Each group `g` has a full height `H_g = lines × LINE_H` and a folded height (`CARD_H = 46` for a function,
`GAP_H = 8` for a gap). Its **fold amount** `f_g(p) ∈ [0, 1]`:

```
f_g(p) = easeInOutCubic( clamp( (p - start_g) / dur_g, 0, 1 ) )
```

- `start_g` is when the group's top reaches the fold line, which depends on the camera, which depends on earlier folds. Avoid the circle: **compute the schedule once, in file order**:
  - B1 runs from `P0 = 0.12` to `P1 = 0.45`. Give each function a duration `dur = clamp(k · lines, MIN, MAX)` in progress units (start: `MIN = 0.006`, `MAX = 0.03`), and each gap a short one. Lay the starts end to end with a small overlap (the next one starts when the previous is 60% done), then **scale** the whole schedule to fit `[P0, P1]`.
- The current height of a group is `h_g(p) = lerp(H_g, foldedH_g, f_g(p))`, and its top is the sum of the heights above it: `y_g(p) = Σ h_k(p)` for `k < g` (24 + 25 groups: trivial to sum every frame).
- **What a folding function looks like** at fold amount `f`:
  - `.fn` stays at `y_g`; its code is clipped: `clip-path: inset(0 0 calc((1 - visibleRatio) * 100%) 0)` with `visibleRatio = h_g / H_g`, so it closes from the bottom toward the first line;
  - its stripe is visible from `f > 0` (fades in over the first 10% of the fold, before the clip starts moving);
  - the **card** sits at `y_g` with opacity `smoothstep(0.55, 0.9, f)`; the code group's opacity `1 - smoothstep(0.6, 0.95, f)`.
  - after `f = 1`, only the card is visible.
- Gaps: height to `GAP_H`, opacity to 0.2.
- Both columns (code groups and cards) use the same `y_g(p)` during B0–B1, so they're always aligned.

## 5. The camera

One transform on `.world`: `translate(-cx·s + W/2, -cy·s + H/2) scale(s)` where `(cx, cy)` is the world point at the window's centre and `s` the zoom.

| Beat | cy (what's in the middle) | s |
|---|---|---|
| B0 | from line ~20 to line ~170 (linear in p) | 1.0 |
| B1 | the **fold front**: the top of the group currently folding, offset so it sits at 40% of the window height | 1.0 → 0.6 |
| B2 | the centre of the grid | 0.6 → fit grid (≈ 0.85) |
| B3 | the centre of the `runLoop` card | → 1.25 |
| B4 | the centre of the final call-tree layout (pan left, zoom out) | → fit (≈ 0.8), slowly |

Between beats, interpolate camera values over the first 30% of the next beat so there's no jump. The fold front in B1 should be
**smoothed** (a moving average over the schedule, computed at load) so the camera doesn't jerk at each new function.

## 6. Grid, focus, call tree

Card positions per beat (computed at load, design space):

| Beat | Card position |
|---|---|
| B1 end | its slot in the folded column (`x = 0, y = y_g(P1)`) |
| B2 | its grid slot: 3 columns × 8 rows, card 210 × 46, gaps 12 |
| B3 | `runLoop`: centred, opening to 520 × 470 (see below); others: their grid slot, opacity → 0, scale 0.96 |
| B4 | `runLoop`: left (x = 20); callees: column 2; `executeToolCalls`' callees: column 3 (same layout as `Scene.astro` calls scene, scaled); the 17 other cards stay hidden |

- **Travel** between two positions is FLIP done by hand: the card's transform is `translate(x(p), y(p)) scale(sx(p), sy(p))`, never `left/top`.
- **The opening card (B3).** Don't animate the card's height. `runLoop` has **two faces** stacked in one element: the small card (header only) and the open card (header + code 173–200 + footer), both absolutely positioned. During the open, the open face is revealed with `clip-path: inset(0 0 X% 0)` going from "header height" to 0 while the small face fades. Same trick as the fold, reversed.
- **Callee cards in B4** are the grid cards (A5). They were at opacity 0 in their grid slots during B3; in B4 they travel to the call-tree slots while their opacity goes to 1. Stagger their arrival in the order of the call sites (221, 252, 279, 280).
- Code scroll inside the open card (B4 step 1): translate the code block up so lines 259–281 show (it's clipped by the card body).

## 7. Edges

- Dashed (`stroke-dasharray: 5 4`, the product's look) **and** drawn progressively. Dash and draw both want `stroke-dasharray`, so draw with a **mask**: a second, solid path with the same `d` inside a `<mask>`, animated with `stroke-dashoffset` from its length to 0; the visible dashed path uses the mask.
- Each edge's start point is the call-site line in the open `runLoop` card (its y in design space depends on the code scroll of §6), its end is the callee card's left middle, and both move during B4: recompute `d` each frame for the edges that are drawing (6 paths, cheap), and measure each path's length once at its final shape (approximation is fine).

## 8. Performance rules

- Only `transform`, `opacity`, `clip-path`. No layout reads in `render`; no `filter`, no `box-shadow` changes while animating.
- `will-change: transform` on `.world` and on cards only while their beat is active (toggle a class), not permanently on 5,000 spans.
- Hide what can't be seen: groups far outside the camera (> 1.5 window heights away) get `visibility: hidden` (cheap toggle, computed from `y_g` and the camera).
- Target: steady 60 fps on an M1 MacBook Air in Chrome and Safari; no long task > 50 ms during scroll; initial render of the section < 50 ms.

## 9. Fallbacks

- `prefers-reduced-motion: reduce` → don't pin; render the four static scenes (`Scene.astro` file, structure, focus, calls) in the normal story layout.
- No JS → the same static scenes (the section is rendered as static scenes, and the script swaps in the animated markup when it runs; or the animated markup is rendered with `hidden` and revealed by the script).
- Resize → re-scale the window (the `data-fit` script) and re-render at the current `p`; the keyframes in design space don't change.

## 10. Changes from E1 (review of 2026-12-13)

Accepted from Sonnet's E1 report, and decided in review. Where they differ from §4–§5, these win.

- **B0 ends at the first visible fold.** The camera scrolls line 1 → line 168 in B0. The five functions above `runLoop`
  (`agentLoop` … `createAgentStream`) fold at the start of B1 as a **catch-up cascade** (stagger 0.002, duration 0.014), mostly above
  the visible area; the camera is anchored at the gap before `runLoop` and reads down from there.
- **No circular schedule.** The camera follows the top of the first unfinished group, which does not move while that group folds; only
  the stepwise offset (the sum of finished folded heights) is smoothed (moving average ±0.03 in p).
- **The fold draws its own border**: four 1-px edge elements that translate and scale with the clip (a scaled border distorts; the clip
  alone loses the bottom and right edges). The right edge clips too, from the code's width down to the card width (210).
- **`runLoop` is the hero fold**: its own duration (≈ 0.06 of p, overriding MAX) and a gentler easing (`easeInOutSine`), so its
  middle is not the fastest part. Other functions keep MIN 0.005 / MAX 0.012 / K 0.00008 per line / overlap 0.6.
- **Cards stay readable: 210 × 46, and the camera does not fit the whole column in B1.** Zoom goes 1.0 → about 0.85; the top of the
  column scrolls out of view as the fold front moves down. The full set of 24 comes back into view in B2's grid. (E1 shrank cards to
  32 px and zoomed to 0.6 to fit the column; the result was unreadable.)
- **The schedule ends by p = 0.43**, followed by a hold of the finished column until 0.45. The camera pans horizontally from the
  code's centre to the card column over the last 45% of B1.
- **Camera smoothness is measured on numbers, not pixels**: sample the camera (cx, cy, s) at 1,000 values of p in [0, 0.45]; no jump
  in cy larger than 3× the median step, and no reversal of direction in cy within B1 except the deliberate pan.

### After E1b (review of 2026-12-13): E1 passed

- **Cards are 240 × 46** (210 cut most names). Header: icon, name, lines; sub-line: the function's first line of code (it is what the
  header cross-fades from). The B2 grid uses 240-wide cards: 3 × 240 + gaps fits the canvas next to the side bar.
- **Camera smoothness is measured relative to the fold-front anchor** (what moves on screen), not in raw world y: the catch-up cascade
  removes ~2,700 px of world height above the anchor while the anchor holds still, which is invisible. E1b: max step 2.06× the median,
  no reversals.
- Heights interpolate geometrically, `H · (F/H)^f`, and the width collapse finishes by f = 0.6, so a long function reads as folding
  before its bottom edge is in view. The fold line drifts 0.4 → 0.8 over the last 40% of B1. SCHEDULE_END 0.43, ZOOM_END 0.85.
- **F3 moves to p = 0.16** (review, from the E1b strip): at 0.145 `runLoop` shows only its stripe and box; at 0.16 it is card-width,
  closing, with the earlier cards above it.
- **The header cross-fade must not print the name twice.** At 0.16 the code's first line (`async function runLoop(`) and the card
  header (`ƒ runLoop`) are both about half visible at different x positions. Either finish the code's fade-out before the header
  passes 30% opacity, or place the header so its name sits where `runLoop` sits in the code line and slides to its card position.

### After E2 (review of 2026-12-13): E2 needs one fix round (E2b)

Accepted from Sonnet's E2 report:
- The open card is **400 × 480** and keeps that size in B4 (520 did not leave room for three columns).
- The edge SVG needs `max-width: none` (base.css sets `svg { max-width: 100% }`; inside the zero-width world it collapses to 0).
- The mask path uses `pathLength="1"`, so the draw goes from dashoffset 1 to 0 and no length needs measuring.
- The camera for p ≥ 0.45 is a chain of eased lerps between keyframes (end of B1 → grid → focus → call tree).
- The side bar is an overlay; while it is in, the canvas centre is shifted right by half its width.
- Caption fades are 0.017 wide and end at each beat boundary, so a beat's last frame still shows its own caption.
- **Callee cards stay compact (240 × 46, one line: lines · called at N, chip on the right).** They are the same elements as the grid
  (A5); the static scene's taller cards are not a target. E2 criterion 2 compares content, edges and lit lines, not card anatomy.

Decided in review (from the frames):
- **F8 is too small.** At zoom 0.82 with the side bar in, runLoop's code is about 7 px on screen and the tree uses the middle third of
  the canvas. In B4 the **side bar slides out** (0.72–0.78, the reverse of its B2 entry; the crumb stays) and the camera fits the
  final tree to the full canvas: zoom about 1.0, runLoop's code ≥ 10 px on screen at 1440 × 900, as in F6. The static `calls` scene
  has no side bar either.
- **No callee is visible until it clears the open card.** At F7 one grid card shows as a sliver left of runLoop, and
  `failToolCallsFromTruncatedMessage` is half under runLoop's right edge. A callee's opacity is 0 while its left edge is left of
  runLoop's right edge + 8, then ramps to 1 over its remaining travel. It is still a pure function of p (its x is).
  Faded grid cards are exactly 0 opacity in B3/B4 (no 0.02 slivers).
- **The code inside the open card stops with line 259 at the top, on a line boundary** (no half-cut line), as in the static scene.
- **Caption labels use the story's action style** (`StoryStep.astro`'s `.action`: the small button of L13), the same for all five.
  In E2 "Focus" renders in a different font from "Structure" and "Show Calls".

### After E2b (review of 2026-12-13): E2 passed

- B4 camera fits the call tree at zoom ≈ 1.075 with the side bar out; gaps open card → column 2 → column 3 are **40** design px
  (56 needed zoom ≥ 1.056 for 10 px code and left no margin).
- The "clears its caller" rule applies per column: column 3 is measured from `executeToolCalls`' right edge. An edge draws only as
  far as its card has cleared, so no edge draws toward an invisible card.
- The grid fade in B3 runs 0.60–0.66.
- Open for E3: `roundtrip.mjs` compares PNG byte hashes and reports DIFFERENT at p = 0.1 and 1; it must compare pixels (threshold 8)
  before E1 criterion 6 counts as passed. The status bar shows `953 lines` in B0–B1 and B4 but not in B2–B3: pick one rule (it
  belongs to the editor; hide it from B2 on).

### After E3 (review of 2026-12-13): E3 passed, Safari pending

- **Phones (≤ 767 px) get the static scenes** (option c). The window there is 366 px wide and the code would be about 4 px on screen;
  shortening the section or folding fewer groups cannot fix that. Performance was not the reason. Mechanism: an inline `<head>`
  script adds `html.anim` only when JS is on, motion is not reduced and the width is > 767 px; `fold.ts` starts only under that class;
  `?anim` forces the animation for lab measurements.
- Edge masks cover only the call tree (a 3000 × 3000 mask re-rasterised every frame cost 33–50 ms frames on throttled phones).
- Resize keeps p (the 600vh section changes its scroll range with the window height).
- Desktop: worst frame 16.8 ms; one cold 33 ms frame in 1 of 5 runs, not reproducible at the same p; accepted.
  Page weight ≈ 29 KB gzipped (budget 60).
- **No-JS windows are not scaled**: `Window.astro`'s fit needs JS, so without it the 1100 × 700 window is clipped to its column
  (the grid loses a column, the call tree loses column 3). This also affects the home page. Fix in S4 with a CSS default scale
  (CSS `zoom` or a width-stepped scale on the window wrapper) that the script then replaces. Not "slight": fix it.
- Safari is checked by hand (it needs "Allow JavaScript from Apple Events" to be driven): smooth scrub, no clip-path flicker, no
  text blur at the zoom steps.

### After S1–S3 (review of 2026-12-13): on the home page

- **Anchors land on settled frames**: `#file` 0.05, `#structure` 0.56, `#focus` 0.70, `#calls` 0.985 (inside the final hold; at 1.0
  the stage is about to un-pin). Overrides 04 S3's 0.5 / 0.66 / 0.95.
- **The stage follows the page grid on the left, bleeds on the right.** The caption column starts at the page wrap's left edge
  (the same x as every other heading; it was at 24 px). The window may extend past the wrap to a 24 px viewport gutter, so F8's
  code stays ≈ 10 px (inside the wrap it would be ≈ 8.6 px). The one animated moment is allowed to be wider; nothing else is.
- **The stage sits below the top bar**: sticky `top: var(--topbar-h)`, height `100vh − top bar`, window centred in that area.
- **The joins match the story's rhythm**: the space from the intro to the window, and from the window to scene 5, equals the gap
  between two static story scenes (it was ≈ 250 and 270 px).
- Static fallback scenes keep the full home-page copy; the animated captions keep the short copy.
- `astro check` errors in `Scene.astro` come from the tour type in `src/demo/pi.ts` missing `title`, `id`, `stop`, `qualname`: fix the type.

### After P4b (review of 2026-12-13): S1–S3 accepted

- Caption column 320 px (`clamp()`), gap ≈ 48 px; window 897 × 571 at 1440 × 900 (scale 0.815). Code at F6 10.8 px, F8 10.1 px;
  at 1280 × 720: 10.3 / 9.6 px.
- Top bar height is one token; the stage is sticky below it; p runs from the section top reaching the bar to its bottom reaching
  the viewport bottom.
- `--story-gap: 120px` for every join. **The fold's joins are set by JS** (`fold.ts` measures the stage's empty space and sets
  negative section margins). Watch for layout shift: in S7 Lighthouse CLS must be ≤ 0.02; if not, move the margins to CSS
  (the stage height and window size are known from the viewport alone).

### After S4–S7 (review of 2026-12-13): the scroll story is built

Lighthouse (built site): mobile 99 / 100 / 96 / 100, CLS 0.035; desktop 100 / 100 / 100 / 100, CLS 0.010. No-JS windows scale by
CSS (size container); the fold's join margins are CSS; one heading set exposed at a time (a11y.mjs); /lab out of the sitemap,
noindex, disallowed in robots.txt.

Polish, not blocking:
- **Mobile CLS 0.035** comes from the hero text re-flowing when the web font swaps in (outside the fold). Fix with fallback font
  metrics (`size-adjust` / `ascent-override` on a local fallback, or Astro's fonts API which generates them) and preload the two
  hero weights. Target ≤ 0.02.
- **Skip link** shows at x = 14 when focused; place it on the page grid (wrap left edge).
- Best practices 96 on mobile is Lighthouse's font-size audit on the replica's code (aria-hidden, a picture): accepted.
- The contrast fixes changed shared tokens (faint text, replica faint, lit-line tint): check light mode by eye once.
- Safari by hand: still pending.
