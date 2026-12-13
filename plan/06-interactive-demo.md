# 06. The interactive demo (the replica)

```
demo
├── 1. what it is and is not        a replica of the product's surfaces, with real data, not the product
├── 2. the scroll mechanism         sticky stage, one scene per text block, no scroll-jacking
├── 3. the stage                    the parts of the replica frame
├── 4. the eight scenes             for each: the state on arrival, what moves, what you can click, the hint
├── 5. the state model              presets per scene, local changes, reset
├── 6. phones and reduced motion
├── 7. free play: /demo and /demos/<x>
├── 8. accessibility
└── 9. what the replica never does
```

## 1. What it is and is not

**It is** a set of React components that look and behave like V-NOC's side bar, canvas, cards, docs panel, tour stage and terminal, fed with
**real data** produced by V-NOC from pi v1.8.0 (07). Every state is prepared ahead of time; there is no parser, no language server, no backend.

**It is not** the product. You can open, expand, focus, go back, read docs, step through a tour and type in a search box. You cannot edit code,
write docs, load your own project, or reach any node that isn't in the prepared data. When someone tries ("can I open another file?"), the
replica answers with a calm line: *"This replica holds one file. Install V-NOC to open yours."* + Install link.

Why a replica and not a video (L1): it can be clicked, it is crisp at any size, it is text (searchable, translatable, accessible), it weighs less
than a video, it updates with a data rebuild, and each state has a URL.

## 2. The scroll mechanism

Desktop (≥ 1024px):

- Two columns: text blocks (5/12) scroll normally; the **stage** (7/12) is `position: sticky`, vertically centred, about 80vh tall.
- Each text block has `data-scene="calls"`. An `IntersectionObserver` with a band in the middle of the viewport (rootMargin `-45% 0 -45% 0`) marks
  the block crossing the middle as **active**. The stage animates to that scene's preset.
- Scrolling back up plays the scene backwards (states are presets, so going back is just going to the previous preset).
- **No scroll-jacking** (L9): the page scrolls at native speed. The only scroll-*linked* motion is the split in scene 2 (M4), driven by a
  0 → 1 progress value over that block's height, and it is optional (fallback: a 700 ms transition when the block becomes active).
- Arriving by URL (`/#tours`) jumps to that block; the stage loads that preset directly, no animation through the others.
- The demo island hydrates when the story is 1 viewport away (`client:visible` with rootMargin). Before that, the stage shows a **static
  server-rendered frame** of scene 1 (the code), so there is no empty box and no layout shift.

