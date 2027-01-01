# Peregrine: full check of the battle level
READY
Both parts ran to the end and every failing line is judged. A good deal was found: the lists are below. The two helpers cost 509,884 tokens against the 350,000 expected (see "For the lead").

Branch `work/peregrine-full-check`, cut from the head of `peregrine-td` at `1d9b303` (`1d9b30304761db1cc192fe0e583df313b6067fb6`): that is the commit tested. This branch changes no game code and no other test. Job taken from the queue on 31 Dec 2026 at 21:00 UTC by the hourly queue chat, handed back on 1 Jan 2027 at about 02:35 UTC.

## Done
- Part A, the code check. An Opus helper at medium effort read everything built since `2199ac8` and ran `game.js` whole in plain node with the graphics stubbed (no browser). Its report is `handoff/peregrine-full-check/opus.md`; its scripts are kept as text beside it in `a_scripts.txt`.
- Part B, the careless thumb. A Sonnet helper at medium effort ran what exists, wrote the battle test and the random play, and ran everything in headless Chrome at 393x852 and at 375x667. In the same folder: its record `partB.md`, its logs `b_*.log`, its probes' numbers `b_probes.txt`.
- Test files. New: `peregrine/tests/top_messy_battle.mjs` (TB1 to TB13, then the messy cases in battle), `top_messy_fuzz.mjs` (random play), `top_messy_why.mjs` (the probes behind failing lines). Brought in from `work/peregrine-messy-tests` at `974ddc8`: `top_messy_test.mjs` and `top_messy_lib.mjs` (one check mended in each, below) and `top_messy_probe.mjs` (as it came). That branch's older `top_test.mjs` and `top_thumbs.js` were put back as they are here.
- My own part, after both helpers had ended: each Opus fault looked up in the code and five of its scripts run again; the probe behind every failing line of part B read; five small browser runs where a line had no number of its own, or a mended check had not been run again (`own_*.log`).

## Not done
- Nothing is fixed. The brief says report, and that is all this branch does.
- `top_messy_test.mjs` was not run whole again after its two mends (it takes an hour and three quarters). The two sections the mends touch were run again at both sizes.
- The flight tester's branch was not finished when its files were brought in, and its note gave no results. The figures for `top_messy_test.mjs` here are its first.

## Checked (what, how, by whom, the numbers)

Commit tested: `1d9b303`.

### Part A: faults in the code, worst first (the Opus helper, by reading and by running in node; the full report is `opus.md`)
1. **An overtaking craft often strikes the ship from behind** (TB9: it comes in "beside the ship"). Certain, measured. Casual thumb, 12 flights, ship kept whole: 11 flights struck, 19 strikes (9 by the heavy, 10 by the two leaders). A still ship is struck at 60% and at 45% down the picture, not at its home row. Where: `flight` (`u=su+sd*18`), `heavyAgain`, the squeeze in `fly`. Smallest fix: no strike while it is still coming up (phase 0), or fly it over the ship.
2. **The heavy never makes its third pass** (TB9, TB12 item 4). Certain, measured at 60 and 20 frames a second. Where: `topBattle`, `if(e.move==='heavy'&&e.pass<3)`, when pass 2 has set `move:'overtake'`. Fix: test `e.role==='heavy'`. The heavy then lasts to about 38.7 s, over the rest and into the combinations, so the level's times need a look with it.
3. **A craft that flips mostly does not fire** (TB9: "comes back down at the ship, firing"). Certain, measured. At 60 frames a second it fires only at a ship on its home row or lower, at 30 and 20 up to about 70% down. Its one shot (`e.fires=[900]` in `fly`) is refused by TB6's 1.55 s in `shoot` and never tried again. Fix: begin the loop further ahead than `LOOP.at` 335 and take the muzzle from the way the craft flies. Not by lowering `EB.least`: that is TB6.
4. **The higher the ship sits in its box, the less it is shot at.** Certain, measured: bolts fired in a flight 55 with the ship 86% and 77% down, 34 at 65%, 28 at 50% and 40%. `topBattle` uses up `e.fires` even when `shoot` refuses the volley. Balance, not a break.
5. **A leader flies through the giant block at 2,640 m** (19.3 s, up to 9 m inside it, 6 to 10 frames). Certain, measured. `fly` keeps craft off the walls, not off standing rock. For the eye only.

