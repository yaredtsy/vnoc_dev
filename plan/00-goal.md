# 00. The goal

```
goal
├── 1. the problem today      ten videos, one per feature, sent by hand
├── 2. what the site is       one link that shows, explains and keeps
├── 3. who it is for          four readers, in order
├── 4. the jobs of the page   what a reader must leave with
├── 5. success                numbers to watch
└── 6. constraints            what we have and do not have
```

## 1. The problem today

V-NOC is explained today by sending things: a GIF, a recorded film per feature (the `vnoc-*-film` folders), the README, a Discord link.
Each is good alone, but:

- a person receives five files and watches one;
- a video can't answer "what happens if I click that?";
- every new feature means a new film and a new message;
- nothing collects interest: no place to come back to, no changelog to follow.

## 2. What the site is

**One link that shows the product working, explains it in plain words, and keeps everything new in one place.**

| Part | Job |
|---|---|
| Home page | In about two minutes of scrolling, a developer sees the whole product working on real code and knows whether it is for them. |
| Demo (`/demo`, `/demos/<x>`) | The replica, full screen, free to click. Each scene and each tour has its own URL to send. |
| Blog | Why it is built the way it is; release notes; demos as posts. The reason to come back, and what gets shared on HN / Reddit / X. |
| Changelog | Proof the project is alive. Dates and versions. |
| Install | One place with every way to get it (Marketplace, Open VSX, script, VSIX). |

The site **does not** replace the README or the docs folder. It links to them.

## 3. Who it is for, in order

| # | Reader | Arrives from | Wants to know in 10 seconds | Leaves happy if |
|---|---|---|---|---|
| 1 | **A developer you sent the link to** | your message, Discord | "What is this, and is it real?" | they clicked through a scene and installed or starred |
| 2 | **A developer from HN / Reddit / X** | a post, a blog article | "Is this another AI wrapper?" | they saw it works without an AI, and works *with* their agent |
| 3 | **A developer on a large unfamiliar codebase** (new job, open source contributor) | search, a recommendation | "Will it help me read *this* repo?" | they saw their language listed and the focus / calls scenes |
| 4 | **People who use coding agents daily** (Claude Code, Codex, Cursor, pi) | agent communities | "Does my agent get something out of it?" | they saw `vnoc show` output and the tour an agent wrote |

Not the reader: managers buying seats, enterprise procurement. There is no pricing, no "book a demo".

## 4. What every reader must leave with

1. **It splits code into the pieces you think in** (folders, files, classes, functions), and you open one at a time.
2. **It shows what a function calls**, one level at a time, as cards on a canvas.
3. **Notes stay on the code** through renames and moves, as plain files in the repo.
4. **Your agent can write you a tour** on the canvas, and reads the notes before it edits.
5. **It is real, free, open source, early, and runs in VS Code / Cursor today**, for Python, TypeScript, JavaScript and Bend.

If a section does not serve one of these five, it is cut.

## 5. Success

| Signal | How to see it | First target (pick real numbers after a month) |
|---|---|---|
| People reach the demo | scroll depth to scene 4 (calls) | most visitors who scroll at all |
| People touch the demo | at least one click inside the stage | a third of visitors who reach it |
| People install | clicks on Marketplace / Open VSX / copy of the install command | tracked as events, compared to Marketplace installs |
| People come back | RSS subscribers, returning visitors on /blog and /changelog | grows with each post |
| You stop sending videos | you | the link is the whole message |

## 6. Constraints

- **One builder** (or close to it). Every choice must be maintainable by one person: no CMS, no backend, no paid services required.
- **Already there:** Astro 7 + React 19 scaffold, the brand icon (green graph glyph), real GIFs and films, a real pi tour, real httpx docs,
  the product's own design tokens.
- **Not there:** a domain (ask, 11), a logo wordmark, testimonials, user numbers. The plan must work without them, and must never fake them.
- The product is **pre-release** and changes weekly. Copy and demo data must be cheap to update (L3).

## Checks

- [ ] Confirm the four readers and their order (it decides what the hero says).
- [ ] Decide what "install" means as the main CTA while the extension is a pre-release (Marketplace pre-release vs Open VSX vs script).
