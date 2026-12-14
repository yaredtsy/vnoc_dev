# 03. Choreography: every motion, in order

```
choreography
├── 0. how to read the tables      local time t, overlap, easing names
├── 0b. C1 → C2                 the column lands where the grid starts
├── 1. C3 focus                    the row rises; the card goes big and to the side; a beat; it opens
├── 2. C4 show calls               rows lift off and become cards
├── 3. C5 read the slice           close, the ring slides along the edge, open
├── 4. C6 docs                     the panel, pi's page, the scrubbed diagram
├── 5. C7 the tour opens           pull back, the stage pushes up, the route, two arrivals
├── 6. C8 the tour                 one stop, as a pattern; the large diagram
├── 7. C9 back                     cards land in their rows; the window returns to the code
└── 8. rules for every motion
```

## 0. How to read the tables

- `t` is the chapter's local time, 0 → 1 (from 02 §2's vh). A row `0.10 – 0.35` runs over that part of the chapter.
- Easing: **travel** `easeInOutCubic` · **arrive** `easeOutCubic` · **leave** `easeInCubic` · **camera** `easeInOutSine` (slower
  ends) · **reveal** (clip) `easeInOutCubic`.
- **A hold** is a stretch where nothing moves: every chapter ends with one (≥ 0.10), so a reader who stops scrolling sees a settled
  frame and the anchors land on it.

## 0b. C1 → C2 · the column lands where the grid starts (E8 fix)

E8 (by hand): at the end of C1 the column of 24 sits centred; then in C2's first 30 % it slides ≈ 150 px left (p 0.190 – 0.218,
measured) before the grid spreads. It reads as a correction, not as motion. Rule:
- **The fold carries the column to its C2 place.** Over C1's last stretch (the fold's tail, t ≈ 0.75 – 0.95 of C1, while the zoom
  goes to 0.6) the camera's `cx` eases (camera easing) so the column ends C1 at the screen x it has when C2 *starts* spreading:
  the x of grid column 1 in G3, with the side bar's 180 already accounted for. C1 still ends with its hold; nothing moves in it.
- **C2 does not move the column sideways.** The C2 zoom (0.6 → fit) is anchored on the column's left edge, so the cards of grid
  column 1 keep their screen x (± 1 px) through C2; the cards of columns 2 and 3 travel right out of it; the side bar slides in
  over the empty space on the left. No card's screen x may move left in C2.
- The same fix applies to scroll story 1 (`fold`, the home page): C1 – C2 equality between `/lab/fold` and `/lab/circle` stays.
- **Built (E8a):** the zoom is 0.85 from the fold's end, so C2 changes only `cx` (by side bar / 2 ÷ zoom) and `cy`; the column
  glides over p ≈ 0.125 – 0.186 and holds 323.8 px through C2 (04 §16).

## 1. C3 · Focus (110vh)

| t | Side bar | Canvas | Camera |
|---|---|---|---|
| 0.00 – 0.08 | `runLoop` row gets the selection (blue fill grows from the left over 0.04, as a click) | runLoop card gets the ring | — |
| 0.06 – 0.30 | the other rows fade (opacity 1 → 0, *leave*) and collapse (their slots close: each row below `runLoop` translates up by the height of the rows that left above it; computed per row, transforms only) | other cards fade to 0 and scale to 0.96 | — |
| 0.18 – 0.42 | the `runLoop` row **slides up** to the first slot under `agent-loop.ts` (*travel*) | — | — |
| 0.10 – 0.50 | header text cross-fades `STRUCTURE` → `STRUCTURE · FOCUSED` | runLoop card **grows and moves left**: from its grid slot to its call-tree slot (x = left column), scale up to the open card's width ratio (*travel*). Still a header-only card | zoom 0.85 → 1.15 and pan toward the card's destination (*camera*), arriving with the card |
| 0.50 – 0.60 | — | **the beat**: nothing opens yet | still |
| 0.60 – 0.85 | — | the code face is revealed top-down (two-face clip, scroll story 1 §6), the small face fades; chips `▸ 4 calls · 1 doc` fade in at 0.80 – 0.88 | still |
| 0.85 – 1.00 | hold | hold | hold |

The card arrives at the place it will stay for C4, so C4 starts with no camera move on runLoop.

## 2. C4 · Show Calls (160vh)

A **flight** is one element in the fly layer (04 §3) that starts as a copy of a side bar row and ends as a card on the canvas. Its
position, scale and look are interpolated between the row's box (window space) and the card's box (window space, through the camera).

