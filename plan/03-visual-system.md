# 03. The visual system

```
look
├── 1. the idea                 the page looks like a quiet editor, and teaches the product's legend
├── 2. theme                    dark-first, light as an equal
├── 3. colour                   tokens, dark and light · what each hue means · what is forbidden
├── 4. type                     the fonts and the scale
├── 5. layout                   grid, widths, spacing, the canvas dot grid
├── 6. components               buttons, keycaps, code blocks, cards, the replica frame
├── 7. motion                   when things move, how fast, and when they don't
├── 8. imagery                  what pictures exist (almost none)
└── 9. never                    the list of things the page must not look like
```

## 1. The idea

**A quiet editor with one bright thing on it.** Developers spend their day in a dark editor; the page should feel like that room, calm and
precise, so the moving demo is the only thing that draws the eye.

**The colours are the product's legend** (L7). On the canvas, a function's card has a purple stripe, a class's an orange one, a folder's blue,
and calls are dashed blue lines. The page uses exactly those hues for exactly those meanings, plus the brand green for "you are here".
By the time someone installs, the canvas already reads as familiar.

## 2. Theme

- **Dark is the default**, light follows `prefers-color-scheme`, with a toggle in the top bar (remembered in `localStorage`).
- Both themes are designed, not inverted. Blog posts are often read in light; screenshots in posts must work in both.
- The replica follows the page theme, using VS Code's **Dark Modern** and **Light Modern** colours (the real extension follows the editor's theme,
  `tokens.css`, so this is what most users will actually see).

## 3. Colour

### Tokens (CSS custom properties on `:root`, overridden for light)

| Token | Dark | Light | Used for |
|---|---|---|---|
| `--bg` | `#0b0d10` | `#fbfbfa` | page background (never pure black or white) |
| `--surface` | `#12151a` | `#ffffff` | cards, code blocks, the replica frame |
| `--surface-2` | `#191d23` | `#f3f4f2` | hovered surfaces, table stripes |
| `--border` | `#252a31` | `#e3e5e1` | hairlines, 1px |
| `--text` | `#e7e9ec` | `#14171b` | body text |
| `--text-muted` | `#99a1ab` | `#5b636d` | secondary text, labels |
| `--text-faint` | `#69717c` | `#8a929c` | line numbers, captions |
| `--brand` | `#2fd27a` | `#11834a` | the logo, primary button, focus ring, "you are here" ring, the tour's route line |
| `--brand-ink` | `#06210f` | `#ffffff` | text on a brand-filled button |
| `--kind-function` | `#b180d7` | `#8a4fbf` | function cards' stripe and icon |
| `--kind-class` | `#ee9d28` | `#b8730a` | class cards |
| `--kind-folder` | `#4e94ce` | `#2f6fa8` | folder cards |
| `--kind-file` | `#8a8f96` | `#6f757c` | file cards |
| `--edge-call` | `#3794ff` at 70% | `#1a6fd6` at 80% | dashed call edges only |
| `--warning` | `#cca700` | `#946f00` | "needs attention" in the docs scene |

The brand green is matched to the icon (`extension/media/icon.png`, ≈ `#22c55e`) and adjusted so text on it passes contrast. The kind colours
are the defaults in `webview/src/tokens.css`, so the replica and the real extension agree.

### Rules

- **V1. One accent.** Green is the only colour used for emphasis outside the replica. No second brand colour.
- **V2. Kind colours only mean kinds.** Purple is never decoration, never a gradient, never a heading colour. (This also keeps us away from
  the purple-gradient look of AI products.)
- **V3. Contrast:** body text ≥ 7:1 on `--bg`, muted ≥ 4.5:1, every interactive element has a visible focus ring in `--brand`.
- **V4. No gradients, no glows, no glass.** The only background texture allowed is the canvas's dot grid, and only behind the replica, because the product has it.

## 4. Type

| Role | Font | Why |
|---|---|---|
| UI and body | **IBM Plex Sans** (OFL) — recommended | Engineered, plain, reads like documentation; matches the README's voice; not the default of every startup page (Inter, Geist). |
| Code, labels, numbers | **IBM Plex Mono** (OFL) — or **JetBrains Mono** | One family with the sans, so labels and code sit together. JetBrains Mono if you want the code to look like most editors. |
| Alternative pair | Geist + Geist Mono (OFL) | Modern and safe, but reads as "Vercel template". Only if Plex feels too corporate. |

Self-host the fonts (`@fontsource` packages or files in `public/fonts`), subset to Latin, `font-display: swap`, preload the two weights used above the fold.

**Scale** (rem, 1rem = 16px, ratio ≈ 1.25):

