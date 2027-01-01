# Peregrine: full check of the battle level (brief for a queue job)

Written by the Peregrine lead chat on 31 Dec 2026. You are a worker chat: read `WORKERS.md` at the top of the repository first and follow it. Where this brief differs from it, this brief wins. Nothing in this job needs James.

## What this is

Peregrine is a phone shooter. Its new version is seen from above: the thumb drags the ship, the guns fire by themselves, and flights of enemy craft come down the picture. The rules it was built to are in `peregrine/game/TOPDOWN.md` (sections TM, TV, TF, TO, TH, TK for the flight; TB for the battles). The builder has finished the first battle level on the branch `peregrine-td`. You did not build it. Before the owner sees it, two things are checked by someone who did not build it, side by side in your chat:

- A. An Opus helper reads the battles' code and reports faults.
- B. A Sonnet tester plays the finished level as a careless thumb would, with real touch events, and reports where the page breaks its rules.

You fix nothing. You report.

## What differs from WORKERS.md

- Your branch is `work/peregrine-full-check`. Cut it from the head of the builder's branch when you start, and write that commit id in your note:
  `git fetch origin peregrine-td && git checkout -b work/peregrine-full-check origin/peregrine-td`
- Bring in the flight tester's files from the branch `work/peregrine-messy-tests` (another worker wrote messy tests of the flight against an earlier commit):
  `git fetch origin work/peregrine-messy-tests && git checkout FETCH_HEAD -- peregrine/tests/ 2>/dev/null; git status --short peregrine/tests | head`
  Keep only files named `top_messy*`; put every other file back as it is on your branch (`git checkout HEAD -- <file>`). If that branch has no such files, say so in the note and write what part B needs yourself.
- You write only: files named `peregrine/tests/top_messy*.mjs`; your note `handoff/peregrine-full-check.md`; and small text files in `handoff/peregrine-full-check/` (logs, the Opus report; no pictures over 300 KB, nothing over 1 MB). You change no game code and no other test.
- Push the branch with a first version of the note within ten minutes, then after each part.

## Part A: the code check (an Opus helper, medium effort, reads only)

Give the helper this part whole. It runs no browser (the tester is using the machine for that); it may run the game's code in plain node with the graphics stubbed, in a scratch folder under `/tmp`.

What to read: `peregrine/game/TOPDOWN.md`; then `git diff 2199ac8 HEAD -- peregrine/game/` (everything built since the last code check: three small fixes, the enemy engine, seven faults mended, the moves, the level script, shield, chain and capsules, tuning). `game.js` is dense, one long line per function: use `git diff --word-diff`, or cut the changed functions out to read them. The builder's notes are in the commit messages.

What to look for, in this order:
1. The parked chase game is untouched in what it does (TM3): any path by which the new code changes it (a shared variable now written by both, a changed default, a branch taken when `G.top` is false).
2. The seven faults the last check found are mended at the root, not papered over: a restart after shooting rock no longer rebuilds the strip; the ship's explosion is where the ship was; a wall cannot take the ship on a slow frame (rock tested in steps of about 1 m); turning the phone in flight cannot lose the ship; a still ship survives rock wherever it is parked; a still finger never lets the ship jump; a still ship does not creep at the top of its box.
3. The battle rules, by reading and by running: every craft points along its velocity over the ground through every move (TB1); nothing appears in the middle of the picture or leaves by fading (TB2, TB4); no enemy bolt can reach the ship's row in under 1.5 s, at 60, 30 and 20 frames a second (TB6); every volley leaves a lane (TB7); hits cannot be missed or counted twice on a slow frame (a bolt passing through a craft or the ship between two frames).
4. State that outlives its moment: a restart, a lost ship, a finished level or a pause in the middle of a battle leaves no enemy, bolt, mark, banner, capsule, timer or listener behind; twenty restarts do not grow any list.
5. Work done every frame that should not be: arrays or objects made per frame per enemy or per bolt, loops over every enemy times every bolt without a limit, anything that grows as the level goes on.
6. What a real phone does that the test machine does not: a slow frame or a long hitch in the middle of a battle; the page hidden and shown.

Its report, `handoff/peregrine-full-check/opus.md`, 40 lines at most: each fault with where (function name and a few words of the code), what goes wrong and for whom, how sure (certain, likely, possible), whether it was measured, and the smallest fix; ordered by how badly a player is hurt. Then what was read and found sound, and what was not looked at.