## 3. The stage

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ●<  agent › src › agent-loop.ts › runLoop                  ◐  ⤢  ↺       │  top bar: crumbs, theme, full screen (/demo), reset
├────┬──────────────┬──────────────────────────────────────┬───────────────┤
│ ●< │ STRUCTURE    │  · · · · · · · · · · · · · · · · · · │ DOCS          │
│    │ ▾ agent      │  · ┌─────────────┐  · · ┌─────────┐ ·│ Why a cut-off │  activity bar · side bar · canvas · docs panel
│ ⌕  │  ▾ src       │  · │▌runLoop  ◷2 │- - - >│▌stream… │ ·│ call fails    │  (panels appear only in the scenes that need them)
│    │   ▾ agent-lo…│  · │ 172  async… │  · · └─────────┘ ·│               │
│ ▶  │     ƒ runLoop│  · └─────────────┘  · · · · · · · · ·│ When the model│
│    │     ƒ stream…│  · · · · · · · · · · · · · · · · · · │ stops on …    │
├────┴──────────────┴──────────────────────────────────────┴───────────────┤
│ STAGE (tour)  [code, lit lines]            │ step text · diagram  ‹ Prev  Next › │  only in the tours scene
├──────────────────────────────────────────────────────────────────────────┤
│ TERMINAL  $ vnoc show packages/agent/src/agent-loop.ts::runLoop          │  only in the agents scene
└──────────────────────────────────────────────────────────── replica · see a recording → ┘
```

Parts and their components (09 §3 for files): `Frame`, `ActivityBar`, `StructureTree`, `Canvas` (+ `NodeCard`, `CallEdge`, `Camera`),
`DocsPanel`, `TourStage` + `TourRoute`, `Terminal`, `SearchBox`, `ReplicaLabel`.

The canvas is **not** React Flow: positions are precomputed in the data, cards are absolutely positioned `div`s, edges are one SVG layer, the
camera is a CSS transform. Lighter, and every transition is ours to choreograph.

## 4. The eight scenes

For each: **arrive** (the preset), **motion** (what animates when the scene becomes active), **touch** (what the visitor can do), **hint** (the "Try:" line).

### Scene 1 · `file` — "952 lines. Where do you start?"
- **Arrive:** an editor view of `agent-loop.ts`, plain code with line numbers, the scrollbar thumb small (the file is long). Side bar shows a plain file list.
- **Motion:** the code scrolls slowly by itself (about 40 lines/second) for a few seconds, then stops at `runLoop`. A counter in the corner: `952 lines · 25 functions`. Reduced motion: no auto-scroll.
- **Touch:** scroll the code with the wheel inside the stage (captured only while the pointer is over it, and released at the ends so the page keeps scrolling).
- **Hint:** none (the next scroll is the action).

### Scene 2 · `structure` — "Every function is a card."
- **Arrive:** the canvas with 25 function cards in a grid, in file order, each with its kind stripe, name and line range. The side bar's tree shows `packages › agent › src › agent-loop.ts` expanded into the 25 functions.
- **Motion (the big one):** each function's block of code in the editor **shrinks into its card** (FLIP from the code's bounding box to the card's box), staggered top to bottom over ~700 ms. The code text cross-fades to the card header. The dot grid fades in. If scroll-linked (M4), scrubbing back reverses it.
- **Touch:** hover a card → a tooltip with its signature. Click a card → it gets the selection ring and its row in the tree highlights (and the reverse: click a row, the card is selected).
- **Hint:** `Try: click any card, or a row in the tree.`

### Scene 3 · `focus` — "Look at one thing."
- **Arrive:** `runLoop` focused: other cards gone, `runLoop`'s card large, showing its code (lines 172–330, scrollable inside the card), crumbs `agent › src › agent-loop.ts › runLoop`. Tree filtered to it.
- **Motion:** other cards fade and fall back (opacity + slight scale), the camera moves to `runLoop` and it grows. The crumb segment appears.
- **Touch:** scroll inside the card's code. Click a crumb (`agent-loop.ts`) → back to scene 2's state (Focus out), the keycap `Alt ←` shown. Click another card in that state → focus on it instead.
- **Hint:** `Try: click agent-loop.ts in the crumbs to step back out.`

### Scene 4 · `calls` — "See what it calls. One level at a time."
- **Arrive:** `runLoop` on the left with its five calls to its right (`streamAssistantResponse`, `executeToolCalls`, `failToolCallsFromTruncatedMessage`, `declareToolChanges`, and the recursive `runLoop` shown as a small "↻ itself" chip, not a card), joined by dashed blue edges. Each edge's start is at the line of the call in `runLoop`'s code (the line is lit when you hover the edge).
- **Motion:** the call cards slide out from `runLoop`'s right edge, one after the other (60 ms stagger), edges draw in (stroke-dashoffset).
- **Touch:** each call card has **▸**. Click ▸ on `executeToolCalls` → its own calls appear (`executeToolCallsSequential`, `executeToolCallsParallel`); then on `executeToolCallsSequential` → `prepareToolCall`, `executePreparedToolCall`, `finalizeExecutedToolCall`, `emitToolExecutionEnd`, … The camera pans to keep the newest column in view. **Explore** on a card focuses it (as scene 3). Every card shows its own code when clicked.
- **Hint:** `Try: open ▸ on executeToolCalls, then keep going.`

### Scene 5 · `docs` — "Notes that stay with the code."
- **Arrive:** `runLoop` focused, the docs panel open on its note *"Why a cut-off reply fails its tool calls"* (07 §3), its footer chip `1 doc`.
- **Motion, in three beats while the block is active (or on click of `▶ Play`):**
  1. the docs panel slides in and the note renders;
  2. in the card's code, the JSDoc line `/** ID: 9QF2…*/` above `async function runLoop` glows briefly — that is how the note finds the code;
  3. the function is **renamed** in the code (`runLoop` → `runTurns`, letters retyped), the tree row and card header update, **the note is still there**. A small toast: `Renamed. The doc followed.` Then a file move: the crumb changes `agent-loop.ts` → `loop/turns.ts`; the note is still there.
- **Touch:** scroll the note; click its file path → shows the `.vnoc/nodes/9Q/9QF2…/why-a-cut-off-reply-fails.md` path and the raw Markdown with its frontmatter (a toggle `Rendered / File`). `↺ Undo rename` replays.
- **Hint:** `Try: switch the note to File to see what's committed.`

