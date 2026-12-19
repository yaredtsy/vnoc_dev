# The scroll story on phones

Written 2026-12-19. Today, phones (≤ 767px) get the 10 static scenes. The user finds that confusing, and many visitors come from phones. Phones get the **same animated story** (`circle-x`), laid out for a narrow screen: **the window on top, the text underneath.**

What I found with `/?anim` at 390×844: the engine already runs on a phone, using the ≤ 1023px stacked layout. It has three problems:
1. The caption sits above the window, with a large empty band at the top.
2. The rail (10 chips) overflows: Terminal is cut off, and Search and Back are off-screen.
3. The order is wrong for a phone: the text should follow the picture.

## Gate

- Phones get the animation. The animation is off only for `prefers-reduced-motion` or no JS.
- `fold/FoldGate.astro` is shared with `/lab/old-home`. Leave it alone. Add `circle-x/StoryGate.astro`, which sets `html.anim` on reduced-motion only (keep the `?anim` override, and reload on a preference change), and use it on `/`.
- The static scenes stay as the fallback for reduced motion and no JS.

## Phone layout (≤ 767px), inside `circle-x/Circle.astro` styles only

The sticky stage is `top: var(--topbar-h)` and `height: calc(100svh - var(--topbar-h))`. Use **svh**, not vh, so it doesn't jump when the mobile address bar shows or hides.

Stacked inside the stage, top to bottom, with 16px gutters:
1. **Progress strip** (one line, 28px): mono 11px. On the left, `03 / 10` and the chapter name in the accent colour, e.g. `03 / 10 · Show Calls`. On the right, a thin 2px progress bar across the remaining width (accent on hairline), filled by p. This replaces the chip rail on phones. Tapping the name opens nothing: keep it simple.
2. **The window**, at full content width (`100% - 32px`), scaled by width as now. Keep the editor's aspect ratio. If the canvas is too small to read at 390px, it may be cropped: hide the status bar, and narrow the side bar to 0.8× **only if the engine already supports it through CSS variables**. Otherwise leave it. Do not change camera maths or choreography.
3. **Caption** under the window: eyebrow label (mono 11px, accent square), h3 at 22/1.2 Geist 600, body at 15/1.5 muted.
   - The caption area has a fixed height, so the window never moves when captions swap. Captions cross-fade as they do now.
   - If a caption body doesn't fit (Terminal and Search are the long ones), clamp it to 3 lines on screens shorter than 700svh. Keep the heading whole.

Layout must work at 360×640, 375×667 (iPhone SE, with browser chrome), 390×844, 414×896 and 430×932, in portrait. In landscape phone sizes (e.g. 844×390), use the tablet layout or the static scenes, whichever fits. Don't squeeze.

768–1023px (tablet) keeps today's stacked layout, but the rail must not overflow. Wrap it into two lines, or use the phone progress strip if it still doesn't fit.

## Feel

- Scroll length: phones scroll faster per vh. Keep 2040vh unless it feels too long. If it does, scale every chapter by the same factor on phones (one multiplier in timeline). State the number you chose.
- Performance: with Chrome CPU throttling at 4× (a mid-range phone), the frame loop should stay under 16ms on average while scrolling through C4, C8 and C10. Measure with the Performance API or `requestAnimationFrame` deltas and report the numbers. If it's slow, the usual fixes are fewer DOM writes per frame (skip unchanged slots, which `slots.ts` may already do), `will-change` on the moving layers, and dropping the pixel-field canvas while the story is in view.
- Touch: no `scroll-snap`, no scroll hijacking. Native momentum scrolling must feel normal.

## Done when

- At 390×844 (touch, DPR 3), scrolling `/` plays all 10 chapters, with the window on top and the text below. No overflow. The progress strip is correct in every chapter.
- The screenshots below look right. Look at them yourself.
- `/lab/old-home` is unchanged. Desktop `/` is unchanged (spot-check 1440: C4, C10, C11). Vitest and build pass.
