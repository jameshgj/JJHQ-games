# Critter Escape: Level 10 gets its deadly drop back
NOT READY (the mended level of round 2 is on this branch, measured by its builder and looked at by the worker chat; the SECOND independent check is still running, and until it is in, nothing here is to be merged)

## Done
- Machine set up with `bash toolkit/setup.sh --no-blender --no-assets`: READY. Branch `work/critter-escape-level-10` cut from `studio` at 8d29ac9. Everything is in `burrow/game/levels/home-before-dark/` (the level) and `burrow/levels6-tools/L10/` (scripts, tables, briefs, reports).
- Round 1 (Sonnet helper, brief `BRIEF-builder.md`): the shaft put back and the level measured. An independent check (Opus, own scripts, `check/REPORT.md`) confirmed points a to d and broke the level in four places; the worker chat replayed each before believing it:
  1. The Guard was not needed: with two Builds, the spare one given to lemming 8 or 9 as it leaves the burrow is a wall for ten seconds; 8 or 9 home with no Guard (1,105 such plays among 616,255 tried).
  2. The pool killed from its far side: walkers who turned at the far wall climbed the lowered ice block and walked under the stair into the water. With Build and Guard right, a first Dig later than about 22 s lost the level.
  3. Two Tunnels side by side left a wall one cell thick with both Tunnels spent (6 of 1,504 second taps).
  4. A spare Build wasted downstairs or past the pool stranded or drowned the band.
- Round 2 (second Sonnet helper, brief `BRIEF-builder-round2.md`, report in `PROGRESS.md` under "ROUND 2 REPORT"; generator `gen10.py`, whose defaults give this level). The shape now, and why:
  - The deadly shaft: open air at x 14 to 54 from the top floor (y 300) down to y 560, a fall of 260 (175 kills), under open sky as in the mock-up. Its inner wall is ice (x 54 to 68) and the top floor from the lip to the pool is ice: nothing can be dug into it.
  - Burrow and spawn at x 160 (it was 168), pool x 236 to 276 (it was 232 to 292), `spawn.every` 0.9 (it was 1.5), `"pin"` at (168, 300): the first death with no taps comes at 3.67 s, a Build anywhere from the burrow to the water's edge crosses, and a fourth lemming comes back, so that a Guard on the third still saves eight.
  - ONE Build, not two (decided by the worker chat). The spare Build is what replaced the Guard (fault 1) and what stranded and drowned the band (fault 4); its only honest use was to retry a Build given on the very last step before the water.
  - No low snow roof from the shaft to the burrow (round 1 had one, as Level 9 has): its only job was to stop a second Build bridging the shaft, and there is no second Build.
  - The ice block on the far bank: a kerb at the pool's edge (x 276..279, 10 high), a dip (x 280..289), a step (x 290..299, 9 high) and a tall part (x 300..307, 18 high), and beside it a floor that is exactly flat. Walkers coming back along the far bank turn at the tall face; anyone turned back on the block itself turns at the kerb; every stair passes over all of it (fault 2).
  - A clean foot on the tunnel's far side (a crisp air rect at x 256..286): the ice fillet that the rules' tidying choked on is gone (fault 3; see the rules fault under "For the lead").
  - The floor of the second left chamber is 574, not 580 (round 1), so that every fall between floors stays under 150.
  - Kept from helper B: the ice shelf under the pool's near lip, ice flush across the far bank to x 372, the all-ice lower right chamber, the staggered dig floors, the burrow hole, Guard 2, Dig 4, Tunnel 2, pass mark 8 of 10. The old words are back ("Guard the drop behind.", lostHint "Hold the drop, cross the water, then go down a floor at a time.").
- The solution (`demo.js`): Build to lemming 0 at x 196 (2.2 s); Guard to the first one coming back at x 146 (5.4 s); Dig at x 400 on the top floor (16.1 s); Tunnel at x 340 on floor 440 (31.0 s); Dig at x 164 on floor 440 (41.9 s); Dig at x 216 on floor 574 (50.5 s); the guard sent walking at 62.4 s. Ten home in 103.2 s. It uses Guard 1, Build 1, Dig 3, Tunnel 1.
- `home-before-dark_masks.png`: the old shape, helper B's and the new one side by side.

