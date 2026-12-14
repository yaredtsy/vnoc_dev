# 04. Build steps

After E1–E3 pass. Each step is one commit and has a "done when".

| Step | Do | Done when |
|---|---|---|
| **S1** | Move the lab code into `src/components/fold/` (`Fold.astro` markup, `fold.ts` render, `schedule.ts`, `layout.ts`), with the constants from the experiments in one place (`constants.ts`). Delete nothing from the lab yet. | the lab page renders from the new components, frames unchanged |
| **S2** | Unit tests (Vitest) for the pure parts: the schedule (starts ordered, inside [P0, P1], MIN/MAX respected), `y_g(p)` (monotonic, column height at P1 = 24 cards + gaps), `at()` segments, camera continuity at beat boundaries. Add `@astrojs/check` and `typescript` as dev dependencies with Vitest. | `vitest` green, `astro check` clean |
| **S3** | Put the section on the home page in place of scenes 1–4 (`file`, `structure`, `focus`, `calls`). Keep the anchors working: `#file`, `#structure`, `#focus`, `#calls` scroll to the p of the matching beat (0.05, 0.56, 0.70, 0.985; 02 §10). | the four anchors land on the right beat |
| **S4** | Fallbacks: reduced motion and no-JS render the four static scenes in the story layout. Windows scale without JS too (CSS default scale in `Window.astro`, replaced by the fit script), on the home page as well. | checked with both settings; no-JS windows show the whole 1100 × 700 design, nothing clipped |
| **S5** | Phones: apply the E3 decision (static scenes at ≤ 767 px, `html.anim` gate). | checked at 390 × 844 |
| **S6** | Accessibility: the captions are real headings in the DOM order; the window is `aria-hidden` (the captions and the static scenes carry the meaning); a "Skip the animation" link before the section jumps to `#docs`. | VoiceOver reads the four captions in order |
| **S7** | Clean up: remove the lab pages (or keep `/lab` out of the sitemap and `noindex`), run the copy review (02 §6 of the main plan), update `plan/README.md` status. | build green, Lighthouse ≥ 95 on mobile |
