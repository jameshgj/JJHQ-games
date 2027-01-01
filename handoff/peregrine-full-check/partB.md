# Part B: the careless thumb (done)

The tester's own record (the Sonnet helper). What the worker chat made of it, and the runs it added afterwards, are in the note `handoff/peregrine-full-check.md`.

Commit under test: `1d9b303`. No game code and no other test was changed. Machine: 2 cores, software drawing; "held to 30" really drew 17 to 21 frames a second, "held to 20" 19 to 21. Steps 1 to 4 are all done.

## Runs (all from the clone's root; switches: PAGE CHROME ONLY SIZES SEED IMPOSSIBLE=1, fuzz also SESSIONS ACTIONS ONE)

| command | result | time | log |
|---|---|---|---|
| `node peregrine/tests/top_test.mjs` | 120 passed, 0 failed | 782 s | b_top_test.log |
| `node peregrine/tests/top_table.mjs` | exit 0 | 55 s | b_top_table.log |
| `node peregrine/tests/top_messy_test.mjs` (before the mends below) | 351 passed, 7 failed, 4 skipped | 6163 s | b_top_messy_test.log |
| `SIZES=393x852 ONLY=Mslow20 node peregrine/tests/top_messy_test.mjs` (after the mends) | 15 passed, 0 failed | 651 s | b_top_messy_test_slow20.log |
| `node peregrine/tests/top_messy_battle.mjs` | 154 passed, 9 failed | 986 s | b_top_messy_battle.log |
| `node peregrine/tests/top_messy_fuzz.mjs` | 148 passed, 20 failed (24 sessions of 400 actions: per size, 6 with enemies on and 6 off) | 2756 s | b_top_messy_fuzz.log |

The whole `top_messy_test.mjs` was not run again after the mends: only its 393x852 held-to-20 section.

`top_table.mjs` summary lines:
- SUMMARY casual: downed 85% (81% to 89%), hit 4.0 times (2 to 7), finished 6 of 6
- SUMMARY still: downed 37% (36% to 39%), hit 7.0 times (7 to 7), finished 0 of 6, lost at 23.3, 23.3, 21.7, 23.3, 21.7, 21.7 s
- SUMMARY skilled: downed 88% (84% to 91%), hit 0.7 times (0 to 2), finished 6 of 6

Checks can fail (IMPOSSIBLE=1): battle 393x852 0 passed, 82 failed; fuzz (1 session per condition, 60 actions) 0 passed, 14 failed; messy test ONLY=TF4,TH4,Mlost 0 passed, 24 failed.

## Page faults (probe numbers in b_probes.txt)

1. **TB9, the heavy flies two passes, not three** (both sizes). Guns held off so it lives: passes at 1.0 s (top) and 6.1 s (bottom, flip); at 11.23 s it is taken away for good with hp 88, pass 2, move "overtake". Marks: top, bottom only. Probe `heavy`. Cause seen in the code: `heavyAgain` is only reached when `e.move==='heavy'`, and pass 2 sets the move to "overtake".
2. **TB12.8, no skull** (both sizes). No boss ever appears; the level ends at 63.0 s with the end card. The commit that built the level (`4afddca`) says items 1 to 7, so this looks unbuilt rather than broken. TB13's "reaches the skull" was read as "reaches the end".
3. **TB13, thumb numbers out of band** (scripted thumbs of `top_thumbs.js`, six seeds). Skilled downs 88% in the table (390x844) and at 393x852, 86% at 375x667, against 90% or more. Casual downs 87% at 375x667 against 60 to 85% (85% in the table: on the limit; single flights there are hit 2 to 7 times). Tuning.
4. **TB9, the half loop is not "about 220 m ahead"** (both sizes). It begins 342 m ahead of the home point, reaches 375, ends 253; the roll follows. The code's own number is 335. Whether the spec's number or the page should change is the lead's call.
5. **TF3, the side margin is broken for one to three frames after a quick jump down the picture** (393x852; the named test did not fail at 375x667, random play did once there). Ship high and at a side; the finger thrown past the bottom corner: 3.11% of the width left in the test (4% asked), 2.63% in the scrub probe, 2.2% in the test's scrub, down to 1.2% in random play (seed 105). The side limit is computed for the ship's size higher up, where it is smaller, and corrected a frame or two later. About 11 px at worst; minor. Probes `side` (both probe files).
6. **TF3, after a new picture size the ship is off its box or partly off the picture behind the pause panel**, until the game steps again. 375x667 to 430x932 with the ship near a side: -3.2% (hanging off the edge) while paused, 4.8% 0.4 s after RESUME. 375x667 to 852x393: 7 px below the box while paused. Minor: nothing can be hit while paused. Probe `size`.

