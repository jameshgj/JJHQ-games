# Brief for the independent checker (Opus): is Level 10 fair, and is the Guard truly needed?

Written by the worker chat "Critter Escape: Level 10" (the manager of this one job), 31 Dec 2026. You are a helper in
that chat. You did NOT build this level; another helper did, and its work is checked by you before anyone is told the
level is ready. Nobody is watching: ask nothing, send no interim messages, decide where something is unclear and write
down what you decided and why. One report at the end. Your job is to find what is wrong, not to confirm what is right:
a claim you could not break is "not broken by these tries", never "proved".

## The game and the level
Critter Escape is a game in the manner of Lemmings that its owner plays with his children on a phone. Ten lemmings come
out of a burrow one after another and walk; the player gives single lemmings jobs (Guard, Build, Dig, Tunnel); eight of
ten home passes a level. Level 10, "Home Before Dark" (`home-before-dark`), is the last and hardest of the first ten.
Its idea, from the mock-up the owner approved (`/home/claude/studio/burrow/mocks/49_levels_9_and_10.jpg`, lower half):
the band walks right to a pool; the first one BUILDS a stair over the water; a builder turns the others back, and they
walk left into a long DEADLY shaft unless a GUARD is set on the first one coming back; then Dig down right of the ice,
Tunnel through a wall, Dig where there is no ice, Dig once more to the door hall, and send the guard home last.
Jobs: Guard 2, Build 2, Dig 4, Tunnel 2 (one spare of each). A builder helper has just reshaped the level so that the
shaft is deadly again and the level is fair by the standard below.

## Where things are
- The game: `/home/claude/work/critter/`. The rules are ONE file with no browser in it: `engine/rules.js`
  (`createGame(level, cells)`, `step(state, dt)`, `give(state, lemming, job)`, `release(state, guard)`, `finish`;
  `state.lems[]` with `id, x, y, dir, state, alive`; `state.home`, `state.lost`, `state.over`, `state.hopeless`,
  `state.stuck`, `state.guardsOnly`, `state.counts`, `state.refusal`; `state.emit = (type, data) => ...` reports
  `'lost' {x, y, how}`, `'spawn'` and more: see the list at the top of the file. Constants there: WALK 24 units a
  second, FATAL 175 (a fall that kills), STAIR 12 pieces of run 10 and rise 3, 0.85 s a piece). `tests/sim.mjs`
  (52 lines) shows how a level is loaded and stepped at 30 frames a second. y grows downward.
- The level: `/home/claude/work/critter/levels/home-before-dark/`: `level.json`, `mask.bin` (the ground, one byte a
  cell, 480 wide by 1040 high: bit 0 solid, bit 1 hard (ice or stone), bit 2 water), `demo.js` (the level's own
  solution as a script), `blueprint.json` (the shapes it was built from), `sketch.png` (a labelled picture).
  The top floor is at y 300; lower floors at 440, 574 and 720; the burrow (where they come out) at x 160; the shaft's
  lip at about x 54 to 56; the pool at x 236 to 276; the door at x 318 on the floor at 720.
- The standard, in the lead's own words: `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`, the section
  "## Step 2b" (points a to e), the section "## Step 2d" (this job), and in "## Step 2" only the paragraph that begins
  "The judge is". Read those three (find them with `grep -n '^## '`), nothing else in that file. The game's spec for
  taps is `/home/claude/work/critter/TAPS.md` (read only what you need: R1 to R5, G6).
- YOUR folder: `/home/claude/work/out/levels6/L10/check/` (make it). Everything you write goes there: your scripts,
  your tables, `PROGRESS.md`, `REPORT.md`. Copy `/home/claude/work/out/levels6/B2/package.json` into it first (it
  makes Node read `.mjs` and the level's `demo.js` as modules without a warning).

## Independence
Write YOUR OWN scripts, straight on `engine/rules.js`. Do not read or run the builder's scripts or tables (everything
else in `/home/claude/work/out/levels6/L10/`, and the folders `B/` and `B2/` beside it), and do not use
`tests/sweep.mjs` or `tests/solve.mjs` as your proof (you may run them at the end to compare, if you have budget).
The builder's claims are listed below so that you know what to attack; they are claims, not facts.
You may not change ANYTHING outside your folder: not the level, the rules, the tests, the tools, the git clone at
`/home/claude/studio`. If you want to try a changed level, copy the level's folder into yours. No network. Do not
start other agents.

