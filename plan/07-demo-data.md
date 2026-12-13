# 07. The demo data

```
data
├── 1. why pi's agent loop          and the alternatives considered
├── 2. what is in it                the file, the 25 nodes, the calls, the tour
├── 3. the note written for the demo
├── 4. the pipeline                 from the real repo to one JSON, with the real vnoc CLI
├── 5. the JSON shape
└── 6. licences and credit
```

## 1. Why pi's agent loop (L2)

| Candidate | For | Against | Verdict |
|---|---|---|---|
| **pi `packages/agent/src/agent-loop.ts`** (TypeScript, MIT, v1.8.0) | 952 lines, 25 functions: big enough to feel the problem, small enough to ship. Readers want to see inside a coding agent. **A tour pi wrote about this exact loop already exists** (`vnoc-pi-film/tools/media/demo/tours-pi/from-your-message-to-a-tool-and-back-9fcm.jsonl`: 8 stops, 12 steps, 5 with diagrams). pi is in V-NOC's agent list. | TypeScript only, while V-NOC started with Python. | **The home page demo.** |
| openai-agents-python `Runner.run` | Python; a tour already exists (`tools/media/demo/tours/from-runner-run-to-the-final-answer-sb6x.jsonl`, written by Claude Code). | The OpenAI name on our hero invites the wrong questions; trademark care. | Second demo (`/demos/openai-agents-runner`), later. |
| httpx `Client.send` | Python, BSD-3; real docs written already (`tools/media/demo/docs.mjs`); the existing GIFs use it. | Less exciting topic; no tour. | Third demo (`/demos/httpx-send`), docs-focused. |
| A mock-up project | Total control. | Fake code is a "noob" tell (02 §3); loses the "real data" claim. | No. |

## 2. What is in it

**The file:** `packages/agent/src/agent-loop.ts` at pi v1.8.0 (commit `867444a` in `language_clone/pi`; the tour is pinned at `bb08668`, the
single-commit export used by the film — **use the same tree for both**, Checks).

**The 25 functions** (line of the definition), from the source:

| Line | Function | | Line | Function |
|---|---|---|---|---|
| 47 | `agentLoop` (export) | | 592 | `executeToolCallsParallel` |
| 80 | `agentLoopContinue` (export) | | 690 | `shouldTerminateToolBatch` |
| 111 | `runAgentLoop` (export) | | 694 | `prepareToolCallArguments` |
| 137 | `runAgentLoopContinue` (export) | | 708 | `prepareToolCall` |
| 162 | `createAgentStream` | | 781 | `emitToolExecutionUpdate` |
| **172** | **`runLoop`** (the focus) | | 814 | `runToolCall` (export) |
| 342 | `declareToolChanges` | | 824 | `executePreparedToolCall` |
| 377 | `withToolChanges` | | 862 | `finalizeExecutedToolCall` |
| 390 | `streamAssistantResponse` | | 915 | `createErrorToolResult` |
| 488 | `failToolCallsFromTruncatedMessage` | | 922 | `emitToolExecutionEnd` |
| 518 | `executeToolCalls` | | 933 | `createToolResultMessage` |
| 540 | `executeToolCallsSequential` | | 949 | `emitToolResultMessage` |

**The calls used in scene 4** (from reading the source; the pipeline replaces this with `vnoc calls` output):

```
runLoop (172–330)
├── streamAssistantResponse
├── failToolCallsFromTruncatedMessage      ← when the reply stopped on "length"
├── executeToolCalls
│   ├── executeToolCallsSequential
│   │   ├── prepareToolCall
│   │   ├── executePreparedToolCall
│   │   │   └── createErrorToolResult
│   │   ├── finalizeExecutedToolCall
│   │   ├── emitToolExecutionUpdate · emitToolExecutionEnd
│   │   ├── createToolResultMessage · emitToolResultMessage
│   │   └── shouldTerminateToolBatch
│   └── executeToolCallsParallel
├── declareToolChanges
└── runLoop  (itself)
```

**The tour** (real, written by pi + gpt-6.1-terra on 2026-12-04, V-NOC 0.5.0): *"From your message to a tool and back"*, question *"How does the
agent loop turn a user message into a tool call and continue with its result?"*. Stops: `Agent.prompt` → `Agent.runPromptMessages` (in `agent.ts`)
→ `runAgentLoop` → `runLoop` → `streamAssistantResponse` → `executeToolCalls` → `executeToolCallsSequential` → `executePreparedToolCall`.
It reaches into `agent.ts` (623 lines), so the data also carries the two `Agent` methods and the `Agent` class card.

## 3. The note written for the demo

One doc, on `runLoop`, written by us, true to the code (it explains the comment at lines 273–275). Shown in scene 5 and read by the agent in scene 7.

