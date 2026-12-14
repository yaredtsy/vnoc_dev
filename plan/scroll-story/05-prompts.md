# 05. Prompts for Sonnet

Give these **one at a time, in order**. Paste the whole block between the lines. Each is self-contained. After each, bring Sonnet's
report back for review (`06-review.md`) before giving the next.

---

## P1 · Experiment E1: the rolling fold

```
You are working in an Astro 7 site at /Users/yared/Documents/Programing/rust/vnoc-landing (yarn, React installed but NOT to be used
for this task). Read these first, completely, before writing code:

- plan/scroll-story/README.md          the idea and decisions A1–A9
- plan/scroll-story/01-storyboard.md   beats B0 and B1, frames F1–F4
- plan/scroll-story/02-mechanics.md    sections 1–5, 8 (progress, DOM, render(p), rolling fold, camera, performance)
- plan/scroll-story/03-experiments.md  E1 and its pass criteria
- src/demo/pi.ts and src/demo/pi/      the real data: agent-loop.ts.txt (the file), tree.json (functions and line ranges from vnoc)
- src/components/replica/*.astro, src/styles/replica.css   the existing static replica: reuse its look (colours, card anatomy,
                                                           code styling, the Window chrome) exactly

Task: build experiment E1 — beats B0 (the file scrolls by) and B1 (functions fold into cards, one by one, as the camera reads down
the file) — as a lab page at src/pages/lab/fold.astro.

Requirements:
1. Vanilla TypeScript in a <script> (or a .ts module imported by it) + Astro markup. No React, no animation library, no new
   dependencies.
2. Highlight agent-loop.ts at build time (Astro's Shiki, theme "dark-plus", as src/components/replica/CodeLines.astro does) and split
   it into groups: one per top-level function (line ranges from tree.json rows with depth 1 and kind "function") and one per gap
   between them. Keep real line numbers.
3. One progress value p from scroll (02 §1). render(p) must be a pure function of p: no timers, no tweens, no state carried between
   frames. Support ?p=<number> (freeze progress, ignore scroll) and ?debug (fixed slider + current p + beat name).
4. The rolling fold exactly as 02 §4: schedule computed once in file order, scaled into [0.12, 0.45]; heights interpolated; tops as
   running sums; clip-path fold of the code from the bottom toward the first line; stripe first; cross-fade to the card header.
5. The camera is one transform on the world layer (02 §5), smoothed in B1. Zoom 1.0 → 0.6 over B1.
6. Only transform, opacity and clip-path animate. No layout reads inside render. Cache last-written style strings.
7. Add <meta name="robots" content="noindex"> to the lab page. Do not touch src/pages/index.astro.

Verify, with the dev server running (`astro dev --background`; check `astro dev status` first, it may already run):
- node scripts/lab/frames.mjs --path /lab/fold --p 0,0.1,0.22,0.44 --out out/e1
- node scripts/lab/frames.mjs --path /lab/fold --range 0.12:0.45:40 --out out/e1-strip
- Look at every image yourself (read the PNGs). Compare with F1–F4 in 01-storyboard.md and E1's pass criteria 1–8.
- For criterion 7, record a Chrome performance trace of a full scroll (Playwright's tracing or DevTools) and give the worst frame time.
- Fix what fails and re-render. Iterate until the criteria pass or you are sure one cannot pass with this design.

Report back (as your final message):
- the paths of out/e1/sheet.png and out/e1-strip/sheet.png;
- each E1 criterion: pass / fail, with one line of evidence;
- the schedule constants you settled on (MIN, MAX, overlap, fold line, zoom range) and any other number that differs from 02;
- anything in 02 that was wrong or missing, as a proposed edit to that file (don't edit the plan yourself);
- the files you created.
Do not commit.
```

---

## P1b · E1 fixes (after review)

