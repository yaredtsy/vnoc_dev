# 06. Reviewing a result

## The frame tool

`scripts/lab/frames.mjs` renders any page that honours `?p=` at fixed progress values, plus a contact sheet. It uses Google Chrome
and `playwright-core` from the V-NOC repo's `tools/media` (set `PLAYWRIGHT_FROM` to use another copy). Output goes to `out/` (git-ignored).

```sh
astro dev --background
node scripts/lab/frames.mjs --path /lab/fold                              # F1–F8 + out/frames/sheet.png
node scripts/lab/frames.mjs --path /lab/fold --range 0.12:0.45:40 --out out/fold-strip
node scripts/lab/frames.mjs --path /lab/fold --scheme light --w 390 --h 844 --out out/phone
```

## What to look for

| Look at | Good | Bad (send back) |
|---|---|---|
| F3 (mid-fold) | you can tell, from the still, that a function is turning into a card | a smear, or code and card both fully visible on top of each other |
| The 40-frame strip | each frame a small step from the last; the fold front stays at the same height | jumps; the camera lurching each time a new function starts |
| F4 | 24 cards, real names, file order, the whole column in view | names cut to "exe…" everywhere; cards overlapping |
| F6 | one card, code readable | a tiny card, or other cards still visible |
| F7–F8 | the callees come from the grid; edges leave from the lit lines | cards popping in; edges starting at the card's corner |
| Round trip | p=1 → 0 → 1 identical | anything left over (a card stuck, a clip not reset) |
| By hand, in a browser | scrolling feels like moving a scrubber: steady, reversible | stutter, text blur during zoom, a frame of nothing |

## Before accepting a step

- [ ] Every pass criterion of the experiment has evidence in the report (a frame, a number).
- [ ] You have opened the sheet images yourself.
- [ ] You scrolled it once by hand, forward and back, in Chrome and Safari.
- [ ] Proposed edits to `02` are applied (by us, here) before the next prompt, so the plan stays the source of truth.
