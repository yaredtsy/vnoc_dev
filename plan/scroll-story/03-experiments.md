# 03. Experiments

Three experiments, in order. Each answers questions the build depends on, in a lab page that nothing else uses. **A failed experiment
is a result:** bring it back, change `02`, re-run. Don't carry a workaround into the build.

| | Question | Lab page | Pass when |
|---|---|---|---|
| **E1** | Does the rolling fold read well and run smoothly? (B0 + B1) | `/lab/fold` | the eight checks below |
| **E2** | Do grid → focus → call tree work with reused cards and drawn edges? (B2–B4) | `/lab/fold` (extended) | the seven checks below |
| **E3** | Is it fast and correct on real devices and browsers? | the same page | the numbers below |

## E1 · The rolling fold

**Build:** the section, the sticky stage, the window chrome (no side bar), the file split into groups, the cards, `render(p)` for B0 + B1 only, `?p=` and `?debug`.

**Pass:**
1. F1, F2, F3, F4 of `01 §3` look as described (frames rendered with `scripts/lab/frames.mjs`).
2. At F3 one can see, in a single frame, that one function is turning into a card: stripe, partly clipped code, card frame, the header text.
3. Every function ends as a card with its real name and line range; the column order is the file order.
4. No visible jump of the camera at any p in [0.12, 0.45] (check 40 frames at 0.12 + k·0.00825: consecutive frames differ smoothly).
5. A 3-line function (`shouldTerminateToolBatch`) is visible as a fold for at least 1% of p; `runLoop` folds over no more than 4% of p.
6. Scrolling back from F4 to F1 restores the file exactly (F1 rendered after a round trip equals F1 rendered fresh, pixel diff ≈ 0).
7. Chrome performance trace of a full scroll of the section: no frame over 20 ms in B1 on the dev machine.
8. The code text stays sharp (not a blurry scaled bitmap) at F2 and F3.

**Report:** the four frames, the 40-frame strip (as one contact sheet image), the trace's worst frame time, the schedule numbers (MIN, MAX, overlap) that worked.

## E2 · Grid, focus, call tree

**Build on E1:** B2 (grid + side bar + chrome change), B3 (focus, two-face open card), B4 (zoom out, reused callee cards, masked dashed edges), the captions.

**Pass:**
1. F5, F6, F7, F8 look as described.
2. F8 matches the static calls scene (`Scene.astro`, `scene="calls"`) in layout and content: same cards, same call-site lines lit, same edges, code from line 259, filling the canvas the same way. Card anatomy may differ: the callees stay compact (02 §10, After E2).
3. The four callees visibly come *from* the grid (between F6 and F7 they're seen travelling, not appearing).
4. Edges start exactly at the lit call-site lines in `runLoop`'s code and end at the callee cards' left edge, at every p in [0.78, 1].
5. The open card's code is readable at F6 (font ≥ 10px on screen at a 1440 × 900 window).
6. Captions change at the beat boundaries and never overlap each other at more than 50% opacity.
7. Round trip 1 → 0 → 1 gives the same F8.

**Report:** the frames, a 30-frame strip for p ∈ [0.70, 1.0], anything in `02 §6–7` that had to change.

## E3 · Performance and devices

**Measure on the E2 page:**

| Check | Target |
|---|---|
| Chrome trace, full scroll, desktop | no frame > 20 ms; total script per frame < 4 ms |
| Safari (macOS) | smooth by eye; no clip-path flicker; no text blur |
| Firefox | smooth by eye |
| iPhone (Safari) or a phone emulation with 4× CPU slowdown | usable; if not, decide: shorter section, fewer visible groups, or the static fallback on phones |
| `prefers-reduced-motion` | static scenes shown, no pinning |
| JS disabled | static scenes shown |
| Resize during the sequence | re-scales, no jump in p |
| Page weight added | HTML + JS of the section ≤ 60 KB gzipped |

**Report:** a table of the results, and the decision for phones.