```
Continue E1 in /Users/yared/Documents/Programing/rust/vnoc-landing (src/pages/lab/fold.astro, src/lab/fold.ts). Your E1 report was
reviewed. Read plan/scroll-story/02-mechanics.md §10 "Changes from E1" (your accepted proposals plus the review's decisions) and the
updated F3/F4 rows in plan/scroll-story/01-storyboard.md §3. Then make these four changes:

1. Readable cards. Cards back to 210 × 46. Zoom over B1 goes 1.0 → about 0.85, not 0.6. Do NOT fit the whole column in view: the
   top of the column scrolls out as the fold front moves down. F4 (p=0.44) shows the lower part of the column, every card legible
   (name and line range readable at a 1440 × 900 window).
2. The schedule ends by p = 0.43, then holds the finished column until 0.45. In your E1 frame at p=0.44, emitToolResultMessage was
   still code: that must not happen. Check with a frame at 0.43.
3. runLoop is the hero fold: give it its own duration of about 0.06 of p (overriding MAX) and easeInOutSine instead of the cubic.
   F3 is now p=0.145: runLoop clearly mid-fold there.
4. Measure camera smoothness on numbers (02 §10, last point): export the camera (cx, cy, s) for 1,000 values of p in [0, 0.45]
   (a small script, e.g. scripts/lab/camera.mjs, that evaluates your render code in Playwright via ?p= or by importing the pure
   functions). Report the max cy step / median cy step and any reversals in B1.

Keep everything else as it is (catch-up cascade, border elements, pure render(p), transforms/opacity/clip-path only).

Verify:
- node scripts/lab/frames.mjs --path /lab/fold --p 0,0.1,0.145,0.2,0.3,0.43,0.44 --out out/e1b
- node scripts/lab/frames.mjs --path /lab/fold --range 0.12:0.45:40 --out out/e1b-strip
- Open the full-size PNGs (not only the sheets) for 0.145, 0.43 and 0.44 and check them against the four changes.

Report back: the sheet paths, each of the four changes pass / fail with evidence (for 4: the numbers), the new constants, files
changed. Do not commit.
```

---

## P2 · Experiment E2: grid, focus, call tree

```
Continue in /Users/yared/Documents/Programing/rust/vnoc-landing on the lab page src/pages/lab/fold.astro from experiment E1
(it passed review). Read again: plan/scroll-story/01-storyboard.md (B2, B3, B4, frames F5–F8), plan/scroll-story/02-mechanics.md
(sections 5, 6, 7, 9) and plan/scroll-story/03-experiments.md (E2). Also read src/components/replica/Scene.astro, the "calls" scene:
the final frame F8 must match it in layout and content. The call data is real: src/demo/pi/calls-runLoop.json and
calls-executeToolCalls.json (call sites are 0-based LSP lines: add 1), exposed by src/demo/pi.ts as runLoopCalls and executeCalls.

Task: add beats B2–B4 and the captions. First, one carry-over from the E1 review (02 §10, "After E1b"): make the cards 240 wide
everywhere (column and grid), so function names are not cut. Second carry-over (02 §10, last point): fix the header cross-fade so the name is
never printed twice (check frame p=0.16, which is F3 now).
1. B2: the folded column becomes a 3 × 8 grid (hand-written FLIP: transforms only), the editor chrome turns into the canvas (tab bar
   fades, dot grid fades in), the side bar with the structure tree slides in (reuse src/components/replica/Tree.astro's markup and
   classes), crumbs update.
2. B3: focus on runLoop: selection ring, camera zooms in, other cards fade to 0 and scale to 0.96, the runLoop card opens using
   the two-face technique of 02 §6 (no height animation), footer chips appear.
3. B4: slow zoom out; runLoop's code scrolls inside the card to lines 259–281 with the call-site lines lit; the four callee cards
   are the SAME grid card elements, travelling from their faded grid slots to column 2 and fading in, staggered by call-site
   line; then executeToolCalls' two callees into column 3. Edges are dashed AND drawn progressively using the mask technique of
   02 §7; each edge starts at its call-site line and ends at the callee card's left middle at every p.
4. Captions (01 §2, four of them) in a caption column beside the window, cross-fading at beat boundaries; real headings.
5. Same rules as before: render(p) pure, transforms/opacity/clip-path only, no new dependencies, ?p= and ?debug keep working.

Verify:
- node scripts/lab/frames.mjs --path /lab/fold --out out/e2              (the default eight frames F1–F8)
- node scripts/lab/frames.mjs --path /lab/fold --range 0.70:1:30 --out out/e2-strip
- Render the static calls scene for comparison: take a screenshot of the #calls section of http://localhost:4321/ and compare it
  with p=1 side by side.
- Open every full-size PNG of out/e2 (not only the sheets), and the strip sheet. Check E2's criteria 1–7. Iterate until they pass.
  Say in the report which images you opened; don't claim a criterion from an image you didn't open.

Report back: the sheet paths, each E2 criterion pass / fail with evidence, the final camera values per beat, any proposed edits to
02 (don't edit the plan), and the files changed. Do not commit.
```

