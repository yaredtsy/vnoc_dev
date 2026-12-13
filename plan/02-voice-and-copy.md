# 02. Voice and copy: what to say, what not to say

```
voice
├── 1. the voice                 the README already has it: keep it
├── 2. the rules                 C1 – C12
├── 3. words and shapes to never use   the "noob" tells and the "AI slop" tells
├── 4. the copy, drafted         headline options, sub-head, every section
├── 5. honesty                   what to claim, what to say about being early, about the replica, about AI
└── 6. the review                a checklist before anything is published
```

## 1. The voice

The README's first lines are already the voice:

> **Browse your code as a graph in VS Code.**
> See what a function calls. Attach docs that survive renames.

Short. Concrete verbs (*browse, see, attach*). Concrete nouns (*function, docs, renames*). No adjective sells anything. It sounds like an
engineer explaining their tool to another engineer. **Every line on the site should sound like that.**

## 2. The rules

| # | Rule | Example: no | Example: yes |
|---|---|---|---|
| **C1** | Say what it does, with a verb and a noun. | "Rethink how you understand code." | "See what a function calls." |
| **C2** | Name real things: files, functions, commands, numbers. | "Big, complex files" | "`agent-loop.ts`: 952 lines, 25 functions." |
| **C3** | One idea per sentence. Sentences under ~20 words. | "V-NOC is a powerful extension that lets you seamlessly…" | "V-NOC reads your project. It draws it as cards." |
| **C4** | Show, then tell. The demo makes the claim; the text names it. | three paragraphs before the demo | one line, then the demo |
| **C5** | Second person, present tense. "You open a function." | "Users will be able to…" | "You open `runLoop`. Its calls appear beside it." |
| **C6** | Admit limits next to the claim. | "Works with any language" | "Python, TypeScript, JavaScript and Bend. Rust is next." |
| **C7** | AI is a tool you already use, not what we are. Name the agents. | "AI-powered code intelligence" | "Your agent (Claude Code, Codex, Cursor, pi) reads the notes before it edits." |
| **C8** | No superlatives without a measurement. | "Blazing fast" | (say nothing, or the number) |
| **C9** | Headlines are sentences, sentence case, a full stop is fine. | "Unlock Deep Code Understanding" | "Notes that stay with the code." |
| **C10** | Use the product's own words, exactly as the UI shows them: **Focus**, **Show Calls**, **Explore**, **Add Doc…**, **Tour**, **Prev / Next**. | "Drill down", "zoom into", "walkthrough" | "Focus on `runLoop`." |
| **C11** | "I" or "we" chosen once and kept (11, Q4). A solo builder saying "I" is a strength. | switching | "I built V-NOC because…" |
| **C12** | Every claim must be true of the build a reader installs today. Planned things are labelled **planned**. | an MCP server in the feature list | "Planned: an MCP server." in the roadmap only |

## 3. Words and shapes to never use

### The "AI slop" tells

Readers in 2026 recognise model-written marketing instantly. Any of these and the page is dismissed:

| Kind | Never |
|---|---|
| Verbs | unlock, unleash, supercharge, elevate, empower, leverage, harness, revolutionize, transform, streamline, delve, dive into, navigate (as metaphor), embark |
| Adjectives | seamless, effortless, powerful, robust, cutting-edge, next-gen(eration), game-changing, intuitive, comprehensive, blazing fast, magical, world-class |
| Nouns | journey, landscape, realm, tapestry, game-changer, synergy, paradigm, ecosystem (for a single tool), "the future of X" |
| Shapes | "It's not just X — it's Y." · "Say goodbye to X." · "In today's fast-paced world…" · "Whether you're A or B, …" · three adjectives in a row · a question headline ("Tired of…?") · "Imagine a world where…" · ending a section with a one-word sentence ("Simple.") |
| Punctuation | em dashes everywhere (one per page section at most); emoji as bullets; ✨ 🚀 ⚡ anywhere |
| Visual tells | purple-to-blue gradient text, glowing orbs, "bento grid" of vague icons, a sparkle icon for AI, stock 3D shapes |

### The "noob" tells

These say "first product, not a serious tool":

- Claiming everything ("for every developer, every language, every team").
- Hiding the version or the pre-release state.
- A logo wall or testimonials that are obviously friends or invented.
- "Coming soon" sections bigger than the "works today" sections.
- Inconsistent names (V-NOC / Vnoc / VNOC / vNOC on one page). **It is `V-NOC` in prose, `vnoc` for the command.**
- Generic icons (a lightbulb for "insight", a rocket for "launch").
- Lorem-ipsum-like sample code (`foo`, `bar`, `myFunction`). Our sample is real code from a real project.
- Typos in code samples, a command that doesn't run. Every command on the site is copied from a real run.
- Over-explaining basics ("A function is a block of code…").

## 4. The copy, drafted

