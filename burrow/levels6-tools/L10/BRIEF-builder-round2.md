# Brief for the builder, round 2 (Sonnet, high effort): Level 10 after the independent check

Written by the worker chat "Critter Escape: Level 10" (the manager of this one job), 31 Dec 2026. You are a helper in
that chat. Nobody is watching: ask nothing, send no interim messages, decide where something is unclear and write down
what you decided and why. One report at the end.

## Where the job stands
A first builder reshaped Level 10 (`home-before-dark`) so that its deadly shaft is back (its brief:
`BRIEF-builder.md`; its notes and report: `PROGRESS.md`, the part headed REPORT; its generator `gen10.py`; all in
`/home/claude/work/out/levels6/L10/`). An independent checker then tried to break it. Its report is
`check/REPORT.md`: READ IT IN FULL, it is short. The shaft side holds (points a to d). Four things do not:
1. THE GUARD IS NOT NEEDED. With two Builds, the spare one given to one of the last two lemmings as it leaves the
   burrow makes a wall for ten seconds that turns the ones coming back: 8 or 9 home with no Guard
   (`cd reg && node noguard_full.mjs 0 2.6 9 9.033`).
2. THE POOL KILLS FROM ITS FAR SIDE. The first builder made the ice block on the far bank low so that no late stair is
   cut short on it. But then walkers who turn at the far wall climb the block from the right (the snow floor beside it
   is higher than the ice, and the block's face has a ledge), walk under the stair and into the pool. With Build and
   Guard both right, a first Dig given later than about 22 s loses the level. A spare Build or a spare Guard on the far
   bank drowns the band the same way.
3. TWO TUNNELS SIDE BY SIDE can leave a wall one cell thick with both Tunnels spent (a double tap does it). The
   manager traced it (`manager/tt_trace.mjs`): the organic pass leaves a little fillet of ICE at the foot of the tunnel
   wall on the left chamber's side (x 264 to 285, rows 436 to 439); the rules' tidying after a break-through takes
   nothing from a box that holds any ice, so one column of the wall (x 286) is left. It is a fault in the rules (the
   lead will be told) that this level's shape can keep away from.
4. A spare Build wasted downstairs or past the pool strands or drowns the band (the first builder's own note, and
   more places found by the checker).

## What the manager has decided, and already tried (do not redo the trials; build on them)
A trial blueprint with these four changes is `manager/trial_blueprint.json`. The numbers below are the manager's own
quick runs on it (`manager/far_y.mjs`, `manager/f_one.mjs`, and the checker's scripts in `reg/`, which take the level
folder from the environment variable LEVEL_DIR: see `reg/README.md`).
 A. ONE Build, not two (`"build": 1`). Why: the spare Build is what replaces the Guard (1), and what strands and
    drowns the band (4); it has no use on this level except to retry a Build given at the very last step before the
    water. With one Build and no Guard, the most that get home is 4 (`f_one.mjs`: every lemming, every third frame).
    Guard 2, Dig 4, Tunnel 2 stay.
 B. The far-bank ice block as two clean rectangles, and a floor beside it that is exactly flat:
    `ice [276,290,300,302]` (low, 10 high, on the pool's side), `ice [300,282,308,302]` (tall, 18 high), and
    `air [308,262,372,300]`, all crisp, the air rect placed after the ice floor `[276,300,372,326]`. The tall face at
    x 308 is then clean from y 300 to 282 and turns every walker coming back; the tall part stands far enough from
    the pool that even the latest stair (a Build at x 238) passes over it. Tried: a Build at each of x 160, 165, 175,
    185, 196, 205, 215, 225, 230, 234, 236, 238 with the Guard and NO dig for 200 s: nobody lost; played on: 10 home.
    The first Dig held back to 40 s: 10 home (`reg/dl.mjs`). A Build at 239: 9 lost (the last step before the water).
 C. A clean foot on the tunnel's far side: `air [256,410,286,440]`, crisp (the right side already has
    `air [316,410,380,440]`). Tried: `reg/tt2.mjs`: 0 walls left of 1630, 3272 and 2746 second Tunnels at 30, 60
    and 50 frames a second (it was 6, 13 and 5).
 D. NO low snow roof over the stretch from the shaft to the burrow: that shape goes. Its only job was to stop a second
    Build bridging the shaft; with one Build it has none, and the mock-up James approved has open sky over the drop
    (`/home/claude/studio/burrow/mocks/49_levels_9_and_10.jpg`). Tried: point b 3.67 s; Guard on the first, second,
    third, fourth coming back 10, 9, 8, 7 with the same stretches as before (`ae.mjs`).
Everything else stays as the first builder left it: the shaft (x 14 to 54, down to y 560), its ice lining, burrow
and spawn at x 160, pool x 236 to 276 with the ice shelf under its near lip, `spawn.every` 0.9, the pin, the floor of
the second left chamber at 574, the staggered dig floors, the words, the demo.

## What you do
You may change ONLY `/home/claude/work/critter/levels/home-before-dark/` (`blueprint.json`, `demo.js`, and what
`tools/blueprint.py` builds from them; after the final build `cp start.jpg start_flat.jpg` there) and files in
`/home/claude/work/out/levels6/L10/` EXCEPT its sub-folders `check/` (the checker's: read only) and `manager/`
(read only). NOT the rules, the page, the tests, the tools or any other level. Do not touch the git clone at
`/home/claude/studio` except by running `save.sh`. No network. Do not start other agents.
 1. Tidy first: move the first round's result files (tables, `.txt`, `.json`, pictures, `c*.ae.txt`, the `.done`
    files; NOT the scripts, the briefs, `PROGRESS.md`, `save.sh`, `package.json`, the `before` tables
    `home-before-dark_before.*`) into a new sub-folder `round1/`, so that nothing stale is mistaken for a result.
    Start a new section "ROUND 2" at the end of `PROGRESS.md` (keep the first round's text above it).
 2. Put A to D into `gen10.py` as parameters whose DEFAULTS give the new level (keep parameters that bring the roof
    back and set the Build count, so that the lead can make the other version). Generate into `try/`, compare with
    `manager/trial_blueprint.json` (the shapes should be the same), build, and run the quick proofs: `ae.mjs`,
    `manager/far_y.mjs`, `manager/f_one.mjs`, and from `reg/` with LEVEL_DIR set: `far.mjs`, `dl.mjs`, `tt2.mjs`,
    `f0.mjs`. Check the block in the built `mask.bin` itself: the top of the ground in every column from x 270 to 380,
    and that the face at x 308 has no ledge. If anything fails, mend by shape and say what and why. SAVE.
 3. Install (blueprint, demo, build, `cp start.jpg start_flat.jpg`). `node tests/sim.mjs home-before-dark` must give
    ten home. Make `home-before-dark_masks.png` again (old shape, helper B's, the new one) and LOOK at it and at
    `levels/home-before-dark/sketch.png`: the ice block on the far bank should read as a block, the drop as an open
    drop under open sky. SAVE.
 4. Measure again, on the installed level, everything the first report gave (same letters; the standard is in
    `BRIEF-builder.md` under "FAIR, as numbers"), and these new ones:
    - c for a Build at every x from 160 to 240 (not only the demo's place), and d (`rec.mjs`, with one Build).
    - NO CLOCK ON THE FAR SIDE: the Build at EVERY x from 160 to 238 (each unit) with the Guard right and no other tap
      for 200 s: nobody lost. (Note: `lib.mjs`'s `play` sends guards walking when the game says it is stuck; say which
      way you ran it. Run it both ways.) The first Dig held back by 5, 10, 20, 40, 60 s: home.
    - A GUARD ANYWHERE: in the solution as played, one extra Guard given to every walker at every place on the top
      floor past the pool, on the block, on the stair, and on the lower floors (every third frame is enough), then sent
      walking again 10 s later: how many are lost, where, and why. Nobody should drown from the far side.
    - The one Build given to a walker going LEFT on the top floor (after a wrong first Guard has turned the band): what
      happens, and is it refused, stuck or lost.
    - The spare Tunnel beside the first (`reg/tt2.mjs`): 0 walls. Dig and Tunnel given to left-walkers on every floor
      (`lb10.mjs`).
    - No pass without a Guard, with one Build: `reg/f0.mjs`, `manager/f_one.mjs`, and
      `node tests/solve.mjs home-before-dark report --sims 8000` (in a fresh `run/` copy of the game) with `wins.py`.
 5. The sweep (`node tests/sweep.mjs --level home-before-dark --all --spare --json ...`, about ten minutes, detached)
    to `home-before-dark_after.txt/.json`; `summ.py`; `ans.mjs` on its Guard rows; read every lost and stuck row.
 6. Fuzz, 1000 games each on seeds 13, 59, 17 and 71, from the `run/` copy: 0 failed (replay any failure and say what
    it is). `falls.mjs` (longest survived fall, must stay under 150).
 7. The report (below), in `PROGRESS.md` under "ROUND 2 REPORT", then DONE. SAVE.
After each numbered step: update `PROGRESS.md` and run
`COAUTHOR="Claude Sonnet 5.6" bash /home/claude/work/out/levels6/L10/save.sh "round 2: <what was finished>"`
(use your own model's attribution name if it is another; if the command fails, note it and go on).
Long runs detached (`setsid nohup <command> > <log> 2>&1 &`, each writing a `.done` file), at most TWO at a time
(two cores); wait with one `sleep` of a few minutes inside a single command. Keep printed output small. If you have
used about three quarters of your working memory before you are done: stop starting new things, write exactly what is
done, what is not and the next commands in `PROGRESS.md`, SAVE, and report.

## Your report (your last message; the same text in PROGRESS.md under "ROUND 2 REPORT", then DONE)
- The shape as it now is, piece by piece (with `gen10.py`'s parameters), what changed since round 1 and why, and
  anything you had to change beyond A to D.
- For each of the checker's four faults: the test that showed it, and its number before and after.
- The numbers for a to i again (each with its command and file), the sweep rows by outcome per job (before = helper
  B's version, from `home-before-dark_before.txt`; after = the new level), every row still lost or stuck with your
  reason for calling it plain danger or not.
- The solution, its time, the longest survived fall, the fuzz.
- What you chose where the brief was silent, anything for the lead, and what you did NOT run. Never claim a check you
  did not run.