---

## P2b · E2 fixes (after review)

```
Continue E2 in /Users/yared/Documents/Programing/rust/vnoc-landing (src/pages/lab/fold.astro, src/lab/fold.ts). Your E2 report
was reviewed against the frames. Read plan/scroll-story/02-mechanics.md §10 "After E2" (your accepted proposals plus the review's
decisions), and the updated F8 row (01-storyboard.md §3) and E2 criterion 2 (03-experiments.md). Then make these changes:

1. F8 fills the canvas. In B4 the side bar slides out (about 0.72–0.78, the reverse of its B2 entry; crumbs stay) and the camera
   fits the final call tree to the whole canvas: zoom about 1.0. runLoop's code must be at least 10 px on screen at 1440 × 900 at
   p = 1 (measure it, as you did for F6). Keep the open card at 400 × 480.
2. No slivers, nothing under runLoop. A callee's opacity is 0 while its left edge is left of runLoop's right edge + 8, then ramps
   to 1 over the rest of its travel (still a pure function of p). Hidden grid cards are exactly opacity 0 in B3 and B4. Check
   frames at 0.80, 0.83, 0.86 and 0.92: no card or part of a card shows left of or under the open runLoop card.
3. runLoop's code scroll in B4 stops with line 259 as the first visible line, aligned to a line boundary (no half-cut line at the
   top). Edges keep starting at the lit lines (re-run scripts/lab/edges.mjs).
4. Caption labels: render them with the same style as the home page's story labels (src/components/StoryStep.astro, .action:
   the small button). All five labels must look the same. In E2, "Focus" rendered in a different font from the others.
5. Run a type check (astro check, or tsc on src/lab) and astro build. Both must pass.

Keep everything else as it is.

Verify:
- node scripts/lab/frames.mjs --path /lab/fold --out out/e2b
- node scripts/lab/frames.mjs --path /lab/fold --p 0.8,0.83,0.86,0.92 --out out/e2b-callees
- node scripts/lab/frames.mjs --path /lab/fold --range 0.13:0.19:8 --out out/e2b-xfade    (header cross-fade: name never twice)
- node scripts/lab/frames.mjs --path /lab/fold --range 0.70:1:30 --out out/e2b-strip
- Re-run scripts/lab/edges.mjs, scripts/lab/roundtrip.mjs and scripts/lab/trace.mjs on the final code.
- Open every full-size PNG in out/e2b, out/e2b-callees and out/e2b-xfade AFTER your last edit, and the strip sheet. List the
  images you opened. If you edit code after opening an image, re-render and re-open it. Don't claim anything from an image
  rendered before your last edit.

Report back: sheet paths; each of the five changes pass / fail with evidence (numbers for 1 and 3); E2 criteria 1–7 re-checked on
the final code; the build and type-check output (last lines); files changed. Do not commit.
```

---

## P3 · Experiment E3: performance and devices

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, the lab page src/pages/lab/fold.astro now has the whole scroll story
(E1 and E2 passed). Read plan/scroll-story/03-experiments.md (E3) and plan/scroll-story/02-mechanics.md (sections 8 and 9).

