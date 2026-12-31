# Peregrine: the skull at the end of the level (queue job `skull`)
NOT READY: the join is built and its own test passes, but the checker's findings are still being mended and the older tests have not been run again yet. (Interim note, 2026-12-31 23:45 UTC; the final one replaces it.)

## Done
- Branch `work/peregrine-skull`, cut from `peregrine-td` at `1d9b30304761db1cc192fe0e583df313b6067fb6`.
- The game (`peregrine/game/game.js` only): the call at 53 s, the banner GLASS SKULL INBOUND with the warning sound, the camera tip (1.5 s), the cut through white, the 28 Dec skull fight wrapped (the thumb 1 px for 1 px, the instruments of the view from above with the skull's bar), both ends on the cards of the view from above, FLY AGAIN and START AGAIN back to the level's start. All new code is in functions named `skull...`, in one block above `function show`.
- The test `peregrine/tests/top_skull_test.mjs` (sections A to I, the measure M, the stills S).
- The skull's strength set from the three-thumb measure: 2000 (was 810).

## Not done
- Mending what the Opus checker found (in hand).
- `top_test.mjs` and the chase game's guards on the final code.
- The stills and the clip sheet, looked at.

## Checked (what, how, by whom, the numbers)
- Interim: sections A to I of the job's own test passed on an earlier commit (a91474e); the final numbers will be here.

## Not checked
- No graphics chip, no real phone, no sound by ear.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Cut from `peregrine-td` at 1d9b303. The list of changed functions and what to look at will be here.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing yet.

## Tools added
- None. (`peregrine/setup.sh` on `studio` ends NOT READY on a new machine because it runs `npm ci` and there is no `toolkit/package-lock.json`; `npm install --no-save --no-package-lock puppeteer-core@26.3.0` in `toolkit/`, as `toolkit/setup.sh` does, mended it here.)
