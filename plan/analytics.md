# Analytics: PostHog

Written 2026-12-19. The user wants to know whether people watch the scroll story, how long they spend in it, and what they click (Marketplace vs Open VSX vs the install page, and so on), plus page views.

## Setup

- `src/components/PostHog.astro`: the user's snippet, verbatim (project key `phc_oWbD8c…`, `api_host: 'https://eu.i.posthog.com'`, `defaults: '2026-08-30'`). The key is a public client key and fine to commit. Add:
  - `persistence: 'memory'`: **cookieless**. No cookie or localStorage, no linking of visits across page loads. The user accepted this default. Footer text: "No cookies, no analytics" becomes **"No cookies"**.
  - Init **only on the real site**: `location.hostname` is `www.vnoc.dev` or `vnoc.dev`. Localhost, `*.workers.dev` previews and `/lab/*` send nothing. Keep a `?ph-debug` override that enables it anywhere with `debug: true`, for testing.
- Include it in `Base.astro` `<head>`, so every page has it. Pageviews and `$pageleave` come from `defaults`. Don't add manual pageviews.
- Everything else goes in one small module, `src/scripts/analytics.ts`, imported by Base. It calls `window.posthog?.capture(...)` and must be a no-op when PostHog isn't loaded (blocked by an ad blocker, or not init'd). It never throws.

## Events

| event | when | properties |
|---|---|---|
| `story_view` | `#story` first enters the viewport (≥ 30% visible), once per page load | `mode`: `anim` or `static` (static means reduced motion, no anim, or landscape phone), `layout`: `phone`, `tablet` or `desktop` |
| `story_chapter` | the first time each chapter is reached in this page load (animated mode only) | `chapter` (C1…C12), `index` (1…12), `name` (the rail label: Structure, Focus, Show Calls, Open, Docs, Tours, Structure, Terminal, Search, Back), `seconds_in_story` so far |
| `story_complete` | C12 reached at t ≥ 0.9, once | `seconds_in_story` |
| `story_engagement` | once, on `pagehide`, or the first `visibilitychange` to hidden after the story was viewed (`transport: 'sendBeacon'`) | `seconds_in_story`: time the story stage was ≥ 30% in view **and** the tab visible, rounded to 1s. `max_chapter_index`, `max_chapter_name`, `completed` (bool), `mode` |
| `cta_click` | any click on an outbound or install link (delegated listener on `document`) | `target`: `marketplace`, `open_vsx`, `install_page`, `github`, `docs`, `releases`, `discord`, `youtube` or `other` (inferred from href). `place`: from the closest `[data-place]` ancestor (`nav`, `hero`, `video`, `install_section`, `final`, `footer`, `install_page`, `404`). `label` (the link text, trimmed). `href` |
| `video_play` | the first time the YouTube player on `/` reports "playing", once per page load (read from the player's `postMessage`; plan/video.md) | `video` (the YouTube id), `place`: `video` |
| `video_complete` | the player reports "ended", once per page load | `video`, `place`: `video` |
| `install_command_copied` | the copy button on a `.term` block | `place` |
| `accent_changed` | the switcher changes the accent | `accent`, `via`: `key`, `click` or `url` |

How the chapter feed works: the engine (`circle-x`) must not import analytics. In `circle-x/Circle.astro`'s script (the one that already computes the chapter for the phone strip), dispatch `document.dispatchEvent(new CustomEvent('vnoc:chapter', { detail: { i, id, t } }))` **only when the chapter index changes** (and once at start). `analytics.ts` listens. Use the engine's own `chapterAt(p)` so desktop and phone report the same.

Add `data-place` attributes to the markup: TopBar, Footer, the hero box, the install section on `/`, the final CTA, the install page box and the 404 box.

## Don't

- No session recording or heatmaps unless the user asks (set `disable_session_recording: true`). No autocapture duplication: keep `autocapture` on (default) but our named events are the ones to build dashboards on.
- No personal data in properties. No `identify`.

## Check

- With `?ph-debug` on localhost and the network tab open, every event fires once with the right properties. Scroll the story forward and back: `story_chapter` fires once per chapter, not on every scroll back.
- Without `?ph-debug` on localhost, there are **zero** requests to posthog.com.
- With PostHog blocked (route `*posthog*` aborted in Playwright), there are no console errors and the site works.
- Build and tests pass. No layout change.