Two small notes: `topStrike` makes an array afresh for every bolt, every craft and every 1.5 m (bounded, 0.6 to 1.0 ms a step here); a violent flick costs one slow step in `topMove` (slowest 32 to 37 ms here; a phone would settle it).

Found sound, measured: the chase game does what it did (old code against new, 2 seeds flown to the end, every hashed number and 151,773 glows and ribs the same); the seven faults of the last check are mended (20 restarts with the strip built once; 21 parked places at 60 and 20 frames a second, none lost to rock; 126 turns of the phone, none lost); the battle rules at 60, 30 and 20 frames a second and three sizes (nose within 0.7 degrees of its way over the ground, nothing in the picture over 5.6 s, soonest bolt 1.58 s, lane never under 26.2 m, at most 8 bolts in the air); hits (120 of 120 at each rate, none twice); nothing left behind after the end card, listeners steady at 13.

What I did with it: found each of the five in the code where the report says, and ran five of its scripts again (`t16`, `t6`, `t9`, `t12`, `t7` in `a_scripts.txt`). The numbers came out the same (`own_partA_rerun.log`): 19 strikes in 11 of 12 flights; the heavy gone at 11.2 s on pass 2; 55, 55.5, 34, 28, 28 bolts; the leader of the 17.2 s flight inside the rock at 19.33 s; no flip shot at a ship 70% down or higher at 60 frames a second. Part B met two of them on its own: the heavy's two passes (its own failing line), and one "you flew into a scout" at 41.9 s, the first overtake, in its watched level.

### Part B: totals (the Sonnet helper, headless Chrome with software drawing, both sizes)

| file | passed | failed | skipped | time |
|---|---|---|---|---|
| `top_test.mjs`, the builder's, as it is | 120 | 0 | 0 | 782 s |
| `top_table.mjs`, the builder's, as it is | prints the table and judges nothing; exit 0 | | | 55 s |
| `top_messy_test.mjs`, as brought in | 351 | 7 | 4 | 6163 s |
| `top_messy_battle.mjs` | 154 | 9 | 0 | 986 s |
| `top_messy_fuzz.mjs`: 24 sessions of 400 actions (at each size 6 with the enemies on and 6 with them off) | 148 | 20 | 0 | 2756 s |

The table's three lines:
- SUMMARY casual: downed 85% (81% to 89%), hit 4.0 times (2 to 7), finished 6 of 6
- SUMMARY still: downed 37% (36% to 39%), hit 7.0 times (7 to 7), finished 0 of 6, lost at 23.3, 23.3, 21.7, 23.3, 21.7, 21.7 s
- SUMMARY skilled: downed 88% (84% to 91%), hit 0.7 times (0 to 2), finished 6 of 6

After the two mends, the sections they touch: `ONLY=Mslow20` at 393x852, 15 passed, 0 failed (the helper); at 375x667, 15 passed, 0 failed (mine, `own_mslow20_375.log`); `ONLY=Mslow30` at both sizes, 29 passed, 0 failed (mine, `own_mslow30.log`).

Each check can fail (`IMPOSSIBLE=1`, every line must FAIL): battle at 393x852, 0 passed, 82 failed; random play, two short sessions, 0 passed, 14 failed; `top_messy_test.mjs` sections TF4, TH4 and Mlost, 0 passed, 24 failed (`b_impossible_*.log`).

Random play, what held in all 24 sessions (53,861 frames judged): every session did its 400 actions; no page error; no NaN; no frame in rock; with a still finger the ship never moved more than 10.1 px in a frame (12 allowed); at most 13 craft, 9 enemy bolts, 39 own bolts and 4 capsules at once; the buttons brought the game back to play 120 times of 120.

The messy cases in battle (step 3), all passed at both sizes: paused with bolts in the air and five fast pauses; 20 START AGAINs from the heavy's attack with nothing left over and no bolt in the first second; the ship lost to enemy fire three times and FLY AGAIN at once; two fingers, a lost touch and five size changes under fire; hidden for 5 s; the whole level held to 30 and to 20 frames a second. Live with the casual thumb it was finished alive each time, fastest bolt 1.6 s and 1.55 s. Stepped at 1/30 s and at 1/20 s, six seeds at each size, 23 flights of 24 reach the end (the one lost is at 393x852 and 1/20 s, at 41.9 s, as the first overtake comes past; the log does not say what struck it), fastest bolt 1.533 s.