## What to check (the standard, and the builder's claim for each)
 a. The danger is plain: an open shaft, deadly, its lip in view. Claim: the shaft is open air from the top floor
    (y 300) down to y 560 at x 14 to 54, a fall of 260; its inner wall is ice at x 54 to 68 from y 320 to 604; the top
    floor from the lip to the pool is ice. CHECK from `mask.bin` itself: the column is open, a walker that steps off the
    lip dies, there is no gap in the ice lining or the ice floor that a Dig or Tunnel could get through.
 b. With no taps at all nobody is lost in the first 3.5 s after the first lemming comes out. Claim: 3.67 s (water).
 c. The right move has a wide window. With the solution's Build (lemming 0, at x 196 to 208, walking right):
    a Guard given to the FIRST lemming coming back (turned by the builder, walking left) brings 10 home; to the SECOND
    9; to the THIRD 8 (still a pass); to the FOURTH 7 (lost). Claim: each holds wherever that lemming is tapped on its
    walk back from the burrow to the lip: first x 159.6 to 54.7 (t 4.87 to 9.17 s), second x 159.6 to 54.8 (t 7.67 to
    12.20), third x 169.7 to 54.6 (t 9.37 to 13.93), fourth 7 home everywhere. Right of the burrow (x above 160) a
    Guard on one coming back also turns the newcomers into the shaft and saves only 1 to 7: that is counted as point
    d's wrong first Guard. Claim also: the same 10 / 9 / 8 / 7 holds when the Build is given anywhere from x 160 to
    238 (not only at 196); at x 239 to 240 (feet at the water's edge) the Build loses nearly everybody.
    CHECK every frame of each walk back, not samples; and the rest of the solution must still be played to the end
    (dig, tunnel, dig, dig, send the guard walking) for a home count to mean anything.
 d. A wrong first Guard can be answered. A Guard set in front of the band (on lemming 0, anywhere from the burrow to
    the water) turns the others towards the shaft; the SECOND Guard, on the first one coming back near the lip, then
    Build, and sending the first guard walking (in whichever order works), must still save at least 8. Claim: at every
    x from 160 to 240 there is an order that brings 10 home (for a first guard at x 172 or more: Build first, then send
    it walking; at x 171 or less: send it walking first, then Build); the other order saves as few as 6 or 7 at some x
    (226 to 228, 234 to 238). Claim also: a Guard given to the first, second or third one coming back RIGHT of the
    burrow, answered by the second Guard near the lip, saves 9 or 10.
 e. No Dig, Tunnel or Build a few units off its sensible place opens a way into the shaft or the water, and none
    strands the band with no way back. Claim: Dig and Tunnel, given at every place and direction on every floor, lose
    nobody; the only Build that loses is the one with feet at the water (x 239 to 240). Known and admitted, outside
    "a few units off": the SPARE Build wasted on a lemming walking LEFT downstairs can leave the band stuck (floor 440
    at some x between 196 and 227 and x 364 to 444; floor 574 at x 224 to 256), and a spare Dig or Tunnel then still
    gets ten home except at about x 225 on floor 440, where the builder found no way on. Say whether you find the
    same, more, or less, and whether anything a few units off a SENSIBLE tap loses lemmings or strands the band.
 f. NO PASS WITHOUT A GUARD. Claim: no play that never gives a Guard brings 8 or more home. The builder tried: a second
    Build given to the first, second or third one coming back at every x (at most 5 home); the Build given at every x
    with no Guard (at most 4 home); a search of 8000 random plays (718 passed, every one used a Guard). ATTACK THIS
    HARDEST, with your own search: any lemming, any job except Guard, any time; both Builds; Builds given to later
    lemmings; jobs given on the stair; anything that turns, delays or shelters the ones coming back. Also say whether
    anyone can survive the shaft, get out of it, or reach the door some other way.
Also: g. `node tests/sim.mjs home-before-dark` gives 10 home (claim: 103.2 s). h. The longest fall anyone survives on
the solution's way (claim 148, under the 150 at which a hard landing is drawn). i. Whether the level, played to the
standard above, looks winnable to someone who has played Level 9: the seconds a player has for the Build and for the
Guard. Say anything else you notice that the owner or his children would call unfair.

## How to work
- Start with the mask and the rules, then your own harness (load, step at 1/30 s, give jobs by your own conditions,
  count home and lost, record deaths with where and how). Build the checks in the order f, c, d, a, b, e, g, h, i:
  the most important first.
- Keep a `PROGRESS.md` in your folder (done / in hand / next, with numbers) and update it after each point.
- After each point, save: `COAUTHOR="Claude Opus" bash /home/claude/work/out/levels6/L10/save.sh "check: <what>"`
  (it copies the folder into the git clone, commits and pushes the job's branch; use your own model's name in
  COAUTHOR if you know it; if the command fails, note it and go on). Do not use git in any other way.
- Long runs: `setsid nohup <command> > <log> 2>&1 &`, each writing a `.done` file at its end, at most TWO at a time
  (two cores), and wait with one `sleep` of a few minutes inside a single command instead of looking often. Keep what
  you print small: tables to files, print counts and the rows that matter.
- If you have used about three quarters of your working memory before you are done: stop starting new things, write in
  PROGRESS.md and REPORT.md exactly what was checked and what was not, save, and report.
- Never claim a check you did not run. A number in your report names the script that gave it and the file it is in.

## Your report (your last message; the same text in `check/REPORT.md`)
For each of a to i: CONFIRMED, NOT CONFIRMED (with the case that breaks it, exactly: who, which job, where, when, and
what happens, so that it can be played again) or NOT CHECKED (why); your own numbers beside the builder's; how many
plays each search tried and how it chose them. Then: anything you found that is not on the list; your view in two or
three lines on whether the level is fair by the standard and whether the Guard is truly needed; what you did not check.
