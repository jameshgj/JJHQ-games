# Peregrine: messy tests of the flight (brief for a worker chat)

Written by the Peregrine lead chat on 31 Dec 2026. You are a worker chat: read `WORKERS.md` at the top of the repository first and follow it. Where this brief differs from it, this brief wins.

## What differs from WORKERS.md

- Your branch is `work/peregrine-messy-tests`, and it is cut from the builder's branch, not from `studio`, because the page you test lives there:
  `git fetch origin peregrine-td && git checkout -b work/peregrine-messy-tests 0db9acd`
- Setting up: if `toolkit/setup.sh` exists, run it with `--no-blender --no-assets`. If it does not, run `bash peregrine/setup.sh` (on the `studio` branch; copy it across if your branch lacks it). It ends with READY or NOT READY. This job needs only node, `toolkit/node_modules` (puppeteer-core), Chrome and Python with Pillow.
- You write only files named `peregrine/tests/top_messy*.mjs` and your note `handoff/peregrine-messy-tests.md`. You change no game code and no other test. You do not fix the page.
- Your note goes on your branch, as WORKERS.md says. Push the branch after every section that works.

## The job

You are an independent tester. You did not build this page. Find out, with real touch events, whether the page keeps the rules it was built to, and say plainly where it does not.

The game: a phone shooter seen from above. The page is `peregrine/game/index.html`: the plain page starts the version you test; `#chase` starts another game that is not yours. The rules you test are in `peregrine/game/TOPDOWN.md`. Test what that file says, not what the code happens to do. Read `game.js` only to find the name of a hook, never to learn what a rule "really" is.

Read first: `peregrine/game/TOPDOWN.md`; `peregrine/tests/README.md`; then `peregrine/tests/messy_lib.mjs` and `peregrine/tests/messy_test.mjs`, which did this job for the chase game and show how Chrome is started on these machines, how touches are sent and how results are printed; then `peregrine/tests/top_test.mjs`, the builder's own test, so that you do not simply repeat it: yours is the test of a careless thumb. Reuse the library; copy what you need and leave those files alone.

What is built at your commit: sections TM, TV, TF, TO, TH and TK of the spec, and the first part of the battles (TB), which are still being built. So:
- Fly every section except random play with the enemies off: the test hook `__peace(true)` does that.
- Do not test the TB rules. Write nothing for them.

### What to check

One section per rule id, with real touches through puppeteer (`touchscreen`, and CDP touch events where two fingers or a lost touch are needed), at 393x852 and at 375x667:

1. The rules as written: TM1, TV3, TV4, TF1 to TF9, TO1 to TO4 (TO3's last sentences and TO4 "wherever in its box it is parked" included), TH1 to TH4.
2. The messy cases a real thumb produces, for every rule they can break:
   - wrong moves and changed minds (drag, reverse, reverse again), fast taps, a finger that goes down on a button and slides off;
   - two fingers in every order of down and up;
   - a finger held through pause, resume and restart;
   - twenty restarts in a row, some after shooting the standing rocks: nothing piles up (no extra listeners, timers or ships), a restart never takes more than half a second, the frame time does not grow;
   - a touch the phone loses (`pointercancel`, and a touch that ends off the picture);
   - the page hidden and shown again;
   - the picture resized, and turned on its side and back, while flying: the ship is never lost by it;
   - slow frames: the same sections with the page held to 30 and to 20 frames a second (throttle the CPU or step the game with the page's own test hooks): a wall never takes the ship, a still thumb never loses it.
3. Random play: `peregrine/tests/top_messy_fuzz.mjs`, with a seed. Sessions of 400 random actions (drags, taps, second fingers, pause, resume, restart, lost touches, size changes, waits). Run it with the enemies off and with them on. After every action these must hold: no page error; no NaN in the ship's place; the ship inside its box and on the picture; no overlap with rock; with a still finger the ship never moves more than 12 px in one frame; and the game can always be brought back to play by the buttons on the screen. On a failure print the seed and the last ten actions. At least 12 sessions each way.

### How to judge a failing line

A failing line is a fault in the page or a fault in your check. Before you report it, find out which with a small probe that shows the numbers. Say which it is and why. Do not soften a page fault, and do not report a check fault as a page fault. Check that each check can fail: ask once for an impossible number and see FAIL.

### How to run the work

- You lead this small job. Start one Sonnet helper at medium effort to write and run the tests, and give it this brief whole. When it hands back, look at every failing line's probe yourself; if a line is in doubt, have an Opus helper read the probe.
- The machine has two cores and no graphics chip: Chrome draws in software and is slow. One browser run at a time. A run that hangs is stopped with `kill -9` (plain `pkill` does not stop it), then `pkill -9 -f puppeteer_dev_chrome_profile`.
- Never name a test global after a page global (`window.__rec` is the page's flight recorder; using that name broke the page once).
- Expect about 250,000 helper tokens. If the job passes 350,000, stop, write what is done in the note, push, and end.

## The note: `handoff/peregrine-messy-tests.md`

In the form WORKERS.md gives. Under "Checked": the totals (passed, failed, skipped), and each failing line with its rule id, the numbers, whether it is a page fault or a check fault, and the probe that shows it. Under "For the lead": the exact command line for each file with the environment it takes (`PAGE`, `CHROME`, `ONLY`, `SEED`, `OUT`). Under "Not checked": what could not be tested on this machine (no graphics chip, no real phone, no sound). Nothing here needs James.