| Name | Size / line-height | Weight | Use |
|---|---|---|---|
| display | 3.5 / 1.05 (2.4 on mobile) | 600 | hero headline only, tracking −0.02em |
| h2 | 2.25 / 1.15 | 600 | section headings |
| h3 | 1.5 / 1.25 | 600 | scene headings |
| body-lg | 1.25 / 1.5 | 400 | hero sub-head, scene text |
| body | 1 / 1.6 | 400 | everything else |
| label | 0.8125 / 1.4 mono, uppercase off | 500 | scene labels (`Show Calls`), captions, version |
| code | 0.875 / 1.6 mono | 400 | code blocks, terminal |

Weights: 400 and 600 for the sans, 400 and 500 for the mono. Four files total.

## 5. Layout

- Max content width **1200px**; text columns **≤ 65ch**. 16px side gutter on phones, 24px tablets, 32px desktop.
- 12-column grid on desktop; the scroll story uses **5 / 7** (text / sticky stage).
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px. Sections are separated by 128px (96 on mobile). Nothing in between.
- Hairline borders (1px `--border`) instead of shadows. One shadow only: the replica frame, very soft, to lift it off the page.
- The **dot grid** (1px dots every 24px, `--border` colour) behind the replica's canvas only.

## 6. Components

| Component | Notes |
|---|---|
| **Button, primary** | brand fill, `--brand-ink` text, 8px radius, 40px tall, label is a verb. One per screen. |
| **Button, secondary** | transparent, 1px border, text colour. |
| **Install command** | mono, `--surface`, a `$` prompt in faint, a Copy button that becomes `Copied` for 1.5 s. The most-polished element on the page. |
| **Keycap** | `⌘` `Enter` `F` in mono on `--surface-2`, 1px border, 2px bottom border. Used in scene text when a shortcut is mentioned. |
| **Code block** | Shiki, the same theme as the replica, line numbers in faint, file name tab above. |
| **Replica frame** | a simplified editor window: a top bar with the file path, an activity bar with the V-NOC glyph, side bar, canvas, docs panel. Not a pixel copy of VS Code (Checks). The replica label in the frame's bottom-right corner. |
| **Node card (replica)** | the product's card: kind stripe on the left, icon + name + line range in the header, code inside, footer chips (calls, docs count). |
| **Badge** | small mono pill: `v0.5.2`, `pre-release`, `planned`. |

## 7. Motion

| # | Rule |
|---|---|
| **M1** | **Motion explains a change in the product** (lines become cards, a card focuses, calls appear). Nothing on the page moves for decoration. |
| **M2** | **Durations:** 150 ms for hovers, 250–400 ms for a state change, up to 700 ms for the one big transformation (file → cards). Ease-out (`cubic-bezier(.2,.8,.2,1)`). |
| **M3** | **Layout animations, not keyframes:** a card moves from where its code was to where the card goes (FLIP). The eye follows one object. |
| **M4** | **Scroll changes the scene; it does not scrub frames** (L9). One exception allowed: the file → cards split may be tied to scroll position over ~60vh, because it's the "wow" moment and reversible. |
| **M5** | **`prefers-reduced-motion`:** every transition becomes a 150 ms cross-fade; nothing travels, nothing auto-scrolls. |
| **M6** | The brand glyph (three green dots) may animate once on load: the two branches draw in. That is the only "character" motion. |
| **M7** | Nothing loops forever on screen, except a blinking caret in the agent terminal while it "types". |

## 8. Imagery

- **No illustrations, no stock, no AI-generated images.** The replica, code and real recordings are the only pictures.
- Real recordings (the existing GIFs and films) appear as `<video muted playsinline controls>` in blog posts and behind "see a recording" links, never autoplaying in the hero.
- OG images: generated from the design (title, the green glyph, one card), see 09 §6.

## 9. Never

- gradient text, gradient buttons, glowing blobs, aurora backgrounds, noise/grain overlays
- "bento grid" of icons with two-word captions
- glassmorphism / blurred translucent panels
- device mockups (laptops at an angle), 3D
- a sparkle ✨ icon for anything
- more than one accent colour
- centred body text longer than two lines
- a dark page with a light-themed code screenshot (or the reverse)

## Checks

- [ ] Measure the icon's exact green and tune `--brand` for both themes (contrast checker).
- [ ] Try Plex vs Geist on the hero and one scene; pick by eye in both themes (11, Q5).
- [ ] Microsoft's trademark guidance for "VS Code" in names and visuals: use "for VS Code", don't use the VS Code logo as our art, don't make the replica a pixel copy of their UI.