Task: measure, fix what's needed, and decide for phones.
0. Two carry-overs from the E2 review (02 §10, "After E2b"): (a) scripts/lab/roundtrip.mjs compares PNG byte hashes and reports
   DIFFERENT at p = 0.1 and 1. Make it compare pixels (count of pixels differing by more than 8 in any channel), run it, and if
   real differences remain, find which element keeps state and fix render(p). (b) The status bar's "953 lines" belongs to the
   editor: hide it from B2 on (it reappears at p = 1 now). Also: E2 once showed a single 500 ms frame; if the trace shows it
   again, find the cause.
1. Chrome performance trace of a full scroll through the section at 1440 × 900 (Playwright tracing, or the Performance panel):
   worst frame time, script time per frame. If any frame > 20 ms, find the cause (layout read? too many elements visible?) and fix
   it, then measure again. Apply the visibility culling of 02 §8 if it isn't there yet.
2. Implement the fallbacks of 02 §9: prefers-reduced-motion → no pinning, the four static scenes from
   src/components/replica/Scene.astro (scene="file" | "structure" | "focus" | "calls"); no JS → the same static scenes.
   Verify both (Playwright: reducedMotion: 'reduce'; javaScriptEnabled: false) with screenshots.
3. Resize the window mid-sequence (Playwright setViewportSize at p≈0.5 and p≈0.9): the window re-scales, the frame is unchanged
   apart from scale.
4. Phones: viewport 390 × 844 with 4× CPU throttling (CDP Emulation.setCPUThrottlingRate). Render frames at the eight F values and
   record a trace. Propose one of: (a) same animation, section shortened to ~450vh; (b) fewer visible groups / simpler fold;
   (c) static scenes on phones. Implement your proposal behind a media query.
5. Measure the gzipped size of the section's HTML and JS (astro build, then gzip the built page and its script).
6. If you can, check Safari: run the dev server and open the page in Safari (`open -a Safari http://localhost:4321/lab/fold?debug`)
   and drag the debug slider; otherwise say you couldn't.

Open every screenshot you cite AFTER your last code edit, and list them; re-render anything older. Re-run
node scripts/lab/frames.mjs --path /lab/fold --out out/e3 at the end so the desktop F1–F8 are current.

Report back: a table of every E3 check with the measured value and pass / fail, the phone decision with its reasons and frames,
the files changed. Do not commit.
```

---

## P4 · Build S1–S3: into the home page

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, experiments E1–E3 of plan/scroll-story/ passed review. Read
plan/scroll-story/04-build-steps.md and plan/scroll-story/02-mechanics.md §10 (every "After …" section: these are the tuned
decisions the build must keep), then do steps S1, S2 and S3:

S1. Move the lab code into src/components/fold/ (Fold.astro, fold.ts, schedule.ts, layout.ts, constants.ts) with every tuned number
    in constants.ts. Keep the E3 mechanics: the html.anim gate in <head> (JS on, no reduced motion, width > 767 px), ?anim, ?p=,
    ?debug, the static-scene fallback, the resize handler that keeps p, the edge masks sized to the call tree. The lab page must
    render from the new component with unchanged frames: render out/s1 with scripts/lab/frames.mjs and compare it with out/e3
    pixel by pixel (the roundtrip.mjs method: pixels differing by more than 8 in any channel). Expect 0.
S2. Add Vitest, @astrojs/check and typescript as dev dependencies. Unit tests for the pure parts listed in S2. `yarn vitest run`
    green and `astro check` clean (fix what it finds in the fold code; list anything it finds elsewhere without fixing it).
S3. In src/pages/index.astro, replace the four StoryStep scenes "file", "structure", "focus" and "calls" with the Fold section.
    Keep the anchors #file, #structure, #focus, #calls: with the animation on, each scrolls to the p of its beat (0.05, 0.5, 0.66,
    0.95); with the static scenes (phone, reduced motion, no JS), each lands on its static scene. Leave scenes "docs", "tours",
    "agents", "search" as they are.

Verify:
- astro build passes.
- Frames of the home page at the eight F values (the home page honours ?p= for the fold section only) match the lab's out/s1
  (pixel compare of the window area).
- The four anchors land on the right beat at 1440 × 900, and on the right static scene at 390 × 844 (screenshots).
- The page flows: the section before the fold and scene 5 ("docs") after it, at 1440 × 900 (screenshots of the joins).
- Open every screenshot you cite after your last code edit, and list them.

Report back: each step's "done when" with evidence, test and check output (last lines), screenshots, files changed.
Do not commit.
```

