# 01. The chain of nodes, and the data behind it

```
chain and data
├── 1. the node we read          why executeToolCalls
├── 2. the doc                   pi's HTML page "Sequential or parallel"
├── 3. the tour                  pi's tour, stops s3–s8
├── 4. the diagrams              which two open large
├── 5. what the pipeline adds    capture.sh additions, files in src/demo/pi/
└── 6. what is on screen when    the node ledger
```

Every choice here comes from data that exists today. Paths: the V-NOC repo is `../vnoc` (0.5.2, `64b7ba1`); the HTML docs film is
`../vnoc-html-film/tools/media/demo/`; the demo data is `src/demo/pi/`.

## 1. The node we read: `executeToolCalls`

| Candidate | In the call tree? | Length | A real doc exists? | In pi's tour? | Verdict |
|---|---|---|---|---|---|
| **`executeToolCalls`** (520–535) | column 2 (called at 280) | **16 lines** | **yes: HTML page `Sequential or parallel`** (`pages-pi/p2-execute-tool-calls.html`), animated diagram | **stop s6** (with a Mermaid diagram) | **chosen** |
| `streamAssistantResponse` (391–480) | column 2 (252) | 90 lines | no | stop s5 (2 steps, 1 diagram) | too long to "read the slice" |
| `failToolCallsFromTruncatedMessage` (489–514) | column 2 (279) | 26 lines | only indirectly (`doc-runLoop.md` is about it, but attached to runLoop) | no | breaks the tour chain |
| `executeToolCallsSequential` (542–592) | column 3 | 51 lines | Markdown notes in the film (`docs-pi/`) | stop s7 | one level deeper than needed |

So: C4 ends with the call tree; C5 moves the selection one card (runLoop → executeToolCalls); C6 opens its doc; C8's tour passes
through it again as stop 4 of 6, and the reader recognises it.

## 2. The doc: pi's HTML page

- **File:** `../vnoc-html-film/tools/media/demo/pages-pi/p2-execute-tool-calls.html` (18.7 KB). Title `Sequential or parallel`.
  Written by pi in the HTML docs film, for `agent-loop.ts::executeToolCalls`, pi v1.8.0 (`867444a`).
- **What it holds** (in order): `h1` · a lead paragraph · a stepper (Play / Back / Next, a status line) · **an SVG figure: two
  timelines, sequential and parallel, three tool calls each, bars P / R / F that grow with a clock `t ∈ [0, 16]`, result chips 1 2 3**,
  with a legend and a caption · `h2 Detail` · three `<details>`: the rule in the code, what each lane does (a two-column compare), the
  same in both lanes.
- **Why it is the "fancy" moment:** its picture is a pure function of the clock (`draw(at)`: each bar's length is
  `clamp((at − a) / (b − a))`, a chip shows when `at ≥ a`). The page's own words per clock tick come from `words(k)`. Scroll can drive
  `at` from 0 to 16, so the reader *scrubs pi's diagram* while reading it. The status line changes with it (the page's own text).