## Not done
- The second independent check (running; brief `BRIEF-checker-round2.md`, folder `check2/`). If this chat stopped here: start an Opus helper from that brief.
- No path-traced picture: `start.jpg` and `start_flat.jpg` are both the flat picture of the new ground (the real picture is another chat's job, and it must be rendered from THIS ground).

## Checked (what, how, by whom, the numbers)
By the round 2 builder on the installed level (each number's command and file are in its report; results in `r2/`):
- a. Shaft open (no solid cell at x 14..53 from y 300 to 559), lining at least 14 thick, lip in view.
- b. No taps: first death 3.67 s after the first lemming is out (water).
- c. A Guard on the first one coming back: 10 home anywhere from x 159.6 to 54.7 (t 4.87 to 9.17 s); on the second 9, x 159.6 to 54.8 (t 7.67 to 12.20); on the third 8, x 169.7 to 54.6 (t 9.37 to 13.93); on the fourth 7 (lost). The same 10 / 9 / 8 / 7 for a Build at every x from 160 to 238. Right of the burrow a Guard on one coming back also turns the newcomers into the shaft (saves 1 to 7); the second Guard near the lip then saves 9 or 10.
- d. A wrong first Guard on lemming 0 at every x from 160 to 240: the best answer brings 10 home at all 81 places; one fixed order (second Guard on the first one back within 12 of the lip, send the first walking, then Build) brings 8 at one place, 9 at 19, 10 at 61. Of the 85 lost Guard rows of the sweep the second Guard brings 10 home on 47, 9 on 20, 8 on 9; the other 9 are a Guard given on the far bank at 14 s or later, when two are dead and the third is already falling.
- e. Sweep rows by outcome, before (helper B's version on today's rules) and after:

  | job | before | after |
  |---|---|---|
  | build | all 13, lost 1 | all 16, lost 1 |
  | guard | all 474, refused 4, stuck 4, lost 4 | all 23, lost 85 |
  | dig1 | all 39, refused 97, stuck 2, not reached 1 | all 39, refused 114, not reached 1 |
  | tunnel | all 25, refused 86, stuck 95, not reached 10 | all 25, refused 116, stuck 81, not reached 1 |
  | dig2 | all 38, refused 207, stuck 47, not reached 55 | all 38, refused 227, stuck 44, not reached 54 |
  | dig3 | all 43, refused 217, stuck 94, not reached 86 | all 37, refused 238, stuck 88, not reached 73 |

  Every row still lost or stuck:
  - Build, 1 lost: x 240, feet on the ice shelf at the water's edge. Plain danger: the last step before the water. Every Build from x 160 to 238 brings ten home. There is no second Build.
  - Guard, 85 lost: every one is the Guard used somewhere other than on a lemming walking back to the drop, so that three fall into the shaft, which is in full view. Answered by the second Guard as in d. (The sweep stops a run once three are lost, which is why it has 108 Guard rows where helper B's version, with no deadly drop, had 486.)
  - Tunnel 81, dig2 44, dig3 88 stuck: a Tunnel or Dig spent in a wrong place; nobody is lost and the solution's own tap still wins with the spare in every row.
  - No Dig or Tunnel row loses anybody; nor does a Dig or Tunnel given to a walker going left on any floor.
- The four faults of the first check, before and after: (1) the checker's two no-Guard plays now bring 4 home (the second Build is refused); one Build at every frame, no Guard: at most 4 home; solve 8000 plays: 965 passed, 8 job sets, every one with a Guard. (2) First Dig held back to 60 s: 10 home; a Build at each x from 160 to 238 with the Guard and no other tap for 200 s: nobody lost; one extra Guard on every walker at every third frame (Builds at x 160, 170, 182, 196, 238), sent walking 10 s later: nobody drowned from the far side. (3) Second Tunnel beside the first: 0 walls left of 1,630, 3,272 and 2,746 taps at 30, 60 and 50 frames a second. (4) No spare Build exists.
- Longest fall survived on the solution's way: 148. Fuzz, 1000 games each on seeds 13, 59, 17, 71: 0 failed.

By the worker chat:
- Replayed the first checker's faults on the round 1 level and tried the four mends on a trial blueprint before the second builder was briefed (`manager/`).
- Read the round 2 tables and the sweep's lost rows; looked at the masks picture, the sketch, and the block cell by cell in `mask.bin` (kerb top 290, dip 300, step 291, tall part 282, floor 300 from x 308 to 368).
- `node tests/sim.mjs home-before-dark`: 10 home, 103.204 s.
- The packed page plays the level: `node tools/pack.mjs`, then `node tests/check_packed.mjs`: 62 checks, 0 failed, "Home Before Dark: home 10 of 10" at 1x and with the speed at 4x (`check_packed.txt`).
- Looked at the page at phone size with the whole level in view while the demo plays (`page_whole_level.jpg`, `page_top_floor.jpg`): the drop reads as a long open shaft, the guard is seen with its mark, the Build button shows none left after the one Build.
- The branch changes nothing but this level's folder, `burrow/levels6-tools/L10/` and this note.

## Not checked
- The second independent check is not in yet.
- No real taps on a phone, no iPhone. The page was only run in headless Chrome (its demo, by the page's own test).
- The other tests in `tests/` (rules_fair, scenarios, messy_taps, phone_qa) were not run on the new level: they are the lead's full test.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- To merge, once this note says READY: `burrow/game/levels/home-before-dark/` (all eight files) and `burrow/levels6-tools/L10/`.
- THE JOB LIST CHANGED: Build 1, where the mock-up James approved says Build 2. With two Builds the level can be passed with no Guard (8 or 9 home), which the brief rules out; no shape was found that stops it, because any lemming given a Build is a wall for ten seconds. `python3 gen10.py <folder> builds=2 roof=1` gives the second Build and the low roof back, and with them faults 1 and 4.
- By eye: `home-before-dark_masks.png`, `burrow/game/levels/home-before-dark/sketch.png`, `page_whole_level.jpg`, `page_top_floor.jpg`. The ice block on the far bank now has a thin kerb (4 units wide) and a dip in front of its stepped part. It reads as a small jagged ice block. `gen10.py kerb=0 square=0` gives a plain two-step block instead; measured (`r2/nokerb/`: sim, sweep, solve, far side, tunnels; no fuzz), it differs in one thing: after a Build given within about 20 units of the burrow, a Guard set on the block itself turns the followers into the pool (67 of 83 such taps lose somebody).
- Level 10's picture must be rendered from this ground.
- A RULES FAULT, found by the first checker and traced by the worker chat (`manager/tt_trace.mjs`, run on the round 1 level, which is commit 41c0821 of this branch; the rules were not touched). Two lemmings tunnelling a few units apart: the one behind sees open air ahead through the other's cut (the look-ahead in `tunnel()` samples 8, 12 and 16 units ahead and steps over a remnant two cells thick) and stops; and the tidying `carve` after a break-through takes nothing from a box that holds any ice, so where ice lies at the foot of the tunnel's far side one column of wall stays, with both Tunnels spent. This level now keeps away from it by shape. Any level with two Tunnels and ice near a tunnel's far end can meet it; Level 9 has two Tunnels.
- LEVEL 9 (and Level 7) very likely have fault 1: they have two Builds and the same burrow, shaft and timing. The first checker's `noguard_full.mjs` and `f1.mjs` can be pointed at them (`reg/lib.mjs` reads the level folder from LEVEL_DIR). Not run: not this job.
- With one Build there is no retry: a Build with feet at the water (x 239..240) loses the level, and after a wrong first Guard a Build given to one walking LEFT is taken (not refused) and the level can then not be won (8,396 tries, `r2/bl.txt`).
- A second Guard set just in front of the first (on the next one coming back, x 154 to 159) leaves the first having turned nobody, and a guard that has turned nobody walks on the way it was going when it is sent walking: here into the shaft. It costs that one lemming (9 home).
- The solver's "late taps" line gives the Build a 1 s window because the demo gives it at x 196; the real stretch is x 160 to 238, about 3.2 s of walking. Level 9's demo is the same.
- Fuzz seed 5900857: the game's "stuck" was withdrawn with no help given (1 game in 4,000; the fuzz does not count it as a failure).
- The first checker's `e.mjs` is wrong for Guard taps (it takes an extra Guard for the solution's next Dig and sends both guards walking at once); the round 2 builder's `ga.mjs` replaces it.
- Decided by the worker chat, with the reason: no pull request is opened for this branch. WORKERS.md says the lead fetches the branch and reads this note, and that a worker does its job and nothing else and never messages James; a pull request on the public repository would send him a notice.
- The add_repo tool named in WORKERS.md does not exist in a scheduled run (the run's sign-in is limited to the repositories the task was given; this one was given, and pushing the work branch works).
- `save.sh` is how helpers in this chat saved: it copies only this level's folder and the L10 folder into the clone, commits and pushes this branch.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing that stops the work. One thing he may want to know: the level has one Build, not the two of the mock-up he approved (reason above).

## Tools added
- None.
