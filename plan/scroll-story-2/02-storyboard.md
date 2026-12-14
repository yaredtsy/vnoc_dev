# 02. Storyboard: nine chapters

```
storyboard
├── 1. the stage and the length     one pin, ≈ 1450vh, the chapter rail, anchors
├── 2. the chapters                 C1 – C9: length, p range, what is on screen, the caption
├── 3. the frames                   G1 – G20 to hold a build against
└── 4. timing                       how long it feels
```

## 1. The stage and the length

- Same stage as scroll story 1 (sticky below the top bar, caption column on the page grid, window 1100 × 700 design, bleeding right
  to a 24 px gutter). The window now has four regions that come and go: **side bar** (left, 180), **canvas**, **docs panel** (right,
  380, C6), **tour stage** (bottom, 230, C7–C8).
- **Length ≈ 1450vh** (scroll story 1 is 600vh). Lengths are given in vh so a chapter can be re-timed without moving the others;
  `p = vh / 1450`. E8 decides the final length by hand.
- **A chapter rail** in the caption column, under the caption: six small labels in the product's action style (`Structure · Focus ·
  Show Calls · Docs · Tours · Back`), the current one lit. Clicking one scrolls to its chapter's settled frame. It is navigation, not
  decoration: a 29-second scrub needs a way to skip.
- **Anchors** (settled frames): `#structure` C2, `#focus` C3, `#calls` C4, `#docs` C6, `#tours` C8 (stop 1), `#back` C9 end.
- The static story scenes 5 (`docs`) and 6 (`tours`) are replaced by C6 and C7–C8 (they stay as the fallback, updated to the new
  content: 04 §9). Scenes 7 (`agents`) and 8 (`search`) follow the section unchanged.

## 2. The chapters

| | Chapter | vh | p | Ends on (settled frame) |
|---|---|---|---|---|
| C1 | The file, the fold | 270 | 0.000 – 0.186 | the column of 24 cards |
| C2 | Every function is a card | 80 | 0.186 – 0.241 | 3 × 8 grid, side bar tree |
| C3 | Focus | 110 | 0.241 – 0.317 | `runLoop` open at the left, side bar: `runLoop` alone at the top |
| C4 | Show Calls | 160 | 0.317 – 0.428 | the call tree (runLoop + 4 + 2), side bar out |
| C5 | Read the slice | 110 | 0.428 – 0.503 | `executeToolCalls` selected and open, runLoop closed |
| C6 | Docs | 170 | 0.503 – 0.621 | docs panel: pi's page, diagram played to the end |
| C7 | The tour opens | 90 | 0.621 – 0.683 | tour stage up, route in the side bar, 6 stop cards placed, cover |
| C8 | The tour | 330 | 0.683 – 0.910 | stop 6, last step shown |
| C9 | Back | 130 | 0.910 – 1.000 | the editor on `agent-loop.ts` at line 1, side bar: the full tree |

### C1 · The file, the fold · 270vh
Unchanged from scroll story 1 (B0 + B1).
**Caption:** `agent-loop.ts` · **953 lines. Where do you start?** → `Structure` · **Every function becomes a node.**

### C2 · Every function is a card · 80vh
Unchanged (B2): column → 3 × 8 grid, side bar slides in with the structure tree.
**Caption:** `Structure` · **Every function is a card.** · *The same tree is in the side bar. Nothing to configure.*

### C3 · Focus · 110vh  *(changed)*
- **Side bar:** the `runLoop` row is **selected** (blue row, as a click does). The other rows fade out and collapse; the `runLoop` row
  **slides up** to sit right under `agent-loop.ts`. Header `STRUCTURE · FOCUSED`. (No fade-out-and-replace.)
- **Canvas:** the other cards fade and step back. The `runLoop` card gets the ring, **grows and moves to the left side** of the canvas
  (its call-tree position), the camera following. **Then, after a beat**, the card opens: the code face is revealed top-down, chips
  appear.
**Caption:** `Focus` · **Look at one thing.** · *Everything else steps back. The card holds that function's code, not the whole file.*

### C4 · Show Calls · 160vh  *(changed)*
- `▾ 4 calls` on the card is pressed (the chip lights). In the side bar, under `runLoop`, its **4 callees appear as rows** (indented,
  dim, as the tree shows children). Then, one by one in call-site order (221, 252, 279, 280), **each row lifts off and flies to its
  slot** in column 2, turning into a card as it travels; its dashed edge draws from the lit call-site line as it lands.
- `executeToolCalls` shows `▾ 2 calls`: two rows appear under it in the side bar and fly to column 3 the same way.
- When the last card has landed, the side bar slides out and the camera fits the tree (the F8 of scroll story 1).
**Caption:** `Show Calls` · **See what it calls, one level at a time.** · *They come out of the tree, joined at the line of each call.*

### C5 · Read the slice · 110vh  *(new)*
- runLoop's card closes (code face clipped away bottom-up, back to header size). The selection ring **slides along the edge** from
  runLoop to `executeToolCalls`. The camera pans to centre it.
- `executeToolCalls` opens: its 16 lines (520–535), the two calls at 532 and 534 lit, footer `▾ 2 calls · 1 doc`.
**Caption:** `Open` · **Read only the slice you need.** · *`executeToolCalls` is 16 lines. You don't need the other 938 to read it.*

### C6 · Docs · 170vh  *(new)*
- The `1 doc` chip is pressed. The **docs panel slides in from the right**; the canvas makes room (camera shifts left, the open card
  stays in view). Header `DOCS · executeToolCalls`.
