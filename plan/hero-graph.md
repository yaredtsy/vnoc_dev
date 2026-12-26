# Hero: the graph instead of the text

```
hero-graph
├── 1. goal            the first section shows the call tree and the note; the text shrinks to a headline and two actions
├── 2. shared pieces   nodes, cards, edges, note panel, cursor, motion, interaction
├── 3. the 4 options   banner · stage · canvas · root card
├── 4. small screens   one narrow graph for all four
└── 5. files           /lab/hero/1 … 4 (the home page is not touched)
```

## 1. Goal

Today's hero is a pill, headline, lede, three bullets, four actions, four stats and a pixel field. The new one is a picture of the product:
the call tree of pi's agent loop, one function selected, its note open beside it. Code and note text are placeholder bars.

**Text that stays, the same in all four options, so only the layout is being compared:**

- h1: `A graph-based` + accent `coding environment` on one line, smaller, as wide as the line above it. Under it `Your code and its documentation in one connected graph.`
  VS Code is not named in the headline, the metadata or the install buttons: V-NOC is not only for VS Code. The install page and the list of editors name it.
  (2026-12-26: replaces "Read code one function at a time.": V-NOC is for organizing and working with code, not only reading it) (plain text, visible at once: no `.hd` reveal, no `.rv`)
- `Install V-NOC` (`.btn.pri`, MARKETPLACE) · `Watch the video (53s)` (`.lnk`, `/#video`, length from VIDEO)
- one quiet line (`.fine`): `Free and open source. Pre-release 0.6.0.` (VERSION; links to `${GITHUB}/releases`)

