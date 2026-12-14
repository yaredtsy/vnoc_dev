# 01. Storyboard

```
storyboard
├── 1. the stage           what is pinned, how big, where the caption is
├── 2. the five beats      B0 – B4 by progress p, what moves, the caption
├── 3. the frames          eight frames to hold a build against
└── 4. timing              how long it feels at reading speed
```

## 1. The stage

- A section `#fold` about **600vh** tall. Inside it, a **sticky stage** `top: 0; height: 100vh`.
- The stage holds two things side by side on desktop (≥ 1024px):
  - **the caption column** (4/12): the product word (`agent-loop.ts`, `Structure`, `Focus`, `Show Calls`), a heading, one sentence. Captions cross-fade between beats.
  - **the window** (8/12): the replica's chrome (title bar with crumbs, activity bar; the side bar appears in B2) around **the world**, a large layer the camera moves over.
- The window is drawn at a fixed design size, **1100 × 700**, and scaled to fit (like `Window.astro`). All coordinates below are in that space.
- Phone (< 768px): caption on top (short), window below, same scrubbing, section shortened to ≈ 450vh. E3 decides if it is good enough; if not, phones get the static scenes (A8).

## 2. The five beats

`p` is scroll progress through the section, 0 at the top, 1 when the stage releases. Ranges are a starting point; E1/E2 tune them.

### B0 · The file · `p 0 → 0.12`
- **On screen:** an editor: tab `agent-loop.ts`, line numbers, the real code at full size (12px/17px in design space), the overview ruler on the right with a thumb.
- **Moves:** the code scrolls by itself with the page, fast: from line 1 to about line 170 over this beat (the camera moves; the text never reflows). The ruler thumb moves with it. A small counter in the status bar: `953 lines`.
- **Caption:** `agent-loop.ts` · **953 lines. Where do you start?** · *This is the loop at the heart of pi, an open source coding agent.*

### B1 · Functions fold into nodes · `p 0.12 → 0.45`
- **On screen:** the same editor. A **fold line** sits at 40% of the window height.
- **Moves:** the camera keeps reading down the file, now steadily (the fold front stays near the fold line). As each function's first line reaches the fold line:
  1. its lines get a kind stripe in the gutter (function purple) and a faint box: *this is one function*;
  2. the block **folds**: its code is clipped from the bottom up toward its first line while a card frame closes around it; the first line (`async function runLoop(`) cross-fades into the card header (`ƒ runLoop 173–331`);
  3. the code below slides up to close the gap (the file gets shorter).
  Gaps between functions (imports, types, comments) shrink to a thin 8px spacer and fade to 20% opacity.
- **Camera:** zooms out gently from 1.0 to about 0.6 over the beat, so that by the end the whole column of 24 cards fits.
- **Caption:** `Structure` · **Every function becomes a node.** · *V-NOC parses the file and shows what is inside it.*
- **Note:** `runLoop` (159 lines) and `streamAssistantResponse` (90) are the long folds; give a fold a minimum duration so a 3-line function doesn't flash, and a maximum so `runLoop` doesn't take a whole screen of scrolling.

### B2 · Every function is a card · `p 0.45 → 0.58`
- **Moves:** the column of 24 cards rearranges into a **3 × 8 grid** (each card travels from its column slot to its grid slot, FLIP-style, staggered by file order). The editor chrome becomes the canvas: tab bar fades, dot grid fades in, the **side bar** slides in with the structure tree (the same rows as `Tree.astro`). Crumbs: `agent › src › agent-loop.ts`.
- **Caption:** `Structure` · **Every function is a card.** · *The same tree is in the side bar. Nothing to configure.*

### B3 · Focus · `p 0.58 → 0.72`
- **Moves:** `runLoop` gets the selection ring (≈ 0.58–0.60). The camera **zooms in** on it (scale up, centre on the card). Every other card fades to 0 and steps back (scale 0.96). The `runLoop` card **opens**: it grows from a header-only card to a tall card showing its code (lines 173–200 visible), the footer chips `4 calls · 1 doc` appear. Crumb `runLoop` appears; the tree filters to it.
- **Caption:** `Focus` · **Look at one thing.** · *Everything else steps back. The card holds that function's code, not the whole file.*

### B4 · Zoom out, the call tree · `p 0.72 → 1.0`
- **Moves, slowly:**
  1. (0.72–0.80) the camera pulls back and pans so `runLoop` sits at the left; its code scrolls inside the card to show the call sites (lines 259–281), and lines 279 and 280 are lit.
  2. (0.78–0.90) the **four callee cards** (`declareToolChanges`, `streamAssistantResponse`, `failToolCallsFromTruncatedMessage`, `executeToolCalls`) come back from their faded grid positions, travelling to a column at the right, and brighten. Each dashed edge **draws** from its call-site line in `runLoop` to its callee as the card arrives.
  3. (0.88–0.97) `executeToolCalls` shows `▾ 2 calls`; `executeToolCallsSequential` and `executeToolCallsParallel` travel in the same way into a third column, edges drawing.
  4. (0.97–1.0) hold the final frame: the same layout as the static `calls` scene.
- **Caption:** `Show Calls` · **See what it calls, one level at a time.** · *They appear beside it, joined at the line of each call. You choose what to open.*

After `p = 1` the stage un-pins and the page continues with scene 5 (`docs`).

## 3. The frames

A build is held against these eight frames (rendered with `?p=`, see 06):

| Frame | p | Must show |
|---|---|---|
| F1 | 0.00 | editor, line 1 at top, code legible, ruler thumb at top |
| F2 | 0.10 | code scrolled to ≈ line 150, nothing folded yet |
| F3 | 0.16 | `runLoop` mid-fold: stripe, clipped code, box already card-width; earlier functions already cards above it (runLoop folds 0.126–0.186; at 0.145 its bottom edge is still below the window) |
| F4 | 0.44 | every function folded; the lower part of the column of cards in view, cards readable (210 × 46 at zoom ≈ 0.85) |
| F5 | 0.56 | 3 × 8 grid, side bar in, tree visible |
| F6 | 0.70 | `runLoop` alone, large, its code readable, other cards gone |
| F7 | 0.86 | `runLoop` at left, two or three callees arrived, their edges drawn from lit lines |
| F8 | 1.00 | the final call tree: 4 callees + 2 of `executeToolCalls`, all edges, same as the static `calls` scene; side bar out, tree fills the canvas, runLoop's code readable |

## 4. Timing

At 600vh and a typical reading scroll (≈ 1 screen every 2 s), the sequence takes about **12 s**; B1 (the fold, 33% of the length)
about 4 s. If E1 shows the fold is rushed, lengthen the section rather than squeezing other beats.

## Checks

- [ ] F3: is `runLoop` the right function to show mid-fold? It is the longest (159 lines) and the one we focus on: a good preview. If it folds too slowly, show `runAgentLoop` mid-fold instead.
- [ ] Whether the gaps (types such as `AgentEventSink`) should become small orange class cards instead of fading. Start with fading; try cards in E1 if time allows.