| t | What |
|---|---|
| 0.00 – 0.06 | the `▸ 4 calls` chip lights and turns `▾` |
| 0.04 – 0.16 | the side bar comes back into focus (it had only `runLoop`): **4 child rows fade in under `runLoop`**, indented one level, dim (opacity 0.6), in call order: `declareToolChanges`, `streamAssistantResponse`, `failToolCallsFromTruncatedMessage`, `executeToolCalls` |
| 0.14 – 0.62 | **four flights**, staggered 0.10, each 0.18 long. A flight: (1) the row brightens and **lifts** (scale 1.04, a 1-px border appears) over its first 15%; (2) it **travels** on a gentle arc (control point above the straight line, so it reads as a throw, not a slide) to its slot in column 2, while it **morphs**: width 180 → 240, height 22 → 46, the row's look cross-fades into the card's look (stripe, name, the second line `lines … · called at N`) between 30% and 70% of the travel; (3) it **lands** with *arrive*. The row in the side bar stays, marked as on the canvas (the small count badge, as the product does) |
| as each lands | its dashed edge draws from runLoop's lit call-site line to the card's left middle (mask draw, scroll story 1 §7), over 0.06 |
| 0.60 – 0.66 | `executeToolCalls` card: `▸ 2 calls` → `▾`; two child rows fade in under it in the side bar |
| 0.64 – 0.90 | two flights to column 3, bottom card first (`…Parallel` 0.64 – 0.82, then `…Sequential` 0.72 – 0.90), entering from above; edges draw |
| 0.80 – 0.92 | the side bar slides out to the left; the camera fits the whole tree (zoom ≈ 1.075, scroll story 1 "After E2b") |
| 0.92 – 1.00 | hold (= scroll story 1's F8) |

The code inside runLoop scrolls to 259 during 0.10 – 0.40 (as in scroll story 1), so the lit lines 279 / 280 are in view before
their callees fly.

## 3. C5 · Read the slice (110vh)

| t | What | Camera |
|---|---|---|
| 0.00 – 0.22 | runLoop's code face closes bottom-up (the reveal reversed); chips fade; card returns to header size at the same top-left | — |
| 0.18 – 0.45 | **the ring slides along the edge** from runLoop's header to `executeToolCalls` (the ring is its own element: a rounded rectangle that travels on the edge's path, morphing from runLoop's box to executeToolCalls' box). runLoop's ring fades as the travelling one leaves | pans to centre `executeToolCalls` (*camera*), zoom 1.075 → 1.2 |
| 0.45 – 0.52 | the travelling ring settles on `executeToolCalls`; the card brightens; the other cards dim to 0.5 | arrives |
| 0.55 – 0.85 | `executeToolCalls` opens (two faces): 16 lines, 520–535, lines 532 and 534 lit (its calls); footer `▾ 2 calls · 1 doc` | still |
| 0.85 – 1.00 | hold | |

## 4. C6 · Docs (170vh)

| t | What | Camera |
|---|---|---|
| 0.00 – 0.06 | the `1 doc` chip lights | — |
| 0.04 – 0.20 | the **docs panel slides in from the right** (translateX from 100% to 0, *arrive*), header `DOCS · executeToolCalls`, the page's title and lead visible | shifts left so the open card stays fully in view beside the panel |
| 0.20 – 0.70 | **the diagram plays**: the page scrolls inside the panel until the figure is in view (0.20 – 0.28), then the clock `at` goes 0 → 16 linearly over 0.28 – 0.70. Bars grow (scaleX from their left edge, never `width`), letters appear when a bar is whole, chips land at their tick; the status line shows the page's `words(k)` for the current tick |
| 0.70 – 0.86 | the page scrolls on to `Detail`; the first `<details>` (*The rule, in the code*) opens (its body revealed by clip) |
| 0.86 – 1.00 | hold; the file chip `.vnoc/…/sequential-or-parallel.html` is visible at the panel's foot | |

**The diagram's clock is a pure function of p.** Scrolling back un-grows the bars.

## 5. C7 · The tour opens (90vh)