**Gone:** pill, lede, bullets, stats, the second install button (it is still in #install), the pixel field.

## 2. Shared pieces

### Nodes (from the share card, `public/og.png`; all real)

| id | name | location | note title |
|---|---|---|---|
| prompt | Agent.prompt | agent.ts:380 | Start one run |
| runPrompt | Agent.runPromptMessages | agent.ts:441 | – |
| runAgentLoop | runAgentLoop | agent-loop.ts:111 | Establish the conversation |
| getDefault | getDefaultStreamFn | stream-fn.ts:15 | – |
| runLoop | runLoop | agent-loop.ts:172 | Route the response |
| declare | declareToolChanges | agent-loop.ts:342 | – |
| stream | streamAssistantResponse | agent-loop.ts:390 | Prepare the request |
| exec | executeToolCalls | agent-loop.ts:518 | Sequential or parallel |
| normalize | normalizeContext | transcript.ts:38 | – |
| merge | mergeClientIdentity | identity.ts:49 | – |

Calls: prompt→runPrompt→runAgentLoop→{getDefault, runLoop}; runLoop→{declare, stream, exec}; stream→{normalize, merge}.
An edge is drawn only when both ends are in the layout.

### Units

A graph is drawn in a design space W×H and scales with its box, with no JS: the box is a size container (`container-type: inline-size`),
its child sets `--u: calc(100cqw / W)` (W unitless), and **every** length inside is `calc(n * var(--u))`: positions, font sizes, paddings, bars.
Borders stay 1px. The box has `aspect-ratio: W / H`.

### Card (as in the picture)

- 3px radius, 1px `--border`, background `--card` (one step above the canvas), 3u left stripe in `--kind-function`, fully inside the radius.
- Header: a small outlined cube icon (13u, `--kind-function`, inline SVG, 1.5 stroke), name (600 11.5u sans, `--foreground`, nowrap), under it the
  location (400 9u mono, `--muted-foreground`). The header closes with a hairline.
- Body: 5–6 bars, 2.5u tall, 5u pitch, `--foreground` at ~28%, widths and indents varied per node (hard-coded, deterministic; like indented code).
- Footer, only with a note: hairline, a document icon and `1` in `--accent`.
- Heights: 96u with a note, 82u without.
- Selected: 1px `--accent` border + 1px ring + a soft `--accent-shadow` glow (0 0 24u -6u). Hover: the border goes to `--muted-foreground`.
- It is a real `<button type="button" aria-pressed>`.

### Edges

One SVG under the cards, viewBox 0 0 W H. Dashed (`4 3`), 1px (`vector-effect: non-scaling-stroke`), colour = `--foreground` at ~45%.
From (parent right, parent y + 18) to (child left, child y + 18), a cubic with both handles at the middle x.

### Canvas

Very faint square line grid, 80px cells, `--hairline` at ~45% strength, behind the hero. No dots, no gradient.

### Note panel (one per hero)

- Header row: the function's name (500 15px sans) and a `doc` tag at the right (12px mono, 1px accent outline, pill radius, accent text). Rule below.
- Body: the note's title (600 20px), then placeholder blocks: bars (6px tall, 11px gaps, `--foreground` at ~26%), and per node ONE of: a 3-column,
  3-row table (exec: exactly as in the picture: 3 bars, table, 2 bars), a code block (bars indented in a bordered box), a small flow
  diagram (three outlined boxes joined by lines). Give prompt / runAgentLoop / runLoop / stream different mixes.
- A node without a note: title `No note yet.` in muted, and under it a dashed 1px empty box. Tag hidden.
- All bodies are rendered in the HTML; the unselected ones have `hidden`. The panel is an `aside` with `aria-live="polite"`; bars are aria-hidden.
- Background `--card`. Text px here is fixed, not scaled.

### Motion: one sequence on load, CSS only, ending in the static state

1. Cards come in by depth: opacity 0 → 1 and x −8 → 0, 350ms, delay = depth × 160ms. The edges' SVG is wiped left to right (clip-path) over the same time.
2. A cursor (the arrow of the picture, white with a dark outline) glides to the exec card, 600ms, and stops on its body.
3. The exec card's ring turns on and the note panel slides in from the right (24px and opacity, 450ms).

All `--ease`, whole thing under 2.4s, `animation-fill-mode: both`, animating *from* the hidden state so no JS and reduced motion show the end state.
The headline and actions never wait for it. Nothing loops.

### Interaction

Click a card: it becomes the selected one, the panel shows its note (body fades 150ms), the cursor drawing fades out for good. Exec is selected at the start.
Arrow keys are not needed; Tab and Enter work because the cards are buttons.

## 3. The options (≥ 1024px)

All live in the site's `.box` column (1280, side rules). Hero height: `clamp(580px, calc(100svh - var(--topbar-h) - 64px), 800px)`, so the hatch
strip shows at the bottom of the first screen. Below it the lab page shows the hatch and the `Video` section, to judge the join.

### 1. Banner (closest to the picture)

```
│ Read code         ┌──┐   ┌────┐            │ executeToolCalls note│
│ one function      │  │---│    │  ┌──────┐  │ Sequential or parallel
│ at a time.        └──┘ \ └────┘ /│      │  │ ▬▬▬▬▬▬▬▬            │
│ [Install] video         ┌──┐---- └──────┘  │ ┌──┬──┬──┐          │
│ fine                    └──┘ \   ┌▓▓▓▓▓▓┐  │ └──┴──┴──┘          │
```
Three columns: text 380px (padded 32 left, vertically centred, h1 52px), graph `1fr` (centred, padding 0 20px), panel 320px, full height, docked to
the box's right rule with only a left border. Graph 526×410: runAgentLoop 0,150,120 · getDefault 152,10,158 · runLoop 152,250,112 ·
stream 340,150,186 · exec 340,310,146. (x, y, w)

### 2. Stage

```
│        A graph-based coding environment           │
│            [Install]  Watch the video             │
├──────────────────────────────────────┬────────────┤
│  ┌─┐--┌──┐--┌─┐  whole tree          │ note       │
```
Centred text on top (h1 56px on one line if it fits, `max-width: none`; actions; fine line; 56px above, 40px below), then a rule, then the canvas: the whole
tree at the left, panel 320px docked at the right, both to the bottom of the box. The grid is only in the canvas part. Height is auto here: canvas ≥ 440px.
Graph 1030×400: prompt 0,150,116 · runPrompt 142,150,186 · runAgentLoop 354,150,120 · getDefault 504,20,158 · runLoop 504,250,112 ·
stream 648,170,186 · exec 648,304,146 · normalize 866,110,140 · merge 866,216,160. Graph centred in its area, 28px padding.

### 3. Canvas

```
│ ┌─┐--┌──┐--┌─┐--┌───┐                 │ note      │
│            tree      ┌──┐--┌───┐      │           │
│ Read code            └──┘  └───┘      │           │
│ one function            \  ┌▓▓▓┐      │           │
│ at a time.                 └───┘      │           │
│ [Install] video                       │           │
```
The hero is one canvas. Panel 320px docked right, full height. The same 1030×400 tree at the top (28px from the left, ~40px from the top) in the rest of the
width. The tree's lower left is empty: the headline sits in that corner, anchored bottom left (32px / 40px), h1 68px in three lines
(`A graph-based / coding / environment`, max-width so it never reaches the runLoop column), actions and fine line under it. Text and cards must not
overlap at 1024, 1280, 1366×768, 1440×900 and 1920×1080; shrink the h1 (clamp) before anything else.

### 4. Root card

```
│ ┌V-NOC ───────────┐        ┌───┐   ┌─────────┐          │
│ ┃ Read code       │        │   │ - └─────────┘          │
│ ┃ one function    │--------│run│ - ┌─────────┐  ┌note──┐│
│ ┃ at a time.      │        │   │ - └─────────┘  │      ││
│ ┃ [Install] video │        └───┘ \ ┌▓▓▓▓▓▓▓▓▓┐──│      ││
│ └─────────────────┘                └─────────┘  └──────┘│
```
The headline is the first node. The whole hero is a tree you read left to right: headline → function → what it calls → the note.
A stage of 1280×640 units, scaled as one (`--u` from the box; type in the root card and the panel scales too), centred in the hero.

- Root card 40,150,430 wide, height by content (~320): same anatomy as the others, but the stripe is `--accent` (it is the site, not a function). Header:
  the V-NOC mark, `V-NOC`, and `Pre-release 0.6.0` in mono where a location would be. Body: h1 50u, three lines, no bars. Footer (hairline): the two actions; the "Free and open source" line in the footer too.
- runLoop 540,262,112 · declare 706,90,176 · stream 706,232,186 · exec 706,388,146.
- An edge from the root card's right side (at the height of runLoop's y + 18) to runLoop.
- The note is a floating card here: 944,130,300 wide, 400 tall, 3px radius, full border. A solid 1px `--accent` line joins the selected card to it
  (it follows the selection; drawn after the click in the load sequence).

