# Brief for the measuring helper (Sonnet): Level 18, "Both Sides"

You measure one new level of the phone game Critter Escape and say what is fair in it and what is not. You do not design: the
worker chat (who briefs you) decides any change of shape. You work alone: no questions, one report at the end.

## The level
Live files: `/home/claude/work/critter/levels/both-sides/` (`demo.js` is the solution; `blueprint.json` comes from
`/home/claude/work/out/level18/gen18.py`, whose comments name every part of the shape). Look at `sketch.png` once. Your folder is
`/home/claude/work/out/level18/`. Ready there: `lib.mjs` (play(acts) runs a game with your taps), `p1.mjs`, `pace.mjs`, `first.mjs`
(three finished probes: read them for the way taps are written), `save.sh "message"` (commits and pushes your work; run it after
every finished part, with COAUTHOR="Claude Sonnet 5.6" in front). Rules: `/home/claude/work/critter/engine/rules.js` (final, never
edit it). Never edit anything under `/home/claude/work/critter/` at all.

A band of ten comes out at x 240 on a shelf (y 330) and walks right. Left end of the shelf x 157: a drop of 177 (over 175 kills)
on to the floor of a wide crevasse (x 30 to 157, y 507). Right end x 422: a drop of 205 down a narrow shaft to a ledge (y 535).
Beside the crevasse's floor a pit (x 157 to 225, floor y 615) ends at an ice wall with a plug of snow at its foot (x 225 to 255,
y 577 to 607); behind it the hall (floor y 607) with the door (x 425) under the ledge. From the pit the plug stands on an ice kerb 8
high, so a Tunnel is refused there; from the hall it is cut. Tray: Guard 2, Glide 2, Tunnel 1, Build 1, and every one is needed.
THE IDEA: one scout glides down each side. The left one builds a stair under the left edge (any stair piece under it makes the fall
174 or less); the right one drops from the ledge into the hall, facing away from the door, and tunnels the plug. Two Guards hold the
band on top meanwhile; then the left Guard is sent walking (double tap), the band drops on to the stair, walks through the pit and the
tunnel to the door; the right Guard is sent walking last. Ten home.

## What FAIR means
Read in `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md` the paragraph that begins "The judge is" (section "## Step 2", near
line 57) and the points a to e in "## Step 2b" (near line 250). For this level: "An adult has to think"; the first idea may fail, but
plainly: the band stuck or turned back, not killed by surprise. A level begun again with nobody lost is an acceptable end of a wrong
idea. What is NOT acceptable: a tap a few units beside a sensible place that loses lemmings or the level.

## Do, in this order (push after each part)
1. THE SWEEP: `cd /home/claude/work/critter && node tests/sweep.mjs --level both-sides --all --spare --json <your folder>/sweep.json
   > <your folder>/sweep.txt` (detached: `setsid nohup ... &`; look no more often than every 5 minutes). Then a table: job by job, rows
   by outcome. For every stuck or lost row: which lemming got the job, where, what then happened (replay a few of each kind with
   lib.mjs), and one of: PLAIN (say why), A WAY BACK (say which taps), or NOT FAIR. Note: the sweep always gives a job to the FIRST
   walker that reaches a place. So for guard1 that is the first scout itself: judge those rows with `first.mjs` (a Guard set first is
   answered by sending the left guard down the right side at the end), and measure the sensible Guard in part 2.
2. POINTS a TO e, `ae18.mjs`, numbers for each, at 30 frames a second and the counts again at 60:
   a. cells: each drop is open from lip to floor, its lip in view; the heights; every wall a lemming can walk up to, except the plug
      from the hall side, is ice at the tunneller's height (y-21 to y-1) at its very first column.
   b. no taps: seconds from the first lemming out to the first death; and the latest moment the first Glide still saves the first one.
   c. the four taps on top. RIGHT GUARD given to the 1st, 2nd, 3rd lemming behind the first scout, at every 4 units from x 244 to 421:
      how many get home, everything else done as in the demo. LEFT SIDE, for a right guard at x 262, 300, 340, 380, 400, 412: the
      second Glide on the 1st, 2nd or 3rd one coming back, at every 4 units of its way back; the left Guard on the next one behind the
      scout, and on the one after that, at every 4 units: home counts. Say from where on the left Guard is safe (some of the band are
      still on its left before that and are turned towards the left edge: how many die then?), and how many seconds a player has.
   d. wrong order: a Guard first (`first.mjs` has it: add the windows in seconds); both Guards standing before the second scout has
      gone; the left Guard sent walking before the stair stands; the right Guard sent walking too soon. For each: how many are lost, is
      there a way back, and is the danger plain?
   e. no other way to lose anybody: one extra or moved Build, Tunnel or Glide on every walker at every 3rd frame of the demo's game,
      with the rest of the demo carried on. Any lost lemming that is not walking over an unguarded edge is a fault: show its replay.
   Also: the longest fall survived; the Build window (p1.mjs) at 20, 30, 50 and 60 frames a second (FPS=.. in front); the Tunnel given
   at every unit of the hall, both ways; what happens to a right scout that is given nothing (does it go home?), and the seconds the
   player has for each of the jobs.
3. SOLVER: `node tests/solve.mjs both-sides report --sims 8000` (it never sends a guard walking, so here it can find no win: say so).
   Then your own search, `skip.mjs`, which can release guards: random and then improved plans (keep the best, change one tap), taps at
   random places, lemmings and times, biased towards places where a walker is. Run it for the full tray and for each tray with one job
   less (Guard 1; Glide 1; Tunnel 0; Build 0) by changing `level.jobs` in memory: at least 60,000 games each, two processes at most.
   With one job less there must be no game with 8 or more home. For every win with the full tray, check by its log that a Glide went
   down each side, that the stair was built on the crevasse's floor and that the plug was cut from the hall: any win that differs is a
   way round the idea: give its taps.
4. FUZZ: `node tests/fuzz_rules.mjs --level both-sides --games 1000 --seed 13`, then 59, 17, 71: 0 failed expected; replay and explain
   any failure.

Two cores: at most two long runs at once, detached, logs in your folder (`*.log` is not pushed; tables as .txt are). Keep
`PROGRESS.md` current (add your parts under "Done"). Never publish anything, no browser, no web, no messages to anyone, never push to
another branch. Past about 130,000 tokens stop starting new things and report what stands.

## Report (your final message; under 700 words, numbers first)
Sweep: rows by outcome per job, and the kinds of stuck/lost rows with your verdicts. a to e: the numbers. The searches: games run, wins,
any win that goes round the idea. Fuzz. Then: anything you judge NOT FAIR, with the smallest change of shape you can see for it (name
the parameter of gen18.py), and what you did not run.