### Scene 6 · `tours` — "Ask your agent to walk you through it."
- **Arrive:** the tour context: the route panel in the side bar (8 stops: `Agent.prompt` → … → `executePreparedToolCall`), the map on the canvas with the route drawn as a **green** line through the stop cards, the stage docked at the bottom on stop 1, step 1 (*"Start one run"*), lines 383–389 lit.
- **Motion:** the canvas switches to the tour map (cards rearrange), the green route draws stop by stop, the stage rises from the bottom.
- **Touch:** **Next ›** / **‹ Prev** (and `→` `←` keys when the stage has focus) walk all 12 steps of the real tour; the current stop's card gets the ring, the camera follows, the lit lines change, steps with a diagram show it (pre-rendered SVG). The route panel's rows are clickable. A cover card before step 1 shows the title, the question asked, `8 stops · pi · pinned at bb08668`.
- **Hint:** `Try: press Next. This tour was written by pi about its own code.`

### Scene 7 · `agents` — "Your agent reads the notes first."
- **Arrive:** the canvas dims behind a terminal panel. An agent prompt is typed: `> make a cut-off reply retry instead of failing` — then the agent's actions appear line by line, as in the README's "short session":
  ```
  $ vnoc find runTurns kind:fn
  $ vnoc show packages/agent/src/loop/turns.ts::runTurns
  $ vnoc doc read packages/agent/src/loop/turns.ts::runTurns
  ```
  with their real outputs (07 §4), ending with the agent's one-line answer: *"The note says cut-off calls fail on purpose (truncated arguments). Do you want to change that rule?"*
- **Motion:** typing at a readable speed (caret, M7); the canvas card being read gets a soft ring as the terminal mentions it.
- **Touch:** `Skip` shows everything at once. A strip under the terminal lists the agents by name (Claude Code, Codex, Cursor, pi, opencode, Copilot, Amp, Goose, Windsurf, Gemini CLI, Cline) — text, not logos.
- **Hint:** `Try: vnoc agent install --agent claude,codex` (copyable).