- **How it gets into the product state:** `vnoc doc new packages/agent/src/agent-loop.ts::executeToolCalls --title "Sequential or
  parallel" --html`, then the page under the frontmatter V-NOC writes (as the film's HF1 step does). The card's footer then shows
  `1 doc`, and `vnoc doc read` works on it.
- **Theme:** the page reads `--vnoc-bg`, `--vnoc-fg`, `--vnoc-muted`, `--vnoc-border`, `--vnoc-accent`, `--vnoc-font`, `--vnoc-mono`
  (with `:where()` fallbacks). The replica sets these to the editor's dark theme values, as the extension does.

## 3. The tour: pi's tour, stops s3–s8

`src/demo/pi/tour.jsonl`: "From your message to a tool and back", by pi, pinned at `bb08668`. Its line numbers are from before the
`ID:` line: add 1 for lines ≥ 171 (`src/demo/pi.ts` already does). **Since T1 the file has a second `ID:` line** (line 518, for the
executeToolCalls doc): the shift is +1 from raw line 171 and **+2 from raw line 517**. The file is 954 lines.

| # on screen | Stop | Node | Lines (shifted) | Reached from | The step we show | Diagram |
|---|---|---|---|---|---|---|
| 1 | s3 | `runAgentLoop` | 111–135 | (cover) | s3.b1 *Establish the conversation* (119–130) | — |
| 2 | s4 | `runLoop` | 173–331 | s3, line 133 | s4.b1 *Route the response* (251–287) | **opens large** |
| 3 | s5 | `streamAssistantResponse` | 391–480 | s4, line 252 | s5.b1 *Prepare the request* (398–418) | — |
| 4 | s6 | `executeToolCalls` | 520–535 | s4, line 280 | s6.b1 *Choose a batch mode* (527–534) | small, in the stage |
| 5 | s7 | `executeToolCallsSequential` | 542–592 | s6, line 532 | s7.b1 *Process each call* (553–585) | **opens large** |
| 6 | s8 | `executePreparedToolCall` | 826–862 | s7, line 570 | s8.b1 *Turn execution into an outcome* (836–858) | small, in the stage |

- **Cover** (C7): the title, the question ("How does the agent loop turn a user message into a tool call and continue with its
  result?"), `by pi`, `pinned at bb08668`, `8 stops · 6 in this file`. s1 `Agent.prompt` and s2 `Agent.runPromptMessages` are in
  `agent.ts`: listed on the route, dimmed, marked "agent.ts", not visited. (Honest about the cut; 07 Q3 if you want them visited.)
- **New cards:** `runAgentLoop` and `executePreparedToolCall` are not on the canvas after C6. They lift off the route rows in C7, like
  the callees did in C4.
- **Text:** the stage shows the step's title and text verbatim (Markdown, Mermaid blocks removed from the text and drawn as diagrams).

## 4. The diagrams

From the tour's Mermaid blocks (5 exist: s4.b1, s5.b2, s6.b1, s7.b1, s8.b1).

| Diagram | Where | How shown | Why |
|---|---|---|---|
| s4.b1 `Route the response` (8 nodes: stream → tool calls? → truncated? → fail / execute → append → loop; or finish) | stop 2, `runLoop` | **opens large** in V-NOC's diagram overlay (G12 in the tours design), holds, closes | It is the loop the reader just watched fold, focus and call; and it names `failToolCalls…`, the doc on runLoop |
| s6.b1 `Choose a batch mode` | stop 4 | small, in the stage, beside the text | The doc already showed this choice in depth |
| s7.b1 `Process each call` (prepare → immediate? → execute and finalize → publish → more?) | stop 5 | **opens large**, holds, closes | It shows the P/R/F of the doc's diagram as a flow: the two pictures agree |
| s8.b1 `Turn execution into an outcome` | stop 6 | small, in the stage | Last stop; keep the tour moving |
| s5.b2 | — | not shown (we show s5.b1) | One step per stop |

## 5. What the pipeline adds

`scripts/demo-data/capture.sh` gains (all from the real CLI, on the throwaway copy). **The CLI is pinned to vnoc 0.5.2** (the
released pre-release binary, not a source build: `--html` on `doc new` exists from 0.5.1; 0.5.2 adds `doc read` of HTML pages).
It is installed into `.tools/vnoc-0.5.2/` (git-ignored) with the release's `install.sh` (`VNOC_VERSION=0.5.2
VNOC_INSTALL_DIR=…`), and `capture.sh` takes the binary from `$VNOC` (default: that folder), so the `vnoc` on your PATH is untouched. If `install.sh` stalls, download the release tarball with `gh release download
v0.5.2` and check it against `SHA256SUMS` (what T1 did).

| Add | Command | Output in `src/demo/pi/` |
|---|---|---|
| the HTML doc on executeToolCalls | `vnoc doc new …::executeToolCalls --title "Sequential or parallel" --html`, then write the page from the film below the frontmatter | `doc-executeToolCalls.html` (with frontmatter) |
| the tree with docs counted again | `vnoc tree … --json` (after both docs exist: runLoop 1 doc, executeToolCalls 1 doc) | `tree.json` (replaced) |
| calls of the two tour nodes not yet captured | `vnoc calls …::runAgentLoop --json`, `vnoc calls …::executeToolCallsSequential --json` | `calls-runAgentLoop.json`, `calls-executeToolCallsSequential.json` |
| the diagrams | `scripts/demo-data/diagrams.mjs` (new): read the Mermaid blocks from `tour.jsonl`, render each to SVG with V-NOC's Mermaid 12.3.0 from `../vnoc/webview/node_modules` (no dependency added here) and its config (`mermaidTheme(theme)` and `drawDiagram` in `../vnoc/webview/src/tour/text.ts`, as `stage/Rich.tsx` calls them; `securityLevel: "strict"`, dark theme), in Playwright | `diagrams/s4.b1.svg`, `s6.b1.svg`, `s7.b1.svg`, `s8.b1.svg` |

`src/demo/pi.ts` exposes: `docExecute` (title, html body), `tourStops` (the six rows of §3 with shifted lines and step text without
the Mermaid block), `diagram(id)` (the SVG string), `callsOf('runAgentLoop' | 'executeToolCallsSequential')`.

**Check (done in T1, no mismatch):** the tour's edge lines (133, 252, 280, 532, 570) equal call sites in the `vnoc calls` output (0-based + 1). If one
differs, the CLI wins and the tour's line is noted in `07`.

## 6. The node ledger: what is on screen when

`●` on the canvas as a card · `○` a row in the side bar only · `◐` dimmed card · `▣` open card (code) · `—` not shown

| Node | C2 grid | C3 focus | C4 calls | C5 read | C6 doc | C7–C8 tour | C9 back |
|---|---|---|---|---|---|---|---|
| runLoop | ● | ▣ (to the side) | ▣ | ● (closes) | ● | ● stop 2 | → row |
| declareToolChanges | ● | ○ | ● (from its row) | ● | ● | ◐ | → row |
| streamAssistantResponse | ● | ○ | ● | ● | ● | ● stop 3 | → row |
| failToolCallsFromTruncatedMessage | ● | ○ | ● | ● | ● | ◐ | → row |
| executeToolCalls | ● | ○ | ● | ▣ | ▣ + doc | ● stop 4 | → row |
| executeToolCallsSequential | ● | ○ | ● (col 3) | ● | ● | ● stop 5 | → row |
| executeToolCallsParallel | ● | ○ | ● (col 3) | ● | ● | ◐ | → row |
| runAgentLoop | ● | ○ | — | — | — | ● stop 1 (from its route row) | → row |
| executePreparedToolCall | ● | ○ | — | — | — | ● stop 6 (from its route row) | → row |
| the other 15 functions | ● | ○ | — | — | — | — | rows (already there) |
