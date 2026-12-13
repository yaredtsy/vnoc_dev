# 01. Research: what good developer-tool sites do

```
research
├── 1. the sites worth studying         17 sites, what people like, what to take
├── 2. the tools before us              code maps, code docs, tours: what they showed, what happened to them
├── 3. what developers dislike          the patterns that cost trust
├── 4. what the best ones share         the eight patterns we adopt
└── 5. the gap V-NOC can own
```

From what these sites looked like up to mid-2026. Sites change: open each before copying a detail (Checks).

## 1. The sites worth studying

| Site | What it is | What people like about it | What we take |
|---|---|---|---|
| **linear.app** | issue tracker | The product UI *is* the hero; dense, precise typography; motion that only ever shows the product doing something; restraint. Copied so often that its look (dark, glow, gradient text) is now a cliché. | The discipline (product-as-hero, few words), **not** the glow and gradient text. |
| **tldraw.com** / **excalidraw.com** | canvas tools | You land *inside* the product and can use it immediately. Zero explanation needed. | The closest model for us: a canvas product shown by letting you touch the canvas. |
| **tailwindcss.com** | CSS framework | The hero types real code and the result changes beside it. Every claim is a live example. | "Every claim is a live example." Code next to its effect. |
| **zed.dev** | code editor | Screenshot of the real editor, performance claims with numbers, a blog of deep engineering posts written by the people who built it. | The blog as the main marketing channel; numbers instead of adjectives. |
| **bun.sh** / **astral.sh (uv, ruff)** | runtimes, Python tools | A benchmark chart and a one-line install above the fold. Nothing else needed. | The install command as a first-class element, copyable, near the top. |
| **stripe.com / docs.stripe.com** | payments | Craft in every detail; interactive code samples; docs good enough to be the marketing. | The level of finish in small interactions (copy buttons, focus states, hover). |
| **raycast.com** | launcher | Product screenshots that feel real, keyboard shortcuts shown as keycaps, a store of extensions. | Keycaps for shortcuts (`⌘` `Enter`): instantly says "keyboard-first tool". |
| **vercel.com** / Geist | hosting | Grid-based layout, monochrome, typography as the design. | Monochrome base, one accent; strict grid. |
| **supabase.com** | backend | Feature grid where each tile is a tiny working demo; "Launch Weeks" of daily posts. | Launch-week format for big releases (08 §4). |
| **posthog.com** | product analytics | Personality and honesty; long pages that read like docs; transparent about everything including what is bad. | Being honest about what is missing; a roadmap in public. |
| **htmx.org** | JS library | Anti-marketing: essays, humour, plain HTML. Proves developers reward plain and opinionated over polished and generic. | Permission to be plain. A strong opinion beats a nice gradient. |
| **ghostty.org** | terminal | Very plain, docs-first; trust comes from the author's engineering writing. | Who builds it, and why, is part of the pitch. |
| **resend.com** | email API | Calm dark design, code samples per language, almost no copy. | Calm. Lots of space. Code as the visual. |
| **cursor.com** | AI editor | Short page, editor in the hero, quotes from engineers people know. | Short. (Quotes only once we have real ones.) |
| **graphite.dev** | code review | Real product UI with annotations; a changelog that is clearly alive. | A dated changelog linked from the top bar. |
| **charm.sh** | terminal libraries | A recognisable character and a sense of fun, without hiding the tech. | One small piece of character is allowed (the green graph glyph moving). |
| **astro.build** | web framework | Clear section rhythm: claim → proof → code. Showcase of real sites. | The rhythm claim → proof → code for every feature section. |

## 2. The tools before us (closest to V-NOC)