**Picked (2026-12-26): option 4, made calmer.** This replaces the numbers above:

- **The grid is a layer of its own**, over the whole hero, faintest in the middle (30%) and full at the sides. 13 cells across the box (~98px), so its
  outer lines are the box's rules. The cards do NOT snap to it (tried on 2026-12-26: it forced them into squares): root 48, centred on y 320, 384 wide ·
  runLoop 500,281,138×78 · stream 712,181,212×78 · exec 712,381,184×78 · note 980,160,252×320.
- **The grid answers the pointer**: the square under it fills with `--accent` at 7% and fades over 0.9 s, a short trail. Not over the cards, not on touch.
- **Actions**: `Install V-NOC` and `Open VSX` (the title names Cursor, Windsurf, VSCodium). No video link: the video is the next section.
- **A light is one line**, bright at the head and fading over 120 units behind it (`Light.astro`: a dash, and a gradient centred on the head, moved by `hero.ts`).
  Not stacked dashes: their steps showed as overlapping lines. It stops while the hero is off the screen.
- **Light runs along the wires**: headline → runLoop → the selected card → its note, every 5 s, and it follows the selection. Three slower ones run along
  grid lines (desktop only). Wires are solid with right angles and small round corners. Pulses are gone with reduced motion. (An exception to M7 in 03, asked for.)
- **The cards and the note float**: raised surface, lit top edge, a shadow, a 6px drift at different paces. The headline card, the grid and the wires stay still.
- Cards are an icon, a name and three lines from the left, no purple stripe, 4px corners. Wires 1.5px. Root header: mark, `V-NOC`, `Pre-release 0.6.0`. Note: title, three bars, table.

## 4. Small screens (< 1024px), all options

Text first (h1 40px, left; centred for option 2; inside the root card, full width, for option 4), then the narrow graph, then the panel.
Narrow graph 350×230, box max-width 460px: runLoop 0,66,112 · stream 152,8,186 · exec 152,126,146. For option 4 an edge comes down from the root card into runLoop.
Panel under it at full width, bordered, its body cut at ~220px. From 640 to 1023px graph and panel sit side by side (`1fr 300px`).
The wide graph is `display: none` here and the narrow one above 1024. No horizontal scroll at 360px.

## 5. Files

**On the home page since 2026-12-26.** Only option 4 is left in the code; options 1 to 3 above are the record of what was tried (`/lab/hero/*` is gone).

- `src/components/hero/`: `nodes.ts` (the three functions, the two layouts, the light's paths) · `Graph.astro` · `Light.astro` · `Note.astro` · `HeroGraph.astro` · `hero.css` · `hero.ts`
- `src/pages/index.astro`: the hero, title, description, JSON-LD
- `scripts/og.mjs` draws `public/og.png`, the share card in the same look: `node scripts/og.mjs`
