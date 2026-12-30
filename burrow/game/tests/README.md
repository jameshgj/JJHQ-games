# Running and checking the game

## Serve
    cd /home/claude/work/critter
    python3 -m http.server 8770
Open http://localhost:8770/index.html (add `?level=level1`, the default; `?film=1` stops the clock so a script can drive it with `__film(dt)`).

## Rules only, no browser
    node tests/sim.mjs level1          # plays levels/level1/demo.js to its true end: home 10, lost 0, out 0
    node tests/sim.mjs level1 --idle   # no jobs given, 120 s of game time
    node tests/sim.mjs level1 --to-end # the demo, releasing every guard whenever only guards are out

A game is won when the pass mark is reached (`state.passed`); it plays on so that the rest can be brought home. A run
in the simulator or the solver stops when the level is over, or, past the pass mark, when nothing more can happen
(`settled` in `lib/run.mjs`: stuck; or only guards out and no release left in the script; or 30 s of game time with
nobody getting home, 60 s after a release, since a released guard may have the whole level to cross). Then `finish()`.

A `demo.js` entry is `{key, job, when}` or `{key, release: true, when}` (send a guard walking; only a guard can match).
`when(b, state)` is asked of each lemming that is out. `nextTap` returns `{job, b}` or `{release: true, b}`.

## The solver
    node tests/solve.mjs <level> report --sims 2000 --seed 1     # writes tests/reports/<level>.json
It reports the demo's result and how many get home, every tap late by 0.5 and 1 s, each tap late on its own (passing,
and getting all home: `safe` and `safeAll`), a sloppy player (share passing and share with all home), and other winning
job sets. The search gives jobs only and never releases a guard, so its "most home" can be short by the guards left.

## In the browser (puppeteer-core lives in /home/claude/work/node_modules)
The scripts write into `out/` under the current folder, so run them from a scratch folder.

    mkdir -p /home/claude/work/out/critter_checks/out && cd /home/claude/work/out/critter_checks
    U=http://localhost:8770/index.html
    node /home/claude/work/burrow_run.mjs $U out/run 60 999    # self-playing run: ends home 4, lost 0
    node /home/claude/work/burrow_jobs.mjs $U                  # every job by rule, the losing path, the buttons
    node /home/claude/work/burrow_touch.mjs $U                 # real taps and the digging family
    node /home/claude/work/burrow_pinch.mjs $U                 # pinch, drag, magnifier

To compare with the old page, serve /home/claude/work/burrow on another port (8771) and run the same commands against it.

## A packed page (no modules, no fetch)
    cd /home/claude/work && npm install --no-save esbuild     # once
    node critter/tools/pack.mjs /home/claude/work/out/preview level1 dig-down stand-guard
    node critter/tests/check_packed.mjs out/preview           # from disk: every level wins its own solution, and switching is clean
With more than one level, small arrows beside the title step through them, and `level=<name>` in the address picks one.

## A new level
Write `levels/<name>/blueprint.json` (the format is described at the top of `tools/blueprint.py`), then
    python3 tools/blueprint.py levels/<name>                 # mask, plain picture, level.json and the sketch for the owner
Write `levels/<name>/demo.js` by hand, try it with `node tests/sim.mjs <name>` (and `--idle`), and open index.html?level=<name>.
    python3 tools/contact_sheet.py out.jpg levels/a/sketch.png levels/b/sketch.png
For a painted level, make `start.jpg`, `built.jpg` (only if it has a shaft or a stair to reveal), `mask.png` and `level.json` yourself, then
    python3 tools/mask_to_bin.py levels/<name>
Run it again whenever mask.png changes. Both the browser and Node read mask.bin.

## The path-traced picture of a blueprint level
    python3 tools/render_level.py <name> --width 1075 --tiles --out <somewhere>.png      # about 20 minutes on two cores
Writes the door tiles (levels/<name>/door.webp) and `wayIn`, `doorPicture`, `doorway` into level.json, and measures the alignment with
the collision map. Save the PNG as levels/<name>/start.jpg (keep the flat one as start_flat.jpg). After this, tools/blueprint.py leaves
start.jpg alone and writes start_flat.jpg. `--tiles-only` with the same --out makes the tiles again without rendering the picture again.
A level uses its own tiles when `doorPicture.src` names them; without it, assets/door.webp as before.
