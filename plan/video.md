# The YouTube video on the home page

Written 2026-12-26. The user has a 53-second explainer on YouTube (`mfzPQroiAvY`) and wants to embed it from YouTube, not self-host it, because more videos are coming and the page should promote the channel.

## Decisions

- **Place:** its own section between the hero and `#story`. The video is a pitch (the problem, the idea, then the real UI), so it answers "why care" before the walkthrough answers "how". It uses the same file as the walkthrough (pi's `agent-loop.ts`). The hero itself stays text (05: no video hero).
- **The real YouTube player, not a poster with our own play button.** YouTube's IFrame API reference: "A playback only counts toward a video's official view count if it is initiated via a native play button in the player." A click-to-load poster that then autoplays may not count, and the point is to grow the channel. The native player also shows the title and the channel.
- **Nothing on top of the player.** YouTube's terms forbid overlays or frames in front of it. The border goes on the wrapper, outside the player.
- **`rel=0`:** the related videos at the end come from the same channel.
- **`youtube-nocookie.com`**, so the footer's "No cookies" stays true on page load.
- **Lazy:** the player is heavy, so the iframe gets its `src` only when the section is near the viewport. It must not affect the hero's LCP.

## Data: `src/site.ts`

```ts
export const YOUTUBE = 'https://www.youtube.com/@talesbyAlgorithm';
export const VIDEO = { id: 'mfzPQroiAvY', title: 'V-NOC (Virtual Node Code) – A Graph-Based Coding Environment', length: '53s' };
```

To feature a newer video later, change `VIDEO` only. No component may repeat the id, title or length.

## Markup

`src/components/Video.astro`, used in `pages/index.astro` after the hero, with the usual `<div class="hatch">` before it and the `box` / `in sec` / `head` pattern of the other sections.

- `<section class="box" id="video" data-place="video">`
- Eyebrow: `Video · 53s` (from `VIDEO.length`)
- Heading: `Read your code` / `the way it runs.` (second line accented, via `hl`, like the others). This is the video's own line.
- No lede. The player follows the heading.
- Player: a wrapper, `aspect-ratio: 16/9`, `width: 100%`, `max-width: 960px`, centred, 1px `var(--border)` border, no radius, background `var(--ink-bg)`. The space is reserved, so there is no layout shift.
- Iframe: `title={VIDEO.title}`, `allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"`, `allowfullscreen`, `referrerpolicy="strict-origin-when-cross-origin"`, no `autoplay` anywhere. URL: `https://www.youtube-nocookie.com/embed/<id>?rel=0&enablejsapi=1&playsinline=1`, plus `origin=<location.origin>` added by the script.
- Under the player, centred: `More videos on the channel ↗` (`YOUTUBE`). No "Watch on YouTube" link: the player has its own. Use the quiet `.lnk` look from `.acts .lnk`. `rel="noopener"`, never `noreferrer`.
- No JavaScript: a `<noscript>` iframe with the same URL and `loading="lazy"`.
- The wrapper may use `.rv`, but only opacity and transform, and the iframe must be fully visible once revealed.

Script: an `IntersectionObserver` with `rootMargin: '200px 0px'` sets the iframe `src` once, then disconnects. Without `IntersectionObserver`, set it at once.

## Hero and nav

- Hero, in `.acts`: `Watch the video (53s)` as a `.lnk` to `#video`, before `See it work ↓`. The buttons must not move on a phone more than one extra line.
- `#video` must land below the sticky 56px top bar (check how `#story` does it).
- Footer: a `YouTube` link to the channel, after Open VSX.

## Analytics (`src/scripts/analytics.ts`, and the table in `plan/analytics.md`)

- `ctaTarget`: YouTube links return `youtube`.
- `video_play`, once per page load, on the first "playing" state; `video_complete`, once, on "ended". Properties: `video` (the id), `place: 'video'`.
- How: with `enablejsapi=1` the player answers `postMessage`. After the iframe's `load`, post `{"event":"listening","id":"vnoc","channel":"widget"}` to it, and read `onStateChange` / `infoDelivery` messages (`1` playing, `0` ended). Accept messages only when `event.source` is the iframe's window and the origin is `https://www.youtube-nocookie.com`. Don't load YouTube's API script. Everything is a no-op on failure and never throws. The real view and retention numbers are in YouTube Studio.

## Check

- `yarn build`, `yarn test`, `yarn check` and `node scripts/check-words.mjs`: no new failures against a clean `main`.
- No request to any YouTube domain before the section is near the viewport. At 1440×900 and 390×844, say whether that is before the first scroll.
- The player loads, plays from its own play button, and shows no "error 153".
- `video_play` fires once with `?ph-debug` (abort the PostHog network requests in the test, so no test data is sent).
- No horizontal overflow at 360, 390, 768, 1024 and 1440. Both themes. No layout shift when the iframe loads.
- The scroll story still starts and pins correctly with the new section above it.