### Part B: the 36 failing lines, each judged

Page faults, or the page against the words of the spec (31 lines):
- **TB9, the heavy: two passes, not three** (2 lines, both sizes). Marks at the top (0.02 s) and the bottom (4.8 s) only; taken away at 11.2 s (11.3 s at 375x667) with 88 hp, pass 2, move "overtake". Page fault. Probe `heavy`; I ran the line again on its own and it fails the same way (`own_tb9heavy_393.log`). The same as A2, found apart.
- **TB12 item 8: no skull** (2 lines). The level ends at 63.02 s on the CLEARED card. Page against spec. The builder's own report said the skull was not in its job.
- **TB13: the thumbs' numbers** (3 lines; scripted thumbs of `top_thumbs.js`, six seeds, stepped). Skilled downs 88% at 393x852 (84 to 91) and 86% at 375x667 (80 to 91): 90 asked. Casual downs 87% at 375x667 (84 to 89): 60 to 85 asked. Tuning. The builder named the skilled 88%; that the numbers shift with the picture's size (casual 85% and 87%, skilled 88% and 86%) is new.
- **TB9: the half loop begins 342 m ahead, not "about 220"** (2 lines; the check allows 180 to 260). It reaches 375 m and ends at 253 m. The code's number is 335, and the builder's report named it. Spec or page: the lead's call (A3 says it should begin further ahead still, if the flip is to fire).
- **TF3: the side margin is broken for 1 to 3 frames after a quick jump down the picture** (7 lines: 2 of `top_messy_test.mjs` at 393x852; random-play seeds 102, 104, 105 and 1106 at 393x852 and 1204 at 375x667). With the ship high and at a side and the finger thrown to the bottom corner, the ship is nearer the side than 4% of the width: 3.11% and 2.2% in the test, 3.03% and 2.63% in the two probes, 1.21% at worst in random play (about 11 px). For that frame the page's own side limit is not yet the one of the new row (54.4 px in the probe, where the row needs 57.8): the ship looks bigger lower down. Page fault, small. Probes `side` in both probe files.
- **TF3: after a new picture size the ship is off its box, or partly off the picture, until the game steps again** (14 lines of random play: the 8 "behind the pause panel" lines, seeds 101, 103, 106, 201, 204, 205, 1103, 1105, and 6 "in play" lines, seeds 101, 103, 106, 201, 205, 1103). A new size pauses the game and keeps the ship's place as a share of the picture. Probe `size`: from 375x667 to 430x932 with the ship near a side, 3.2% of the width off the edge while paused, back to 4.8% inside 0.4 s after RESUME; to 852x393, 7 px below its box while paused. Worst in random play: 6% off the edge (seed 101), and 1 to 6 frames out of the box after RESUME. Page fault, small: nothing can be hit while paused, and no frame was in rock.
- **One random-play line is not classed** (seed 204, 375x667, enemies on: 4 frames out of the box in play, least side 3.98%). The run kept no record of its first frame. Its least side is over the 3.8% allowed, so the four frames were below or above the box, and a size change 11 actions before the end had left the ship 19 px below its box behind the panel: by its numbers it is the fault above. My replay of the seed did not repeat it (`own_fuzz_204_replay.log`: the "in play" line passed, the "behind the panel" line failed again).

Faults in a check, both mended (5 lines):
- **TF2 held to 30 and to 20, both sizes** (4 lines of `top_messy_test.mjs`: "a still thumb at fifteen places ... keeps its place wherever rock is not pushing it"). The check took the farthest the ship got from where it began and looked for rock only at the end. Probe `slowstill` (393x852 by the helper, 375x667 by me in `own_slowstill_375.log`): every step in which the ship moved was at a limit of its box, so rock was pushing, and 60, 30 and 20 steps a second end on the same pixel (23.54 and 12.58 px at 393x852, 31.38 and 24.01 px at 375x667). Check fault. Now only travel made away from a limit counts; the most after the mend is 0.5 px, at one place at 375x667.
- **TF1 held to 20, 393x852** (1 line: the ship once 19.2 px behind the finger on a drag down, 12 allowed). The recorder read on the machine's own frames, between the game's held ones. Probe `lag`: 0 px behind in 8 drags, read both ways. Check fault. `top_messy_lib.mjs` now reads straight after the game's frame when the rate is held.