| Tool | Did | How it showed itself | What happened / what to learn |
|---|---|---|---|
| **Sourcetrail** | code graph + code side by side (C++, Java, Python) | screenshots of a graph next to code | Loved, open-sourced, discontinued in 2021. People still ask for it. "Sourcetrail, alive, in VS Code, with docs" is a sentence people understand instantly. Use carefully (never claim to be its successor). |
| **CodeSee** | maps of a codebase, onboarding tours | animated maps, enterprise pitch | Shut down after being acquired (2024). A whole-repo map is impressive in a demo and not used daily. **V-NOC's answer: one level at a time, not the whole graph.** Say it. |
| **Swimm** | docs coupled to code, kept in sync | enterprise, "AI" heavy | Proves the docs-that-survive problem is real; sold to teams top-down. V-NOC's docs are plain files in the repo with no account. |
| **CodeTour** (Microsoft) | step-by-step tours of code in VS Code | README GIFs | Tours as a format work; they live in editor tabs and go stale. V-NOC's tours are on the canvas, checked against the code, written by your agent. |
| **DeepWiki / AI repo wikis** | an AI writes a wiki for a repo | a search box, generated pages | The current "understand any repo" wave. Readers will compare. Difference: V-NOC's map comes from the parser, not a model; the agent only writes tours and notes *on top of* it, and they are checked against the code. |
| **Sourcegraph** | code search across repos | search UI | Search is expected. V-NOC's search is local, by name, note, `file:line` or traceback. |
| **Canvas IDE research** (Code Bubbles, Code Canvas, Haystack) | code as cards on a canvas | papers, videos | The idea is old and respected. People ask "why didn't this catch on?" Answer in a blog post (08 §3), not on the home page. |

## 3. What developers dislike (and talk about on HN)

| Pattern | Why it costs trust | Our rule |
|---|---|---|
| **Scroll-jacking** (the page scrolls at its own speed, sections lock) | Feels broken; fights trackpads; inaccessible. | Native scrolling always (L9). |
| **Video-only hero, autoplay** | Slow, can't be searched, can't be clicked, no sound in office. | Interactive replica; recordings are optional, below. |
| **Vague headline** ("The future of code") | Reader still doesn't know what it is after 10 s. | The headline says what it does (02 §4). |
| **"AI-powered" as the identity** | Assumed to be a wrapper; fatigue. | AI agents are one feature among five, shown concretely (agent output in a terminal). |
| **Fake social proof** (logo walls, "thousands of developers", stock avatars) | Developers check. One fake thing poisons everything. | None until real. |
| **Gated content** (sign up to see the demo, email to download) | Nobody gives an email to a pre-release extension. | Everything open. No email field on the home page (RSS and GitHub watch instead; a newsletter later, optional). |
| **Cookie banners, chat widgets, popups** | Noise; signals "marketing team". | Cookieless analytics → no banner. No chat. No popup. |
| **Heavy pages** (5 MB of JS, fans spinning) | Hypocrisy for a dev tool that claims to be fast. | Budgets in 09 §4. |
| **Too-perfect mockups** | "The real product won't look like that." | Label the replica, link the real recording (L4). |

## 4. What the best ones share: the eight patterns we adopt

1. **Say what it is in the first line.** Noun and verb. No metaphor.
2. **Show the real product early**, within the first screen.
3. **Let people touch it** before asking for anything.
4. **Claim → proof → code** per feature: one sentence, then the thing working, then the command or file behind it.
5. **Numbers over adjectives** ("952 lines, 25 functions"; "0.6 s first run on macOS").
6. **The install is one copyable line.**
7. **Visible life:** version number, date of the last release, changelog, GitHub link with stars.
8. **A human behind it:** who builds it and why, in their own words.

## 5. The gap V-NOC can own

No current site shows **a large file falling apart into the functions inside it, then one function opening into what it calls, with notes and a
tour attached** — on real code, in the browser, with no install. Code-map tools showed a whole-repo hairball; AI wikis show prose. The demo
in 06 is the thing nobody else can show, because nobody else has these five features together. That is why the page is built around it.

## Checks

- [ ] Open each site above once before P1 and note anything that changed (some are redesigned every year).
- [ ] Confirm Sourcetrail / CodeSee facts before mentioning them in any blog post (dates, what was open-sourced).
- [ ] Look for any new "code canvas" tool from 2026 that the readers will compare us with.
