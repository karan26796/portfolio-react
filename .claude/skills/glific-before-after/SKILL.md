---
name: glific-before-after
description: Make a before → after animation for the Glific redesign case study (old UI morphing into the new design), saved in 04-case-study/animations/ and published as an artifact. Use when asked for a before/after, transition or "what changed" animation for a Glific screen.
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

## Where things live
All paths below are in the Glific repo, `/Users/apple/Documents/vasudha/glific-redesign`, not in this portfolio repo.

## Worked example: Phase 1, Information architecture revamp
`04-case-study/animations/nav-transition.html` is the finished Phase 1 piece: the old sidebar with every group open becomes the new left panel, and the items it gives up, plus the floating Ask Glific button, build the closed right panel, which then opens on Schedule. Read it before building and reuse its structure:
- data tables: `OLD` (the old rows: `[id, label, icon, kind]`), `RIGHT` (the destination slots: `[old id, new name, icon, place]`), `KEEP` (what isn't marked red), and `STEPS` (the beats in order: `mark`, `park`, `del`, `move`, `rename`);
- helpers: `chip` (lift a row out as a white chip), `fly` (move a chip to a target that's re-measured on every frame), `shut`/`open` (rows collapse or expand), `relabel` (old label slides up and out, new one slides in);
- the fixed 820×880 stage, scaled to fit inside the grey container, a `run` counter so a click restarts cleanly, and reduced-motion support.
Swap the data and the old/new styles for the new brief. Where the example and the rules below disagree, the rules win.

## Output
- One self-contained HTML file, saved in `04-case-study/animations/` and published as an artifact.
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

## Add it to the portfolio case study
The portfolio's Glific project is project 13 in this repo (`/Users/apple/Documents/vasudha/portfolio-react`):
1. Copy the HTML to `public/project-imgs/glific-redesign/phase-<n>-<slug>.html`. Give that copy an embed mode, the same way `public/project-imgs/glific-redesign/phase-1-ia.html` does it (the file in `04-case-study/animations/` stays as it is, for recording). When loaded with `?embed` it must:
   - make the page background transparent and let the grey container fill the frame with no padding, radius or shadow;
   - if the stage is taller than 3:2, widen it to 3:2 (Phase 1 uses `W = 1320, H = 880`); a stage that is already landscape keeps its own size and passes it as `ratio` (Phase 2, `phase-2-chats.html`, is 1260 × 700). When widening, set the stage element's own width and height from `W` and `H` so panels pinned to the right land in the corner, and move anything that sits in the empty middle to its new centre;
   - drive every wait and flight from one clock that can be paused, and pause or resume the running Web Animations with it;
   - take `{ glificAnim: "pause" | "play" }` messages, reply with `{ glificAnim: "state", playing }` whenever that changes, and loop: replay about 1.8 seconds after the last beat.
   The portfolio's `<html-animation>` adds `?embed` itself, shows it 3:2 like a case-study video, and puts the pause button at the bottom left.
   A Stageshow piece (a React folder with `kit/`, like `04-case-study/animations/flows-stageshow`, Phase 3) gets the same embed mode in its `main.tsx`: with `?embed` it installs the kit's virtual clock (`installVirtualClock` from `kit/clock`) before loading React and the scene, advances it from the real animation frames, and pauses by not advancing; its `index.html` makes the page transparent with no padding. Stageshow loops on its own. Build it with `npx vite build --config 04-case-study/animations/<folder>/vite.config.mjs` from the Glific repo, and copy `dist/` to `public/project-imgs/glific-redesign/phase-<n>-<slug>/`, pointing `src` at its `index.html` and `ratio` at the stage's size.
2. Add a section for the phase to `public/projects/Project13.md`, the same way as Phase 1: an `### <emoji> Phase <n>: <name>` heading and a one-line `####` summary inside a `<section>`, then `<div><html-animation src="/project-imgs/glific-redesign/phase-<n>-<slug>.html" caption="…"></html-animation></div>` below it (the `<div>` keeps markdown from wrapping it in a paragraph). Add `ratio="W / H"` if the embedded stage isn't 3:2.
3. Open `/project/13` in the dev server (`vite-dev` in `.claude/launch.json`) and check that the new animation plays once it's scrolled into view, that the pause button freezes and resumes it, and that it loops.