- The panel shows pi's page, `Sequential or parallel`. As you scroll: the title and lead → **the diagram plays**, its clock driven by
  scroll from 0 to 16: the P / R / F bars grow lane by lane, the result chips 1 2 3 land, the status line reads the page's own words
  for each tick → the panel scrolls on to `Detail`, and the first `<details>` (*The rule, in the code*) opens.
- A small file chip at the panel's foot: `.vnoc/nodes/…/sequential-or-parallel.html` (the doc is a file in the repo).
**Caption:** `Docs` · **Notes that stay with the code.** · *pi left this page on the function: the rule, and a picture of the order.
It is a plain file in `.vnoc/`, committed with the code.*

### C7 · The tour opens · 90vh  *(new)*
- The docs panel slides out; `executeToolCalls` closes; the camera **pulls back** (zoom out) to show the whole call tree and room on
  both sides.
- The **tour stage pushes up from the bottom** with the **cover**: title, question, `by pi`, `pinned at bb08668`, `8 stops · 6 in
  this file`.
- The side bar slides back in as the **route** (`TOUR` header): 8 rows, s1–s2 dimmed (`agent.ts`), s3–s8 lit.
- The two missing stops lift off their route rows: `runAgentLoop` flies to the left of runLoop, `executePreparedToolCall` to the right
  of `executeToolCallsSequential`. Green route lines draw between the six stops. The three non-stop cards (`declareToolChanges`,
  `failToolCalls…`, `…Parallel`) dim.
**Caption:** `Tours` · **A walk through the code, written by the agent.** · *pi wrote this tour of its own loop: from your message to
a tool and back.*

### C8 · The tour · 330vh  *(new)*
Six stops. For each: the ring and the route row move to the stop; the camera **slides and centres** its card (zoomed in on the first:
the tour starts close); the stage shows the stop's code with the step's lines lit, the step's title and text beside them, `stop n of 6`.

| Stop | vh | Extra |
|---|---|---|
| 1 `runAgentLoop` | 45 | camera zooms in from the C7 overview |
| 2 `runLoop` | 45 + 30 | **diagram `Route the response` opens large**, holds, closes |
| 3 `streamAssistantResponse` | 45 | |
| 4 `executeToolCalls` | 45 | small diagram in the stage |
| 5 `executeToolCallsSequential` | 45 + 30 | **diagram `Process each call` opens large**, holds, closes |
| 6 `executePreparedToolCall` | 45 | small diagram in the stage |

**Caption:** stays `Tours` · **From your message to a tool and back.** · *stop n of 6* (the counter is the only part that changes; the
stage carries the text).

### C9 · Back · 130vh  *(new)*
- The stage slides down and away; the route becomes the **structure tree** again (all rows, collapsed sections open).
- The camera pulls back. Then **every card flies to its row** in the side bar, last-opened first, each turning into its row as it lands
  (the row lights for a moment). The canvas empties.
- The window **returns to the editor**: tab bar back, the canvas fades into the code of `agent-loop.ts` at line 1, the status bar's
  `953 lines` returns. The side bar keeps the tree.
**Caption:** `Back` · **Back to the code, with a map.** · *Same file. Now you know where everything is, and every node you opened is
one click away.*

## 3. The frames

| Frame | p | Must show |
|---|---|---|
| G1 | 0.000 | = F1: editor, line 1, no side bar |
| G2 | 0.120 | mid-fold (as F3) |
| G3 | 0.230 | 3 × 8 grid, side bar tree |
| G4 | 0.270 | C3 mid: other rows gone, `runLoop` row rising; runLoop card moving left, still closed |
| G5 | 0.311 | C3 end: runLoop open in the left third, **zoomed in (code ≥ 10.5 px)**; side bar `runLoop` alone at top |
| G6 | 0.3647 | C4 mid: two cards landed, one row in flight between side bar and canvas (half row, half card) |
| G7 | 0.42 | C4 end: the call tree, side bar out (= scroll story 1's F8) |
| G8 | 0.4526 | C5 mid: ring travelling on the edge runLoop → executeToolCalls |
| G9 | 0.495 | C5 end: executeToolCalls open, 16 lines readable |
| G10 | 0.548 | C6: docs panel in, title + lead + diagram at clock ≈ 4 |
| G11 | 0.573 | C6: diagram at clock ≈ 12, status line changed |
| G12 | 0.615 | C6 end: diagram complete, `Detail`, first details open |
| G13 | 0.660 | C7: stage up with the cover, route in the side bar, two new cards in flight |
| G14 | 0.700 | C8 stop 1: zoomed in on runAgentLoop, stage text |
| G15 | 0.755 | C8 stop 2: diagram `Route the response` open large |
| G16 | 0.815 | C8 stop 4: executeToolCalls (recognised from C5), small diagram |
| G17 | 0.870 | C8 stop 5: diagram `Process each call` open large |
| G18 | 0.905 | C8 stop 6, last step |
| G19 | 0.950 | C9: cards mid-flight into the side bar, half the tree lit |
| G20 | 1.000 | editor at line 1 + full tree in the side bar |

## 4. Timing

At ≈ 1 screen per 2 s, 1450vh is ≈ 29 s of scrolling. C1–C4 (the part already built) is ≈ 12 s; the new part ≈ 17 s, most of it the
tour. **If E8 says it drags**, cut in this order: stop 3 (`streamAssistantResponse`) → the C6 details opening → one of the two large
diagrams. Don't speed chapters up: a rushed scrub is worse than a shorter one.