### Hero

Headline options (pick one; A recommended):

| | Headline | Sub-head |
|---|---|---|
| **A** | **Read code one function at a time.** | V-NOC splits your project into folders, files, classes and functions, and shows what each one calls. Notes stay attached through renames. Your coding agent reads the same map. |
| B | **Browse your code as a graph.** | (the README's own line, the safest; less distinct) |
| C | **See what a function calls.** | (strong verb, but only one of five features) |
| D | **A map of your code that stays true.** | (nice, slightly abstract) |

Under it: `Install for VS Code` (primary) · `Try it in the browser ↓` (secondary, scrolls to the demo) · a small line: `Free and open source · Apache-2.0 · v0.5.2 · Python, TypeScript, JavaScript, Bend`.

### The scroll story (one short block per scene; the demo does the rest)

| Scene | Label (small, mono) | Heading | Text (≤ 40 words) |
|---|---|---|---|
| 1 | `agent-loop.ts` | **952 lines. Where do you start?** | This is the agent loop of pi, an open source coding agent. One file, 25 functions. To change one of them, you first rebuild the map in your head. |
| 2 | `Structure` | **Every function is a card.** | V-NOC parses the file and shows what is inside it: functions, classes, their lines. The same tree is in the side bar. Nothing to configure. |
| 3 | `Focus` | **Look at one thing.** | Focus on `runLoop`. Everything else steps back. The card holds that function's code, lines 172 to 330, not the whole file. |
| 4 | `Show Calls` | **See what it calls. One level at a time.** | Open its calls and they appear as cards beside it. Explore one to jump to where it lives. You choose what to open, so the canvas never turns into a wall of lines. |
| 5 | `Docs` | **Notes that stay with the code.** | Attach a Markdown or HTML page to any function, class, file or folder. Rename the function, move its file: the note follows. It is a plain file in `.vnoc/`, committed with your code. |
| 6 | `Tours` | **Ask your agent to walk you through it.** | pi wrote this tour about its own loop: eight stops, the lines it talks about lit, a diagram where words weren't enough. Prev and Next, at your pace. Checked against the code. |
| 7 | `vnoc` | **Your agent reads the notes first.** | The `vnoc` command prints a node, its notes and its code. A skill tells Claude Code, Codex, Cursor, pi and others when to run it, so they read what you wrote before they change a function. |
| 8 | `Search` | **Find it by name, note or traceback.** | A few letters of a name, a word in a note, a pasted `file:line`. Filters like `kind:fn no:doc`. The canvas dims everything that isn't a hit. |

### Sections after the story

- **Install.** "Install it." + the table of where (Marketplace pre-release, Open VSX for Cursor/Windsurf/VSCodium, the script, the VSIX). The script line copyable.
- **Languages.** "Python, TypeScript, JavaScript and Bend today. Rust is next. Each language is one driver program, so adding one doesn't touch the rest."
- **Honest status.** "V-NOC is early (0.5). It is used daily on its own code. Here is what is out and what is next." + the release table from the README.
- **Who builds it.** 3–4 sentences in first person, a photo or not, GitHub and Discord links (11, Q4).
- **From the blog.** Three latest posts.

### Microcopy

- Buttons: verbs. `Install`, `Try the demo`, `Copy`, `Next stop`, `Reset`. Never `Get started`, `Learn more`.
- Replica label (always visible on the stage, small): `Interactive replica · real code from pi v1.8.0 · see a recording →`.
- Empty and error states in the product's tone: "Nothing here yet." not "Oops! 😅".

## 5. Honesty

| Topic | Say | Don't say |
|---|---|---|
| Being early | "Pre-release. The command line is experimental until 1.0." | nothing (hiding it) |
| The replica | "This is a replica built for the browser. The code, calls, notes and tour are real, produced by V-NOC from pi v1.8.0." | anything implying it is the extension running |
| AI | "The map comes from a parser, not a model. Agents write tours and notes on top of it, and V-NOC checks them against the code." | "AI-powered" |
| The tour | "Written by pi (with model X) in one run. Not edited." **only if true** (11, Q6) | "AI-generated insight" |
| Competitors | nothing on the home page | comparisons, digs |
| Numbers | only measured ones, with what was measured | "fast", "lightweight" |

## 6. The review (run before publishing any page or post)

- [ ] Read it aloud. Anything you wouldn't say to a colleague → rewrite.
- [ ] Search the text for every word in §3. Zero hits.
- [ ] Count em dashes. At most one per section.
- [ ] Every command was copied from a real terminal.
- [ ] Every number was measured, with the date.
- [ ] Every product name matches the UI exactly.
- [ ] The first sentence of every section has a verb and a concrete noun.

## Checks

- [ ] Pick the hero headline (11, Q3).
- [ ] Confirm the pi tour's author/model line and whether it was edited (11, Q6).
