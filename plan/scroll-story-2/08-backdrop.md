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