The 4 skipped lines are the brought-in test's own: `#raised` and `#dev` (the spec gives nothing to compare with) and overhanging rock (a height field cannot show it), at each size. No brought-in check failed because a hook or a number had moved.

## Not checked
- No graphics chip: Chrome drew in software and the picture was drawn small (`#q=low&mp=.01`). How it looks was not judged: nobody looked at a picture.
- No real phone: the touches are CDP events; real frame pacing, heat and memory are unknown. The live slow-frame runs asked for 30 frames a second and got 17 to 21 (asked for 20, they got 19 to 20), so the rule at 30 rests on stepping the game at 1/30 s. The two small notes of part A (work per bolt, the slow step on a flick) need a phone.
- No sound: nothing was listened to.
- `top_messy_test.mjs` whole after the mends; `IMPOSSIBLE=1` on the whole of it (24 of its 362 lines were tried).
- The long watches of the battle test (TB1 to TB4, TB6 to TB9, TB12, TB13) are stepped with the page's `__simSkip` and the in-page thumb. Real touches: TB11, the messy cases, random play.
- In the ship-lost case and in TB5 the bolts were put into the list by hand. TB3's "shows its underside" is worked out from the craft's attitude, not read from pixels.
- How often a player who heeds the mark is still struck by an overtaking craft (A1).
- Part A did not look at: anything drawn, sound, real touch events, a lost graphics context, TB13's figures, the skull, and older code the diff does not touch.
- Other picture sizes (430x932, a phone on its side): part A ran 844x390 in node; part B met them only as size changes.

## For the lead (what to merge: the files; anything to look at by eye, with paths)

To merge: `peregrine/tests/top_messy_battle.mjs`, `top_messy_fuzz.mjs`, `top_messy_why.mjs`, `top_messy_test.mjs`, `top_messy_lib.mjs`, `top_messy_probe.mjs`; `handoff/peregrine-full-check.md` and the folder `handoff/peregrine-full-check/`. Nothing to look at by eye: no picture was kept.

