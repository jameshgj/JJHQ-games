# Running and checking the game

## Serve
    cd /home/claude/work/critter
    python3 -m http.server 8770
Open http://localhost:8770/index.html (add `?level=level1`, the default; `?film=1` stops the clock so a script can drive it with `__film(dt)`).

## Rules only, no browser
    node tests/sim.mjs level1          # plays levels/level1/demo.js: home 4, lost 0
    node tests/sim.mjs level1 --idle   # no jobs given, 120 s of game time

## In the browser (puppeteer-core lives in /home/claude/work/node_modules)
The scripts write into `out/` under the current folder, so run them from a scratch folder.

    mkdir -p /home/claude/work/out/critter_checks/out && cd /home/claude/work/out/critter_checks
    U=http://localhost:8770/index.html
    node /home/claude/work/burrow_run.mjs $U out/run 60 999    # self-playing run: ends home 4, lost 0
    node /home/claude/work/burrow_jobs.mjs $U                  # every job by rule, the losing path, the buttons
    node /home/claude/work/burrow_touch.mjs $U                 # real taps and the digging family
    node /home/claude/work/burrow_pinch.mjs $U                 # pinch, drag, magnifier

To compare with the old page, serve /home/claude/work/burrow on another port (8771) and run the same commands against it.

## A new level
Make `levels/<name>/` with `level.json`, `demo.js`, `start.jpg`, `built.jpg` and `mask.png`, then
    python3 tools/mask_to_bin.py levels/<name>
Run it again whenever mask.png changes. Both the browser and Node read mask.bin.