| t | What | Camera |
|---|---|---|
| 0.00 – 0.18 | docs panel slides out right (*leave*); `executeToolCalls` closes | — |
| 0.10 – 0.45 | — | **pulls back**: zoom 1.2 → ≈ 0.7, centred on the future six-stop layout (wider than the call tree: one column added at each side) |
| 0.20 – 0.45 | the **tour stage pushes up** from the bottom edge (translateY 100% → 0, *arrive*); the canvas area shrinks by the stage's height (the camera's frame shrinks with it, 04 §5) | |
| 0.30 – 0.50 | the stage shows the **cover** (title, question, `by pi`, `pinned at bb08668`, `8 stops · 6 in this file`) | |
| 0.30 – 0.50 | the side bar slides back in as the **route**: `TOUR` header, 8 rows (s1, s2 dim with `agent.ts`), the six stops lit | |
| 0.45 – 0.80 | two flights from route rows: `runAgentLoop` (s3 row) → left of runLoop; `executePreparedToolCall` (s8 row) → right of `…Sequential` (same flight as C4) | |
| 0.55 – 0.85 | the three non-stop cards dim to 0.3 (`declareToolChanges`, `failToolCalls…`, `…Parallel`); dashed call edges fade to 0.3; **green route segments draw** s3 → s4 → s5, s4 → s6 → s7 → s8 (the tour's own `from` links) | |
| 0.85 – 1.00 | hold on the cover | |

## 6. C8 · The tour (330vh)

**One stop, as a pattern** (45vh; times are the stop's own 0 → 1):

| t | What |
|---|---|
| 0.00 – 0.30 | the ring leaves the last stop and travels **along the green route** to this one (as in C5); the route row highlight moves down one row; `stop n of 6` updates at 0.15 |
| 0.00 – 0.35 | the camera **slides and centres** the stop's card (*camera*). Stop 1 only: it also **zooms in** from the C7 overview (0.7 → 1.1); stops 2–6 keep the zoom |
| 0.20 – 0.40 | the stage's content cross-fades: header `● n ƒ name agent-loop.ts:line`, the code pane scrolls to the step's lines (they light), the step's title and text fade in beside them |
| 0.40 – 1.00 | hold (reading time) |

**A large diagram** (stops 2 and 5, +30vh after the stop's hold):

| t | What |
|---|---|
| 0.00 – 0.25 | the small diagram in the stage text **grows into the overlay** (the overlay is over the window, 04 §6): it travels from its box in the stage to the overlay's fit box, scaling up; the window behind dims to 0.4 |
| 0.25 – 0.75 | hold, open (the reader reads the flow) |
| 0.75 – 1.00 | it **shrinks back** into its place in the stage; the window undims |

## 7. C9 · Back (130vh)

| t | What | Camera |
|---|---|---|
| 0.00 – 0.15 | the tour stage slides down and away (*leave*); the canvas frame grows back | — |
| 0.05 – 0.25 | the route cross-fades into the **structure tree**: every row of `tree.json`, in tree order; rows of nodes still on the canvas are dim (they are "away") | pulls back to fit all 9 cards |
| 0.25 – 0.75 | **nine flights home**, the reverse of C4: each card lifts, travels on an arc to **its own row** in the tree, morphing card → row, and lands; its row lights up (opacity 0.4 → 1, a short highlight that fades). Order (E7): executePreparedToolCall, …Sequential, …Parallel, executeToolCalls, streamAssistantResponse, failToolCalls…, runAgentLoop, declareToolChanges, runLoop last. Each 0.10, one every 0.05, over 0.25 – 0.80. Edges and route lines retract (the mask draw reversed) as their cards leave | — |
| 0.70 – 0.88 | the empty canvas fades; the **editor returns**: tab bar slides back, the code of `agent-loop.ts` at line 1 fades in, the ruler and `953 lines` return. The side bar keeps the tree; nothing is selected | the camera is reset to the editor's (line 1, zoom 1) under the fade, so no camera move is seen |
| 0.88 – 1.00 | hold on G20 | |

## 8. Rules for every motion

- **One thing leads at a time.** Overlaps exist so motion doesn't stop-start, but in any frame one motion is clearly the main one
  (it is the largest or the brightest). A frame with three things of equal weight moving is sent back.
- **Nothing pops.** Every element enters by moving or by a fade of ≥ 0.04 of its chapter; nothing changes state in one frame.
- **Things go where they came from.** A row that flew to the canvas flies back to the same row; a panel that slid in from the right
  leaves to the right.
- **The camera never moves while a card is in flight toward a moving target**, except where the tables say so (C3's grow-and-move,
  where card and camera arrive together).
- **Holds are sacred**: ≥ 0.10 at every chapter's end; the anchors land in them.
