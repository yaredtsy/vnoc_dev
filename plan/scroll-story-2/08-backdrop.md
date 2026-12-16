# 08. The backdrop: lines and quiet motion behind the page

Asked 2026-12-14, after T4: "add some lines and some animations in the background, as many dev tools do, instead of being pure
blank."

```
backdrop
├── 1. the idea              the page is drawn on V-NOC's own canvas: rails, joins, a few signals
├── 2. the layers            L1 rails and joins · L2 signals · L3 the glow behind the window
├── 3. per section           hero · the circle (pinned) · real · install · status · who
├── 4. rules                 the replica stays the brightest thing; budgets; reduced motion; light mode
└── 5. the experiment (E9)   three levels on /lab/backdrop; you pick
```

## 1. The idea

Not decoration from outside: the page borrows the product's own drawing. V-NOC draws nodes joined by edges on a dotted canvas,
and a call edge is a dashed line. The backdrop is that canvas, very faint: **construction lines** that frame the content (the
"rails" many dev tools use), **joins** where sections meet, and now and then a **signal**: a short bright dash travelling along a
line, like a call going down an edge. The page stays quiet (tokens.css: "the replica is the one thing that draws the eye"); the
backdrop is felt more than seen.

## 2. The layers

| | What | Look | Motion |
|---|---|---|---|
| **L1 rails and joins** | Two vertical 1 px lines at the content edges of `.wrap` (1200 max, 16 px in), full page height. A horizontal 1 px line at each section join, from rail to rail, extended 48 px past each rail and fading out. A small `+` (9 px, 1 px strokes) where a join crosses a rail. | `--border` at 60 % (dark) / 100 % (light). In the hero, a dot grid (the canvas's own, 24 px) between the rails, masked by a radial fade so it is strongest behind the hero window and gone by its edges. | none |
| **L2 signals** | A 1 px × 64 px dash with a soft tail (linear-gradient, head at full colour) that runs down a rail, or along a join from one `+` to the other. | Head `--edge-call` (blue, the call edge's colour); one in four is `--brand` (green). | One at a time per rail, a run every 7 – 11 s (random from a fixed seed, so screenshots are repeatable), 2.4 s per run (`easeInOutSine`). Joins fire once, when the join enters the view. |
| **L3 the glow** | A soft radial light behind the replica window (hero window and the circle's window), 60 % of the window's width, blurred. | Dark only: `--edge-call` at 6 % in C3 – C6 (focus, calls, read, docs: the blue of selection), `--brand` at 6 % in C7 – C8 (the tour's green), none in C1 – C2 and C9 (the editor). Light mode: none. | Driven by scroll in the circle (opacity cross-fade between the two colours at chapter joins, `render(p)`), static in the hero. |

## 3. Per section

- **Hero:** rails, the dot grid fading out from behind the window, the glow; signals on both rails.
- **The circle (pinned):** rails and the glow only. **No signals while the stage is pinned**: the story's own motion is the
  point, and a moving dash at the edge of the eye would compete with flights. Signals resume after the section.
- **Real, install, status, who:** rails and joins; a join's signal fires when it enters the view; rail signals run.
- **Top bar and footer:** no backdrop (they are solid).

## 4. Rules

1. **The replica stays the brightest thing.** No backdrop pixel is brighter than `--text-faint` except a signal's head (a few
   pixels, moving). Text contrast on `--bg` doesn't change (the lines never pass under text: the rails are outside `.wrap`'s
   padding, the joins sit in the `--story-gap` / block gaps).
2. **Compositor only.** Lines are static CSS (borders, gradients) in one `position: absolute` layer under `main`
   (`pointer-events: none`, `aria-hidden`). Signals animate `transform` only (CSS keyframes, no JS per frame). The glow is one
   element, `opacity` only. No canvas, no WebGL, no library.
3. **Budgets** (04 §10 still holds): no new frame over 20 ms; render(p) +0.1 ms at most (the glow is one opacity write);
   ≤ 4 signals in the DOM; ≤ 3 KB gzipped added; CLS unchanged (the layer is out of flow).
4. **Pause when unseen:** signals stop when the tab is hidden, when their rail segment is off screen (IntersectionObserver
   toggles `animation-play-state`), and while the circle is pinned.
5. **Reduced motion:** L1 and the static glow stay; no signals. **No JS:** L1 only. **Phones (≤ 767):** the rails sit at 16 px
   from the edges; no signals on rails (joins only); no dot grid.
6. **Light mode:** rails and joins in `--border`; signals at 70 %; no glow.

## 5. The experiment (E9)

Build it on **/lab/backdrop** (noindex): a copy of the home page with the backdrop, switchable by `?v=`:

- **`a` quiet:** L1 only (rails, joins, `+`, hero dot grid). No motion.
- **`b` signals:** `a` + L2.
- **`c` full:** `b` + L3 (the glow, scroll-driven in the circle).

You scroll the three in Chrome (and Safari), pick one (or ask for a mix), and it goes on the home page as T5.
My recommendation is **`c`** if the glow reads as light and not as fog; otherwise **`b`**.

## 6. After E9 (review of 2026-12-15): it works, but it's too faint to replace "blank"

Opened: out/e9/hero-c.png, circle-G5.png, circle-G14.png, join-circle-story.png, join-install.png. The rails, joins, `+` marks and a
join signal are there, and nothing passes under text (0 pixels in 7 configurations). But at 60 % of `--border` the lines are 10 – 14
levels above the background: at normal viewing they read as blank, which is what you asked to change. The glow at G5 / G14 can't be
seen at all, and the hero dot grid is hidden behind the window.

Accepted (Sonnet's proposals):
- Phone rails at 8 px from the edges (text starts at 16). At ≥ 1216 the rails sit on `.wrap`'s outer edge.
- The glow is the window's own box with a blurred shadow (clipped before the caption and the rail), not a radial 60 % of the window.
- Joins hang 56 px below each section's top, in the gap above the heading.
- Signals are removed, not frozen, while any part of the circle is pinned.
- Weight budget 4 KB gzipped (was 3). `:has()` and `overflow-x: clip` are fine (Safari ≥ 16); without `:has()` the joins just
  don't draw.
- Hero rail signals are visible only above the hero window: fine.

Changed:
- **Stronger L1:** rails and joins at 100 % `--border` in dark too; `+` marks one step brighter (`--text-faint` at 35 %).
- **The dot grid moves to the side margins**: the strip outside each rail (beyond `.wrap`), full page height, the canvas's 24 px
  dots, fading toward the rail (mask). It is empty space today, and it's where dev-tool sites put their texture; it never reaches
  text. Below 1300 px wide the margins are thin and it fades out by itself. The hero's in-band dots go.
- **The glow at 12 %** (was 6 %), so it can be seen; you judge it.
- **A strength knob for you:** with `?debug`, sliders for rail opacity, dot opacity, glow strength and signal interval, with the
  values shown, so you can tune by eye and send the numbers back.

## 7. After E9b (review of 2026-12-15): visible now; your turn to tune

Opened: out/e9b/join-install.png, circle-G5.png, debug-panel.png. The rails, joins, `+` marks and the margin dots read at normal
viewing; the glow shows as a blue haze around the window at G5. Text check 0 in all 7 configurations; CLS 0.0001 / 0.0000; weight
3.64 KB gz; cold scrolls within 04 §10 (one 33 ms frame at p 0.3142, run 2).

One defect, for T5: **the glow has a hard vertical edge** where it is clipped before the caption (x ≈ 493 at G5) and a visible top
edge, so it reads as a lighter rectangle. Fade the clip (a mask gradient over the last ≈ 48 px) instead of cutting it.

Next: you open `/lab/backdrop?v=c&debug`, scroll, tune the four sliders (rail opacity, dot opacity, glow strength, signal
interval), and send the values (or pick level a / b). Those become the defaults in T5, which puts `<Backdrop />` on the home page.

## 8. Level d: the neon grid (asked 2026-12-15)

You asked for one more option: a grid with neon lights moving. It is a fourth level, `?v=d`, next to a / b / c, so you can compare.

- **The grid:** square cells, 48 px, 1 px lines, over the whole page, in a **fixed layer** (`position: fixed`, the viewport's
  size, behind `main`): the content scrolls over a still grid, so the layer is never taller than the screen. A vignette mask fades
  it toward the top bar and the bottom edge, and it fades out behind the replica window (the window is opaque anyway).
- **The neon:** short lights (a 2 px line with a 40 px bright head and a fading tail, plus a soft bloom made once with a static
  blur, never an animated one) that run along the grid lines and **turn at intersections**: a path of 3 – 6 straight runs, picked
  from a fixed seed, like a call routed through a circuit. Colours `--brand` (green) and `--edge-call` (blue); at most 5 at once;
  each run `transform` only. They stop while the circle is pinned (the story is the motion there) and when off screen / tab hidden.
- **Text:** a grid can't avoid text the way rails do, so the rule changes for level d only: the grid stays under 8 levels above
  `--bg`, and every text element keeps its contrast ratio (measured on the rendered page, ≥ 4.5 and within 3 % of today's). The
  neon lights avoid text: a path never crosses a text box (checked when the path is picked, against the boxes in view).
- **Light mode:** the grid in `--border`; the neon at 60 %, no bloom.
- **Reduced motion:** the grid, no neon. **Phones:** a 32 px grid, at most 2 lights, none while scrolling fast.
- Level d keeps the rails, joins and glow of level c (so d = c + the grid + the neon), and replaces the rail signals with the neon.
- **Sliders** (`?debug`) for d: grid opacity, cell size, number of lights, light speed.

Also in this round, from §7: fade the glow's clipped edge.

## 9. Carry into T5 (from F1b, 2026-12-15)

The home vs `/lab/circle` window comparison is no longer 0: 14 – 904 px in every G frame, and the same with the old icon restored,
so F1b didn't cause it. Something since T4 (F1's top bar, or E9's hook in circle.ts) shifts one page against the other. T5 touches
the home page anyway: trace it there first and bring the comparison back to 0 (apart from §19's G10 / G11) before adding the
backdrop.
