# 04. Site map: the pages and the links

```
site map
├── 1. the pages            what exists at launch, what comes later
├── 2. one link per thing   deep links into the demo and the tours
├── 3. the top bar and footer
└── 4. what is not a page
```

## 1. The pages

| Route | What | Phase | Notes |
|---|---|---|---|
| `/` | Home: hero, the scroll story (8 scenes), install, languages, status, who, blog | P1 (static), P5 (with the demo) | 05 |
| `/demo` | The replica full screen, free play, all scenes in a side menu | P5 | 06 §7 |
| `/demos` | Gallery: each demo is one codebase + one tour | P6 | 08 §2 |
| `/demos/pi-agent-loop` | The pi demo with its tour, step by step | P5 | the first one |
| `/demos/openai-agents-runner` | Python: openai-agents-python, the tour "From Runner.run to the final answer" (already written in `tools/media/demo/tours/`) | later | proves Python |
| `/demos/httpx-send` | Python: httpx with the real docs from `tools/media/demo/docs.mjs` | later | docs-heavy demo |
| `/install` | Every way to install, by editor and by system; the CLI; verifying a download | P1 | from the README |
| `/blog`, `/blog/<slug>` | Posts (MDX) | P6 | 08 |
| `/changelog` | Releases, newest first, dated | P6 | 08 §3 |
| `/rss.xml` | Blog + changelog feed | P6 | |
| `/docs` | Redirect to the README on GitHub for now | P1 | later maybe Starlight (11, Q9) |
| `/404` | "Nothing at this address." + links to home and demo | P1 | |

## 2. One link per thing (L5)

The point of the site is that you send **one link**, and it opens on exactly the thing you meant.

| You want to show | Send |
|---|---|
| everything | `https://<domain>/` |
| the calls feature | `https://<domain>/#calls` (scrolls to the scene, the stage in that state) or `/demo?scene=calls` (full screen) |
| a doc surviving a rename | `/#docs` · `/demo?scene=docs` |
| tours | `/#tours` · `/demos/pi-agent-loop` |
| a specific tour step | `/demos/pi-agent-loop?step=s6.b1` |
| how to install in Cursor | `/install#cursor` |
| a release | `/changelog#v0.5.2` |

Scene IDs (stable, used everywhere: anchors, `?scene=`, analytics): `file`, `structure`, `focus`, `calls`, `docs`, `tours`, `agents`, `search`.

Every one of these gets its own `<title>`, description and OG image, so the link previews well in Discord, Slack and X (09 §6).
A "Copy link to this" button sits on each scene's label (small, appears on hover / focus).

## 3. Top bar and footer

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ ●< V-NOC   Demo  Blog  Changelog  Docs ↗            ★ GitHub <n>   ◐   [ Install ]       │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- Sticky, 56px, `--bg` with a 1px bottom border that appears after scrolling 8px. No blur.
- GitHub star count fetched **at build time** (rebuild daily), never from the browser.
- Mobile: logo, Install, a menu button (the menu is a plain list).

Footer: four short columns — Product (Demo, Install, Changelog, Roadmap ↗) · Learn (Blog, Docs ↗, Tours) · Community (GitHub, Discord, Issues) ·
Project (Licence Apache-2.0, Security, Brand). One last line: `V-NOC 0.5.2 · built by <name>`. No newsletter box (01 §3).

## 4. What is not a page

- No pricing (it is free; say "Free and open source" in the hero line).
- No login, no account, no waitlist.
- No "About us" page: the "Who builds it" section on the home page is enough.
- No careers, no press kit (a `/brand` with the glyph and colours can come later).

## Checks

- [ ] Domain (11, Q1). All URLs above assume one.
- [ ] Check that `#calls`-style anchors still land correctly with the sticky top bar (`scroll-margin-top`).
