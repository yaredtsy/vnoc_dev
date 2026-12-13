# 05. The home page, top to bottom

```
home
├── §1 top bar
├── §2 hero                       what it is · two buttons · the stage already visible
├── §3 the scroll story           8 scenes, sticky stage (06 is the detail)
├── §4 "this is a replica"        the honest line + the real recording
├── §5 install                    every way, one copyable line
├── §6 languages                  what works today, what is next
├── §7 status and roadmap         early, alive, dated
├── §8 who builds it              a person, in their own words
├── §9 from the blog              three posts
└── §10 footer
```

The whole page should take **about two minutes** to scroll at reading speed. Each section answers one of the five things a reader must leave
with (00 §4); the number is in brackets.

## §2 Hero (first screen)

```
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                            │
│   v0.5.2 · pre-release                                                     │
│                                                                            │
│   Read code one function at a time.                                        │
│                                                                            │
│   V-NOC splits your project into folders, files, classes and functions,    │
│   and shows what each one calls. Notes stay attached through renames.      │
│   Your coding agent reads the same map.                                    │
│                                                                            │
│   [ Install for VS Code ]   Try it in the browser ↓                        │
│   Free and open source · Python, TypeScript, JavaScript, Bend              │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ ●< ▸ packages/agent/src/agent-loop.ts                                │  │
│  │──────────────────────────────────────────────────────────────────────│  │
│  │  172  async function runLoop(                                        │  │
│  │  173    currentContext: AgentContext,                                │  │
│  │  ...    (the top of the stage: the file, already there)              │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────┘
```

- The badge links to the changelog.
- **Install for VS Code** opens the Marketplace page; a small caret opens the other choices (Open VSX for Cursor / Windsurf / VSCodium, the script). On a phone it becomes "Install on your computer" and goes to `/install`.
- **The stage's top edge shows in the first screen** (about 25% of it). That is the hook: there's an editor right there, and as you scroll it comes up and comes alive.
- Text left-aligned on desktop, not centred (more like a document, less like an ad).

## §3 The scroll story [1–4]

Eight scenes, sticky stage on the right, short text blocks on the left. Detail in 06. Copy in 02 §4.

```
┌──────────────────────────┬─────────────────────────────────────────────────┐
│ Show Calls          ⧉    │ ┌─────────────────────────────────────────────┐ │
│                          │ │ ●< agent › src › agent-loop.ts › runLoop    │ │
│ See what it calls.       │ │──────┬──────────────────────────────────────│ │
│ One level at a time.     │ │ tree │   ┌─────────┐      ┌──────────────┐  │ │
│                          │ │ ▾ src│   │ runLoop │- - ->│ streamAssi…  │  │ │
│ Open its calls and they  │ │  ▸ … │   │ 172–330 │- - ->│ executeTool… │  │ │
│ appear as cards beside   │ │      │   └─────────┘- - ->│ failToolCal… │  │ │
│ it. Explore one to jump  │ │      │                     └──────────────┘  │ │
│ to where it lives.       │ │      │                                       │ │
│                          │ │      │  replica · real code from pi v1.8.0 → │ │
│ ⌘ Enter  focus           │ └──────┴───────────────────────────────────────┘ │
└──────────────────────────┴─────────────────────────────────────────────────┘
       text: 5 columns, scrolls              stage: 7 columns, sticky
```

- Each text block is about one viewport tall so a scene has room to breathe; the active block is full colour, others muted.
- The label (`Show Calls`) is the product's own word (C10); `⧉` copies the link to this scene (04 §2).
- Under each scene's text, one small **"Try:"** hint naming the one thing to click (e.g. `Try: click ▸ on executeToolCalls`).

## §4 "This is a replica" [5]

One line under the story, before Install, plain and visible:

> What you just used is a replica built for the browser. The code, the calls, the note and the tour are real: V-NOC produced them from
> pi v1.8.0. **See the real extension in a 40-second recording →**

The recording (an existing film, e.g. the pi film's final cut, or `calls.gif` re-encoded as MP4) opens inline in a `<dialog>`, muted, with controls.

## §5 Install [5]

```
Install it.

  VS Code                     Marketplace → Install Pre-Release Version
  Cursor, Windsurf, VSCodium  Open VSX
  Without an editor           $ curl -fsSL https://github.com/yaredtsy/vnoc/releases/latest/download/install.sh | sh   [Copy]
  By hand                     the .vsix and CLI archives on the releases page

  macOS (Apple silicon, Intel) · Linux x64 · Windows x64            All options →  /install
```

Then the three-step quick start from the README, as keycaps and product words: **V-NOC icon** → click a function → **Show Calls**.

## §6 Languages [5]

A four-row table, no logos needed: Python ✓ · TypeScript ✓ · JavaScript ✓ · Bend ✓ · Rust *next*. One sentence: each language is one driver program.

## §7 Status and roadmap [5]

The README's release table, trimmed to the last four rows plus **Next** and **1.0**, each with its date. Link to the full roadmap.
This section is what turns "a pre-release" into "an active project".

## §8 Who builds it [5]

Three or four sentences in first person (draft — you rewrite in your words):

> I'm <name>. I kept rebuilding the same map in my head every time I opened an unfamiliar function, so I wrote a tool to keep it. V-NOC is
> written in Rust and TypeScript, and I use it every day on V-NOC itself. Tell me what breaks on Discord.

GitHub · Discord · (X / Bluesky if you use them).

## §9 From the blog

Three latest posts: title, date, one-line summary. Hidden until the first post exists.

## §10 Footer

As in 04 §3.

## What is deliberately not on the home page

testimonials, logo wall, feature grid, FAQ (until real questions repeat), comparison table, newsletter form, pricing, a video hero.

## Checks

- [ ] Pick the recording linked in §4 (shortest real film that shows calls + docs + a tour).
- [ ] Measure the page at reading speed: should be 2–3 minutes; cut a scene if longer (search is the first to go).
