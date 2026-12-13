# 08. Blog, demos and changelog

```
content
├── 1. why a blog               the reason to come back and the thing that gets shared
├── 2. the demos gallery        one codebase + one tour per demo, each a link
├── 3. the kinds of posts       and the first ten to write
├── 4. the changelog and launches
├── 5. how a post is built      MDX, embedded scenes, recordings, OG images
└── 6. rules for posts
```

## 1. Why a blog

The home page convinces once. Posts are what people share, what HN upvotes, and what search finds months later ("how to keep docs in sync
with code", "visualize call graph vscode"). For a developer tool, **engineering posts written by the builder are the best marketing there is**
(Zed, Fly.io, Astral, htmx: 01 §1).

## 2. The demos gallery (`/demos`)

Each demo is **one codebase, one tour, and its prepared notes**, playable with the replica and linkable per step.

| Demo | Language | Status | Shows best |
|---|---|---|---|
| `pi-agent-loop` | TypeScript | first, P5 | calls, tours (written by pi about itself) |
| `openai-agents-runner` | Python | later | a tour written by Claude Code, Python support |
| `httpx-send` | Python | later | docs: the real notes from the GIFs |
| `vnoc-on-vnoc` | Rust + TS | after Rust support | "we use it on itself" |

A gallery card: the codebase name, language, the tour's title, `N stops`, who wrote the tour (pi / Claude Code / a person), a static preview image.
Adding a demo = run 07's pipeline on a new repo + a preset file. That is the "instead of recording a new video" workflow.

## 3. The kinds of posts and the first ten

| Kind | Purpose | Cadence |
|---|---|---|
| **Release notes** | what changed, with a scene or recording | each minor release |
| **How it works** | the engineering inside; earns trust | monthly |
| **Demo posts** | a tour of a famous codebase, embedded | when a demo ships |
| **Why** | opinions and design choices | occasionally |

First ten, in a suggested order:

1. **Introducing V-NOC** — what it is, why, the five features, the demo embedded. (The launch post.)
2. **A tour of pi's agent loop, written by pi** — the tour embedded, step by step, with commentary. Highly shareable.
3. **How a note follows a function through a rename** — the ID marker, finding nodes again, what happens when the marker is lost (`docs/05-identity`).
4. **One level at a time: why V-NOC doesn't draw the whole call graph** — the hairball problem; Sourcetrail and CodeSee respectfully; the choice.
5. **Giving coding agents a map instead of grep** — the CLI, the skill, the permissions question; real session output.
6. **A language is one program: V-NOC's driver protocol** — how Python, TS and Bend drivers plug in; invites contributors.
7. **Tours that are checked against the code** — the format, `fresh`, pinning to a commit, sharing with git.
8. **Docs as plain files in your repo** — `.vnoc/` layout, why not a database or a SaaS.
9. **Building a replica instead of recording videos** — how this site's demo is made from the real CLI's output (meta, devs love these).
10. **0.6 release notes** — whatever ships next.

## 4. Changelog and launches

- `/changelog` from a content collection (`src/content/changelog/0.5.2.md`), with date, version, a short list, and a link to the GitHub release.
  Later: generated from GitHub releases at build time to avoid writing it twice (11, Q8).
- **Launch plan** (after P5): Show HN (title like "Show HN: V-NOC – browse your code as a graph in VS Code, with docs that survive renames"),
  r/vscode, r/programming (only with an engineering post, not the home page), the agent communities (pi, Claude Code, Codex discords), X / Bluesky
  with a 20-second clip of the split animation. One channel per day; answer every comment the first day.
- For big releases, a small **launch week** (Supabase-style): one feature + one post per day for 3–5 days.

## 5. How a post is built

- **MDX** in `src/content/blog/<slug>.mdx`, schema-checked frontmatter: `title`, `description`, `date`, `updated?`, `tags`, `draft`, `og?`.
- Components available in posts:
  - `<DemoScene data="pi-agent-loop" scene="calls" />` — the replica, fixed to one scene, interactive, ~60vh. Lazy-hydrated.
  - `<TourPlayer data="pi-agent-loop" from="s4" to="s6" />` — part of a tour.
  - `<Recording src="/media/calls.mp4" poster=… />` — real footage, muted, controls, never autoplay.
  - `<Terminal>` — a styled block for command + output (copied from real runs).
  - `<Note>` — an aside.
- Code blocks: Astro's built-in Shiki with the site's themes.
- Each post gets a generated OG image (title + glyph) (09 §6), reading time, and appears in `/rss.xml`.

## 6. Rules for posts

- Written by the builder, in the voice of 02. AI may help edit; the review checklist (02 §6) runs before publishing.
- Every post has at least one real artifact: a scene, a recording, real output, a real file.
- Titles say what the reader learns, not a teaser ("How a note follows a function through a rename", not "The magic of IDs").
- Dates on everything; "updated" when a post changes after a release.

## Checks

- [ ] Write post 1 together with P5 so launch has the link.
- [ ] Decide whether releases are written once in GitHub and pulled in, or written here and linked from GitHub (11, Q8).
