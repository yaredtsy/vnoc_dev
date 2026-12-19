# Lab: the scroll story, extended with terminal and search

For `/lab/webclaw` only. Written 2026-12-19 from the user's request. The home page keeps the current story until the user picks.

## What the user asked for

1. Remove the first product section, the "Live map" box with the static `HeroReplica`. After the hero (and its hatch), the page goes straight into the Walkthrough box with the scroll story.
2. The terminal ("vnoc show") and Search are no longer separate sections. They become chapters of the scroll story. Remove `box#agents-box` and `box#search-box` and their hatches.
3. New order of the story:

```
Structure → Focus → Show Calls → Open → Docs → Tours → Structure (again) → Terminal → Search → Back
   C1–C2      C3       C4         C5     C6    C7–C8        C9'            C10        C11     C12
```

## Engine: a lab fork, not an edit

`src/components/circle/` is shared with `/`. Do not change its behaviour. Make `src/components/circle-x/` holding only the files that must change (Circle.astro, circle.ts, timeline.ts, constants.ts, and their tests). Import everything else from `../circle/` and `../fold/`. `/` must still render the old 9-chapter story, and `npx vitest run` (or the repo's test script) must still pass for both.

## Chapters

The new vh are starting values. Tune them by feel so that each beat holds for a moment before the next starts.

| id | vh | what happens | rail lit |
|---|---|---|---|
| C1–C8 | as now | unchanged | as now |
| **C9'** Structure | ~150 | Today's C9 flights home run as they are now (cards fly back into their rows, tree fills). Instead of ending on the code, it ends on the **structure grid**, the settled B2 frame of C2 (`oldP = OLD_B2_END`). The tour stage, if still up, slides down first. | Structure |
| **C10** Terminal | ~220 | A terminal panel **pushes up from the bottom** of the window, the same motion as the tour stage in C7, but taller (~62% of the canvas height). Style it like the replica's `Terminal: zsh` window (`Scene.astro` scene `agents`, `.r-term`). The command is **typed character by character, driven by scroll** (`$ vnoc show runLoop`, or the first command in `src/demo/pi/terminal.txt`; use the real command and output from that file), with a block caret. Then the output **reveals line by line**. Hold, then the panel slides back down. | Terminal (new) |
| **C11** Search | ~180 | On the structure grid, the side bar's search icon goes active and a search field appears at the top of the canvas (look and the query come from `Scene.astro` scene `search`: query `emit kind:fn`, hits `emitToolExecutionEnd`, `emitToolResultMessage`, `emitToolExecutionUpdate`). The query is **typed by scroll**. As it types, non-matching cards **dim** (reuse C9's dimming), and the hits get the hit state. The camera eases to frame the hits if they are off screen. Hold. | Search (new) |
| **C12** Back | ~110 | The search clears, the dims lift, and the grid **folds back into the code** (play C2 in reverse: oldP from `OLD_B2_END` back to the file frame of C1's start). The end matches the start. | Back |

The rail becomes: Structure, Focus, Show Calls, Open, Docs, Tours, **Terminal, Search**, Back. Keep the existing line-break logic, placing the break where it fits.

Captions (the `.cap` blocks). Use the home page's copy, don't invent claims:
- C9': "The whole file again." / "Every function as a card, one level at a time."
- C10: "Your agent reads the notes first." / the `vnoc` copy from the old agents StoryStep (prints a node, its notes and its code; a skill tells Claude Code, Codex, Cursor, pi and others when to run it). Add "This is the real output, on pi."
- C11: "Find it by name, note or traceback." / the Search StoryStep copy.
- C12: keep today's Back caption.

Anchors: add `terminal` and `search` anchors at their settled frames, so rail clicks land on the settled state, the same rule as the others (`04 §19` comment in circle.ts).

## Fallbacks

No JS, reduced motion and phones keep using the static scenes. The static list for the lab must be: file, structure, focus, calls, read, docs, tours, **agents** (terminal), **search**, back. These come from `replica/Scene.astro`, which already has `agents` and `search`.

## Done when

- `/lab/webclaw` has hero → hatch → Walkthrough box (story) → hatch → Why V-NOC…, with no Live map, agents or search boxes.
- Scrolling plays the 12-chapter story smoothly in both directions with no jumps at chapter edges. Check p at every chapter boundary, ±0.002.
- `/` is unchanged. Tests pass and `astro build` passes.
