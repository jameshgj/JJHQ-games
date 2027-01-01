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

## The page: pack it, check it, win it by taps

- Pack: `node critter/tools/pack.mjs out/<folder>` from `/home/claude/work` (no names: all five, in the page's order: Dig Down, Stand Guard, Soft Landing, Turn Back, First Snow).
- `node critter/tests/check_packed.mjs out/<folder>`: from the start card, every level's "Show me" to all ten home, also with Faster; film mode; level order; switching; no console errors.
- `node critter/tests/phone_qa.mjs fix 390|360 [--order lemming] --build out/<folder>`, and the parts `play 360`, `chosen`, `controls`, `wrong`: every level won by real taps; a win means all ten home.
- `?qa=1` stops the page clock; `__qaStep(seconds)` moves it (TAPS.md, T3). `?film=1` opens straight into the demo and is moved by `__film(dt)`. `?level=level1` picks First Snow.
- Not run on the build of 29 Dec: phone_qa landscape, speed, lasting; `controls` was last run before TAPS 2.1.

## Order of work for a build that goes to James (command centre rule 11)

1. `node tests/rules_fair.mjs` and `node tests/fuzz_rules.mjs` (rules alone, thousands of messy games in seconds).
2. `node tests/sim.mjs <level>` and `node tests/solve.mjs <level> report` for every level (all home; a late player still passes).
3. Pack, then `check_packed`.
4. `scenarios.mjs` at 390x844 and 360x640, then `messy_taps.mjs` (written from TAPS.md by a helper that did not write the page).
5. The manager: the viewer check, the clips, a few messy seeds of its own. Only then the preview is updated.

## Real-tap tests against TAPS.md

Both open a packed build (served from inside the test itself, nothing to start or stop) in headless Chrome with real touch
input, and need `?qa=1` on the page (TAPS.md, T1 to T4). Run from `/home/claude/work/critter`. Exit code 1 means something failed.

    node tests/scenarios.mjs  --build DIR [--size 390x844] [--only J1,L3,REPLAY] [--level dig-down] [--json FILE]
    node tests/messy_taps.mjs --build DIR [--size 390x844] [--games N] [--seed S] [--level name] [--actions 55] [--log FILE]
    node tests/messy_taps.mjs --replay SEED --build DIR [--size WxH] [--out DIR]

- `--build`: default `/home/claude/work/out/preview_next3`. `--size`: 390x844, 360x640 or 430x932.
- `scenarios.mjs`: one scripted scenario per rule, plus the owner's First Snow game (REPa to REPd). Read the `PASS`/`FAIL`
  lines (rule number, what was tried, and on a failure what was seen); the last three lines sum up. `ERR` = console or page error.
- `messy_taps.mjs`: seeded random play. `--games` is per level (default 4). Each distinct failure is printed once with its
  rule, how many games hit it, a replay command and the exact actions. `--replay` prints every action and the page's answer,
  and saves a picture at each failing step. A seed plays the same game every time on the same build and size.
- Time: the scenarios take about 8 minutes on two shared cores; a messy game takes about 20 s (60 per level = 1.5 to 2 hours).
- LD1 and J6, A5 run in real time and can wobble on a loaded machine: rerun with `--only LD1,J6,A5` before believing a failure.
- Pictures of the main moments: `node tests/lib/messy_clips.mjs --build DIR --out DIR`.