### Scene 8 · `search` — "Find it by name, note or traceback."
- **Arrive:** the 25-card canvas (scene 2's layout) with the search box focused.
- **Motion:** `kind:fn no:doc` is typed; results list under the box; every card that isn't a hit dims to 25%.
- **Touch:** the box is live over the prepared index: type a few letters (`exec`), `has:doc`, `agent-loop.ts:262`. Matching is done in the browser over the 25 nodes and one note (a small fuzzy match; filters `kind:`, `has:doc`, `no:doc`, `in:` supported; anything else answers "the replica knows these filters: …").
- **Hint:** `Try: agent-loop.ts:262`.

After scene 8 the stage releases (stops being sticky) and §4 "This is a replica" follows.

## 5. The state model

```ts
type SceneId = "file" | "structure" | "focus" | "calls" | "docs" | "tours" | "agents" | "search";

type DemoState = {
  scene: SceneId;
  selected: NodeId | null;
  focus: NodeId | null;            // null = the whole file
  openCalls: NodeId[];             // cards whose ▸ is open, in order
  doc: { node: NodeId; view: "rendered" | "file" } | null;
  renamed: 0 | 1 | 2;              // docs scene beats: none, renamed, moved
  tour: { step: number } | null;   // index into the tour's steps, -1 = cover
  terminal: { shownLines: number } | null;
  query: string;
  camera: { x: number; y: number; zoom: number };
};
```

- **One preset per scene** (`presets.ts`). Entering a scene = `dispatch({ type: "enter", scene })` → state becomes that preset.
- **Visitor actions** change the state within the scene (open a call, next step). They are kept while the scene stays active; leaving and coming back **resets** to the preset (predictable; the `↺` button does the same).
- A reducer (`demoReducer`), pure and unit-tested: every action is listed, the camera is derived from the state (the focused / newest card), not set by hand.
- The same reducer drives the scroll story, `/demo`, `/demos/<x>` and blog embeds. Only the "who changes the scene" differs (scroll vs menu vs a fixed prop).

## 6. Phones and reduced motion

**Phones (< 768px):** no sticky stage. Each scene is: text, then **its own small stage** (fixed preset, ~70vh max, scaled to fit), interactive by tap.
The split animation plays when the stage enters the viewport. The tree and docs panel become tabs inside the stage (`Canvas · Tree · Doc`).
Tablets (768–1023): the sticky layout with the stage on top (40vh) and text below, or the phone layout; decide by testing (Checks).

**Reduced motion** (M5): presets switch with a 150 ms cross-fade. No auto-scroll in scene 1, no typing in scene 7 (full output shown), no
camera travel (jump). Everything stays clickable.

## 7. Free play: `/demo` and `/demos/<x>`

- Full-viewport stage, with a slim left menu of the eight scenes (and a "Free" mode: every node reachable, no scripted beats).
- `?scene=<id>` opens on a scene; `?step=<stepId>` opens the tour on a step. The URL updates as the visitor moves (replaceState), so **what you see is what you send**.
- A banner on first visit: *"A replica of V-NOC with real code from pi v1.8.0. Install V-NOC to open your own project."* — dismissible.

## 8. Accessibility

- The scene **text** carries the meaning; the stage is a supplement. A visitor who never touches the stage understands the product.
- Every control is a `<button>` with an accessible name matching the product's labels (the real webview already uses accessible names: reuse them).
- Keyboard: `Tab` reaches the stage; inside, arrows move between cards/rows, `Enter` opens, `Esc` steps out, `←` `→` walk a tour.
- An `aria-live="polite"` region announces scene changes and results ("Focused runLoop", "3 calls opened", "Step 4 of 12").
- Code is real text, so screen readers and copy work. Colours are never the only signal (kinds also have icons: ƒ, C, folder, file).

## 9. What the replica never does

- show a feature or a look the real extension doesn't have;
- invent data (every name, line, call and sentence comes from 07's pipeline or is labelled as written for the demo);
- take over the page's scroll;
- autoplay sound or video;
- break when JavaScript is off (the static frame and the text remain).

## Checks

- [ ] Hold each scene against the real extension (and `docs/16-ui-redesign/mockup.html`, `docs/26-tours/design/mockup.html`) before calling it done: same words, same order of panels, same card anatomy.
- [ ] Verify the five calls of `runLoop` and the deeper levels with `vnoc calls` (the list above is from reading the source; 07 is the authority).
- [ ] Tablet layout: try both, keep the one that reads better on an iPad in portrait.
- [ ] Is the rename + move beat in scene 5 true for TypeScript today (the JSDoc `ID:` marker, a file move)? `docs/05-identity` and `docs/30-typescript-driver.md` say yes for renames; confirm moves.
