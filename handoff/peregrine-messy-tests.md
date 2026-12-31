# Peregrine: messy tests of the flight
NOT READY
All three parts are written. The 24 sessions of random play and the lead chat's own whole run of the test file are still running; this note is brought up to date as they finish.

Branch `work/peregrine-messy-tests`, cut from `peregrine-td` at `0db9acd`. Worker chat of 31 Dec 2026. The page under test is `peregrine/game/index.html` at that commit; no game file and no other test was changed.

## Done
- `peregrine/tests/top_messy_lib.mjs`, `top_messy_test.mjs`, `top_messy_probe.mjs` (written by the Sonnet helper): one section for each rule id of TM, TV, TF, TO and TH, then the messy sections Mmind, Mtwo, Mhold, Mrestart, Mlost, Mhide, Msize, Mslow30, Mslow20, Mslowstill. Real touches; 393x852 and 375x667 (TV3 at its four sizes, TV4 at 390x844, the size the rule names).
- `peregrine/tests/top_messy_fuzz.mjs` (written by the worker chat itself, see Decisions): seeded random play, each seed with the enemies off and on.

## Not done
- Random play: the 24 sessions (12 seeds, each both ways, 400 actions) are running.
- The worker chat's own run of the whole test file at the last commit (about two hours) has not been made yet. The totals below are the helper's, put together from several runs, section by section.

## Checked (what, how, by whom, the numbers)
By the helper, on the page at 0db9acd: 355 lines passed, 2 failed, 4 skipped. The worker chat ran the probes of the failing lines itself and reads them the same way.