```markdown
---
node: 9QF2…            (the ID the core writes; produced by the pipeline, not invented)
author: yared
tags: [behaviour]
---
# Why a cut-off reply fails its tool calls

When the model stops because it hit the token limit (`stopReason === "length"`), every tool call in that
reply may have truncated arguments. `runLoop` does not run them: it sends them to
`failToolCallsFromTruncatedMessage`, which answers each one with an error result.

The model sees those errors on the next turn and can ask again with complete arguments.

**Before changing this:** running a call with half its arguments has caused writes to the wrong file.
Keep failing them unless the arguments can be validated first.
```

(The last paragraph is a plausible team note, the kind V-NOC is for. Mark it in the replica's file view as "written for this demo" — 02 §5.
If that feels too invented, cut it to the first two paragraphs.)

## 4. The pipeline (L3)

A script in this repo, `scripts/demo-data/build.mjs`, run by hand when the data should change; its output is committed.

```
1. prepare     clone pi at the pinned commit into a temp folder (not in this repo)
               copy in .vnoc/ with the demo note (or run `vnoc init` + `vnoc doc new … --title` and write the body)
2. ask vnoc    vnoc status --json
               vnoc tree packages/agent/src/agent-loop.ts --json        → nodes, kinds, line ranges, IDs
               vnoc tree packages/agent/src/agent.ts --json             → Agent, Agent.prompt, Agent.runPromptMessages
               vnoc calls <node> --json  for runLoop and each node opened in scene 4 (depth as needed)
               vnoc code <node> --json   for every node shown with code
               vnoc doc read <node> / vnoc doc path <node>
               vnoc show <node> / find / doc read   (plain text, as printed) → scene 7's terminal, verbatim
               vnoc find '<query>' --json for the search examples → expected results for tests
3. tour        copy the tour .jsonl as is; render each step's diagram (```mermaid fences) to SVG at build time, light and dark
4. rename      run the rename and move for scene 5 on the temp repo (edit the name, `git mv`), run `vnoc show` again, keep both states
5. highlight   Shiki over the two files once, with the replica's themes → token lines (so the browser ships no highlighter)
6. layout      compute card positions for each scene preset (grid for structure, columns for calls, the tour map) → numbers in the JSON
7. write       src/demo/data/pi-agent-loop.json  +  a README with the versions (pi, V-NOC, date)
8. check       a test: every node, call, line range and step id referenced by presets.ts exists in the JSON
```

If a command's `--json` lacks something (for example call-site lines), fall back to the plain output or to the core's request used by
`tools/media/lib/make-overlay.mjs` — and note it as something the CLI could add.

## 5. The JSON shape (sketch)

```ts
type DemoData = {
  meta: { project: "pi"; version: "1.8.0"; commit: string; vnoc: string; builtAt: string };
  files: Record<Path, { lines: number; tokens: TokenLine[] }>;      // highlighted, both themes as CSS vars
  nodes: Record<NodeId, {
    kind: "folder" | "file" | "class" | "function" | "method";
    name: string; qualname: string; path: Path;
    lines: [number, number]; parent: NodeId | null; docs: DocId[];
  }>;
  calls: Record<NodeId, { to: NodeId | "self" | ExternalName; line: number }[]>;
  docs: Record<DocId, { node: NodeId; title: string; file: string; markdown: string; html: string }>;
  tour: { header: TourHeader; plan: Stop[]; stops: Stop[]; steps: Step[]; diagrams: Record<StepId, { light: string; dark: string }> };
  terminal: { command: string; output: string }[];                  // scene 7, verbatim
  renames: { before: NodeId; after: { name: string; path: Path } }[];
  layouts: Record<SceneId, Record<NodeId, { x: number; y: number; w: number; h: number }>>;
};
```

Size target: ≤ 150 KB gzipped for the pi demo (two files of highlighted code are most of it). Load it with the island, not in the page HTML.

## 6. Licences and credit

- pi is **MIT** (© 2026 Earendil Inc.). Showing its code is allowed with the copyright and licence notice: a line in the replica's label
  (`code from pi v1.8.0 · MIT · © Earendil Inc.`) and the full notice on `/demos/pi-agent-loop` and in `src/demo/data/README`.
- Being a demo subject is not an endorsement; don't use pi's logo, and say "pi, an open source coding agent", linking its repo. Optional and nice: tell the pi maintainers before launch.
- openai-agents-python (MIT) and httpx (BSD-3) get the same treatment when their demos ship.

## Checks

- [ ] Pick one pi tree: `867444a` (v1.8.0 tag in `language_clone/pi`) vs the film's export `bb08668`. Line numbers above match `language_clone/pi`; the tour's lines must match the same tree (spot check: stop `runLoop` says 172–330 and so does `language_clone/pi`, so they agree there).
- [ ] Confirm `vnoc calls --json` gives the call-site line for each edge (scene 4 lights it).
- [ ] Confirm the model name and "not edited" for the tour (11, Q6).
- [ ] pi's licence file at the pinned commit (the copyright line can differ between versions).