---

## P4b · S1–S3 fixes (after review)

```
Continue in /Users/yared/Documents/Programing/rust/vnoc-landing. Your S1–S3 report was reviewed. Read
plan/scroll-story/02-mechanics.md §10 "After S1–S3" (the decisions), then:

1. Anchors: set ANCHORS in src/components/fold/constants.ts to file 0.05, structure 0.56, focus 0.70, calls 0.985. Update the test
   if one covers them.
2. The stage on the page grid: the caption column's left edge lines up with the page wrap (the x where "Notes that stay with the
   code." and the intro text start). The window keeps its 1100 × 700 design size scaled to fit the space from the caption column to
   a 24 px viewport gutter on the right (it may extend past the wrap on the right). Measure F6 and F8 code size on screen at
   1440 × 900; report both (target ≥ 10 px; if F8 falls below 9.5 px, narrow the caption column rather than shrink the window, and
   say by how much).
3. The stage sits below the fixed top bar: sticky at the top bar's height, height 100vh minus the top bar, window centred in that
   area. Check at 1440 × 900 and 1280 × 720.
4. Joins: make the space from the intro text to the window at the start of the section, and from the window to scene 5 ("docs") at
   the end, equal to the gap between two static story scenes (measure that gap on the page first, and report all three numbers).
5. astro check: fix the tour type in src/demo/pi.ts (title, id, stop, qualname are missing; read how Scene.astro uses them and the
   tour data in src/demo/pi/). `astro check` must report 0 errors.

The animation itself must not change: lab frames at the eight F values compared with out/s1 differ only by the window's new
scale and position (compare the window area after scaling, or just confirm the camera/card numbers are identical in a dump).

Verify:
- yarn vitest run, astro check, astro build: all green (last lines in the report).
- Screenshots at 1440 × 900 of the home page: the four anchors, the join before the fold, the join after it, and F8 with the
  docs scene below it in one view if possible. Same anchors at 1280 × 720.
- Open every screenshot you cite after your last code edit, and list them.

Report back: each of the five changes pass / fail with evidence (numbers for 2, 3, 4), files changed. Do not commit.
```

---

## P5 · Build S4–S7: fallbacks, phones, accessibility, clean-up

```
In /Users/yared/Documents/Programing/rust/vnoc-landing, do steps S4–S7 of plan/scroll-story/04-build-steps.md on the home page
(S1–S3 are done). Carry over the fallbacks and the phone decision from experiment E3 (they exist in the lab code). For S4, also fix the no-JS windows (02 §10, "After E3"): without JS
the 1100 × 700 window is not scaled and is clipped; give src/components/replica/Window.astro a CSS default scale that the fit script
replaces, and check the home page and /lab/fold with JavaScript disabled at 1440 and 390 wide. For S6, add the
"Skip the animation" link and make the captions real headings in order; the window is aria-hidden. Only one set of headings may be exposed at a
time (animated captions OR static scenes, never both). VoiceOver can't be driven from here: instead dump Playwright's
accessibility tree (page.accessibility.snapshot() or an aria snapshot) for the fold area with the animation on and with it off,
and include both in the report. For S7, keep /lab out of the
sitemap (filter in astro.config.mjs) and noindex, run `node scripts/check-words.mjs`, and run Lighthouse (mobile AND desktop) on the built site
(`astro build && astro preview`). CLS must be ≤ 0.02 on desktop: fold.ts sets the section's negative margins after load
(02 §10, "After P4b"); if that shifts layout, move the margins to CSS. Re-run the four anchors at 1440 × 900 and 390 × 844
at the end (scripts/lab/anchors.mjs) and open those screenshots.

Open every screenshot you cite after your last code edit, and list them. Run yarn vitest run, astro check and astro build
at the end and give their last lines.

Report back: each step's "done when" with evidence (screenshots, Lighthouse scores), files changed. Do not commit.
```
