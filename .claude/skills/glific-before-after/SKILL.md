---
name: glific-before-after
description: Make a before → after animation for the Glific redesign case study (old UI morphing into the new design), saved in 04-case-study/ and published as an artifact. Use when asked for a before/after, transition or "what changed" animation for a Glific screen.
argument-hint: "[what changed] — before: [old screen] — after: [route/component] — mapping: [old → new]"
---

Make a before → after animation for the Glific redesign case study.

Brief from the user: $ARGUMENTS

The brief should give:
- **What changed**, e.g. "the Flows page list becomes projects".
- **Before**: the old screen (described or attached), every item exactly as it appears, all groups expanded.
- **After**: the current design. Read the route or component in this repo so labels, icons and order match the real product.
- **Mapping**: each old item → new place, rename, or removed.

If any part is missing, ask for it before building. Flag any mapping you're unsure of and ask the user to confirm.

## Output
- One self-contained HTML file, saved in `04-case-study/` and published as an artifact.
- The page shows ONLY the mock inside a grey rounded container, centred and scaled to fill the window. No title, stats, captions, legends or buttons: the user screen-records it as a video. A click on the container replays it; it also plays once on load.
- Show only the UI pieces involved (e.g. just the panels), not the whole app screen.
- Icons inlined from `node_modules/lucide-react` (no CDN). Discord uses `src/app/ui/DiscordIcon.jsx`. Old UI keeps its old look (font, colours); the new UI uses the redesign tokens (Inter, #11452B green, HeroUI greys).

## Choreography
1. Start on the old state, fully expanded, and hold for about a second.
2. Everything that won't exist in its current place in the new design turns red together (quick top-to-bottom stagger), then holds for under a second.
3. Items that move somewhere else lift out first into the empty middle as white chips. Never red while in transit.
4. Every remaining red item is simply deleted (rows collapse). No flying into other items, no "+N" counts, no fading off into nothing.
5. Items that stay but get a new name rename in place: the old label slides up and out and the new one slides up in, quickly, one after another.
6. Anything that just changes position (like the balance row) moves at the same time as other steps, never as its own beat.
7. New items (like Home) slide in, then the old styling morphs into the new look.
8. The destination (e.g. the closed right panel) fades in with the new look. No waiting between the two beats.
9. All waiting chips take their new names at once, then fly to their slots: about 0.85 seconds each, slightly staggered.
10. Elements that float in the old design start where they actually were (e.g. Ask Glific as a floating button at the bottom right) and go straight to their new home. No detours.
11. Dark tooltip labels show beside the icons as they land and stay until the final beat.
12. Final beat: one menu gets selected and its panel opens, showing only the title. The tooltips hide.

## Pacing
- Whole piece about 20–25 seconds. No dead pauses over about 0.3 seconds between beats.
- Removal and renames are fast. Name changes are readable, then movement is quick.

Keep it to exactly what's described: nothing extra, no helper text. Check it plays through in the browser, then give the user the link and the file.