Command lines, all from the clone's root, after `bash toolkit/setup.sh --no-blender --no-assets` on `studio` (node 22, Chrome at `/usr/bin/google-chrome`, `puppeteer-core` in `toolkit/node_modules`). One browser run at a time.
- `node peregrine/tests/top_test.mjs` takes `PAGE=<index.html>`, `ONLY=<sections>`, `OUT=<dir>`. 13 minutes.
- `node peregrine/tests/top_table.mjs` takes `PAGE`, `SEEDS=1,2`, `WHO=casual,still,skilled`, `OUT=<file>`, `SPEED=<m/s>`. 1 minute.
- `node peregrine/tests/top_messy_test.mjs` takes `PAGE`, `CHROME`, `ONLY=TF,M` (a section runs if its name starts with one), `SIZES=393x852,375x667`, `SEED` (7), `OUT=<folder>`, `IMPOSSIBLE=1`. 1 hour 43 minutes whole; one slow-frame section at one size, `SIZES=393x852 ONLY=Mslow20`, 11 minutes.
- `node peregrine/tests/top_messy_battle.mjs` takes `PAGE`, `CHROME`, `ONLY=TB,M`, `SIZES`, `SEED` (the thumb's, 2), `IMPOSSIBLE=1`, `VERBOSE=1`. 17 minutes. The heavy alone: `ONLY=TB9heavy SIZES=393x852`.
- `node peregrine/tests/top_messy_fuzz.mjs` takes `PAGE`, `CHROME`, `SIZES`, `SESSIONS` (for each size and each condition, 6), `ACTIONS` (400), `SEED` (the first, 101), `ONLY=on` or `off`, `ONE=<seed>` with `ONLY` and `SIZES` to replay one session, `IMPOSSIBLE=1`. 46 minutes. Seeds: 101 to 106 and 201 to 206 with the enemies on at the two sizes, 1101 to 1106 and 1201 to 1206 with them off.
- `PROBE=<name> node peregrine/tests/top_messy_why.mjs`, names `heavy`, `lane`, `slowstill`, `lag`, `side`, `size`; and `PROBE=side node peregrine/tests/top_messy_probe.mjs`. Both take `PAGE`, `CHROME`, `SIZES` (393x852).
- The `top_messy*` files start Chrome through `messy_lib.mjs`, so on a real chip they take `ANGLE=metal NOSANDBOX=0 FULL=1` as the README says for the other messy tests.

Readings the tester took, which decide whether a line passes. Each is yours to overrule:
- TB6 is judged against the row the ship was on when the bolt was fired: 1.6 s at the fastest. Against the row as the ship moves it was 1.38 s, twice, when the thumb flew up into a bolt.
- TB7's lane takes bolts as points, adds half a ship at each end of the box, and leaves out standing rock within 60 m of the ship's row. With the box of that instant it found 21.8 m once, at 21.27 s, as the giant block passed the ship: the bolt fired then arrives 1.5 s later, when the block is long behind (probe `lane`). Without such moments the narrowest lane is 27.7 m.
- TB3's "at least 0.4 s to change direction" fails only on a swing of 150 degrees or more inside 0.4 s. The half loop swings 114.6 degrees in 0.4 s. (The builder's own test asks: no right angle in under 0.2 s.)
- TB13 is judged on the average of six seeds, as the builder's table is. Single flights go wider: casual 83 to 90% downed and 0 to 6 hits at 393x852. "Reaches the skull" is read as "reaches the end".
- TB12 item 7, "a breather, with a REPAIR": with the hull whole the capsule that comes is SHIELD CELLS (`capsule` turns an `H` into an `S` when nothing is damaged); with a hull point gone it is a REPAIR. Both were seen, and the check passes on either.
- In random play the ship may be as near a side as 3.8% (it is banking), and 1 px over its box at top and bottom.

Worth knowing, not done:
- One number of part A crosses a line of part B. A still ship is shoved 18.3 px in one step at 20 frames a second by a standing rock (8.4 px at 60). The spec lets rock push (TF2, TO3); the brief's rule for random play is 12 px in a frame. Random play itself never saw more than 10.1 px.
- The builder's `top_test.mjs` has no line for TB9, TB12 or TB13, and `top_table.mjs` exits 0 whatever its numbers. That is why 120 passes sit beside a heavy that flies two passes.
- Helper tokens, as the app reports them: Opus 201,037 (23 minutes), Sonnet 308,847 (4 hours 39 minutes), 509,884 in all. Expected 350,000, with the line at 500,000. The two were started together and each gives its count only when it ends; the line was passed by the second report, with both parts done, so there was nothing left to stop. No helper was started after it.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.

## Decisions taken by this chat (and why)
- The add_repo tool is not offered to a scheduled run. The repository was already attached to this run with push access, so it was cloned from there.
- Setup was run on `studio` with `--no-blender --no-assets` (READY in 41 s). This job draws nothing with Blender and needs no Critter Escape textures; the flight tester's brief chose the same.
- No pull request is opened: WORKERS.md hands work back as a branch and this note, and the lead merges.
- Commit messages carry no link to this chat: the repository is public and takes no private link.
- One Opus helper and one Sonnet helper, started together, each given its part of the brief whole. The Opus helper pushed its own report when it ended (21:29 UTC), so part A was on the remote while part B ran on.
- READY although the tokens passed the line: the brief's READY is both parts run to the end and every failing line judged, and both are so. After the line I used no helper. Looking at each fault and each probe is the worker's own job in the brief, so I did it: five of part A's node scripts again and five small browser runs, about 40 minutes of machine time.
- Part A's scratch scripts are kept as one text file (`a_scripts.txt`, 36 KB): the machine is thrown away, and the "measured" lines of `opus.md` rest on them.
- Two slips in the helper's files were put right: `partB.md` said 6 TF2 lines where the log has 4; the first lines of `top_messy_why.mjs` named two probes that are not in it and left out `size` (a comment only).