Page faults found so far (each is small; none loses the ship):
1. TF3, the 4% at the sides, 393x852 only, left side only. One finger move that takes the ship from high against the left side down past the bottom corner leaves the ship, for one frame, with the side limit of the row it came from: its left edge is 3.0% of the width inside the picture instead of 4% (about 4 px too far out), and 4.0% again a few frames later. While the level flies and the thumb scrubs wildly the least seen was 1.6% to 2.6%, for one or two frames. The same move on the right side keeps 3.97% or more; at 375x667 both sides keep 4.0%. Two lines of the test fail for it ("one quick drag from high against a side down past the bottom corner", "the same while the level flies and the thumb scrubs wildly"). Probes: `PROBE=dive node peregrine/tests/top_messy_probe.mjs` (first frame after the jump: centre at x 54.4, side 3.03%, and the page's own left limit reads 54.4 in that frame and 57.8 in the next) and `PROBE=side ...` (frame 35: centre x 52.7 with the limit at 52.7, next frame 57.7; side 2.63% then 3.62%).
2. TF3, the box, when the phone is turned on its side (found by random play, then probed). The page keeps the ship's share of the picture's height through the turn. A ship at the bottom of its box upright (86.75% down at 393x852) therefore stands below the box of the picture on its side: 18 px below at 852x393 (y 340.9, box 149.3 to 322.9), 6 px below at 667x375. It stays there for as long as the game is paused, and after RESUME it glides up into the box over about eleven frames (5 px, then 2.5 px a frame), with the finger lifted or held alike. The box the page itself reports (`__top().box`) is stretched down to the ship meanwhile. Nothing jumps and the ship stays on the picture, but TF3 as written ("the ship's centre stays between ...") has no such allowance: either the page should bring the ship into the new box at once, or TF3 needs a sentence for a turned picture. The top of the box is kept (38% either way). Probe: `PROBE=turn SIZES=393x852,375x667 node peregrine/tests/top_messy_probe.mjs`.

Skipped lines: TM1 "#raised and #dev stay as they are" (nothing to compare with), and TO1 "nothing hangs down to the ship's height" (the page's rock shapes are a height field and cannot show an overhang), each at both sizes.

Each check can fail: with `IMPOSSIBLE=1` at 393x852 every section but Mslow30 and Mslow20 gave 157 lines failed, 0 still passed (helper's run). The random play file with `IMPOSSIBLE=1`: all 14 kinds of check it then had failed as they should, 0 still passed (worker chat's run, 200 actions, enemies on); a fifteenth kind was added afterwards and is still to be shown to fail.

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
- `IMPOSSIBLE=1` was not run at 375x667, nor for Mslow30 and Mslow20 (they repeat the TF1, TF2, TO3 and TO4 checks).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Merge: the four `peregrine/tests/top_messy_*.mjs` files and this note.
- `node peregrine/tests/top_messy_test.mjs` with optional `PAGE`, `CHROME`, `ONLY` (the start of section names, e.g. `TF,Mm`), `OUT`, `SEED` (7), `SIZES` (393x852,375x667), `IMPOSSIBLE=1`; `ANGLE`, `NOSANDBOX`, `FULL` as in messy_lib. A whole run takes about two hours on two cores without a graphics chip (TF and TO about 40 minutes, the two slow sections 25 minutes each). Use `nohup` with a long timeout.
- `node peregrine/tests/top_messy_fuzz.mjs` with optional `SESSIONS` (12), `ACTIONS` (400), `BASE` (3000, the first seed), `SEED` (one seed or several with commas), `ENEMIES` (`off`, `on`; default both, each seed both ways), `PAGE`, `CHROME`, `OUT` (keeps each session's list of actions and a picture at its first failure), `IMPOSSIBLE=1`. About five and a half minutes a session here.
- `PROBE=<name> node peregrine/tests/top_messy_probe.mjs` with `PAGE`, `CHROME`, `FULL`, `SIZES` (393x852), `OUT` (bare, plume), `SEED` (side), `STEP` (park), `STILL=0` (down). Names: speed lag bare aim bolt roll plume park side corner throw down dive turn.
- A jump of `__game.scroll` over several hundred metres can lose the ship ("nose-first into the standing rock") with the card never showing for some frames. top_test.mjs jumps this way in places; worth a look at whether any of its lines run with a lost ship.
- TK lists `__shipBox` as a page hook; the page does not define it (only `tests/messy_lib.mjs` does, for the chase game).
- To look at by eye: nothing needed.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None beyond the four test files.

## Decisions taken by this chat (and why)
- The add_repo tool is not offered to a scheduled run. The repository was already attached to this run with push access, so it was cloned from there to `/home/claude/studio` as the brief says.
- No pull request is opened: WORKERS.md hands work back as a branch and this note, and the lead merges.
- Commit messages carry no link to the chat that made them: the repository is public.
- Helper tokens: the Sonnet helper used 293,847 for the first two parts (the brief expected about 250,000 for the whole job and says to stop at 350,000). A second writing helper would have crossed that line before one random session had run. So the worker chat wrote `top_messy_fuzz.mjs` itself, on the helper's library, and keeps what is left of the helper budget for an Opus helper to check that file as someone who did not build it.
- Judged "12 px behind" only in frames where the game's clock moved, against the finger as it was at the start or end of that frame.
- TV4 is asserted only at 390x844, the size the rule names; 393x852 and 375x667 are printed in the same line (18.29% and 77.49%; 15.01% and 77.49%).
- The restart and frame-time limits are read on software drawing: restarts took 89 to 111 ms, the middle frame 59.3 then 58.5 ms.
- Random play, "with a still finger the ship never moves more than 12 px in one frame": judged in frames before which no finger has moved for two frames. 12 px is taken as the allowance for a frame of 1/60 s; a longer frame (this machine draws about 18 a second, the page counts at most 1/20 s for one frame, and some stretches are stepped at 1/30 and 1/20 s) is allowed in proportion, because a wall that sweeps across a still ship pushes it as fast as the level runs. Every session prints the most it saw, in px for a 1/60 s frame.
- Random play, "the game can always be brought back to play by the buttons on the screen": after every action a button that leads back must be on the screen, in reach and uncovered; that the buttons really work is tried whenever six actions in a row have left the game out of play, and at the end of every session. Trying it after every single action would never leave the game paused long enough to be played with.
- Random play looks at the same things in every frame between actions too, not only after an action; those findings say "in a frame".
- Random play does not hide the page (the brief's list of actions has no hiding; the Mhide section does it). A centre outside the box after a turn is counted as a kind of its own, so that fault 2 above does not hide any other.