Fuzz: all 20 failing lines are TF3. 8 are the "behind the pause panel" line (fault 6). Of the 12 "in play" lines, 5 are side frames at an unchanged size (fault 5), 6 come after a new size (first frames after RESUME, fault 6), and 1 (375x667, seed 204: 4 frames, least side 3.98%) kept no first record and is not classed. Replayed seeds 104 and 105 show side frames only, 201 new-size frames only (the per-kind counts were added to the file after the full run, so the full log does not carry them). No page error, no NaN, no still-finger move over 12 px, no rock overlap, counts bounded, and every session could be brought back to play by the buttons.

## Failing lines judged check faults (all mended)

- `top_messy_test` TF2 held to 30 and 20 (4 lines: both rates at both sizes; "a still thumb ... keeps its place"): every step in which the ship moved was at a box limit (rock pushing); 60, 30 and 20 steps a second end at the same pixel (2900 m: 23.54 px; 5750 m: 12.58 px). Probe `slowstill`. Now only travel away from a limit counts.
- `top_messy_test` TF1 held to 20 (1 line, 19.2 px behind once): not reproduced in 8 drags read both ways (probe `lag`: 0 px). The recorder ran on the machine's own frames, not the game's held ones, so a finger event could land between the game's step and the read. `top_messy_lib.mjs`: under a held rate it now reads straight after the game's frame.
- Brought-in checks: none failed because a hook or a number had moved.

## Check faults found in the new files while building them (mended before the final runs)

- Battle: flips, weaves and the heavy were judged on craft the thumb shot down early: now a second watched level with craft the guns cannot down. "90 degrees in 0.4 s" was my own limit (a laid-over half loop swings 114): now 150. Bolt times were read to the row as the ship moved, not the row at firing; the moving-row figure is still printed (1.38 s fastest, when the thumb moved up into a bolt: see "For the lead"). Lane: a standing rock passing beside the ship cut the box for that instant (21.8 m). REPAIR: the finger rubbed a boulder first. Capsule, chain and end-card reads ran on after the level had ended. TF6 under fire: the ship started at a limit with rock going by: now centred with the level stood still.
- Fuzz: Chrome drops a held touch on a new size or another tab, and the next command threw ("Must send a TouchStart first"), which cut sessions short in a first, discarded run.

## For the lead

- TB6 read literally ("no bolt reaches the ship's row less than 1.5 s after it was fired") does not hold when the player flies up into a bolt: 1.38 s measured (promised at the muzzle 1.59 s or more). I judged the rule against the row at firing.
- TB7's lane was measured with bolts as points and the ship's half span added at each end of the box; a standing rock within 60 m of the ship's row is ignored.

## Step 3, the messy cases in battle: what ran (all in the battle log)

Pause and five fast pause/resume rounds with bolts in the air; 20 START AGAINs from 25.5 to 31.1 s (heavy up in at least 10), first second watched; ship lost to enemy bolts three times with FLY AGAIN at once; two fingers, lost touch, five size changes under fire; hidden 5 s; held to 30 and 20 through the whole level (live with the in-page casual thumb, seed 2: finished every time; stepped, six seeds: 5 or 6 of 6 reach the end). No fail in any of these.

## Limits of this check

- Long watches (TB1 to TB4, TB6 to TB9, TB12, TB13) are stepped with `__simSkip` and the in-page thumb; real touches were used for TB11 (lining up, shooting down, flying over each capsule), the messy cases and the fuzz.
- In the ship-lost case the killing bolts were put straight into the enemy bolt list; in TB5 single ship bolts likewise.
- TB3 "underside shown" is computed from the craft's attitude and the camera's place, not read from pixels. "Kill pieces fall behind" reads the delayed bursts' places.
- The slow-frame rates are what this machine gave; a steady 30 frames a second was not reached.
- Skipped by the brought-in test (4 lines): #raised and #dev (the spec gives nothing to compare), overhanging rock (a height field cannot show it).
- The per-frame box judge in the fuzz allows 3.8% at the sides and 1 px at top and bottom.
