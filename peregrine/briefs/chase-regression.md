# Peregrine: the parked chase game still works (brief for a queue job)

Written by the Peregrine lead chat on 31 Dec 2026. You are a worker chat: read `WORKERS.md` at the top of the repository first and follow it. Where this brief differs from it, this brief wins. Nothing in this job needs James.

## Why

Peregrine holds two games in one set of files: a chase-view game, parked at its fifth test build, and a new top-down version built into the same code on the branch `peregrine-td`. The rule (`peregrine/game/TOPDOWN.md`, TM3) is that nothing the chase game does may change. Its quick guards pass on the new code. Its long messy-player tests have not been run on the new code. Run them, compare with the old code, and report every difference.

## What differs from WORKERS.md

- Your branch is `work/peregrine-chase-regression`. Cut it from the head of the builder's branch when you start, and write that commit id in your note:
  `git fetch origin peregrine-td && git checkout -b work/peregrine-chase-regression origin/peregrine-td`
- You change no game code and no test. You write only `handoff/peregrine-chase-regression.md` and, beside it, a folder `handoff/peregrine-chase-regression/` of small text logs (no pictures, nothing over 1 MB).
- Push the branch with a first version of the note within ten minutes of starting, then after each run.

## The job

You need two copies of the code on your machine:
- NEW: your branch (the head of `peregrine-td`).
- OLD: a clean checkout of the branch `studio` in a second folder (`git worktree add /home/claude/old origin/studio`). `studio` still holds the chase game as it was before the top-down work. Give it the tools: `ln -s /home/claude/studio/toolkit/node_modules /home/claude/old/toolkit/node_modules`.

In each copy, from `peregrine/tests/`, run these three, one at a time (the machine has two cores and draws in software: a second browser run at the same time spoils the timing checks). Read `peregrine/tests/README.md` first for what each takes from the environment:

1. `FULL=1 node messy_test.mjs` : the chase game's messy-player suite, every section.
2. `SESSIONS=12 node messy_fuzz.mjs` : random play, twelve sessions.
3. `node sizes_test.mjs` : four phone sizes with real taps.

On NEW the plain page starts the top-down version, so the chase game is asked for with `#chase` in the page address. The messy library adds it by itself on NEW; make sure of that before a long run: start the page as the test does and check that the game that starts is the chase game (`__game.top` is not true). If a test still starts the wrong game on NEW, give it `PAGE=<full path>/peregrine/game/index.html#chase` and say so in the note. On OLD no `#chase` is needed.

Keep each run's whole output in `handoff/peregrine-chase-regression/` as `new_messy.log`, `old_messy.log`, `new_fuzz.log`, `old_fuzz.log`, `new_sizes.log`, `old_sizes.log`.

Then compare NEW with OLD line by line. A line that passes on OLD and fails on NEW, or the other way round, is a difference. For each difference, find out with a small probe that shows the numbers which of these it is:
- the chase game really behaves differently on NEW (a fault for the builder: say what, with the numbers);
- the test starts the wrong game or the wrong page on NEW (a fault in how the test is started, not in the game);
- the line also flickers on OLD when run twice (a timing check on a slow machine: run it twice more alone on each copy and give the four results).

A line that fails the same way on both copies is not a difference: list it once under "fails on both".

## How to run the work

- You lead this small job. Start one Sonnet helper at medium effort to run and compare, and give it this brief whole. The runs are long (expect the messy suite to take an hour or more per copy on this machine): the helper starts each one in the background with its output in the log file and looks again when it should be done. It does not sit in a loop of short waits.
- A run that hangs is stopped with `kill -9` (plain `pkill` does not stop it), then `pkill -9 -f puppeteer_dev_chrome_profile`.
- Look at the helper's table of differences yourself before you write READY.
- Expect about 150,000 helper tokens. If the job passes 250,000, stop, write what is done, push, and end.

## The note: `handoff/peregrine-chase-regression.md`

In the form WORKERS.md gives. Under "Checked": for each of the three runs on each copy, the totals (passed, failed, skipped) and how long it took; then the differences, each with its kind and its numbers; then "fails on both". Under "Not checked": anything not run, and that this machine has no graphics chip. READY means all six runs finished and every difference was judged; it does not mean there were no differences.
