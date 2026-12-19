# Release: the webclaw-style site

Written 2026-12-19. The user approved the `/lab/webclaw` design (plan/lab-webclaw-style.md, plan/lab-webclaw-story-ext.md) and asked to polish it for release, on the **home page and the other pages**. The accent colour switcher stays, hidden behind a shortcut, so the user can test greens later or show friends.

## 1. One design system, site-wide

- **Tokens.** Rewrite `src/styles/tokens.css` with the lab's green tokens (dark default, light under `:root[data-theme='light']`). Names: `--background --foreground --muted --muted-foreground --border --hairline --card --ink-bg --accent --accent-foreground --accent-shadow`. Keep the **legacy names** as aliases (`--bg --surface --surface-2 --text --text-muted --text-faint --brand --brand-ink --link --font-sans --font-mono --topbar-h --story-gap`, kind colours, `--edge-call`, `--warning`), so shared components (StoryStep, InstallCommand, replica/*, circle/*, fold/*) keep working without edits. `--text-faint` must stay ≥ 4.5:1 on `--background`.
- **Theme switch.** One mechanism: `data-theme` on `<html>` (Base.astro already does this). Drop the lab's `wl-light` class. Accent swatches are `data-accent` on `<html>`, with light-mode variants as in lab-webclaw.css (the contrast-checked values: fern `#237a4a`, sage `#36794b`, phosphor `#3b7622`, current `#0f7240`).
- **Fonts.** Self-host with `@fontsource/geist-sans`, `@fontsource/geist-mono`, `@fontsource/instrument-serif` (latin subsets, only the weights used). No Google Fonts link. Remove the IBM Plex imports and deps if nothing uses them. Check `replica.css`: the replica windows keep their own editor fonts.
- **Styles.** Move the lab's shared pieces into `src/styles/` (e.g. `site.css`): `.box`, `.hatch`, `.in`, `.sec`, `.head`, `.eyebrow`, `hl()` accent clause, `.btn` primary/secondary with glow, `.lede`, cards, `.term`, the reveal and word-slide animations, the pixel field. Not scoped to `.wl` any more. Imported by Base.astro. `base.css` is updated to match (body bg/colour, links, focus ring = 2px accent outline, offset 2px, `::selection` in accent at ~30%).
- **TopBar.astro / Footer.astro** become the lab's nav and footer: sticky, blur, dashed rule, mono links, theme toggle, primary Install button. The lab's inline nav/footer markup is deleted in favour of these.

## 2. Pages

- **`/`** (`src/pages/index.astro`): the `/lab/webclaw` page, on `Base.astro`, using `circle-x`. Keep the JSON-LD, title, description, canonical and OG from the current index. Remove `noindex`. "See it work" points to `#story`.
  - The current home moves to **`/lab/old-home`** as is (old `circle/`), with `noindex`, so it can still be compared. Keep any uncommitted edits it has.
  - `/lab/webclaw` becomes a redirect to `/` (Astro redirect or a meta refresh page with `noindex`).
- **`/install`**: same content, in the box/hatch system: eyebrow "Install", h2 with an accent clause, the ways list as a ruled table, InstallCommand as a `.term` block.
- **`/404`**: one box with a pixel field. Eyebrow "404", h1 "This page <accent>isn't here.</accent>", buttons to Home and Install.
- **`/docs`**: it redirects. Leave it.
- **`/lab/*`**: dev pages. They must still build. No restyle needed.

## 3. Accent switcher, for testing

- **Hidden by default.** Show and hide it with **`Shift+C`**. Ignore the key when focus is in an input, textarea or contenteditable, or when Ctrl, Meta or Alt is held. **Esc** closes it.
- **URL params, for friends on phones:**
  - `?colors` opens the panel.
  - `?accent=fern|sage|phosphor|current` sets the accent.
  - Both persist the choice in localStorage (try/catch).
- The panel gains a "Copy link" button that copies the current URL with `?accent=…&colors`.
- Default for visitors is **fern**. A stored or URL choice overrides it before first paint (inline head script, so there is no flash).
- The panel is keyboard reachable when open (`role="group"`, `aria-label="Accent colour"`, buttons with `aria-pressed`). It sits above the footer and never covers the nav.

## 4. Release polish

- **Behaviour.** No console errors or warnings on any page. No dead links or anchors (`#replica`, `#agents`, `#search`, …). The skip link works.
- **Without JS.** All content is visible, the static story scenes show, the switcher is absent, and the theme follows the system.
- **`prefers-reduced-motion`.** No slide, marquee, pulse, shimmer or scroll animation, with static scenes, as now.
- **Performance.**
  - The pixel-field canvases pause offscreen and in background tabs, and are capped at DPR 2.
  - Only above-the-fold fonts are preloaded.
  - No layout shift from fonts: use fallback metrics or `size-adjust` if Fontsource doesn't provide them.
  - The hero h1 is visible before JS (the word slide is gated on `html.js`).
- **Responsive.** Every page is checked at 375, 768, 1024, 1440 and 1920, in dark and light. No horizontal overflow (`scrollWidth ≤ innerWidth` with nothing hiding overflow). Tap targets ≥ 40px on mobile.
- **Contrast.** AA for all text in both themes, for all four accents. Check with a script, not by eye.
- **Meta and assets.**
  - `theme-color` meta follows the theme (`#0b0e0c` dark, `#eef1ea` light).
  - Favicon: if it's the old green, update it to fern (`#53c67d`).
  - OG image: if one is referenced, keep it.
- **Tests.** Vitest passes and `astro build` passes. Remove debug-only UI from the production build if any of it leaks.

## Out of scope

Copy changes beyond what's listed. A new OG image. Committing.
