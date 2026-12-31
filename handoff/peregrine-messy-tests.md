# Peregrine: messy tests of the flight
NOT READY
Stages 1 and 2 (rules as written, messy cases) are written and run; stage 3 (random play, top_messy_fuzz.mjs) is not started.

Branch `work/peregrine-messy-tests`, cut from `peregrine-td` at `0db9acd`. Worker chat started 31 Dec 2026.

## Done
- `peregrine/tests/top_messy_lib.mjs`, `top_messy_test.mjs`, `top_messy_probe.mjs`: one section for each rule id of TM, TV, TF, TO and TH, and the messy sections Mmind, Mtwo, Mhold, Mrestart, Mlost, Mhide, Msize, Mslow30, Mslow20, Mslowstill. Real touches; 393x852 and 375x667 (TV3 at four sizes, TV4 at 390x844).

## Not done
- Stage 3: the random play file.
- No single clean run of the whole test file at the last commit: the totals below are put together from several runs, section by section.

## Checked (what, how, by whom, the numbers)
By the tester, on the page at 0db9acd: 355 lines passed, 2 failed, 4 skipped.

Failing lines (both one page fault, TF3, 393x852 only):
- TF3 "one quick drag from high against a side down past the bottom corner": the ship's left side comes to 3.11% of the width inside the picture (the rule says 4%), 2 frames under. Page fault. The ship grows on the picture as it comes down and the side limit catches up a frame late; at rest it is back to 4.0%. At 375x667 the same drag stays at 4.02%. Probe: `PROBE=dive node peregrine/tests/top_messy_probe.mjs` (first frame after the jump: x 54.4, side 3.03%; at rest x 57.9, 4.02%).
- TF3 "the level flies and the thumb scrubs wildly": least side 1.6% to 2.6% from run to run. The same fault in flight. Probe: `PROBE=side node peregrine/tests/top_messy_probe.mjs` (near metre 3446 the ship's centre is at x 47.7 high up, the finger jumps down and left, and the ship lands at x 52.7 where the limit is 57.6).

Skipped: TM1 "#raised and #dev stay as they are" (nothing to compare with), at both sizes; TO1 "nothing hangs down to the ship's height" (the page's rock shapes are a height field and cannot show an overhang), at both sizes.

Each check can fail: with IMPOSSIBLE=1 at 393x852, all sections but Mslow30 and Mslow20 gave 157 lines failed, 0 still passed. Mslow30 and Mslow20 repeat the TF1, TF2, TO3 and TO4 checks and were not run a second time that way.

Readings the lead may want to change (the plain reading was tested):
- TH3: a hit also shows a red glow at the edges of the picture (element #hurt), inside the 20% to 86% band. It is not on TH3's list. It was not counted as a fault.
- "Hidden and shown: comes back paused" is TOUCH.md V1, which TOPDOWN.md does not quote. "A finger that starts on a button never steers" and "slides off a pause panel button does nothing" lean on TOUCH.md F7. All pass.
- TO2: rocks at 2206 m and 4118 m stand beside the floor's edge and were not counted as "standing in the channel".
- TO2: the guns break the rocks at 500 m and 2642 m from far off before a thumb is in line; only the one at 1080 m was still standing when the thumb arrived.

## Not checked
- TB rules (not asked). No graphics chip, no real phone, no sound by ear (SOUND is judged from the output level).
- Real frames here are about 17 to 19 a second even when the page is held to 30, so no real-finger check ran at 30 or 60 frames a second. The slow sections differ in the stepped stretches (1/30 and 1/20 s).
- TF1's "12 px behind" is measured against the finger position the page has been told, not against a phone's glass.
- Long stretches of flight are stepped with `__simSkip` (the lines say "stepped"); the level is brought to a place by stepping, the level is held still with `__game.spd=0`, guns are held off with `hero.fire` where a rock must stand, and the hull is filled where walls would end the flight.
- The plume length (TF8) and the bare-pixel check (TV3, effects switched off with the engine's debug switch) are read from the drawn picture at low drawing size.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Merge: the three `peregrine/tests/top_messy_*.mjs` files and this note.
- `node peregrine/tests/top_messy_test.mjs` with optional `PAGE`, `CHROME`, `ONLY` (names' first letters, e.g. `TF,Mm`), `OUT`, `SEED` (7), `SIZES` (393x852,375x667), `IMPOSSIBLE=1`; `ANGLE`, `NOSANDBOX`, `FULL` as in messy_lib. A whole run takes about two hours on two cores without a graphics chip (TF and TO about 40 minutes, the two slow sections 25 minutes each). Use `nohup` with a long timeout.
- `PROBE=<name> node peregrine/tests/top_messy_probe.mjs` with `PAGE`, `CHROME`, `FULL`, `SIZES` (393x852), `OUT` (bare, plume), `SEED` (side), `STEP` (park), `STILL=0` (down). Names: speed lag bare aim bolt roll plume park side corner throw down dive.
- A jump of `__game.scroll` over several hundred metres can lose the ship ("nose-first into the standing rock") with the card never showing for some frames. top_test.mjs jumps this way in places; worth a look at whether any of its lines run with a lost ship.
- TK lists `__shipBox` as a page hook; the page does not define it.
- To look at by eye: nothing needed.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None beyond the three test files.

## Decisions taken by this chat (and why)
- The add_repo tool is not offered to a scheduled run. The repository was already attached to this run with push access, so it was cloned from there to `/home/claude/studio` as the brief says.
- No pull request is opened: WORKERS.md hands work back as a branch and this note, and the lead merges.
- Judged "12 px behind" only in frames where the game's clock moved, against the finger as it was at the start or end of that frame.
- TV4 is asserted only at 390x844, the size the rule names; 393x852 and 375x667 are printed in the same line (18.29% and 77.49%; 15.01% and 77.49%).
- The restart and frame-time limits are read on software drawing: restarts took 89 to 111 ms, the middle frame 59.3 then 58.5 ms.

