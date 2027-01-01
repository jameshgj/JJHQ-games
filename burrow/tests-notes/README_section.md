## Real-tap tests against TAPS.md

Both open a packed build (served from inside the test itself, nothing to start or stop) in headless Chrome with real touch
input, and need `?qa=1` on the page (TAPS.md, T1 to T4). Run from `/home/claude/work/critter`. Exit code 1 means something failed.

    node tests/scenarios.mjs  --build DIR [--size 390x844] [--only J1,L3,REPLAY] [--level dig-down] [--json FILE]
    node tests/messy_taps.mjs --build DIR [--size 390x844] [--games N] [--seed S] [--level name] [--actions 55] [--log FILE]
    node tests/messy_taps.mjs --replay SEED --build DIR [--size WxH] [--out DIR]

- `--build`: default `/home/claude/work/out/preview_next4`. `--size`: 390x844, 360x640 or 430x932.
- `scenarios.mjs`: one scripted scenario per rule, plus the owner's First Snow game (REPa to REPd). Read the `PASS`/`FAIL`
  lines (rule number, what was tried, and on a failure what was seen); the last three lines sum up. `ERR` = console or page error.
- `messy_taps.mjs`: seeded random play. `--games` is per level (default 4). Each distinct failure is printed once with its
  rule, how many games hit it, a replay command and the exact actions. `--replay` prints every action and the page's answer,
  and saves a picture at each failing step. A seed plays the same game every time on the same build and size.
- Time: the scenarios take about 8 minutes on two shared cores; a messy game takes about 20 s (60 per level = 1.5 to 2 hours).
- LD1 and J6, A5 run in real time and can wobble on a loaded machine: rerun with `--only LD1,J6,A5` before believing a failure.
- Pictures of the main moments: `node tests/lib/messy_clips.mjs --build DIR --out DIR`.