## Part B: the careless thumb (a Sonnet helper, medium effort)

Give the helper this part whole, with the "How to judge" and "The machine" sections below.

Read first: `peregrine/game/TOPDOWN.md`; `peregrine/tests/README.md`; `peregrine/tests/messy_lib.mjs` (how Chrome is started on these machines, how touches are sent, how results are printed); `peregrine/tests/top_test.mjs` (the builder's own test: do not simply repeat it); the `top_messy*` files you brought in. Test what the spec says, not what the code happens to do. Read `game.js` only to find the name of a hook.

The page is `peregrine/game/index.html`; the plain page starts this version. Useful hooks: `__game.top`, `__top()`, `__flyTop(seconds, thumb, seed)`, `__peace(true)` (enemies off), and whatever `top_test.mjs` uses to jump to a moment of the level.

What to do, at 393x852 and at 375x667, with real touches (puppeteer's `touchscreen`, and CDP touch events for two fingers and lost touches):

1. Run what exists and record it: `top_test.mjs` and `top_table.mjs` as they are (give the totals and the table's three summary lines), then every `top_messy*` file on this newer page. Where a brought-in check fails only because a hook or a number moved since it was written, mend the check and say so; where it fails because the page breaks the rule, that is a finding.
2. Add the battles, one section per rule TB1 to TB13, played, not read: a craft watched through each move for nose-first flight; the edge mark seen before each craft that comes from behind or the side; bolts timed from muzzle to the ship's row; the lane in every volley of the level; the shield flash and the HUD line on a hit; the chain and the capsule on a whole flight downed; each of the four capsules taken and named; the level's eight parts in order up to the end card; the three thumbs' numbers against TB13.
3. The messy cases in the middle of a battle: pause and resume with bolts in the air (nothing moves while paused, nothing jumps after); restart twenty times from the middle of the heavy's attack (nothing left over: count enemies, bolts, marks, banners; the first second after a restart has no enemy bolt in the picture); the ship lost to enemy fire and FLY AGAIN at once; two fingers, a lost touch and a size change while under fire; the page hidden for five seconds and shown; the game held to 30 and to 20 frames a second through the whole level (it must still be finishable by the casual thumb, and no bolt may arrive in under 1.5 s).
4. Random play, `top_messy_fuzz.mjs`: at least 12 sessions of 400 random actions with the enemies on, and 12 with them off. After every action: no page error; no NaN in the ship's place; the ship in its box and on the picture; no overlap with rock; with a still finger the ship never moves more than 12 px in a frame; the counts of enemies and bolts stay bounded; the game can always be brought back to play by the buttons on the screen. On a failure print the seed and the last ten actions.

### How to judge a failing line

A failing line is a fault in the page or a fault in the check. Before it is reported, a small probe that shows the numbers decides which. Say which and why. Do not soften a page fault and do not report a check fault as a page fault. Make sure each check can fail: ask once for an impossible number and see FAIL.

### The machine

Two cores, no graphics chip: Chrome draws in software and is slow. One browser run at a time; the Opus helper runs no browser. A run that hangs is stopped with `kill -9` (plain `pkill` does not stop it), then `pkill -9 -f puppeteer_dev_chrome_profile`. Long runs are started in the background with their output in a log file and looked at when they should be done, not watched in a loop of short waits. Never name a test global after a page global (`window.__rec` is the page's flight recorder).

## How to run the work

- You lead: start the two helpers at the same time, look at every failing line's probe and every Opus fault yourself before you write READY, and keep your own steps few.
- Expect about 350,000 helper tokens in all. If the job passes 500,000, stop, write what is done, push, and end.

## The note: `handoff/peregrine-full-check.md`

In the form WORKERS.md gives. Under "Checked": the commit tested; part A's faults in one line each, worst first (the full report is the file beside the note); part B's totals (passed, failed, skipped) for each file, the table's three lines, and each failing line with its rule id, its numbers and whether it is a page fault or a check fault. Under "For the lead": the exact command line for each test file with the environment it takes. Under "Not checked": what could not be tested on this machine (no graphics chip, no real phone, no sound). READY means both parts ran to the end and every failing line was judged; it does not mean nothing was found.
