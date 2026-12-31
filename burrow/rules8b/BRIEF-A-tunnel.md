# Brief A (Sonnet builder): the fuzz check's bookkeeping, and the Tunnel on a stair

You build three changes to the rules of the game Critter Escape, one after the other. After change 1 you save a copy and go on;
after change 2 you stop and report, so that I can look at both and commit them; then I send you on to change 3. I (the lead of this job) have measured the faults and designed the cures below; you
build them, prove them, and tell me where the design is wrong (with the case that shows it) instead of quietly working round it.

## Where and what
- Work in `/home/claude/work/critter/`. You may edit ONLY `engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs`.
  Not the page (`index.html`, `engine/view.js`), not `levels/`, `tools/`, `TAPS.md`, nor any other file.
- Untouched copy of the whole game as it was: `/home/claude/work/out/rules8/game_before/` (never edit it; run "before" there).
- Your own scripts and notes: `/home/claude/work/out/rules8/A/` (make it). Keep `A/PROGRESS.md` there: done, in hand, next,
  updated after every step (if you are cut off, another helper goes on from it).
- Do not touch `/home/claude/studio` (the git clone: I commit), `/home/claude/work/out/rules8/brink/` (another builder's
  folder) or the sweeps that are running. No network, no git, no publishing, no connectors, no memory, no messages to anyone,
  no other helpers. Two cores, shared: one heavy run of yours at a time, started with `setsid nohup ... &` when it takes
  more than a minute or two, looked at no more often than every 5 minutes.
- Read first, in this order: `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`, "## Step 1" (how a rules pass is done
  here) and "## Step 1b" (this job, in the lead's words; what differs is in this file); `/home/claude/work/critter/TAPS.md`,
  R1 to R6 only; `engine/rules.js` whole; `tests/fuzz_rules.mjs` whole; `tests/rules_fair.mjs` lines 418 to 850 and 1070 to
  the end (the helpers `empty`, `put`, `box`, `laid`, `stamp`, `twigs`, `span`, `fx`, `until`, `run`, `follow`, `along`).
- Style: the file's own. Short functions, a comment that says WHY in plain words with the rule's number, British spelling,
  no version numbers in code. No new exports unless a test needs one.

## The evidence (all reproduced by me today)
- `/home/claude/work/out/rules8/my/diag1.mjs [critter folder]`: the checker's stair table on `up-and-over`, every try with its
  numbers (T full tunnel, R refused, S spent on a sliver). Before: T 26, R 161, S 14 of 201.
- `/home/claude/work/out/check3/tunstair2.mjs`: the checker's own form of the same table (drop its second half, "before 2.5").
- `/home/claude/work/out/rules8/my/trace5900532.mjs`: fuzz game 5900532 on the level shape in
  `/home/claude/work/out/rules8/game_shape/` (a copy of the game with that older shape of Level 9): lemming 6's tunnel, spent
  and removing nothing, with a picture of the cells.
- `node tests/fuzz_rules.mjs --level long-way-round --replay 1700358` in `game_before/`: the check's own fault, still there on
  today's level.
What I found:
1. The builder stops when the next piece has no room, so a stair that ends against a wall nearly always stops SHORT of it: a
   crack of 1 to 10 units (28 of 31 stairs in the table), with the ground, water or a pit 12 to 300 units below. `wallAhead()`
   sees a drop there and says "No wall ahead to tunnel." with the wall in front of the lemming's nose.
2. Where the stair does touch the wall the Tunnel is taken, and `tunnel()` ends it after ONE step, because its idea of a floor
   is a single probe ten units under the feet (`!isSolid(state, b.x, b.y + STEP + 1)`): under a stair, 5 units thick, that is
   air. One step takes a sliver 7 wide. The next lemming's tunnel at the same place takes nothing at all (its real step is a
   little shorter than the dry run's in `bite()`): that is game 5900532. `atHand()` has another idea of a floor (anything solid
   within a step). The two must agree.

## Change 1: the fuzz check's bookkeeping (only `tests/fuzz_rules.mjs`)
The `dug` event does not say whose cut it was, and the check charges it to every digger near by ("count it for whoever is
cutting right there"). In game 1700358 lemming 4's tunnel took ground and stair pieces and lemming 8, a few units behind, was
charged with the pieces too. Mend it by knowing whose cut it was:
- The rules emit `dug` from inside `carve()`; for the main cut of a job the very next thing they emit is `digging` or
  `tunnelling` with the lemming (`dig()`, `tunnel()`). So hold each `dug` until the rules name somebody. It is that lemming's
  main cut if its box is exactly the box that lemming has just cut: for `tunnelling`, `b.x` and `fx` are its two ends and
  `b.y` its foot (`j0 = floor(b.y - 21)`, `j1 = floor(b.y - 0.01)`); for `digging`, `b.x` plus and minus half the width (6.5, or
  the shaft's `halfWidth` when `b.baked`) and `j1 = floor(b.y + 1)`. Any other `dug` held is the tidying after a break-through
  (`keep`: ground only) of the lemming named last. Settle what is still held when a step ends.
- Charge ground and stair pieces to that one lemming only. Keep every failure the check can report today; "stair pieces went
  with no job and no ground" stays for a cut that is nobody's.
- Show: game 1700358 fails before and passes after. Then show the check still bites: in scratch copies of the game (under
  `A/broken_*/`), break the rules on purpose at least three ways and see it fail each time with the right words, on a few
  hundred games: (i) `endsAtStair()` always answers false (pieces are cut alone); (ii) `giveTunnel()` takes a tunnel with
  nothing in front of it; (iii) a spent tunnel that removes nothing while
  another lemming digs close beside it (make every tenth tunnel end at its first step without carving): the neighbour's ground
  must not hide it. Say for (iii) how many such games the OLD check let through and how many the new one catches.
- Then 1000 games a level on `long-way-round`, `level1` and `home-before-dark` with seeds 17 and 41: 0 failed, or tell me.
Save the three files as they are into `A/after_change1/` and go on to change 2.

## Change 2: a stair, or a thin floor, is a floor to a tunneller (thing 2 of Step 1b, and the slivers of thing 1)
- One idea of a floor for a Tunnel, used by `tunnel()` and by its dry run `bite()`: anything solid, ground or stair piece, in the
  rows from under the feet down to where the old probe looked (`y` to `y + STEP + 1`). A Slant keeps its old probe (R4 rests on
  it). Put it in one small function so the two cannot part again.
- I have measured the side effect on tunnels with no stair about (`my/slab.mjs`): about 40 of 4,300 made-up places, all on
  small ledges no walker reaches; there a tunnel over a floor thinner than ten now goes on instead of stopping after one step.
  That is right (R3: a tunnel is never wasted).
- Checks in `tests/rules_fair.mjs`, both directions, that fail on the rules as they are and pass after: a stair that
  touches a snow wall (lay it, find its last column, put the wall on the next): the Tunnel given at the top goes right through
  the wall, is spent once, the stair stays whole, and one who follows walks up and through; the second tunneller of game
  5900532 as a made level (the first 7 columns of the wall already gone at its height, frame times 1/60, 1/30 and a few odd
  ones, places a few hundredths apart): never spent with nothing removed, and it goes through; a wall on a floor 1, 3, 6
  and 9 thick over a cave: it goes through. Also a tunnel that comes out of its wall on to a stair ends there as today.
- In `tests/fuzz_rules.mjs`, a new thing to fail on, stated so that it is sound: a Tunnel that ended (no `digStopped`, not
  handed back, not ended at stair pieces alone) with a floor under it and ground it could have cut (not ice or stone) at chest
  height within its arm's reach (8 units) stopped short of its work. Judge it at the place of its last `tunnelling`. If you
  cannot make it sound, say why with the case.
- `node tests/rules_fair.mjs`: the 480 of today still pass, unchanged, plus yours. Never edit or delete an existing check:
  if one fails, stop and tell me which and why.
- `my/fast.sh /home/claude/work/critter /home/claude/work/out/rules8/run/A2`: sims and the demos' stair hashes must be equal to
  `run/before/` (`diff`). `my/diag1.mjs /home/claude/work/critter`: now S 0 (R still 161). Replay 5900532 on a copy of
  `game_shape/` with your three files in it: passes. Fuzz, 1000 games: `level1`, `long-way-round`, `home-before-dark` on
  seeds 43 and 47: 0 failed.
Save the three files into `A/after_change2/`, then REPORT on changes 1 and 2 and STOP.

## Change 3 (only when I send you on): the Tunnel at the wall a stair leads to (the rest of thing 1 of Step 1b)
What should happen, for each place on a stair (this is the rule; it will go into TAPS):
"On a stair a Tunnel is for the wall the stair leads to. Wherever on the stair it is given, or on the way to it, the lemming
walks on as any walker would to the place where the wall stands in its way, and starts there, at that height: the stair stays
whole. A stair that ends against a wall mostly stops a little short of it (the builder had no room for another piece). That crack
is not a drop to a tunneller: from the end of the stair it lays one more twig across it, no longer than a stair piece, and
goes into the wall; those behind can follow. Ice or stone there: refused, kept (R1). No wall within a tunnel's reach of the
stair's end, or no floor to go on to at that height: 'No wall ahead to tunnel.', kept. It is never spent on a sliver."
How I would build it (names are suggestions):
- `wallAhead()`: where `stride()` says `undefined` (a drop) or `THROUGH`, and the walker stands on a stair piece there
  (`isStair(state, x, y + 0.5)`): that place is the answer if a wall stands close ahead at this height, else null as today. Close
  ahead means ground at chest height (`y - STEP - 1.5`, the measure `atHand()` and `wallClose()` use): for a drop within
  `TUNNEL_REACH`, for `THROUGH` within `wallClose()`'s 8 (a low roof alone is not a wall).
- The crack: going on from that place, column by column at the same height: stair pieces, then columns with no floor at all
  (nothing solid from `y` down to a step, `y + STEP`), then the first column with GROUND as a floor there. The empty columns
  are the crack. No empty column: the stair touches. More than `STAIR.len` (14) of them, or no ground floor found: not a wall
  a tunnel can go into from here (a wall that hangs in the air has no floor), so no place. The same test must hold where the
  walker is turned (`stride()` null) on a stair: a wall that hangs over the end of a stair would give a sliver and a fall.
- The dry run at that place must count the crack as floor (say, a last argument of `bite()`: the column up to which the floor is
  promised). It must say 'cut', or the job is refused with the reason (`hard` as today).
- When the tunnel starts there (`giveTunnel()` when it stands there already, `begin()` when it walks there first; one function
  for both), lay the twig: `addStep(state, x0, b.y, len, STAIR.th, false, 0)`, overlapping the last piece by 4 as pieces do
  (length 4 plus the crack), its columns ending exactly at the last empty one, so that no cell of the wall is marked as wood (wood
  over ice can be cut: see `carve()`). `addStep()` tells the page (`step`), which draws a twig: no page change. `stepPlaced`
  is not emitted (it is the builder's sound). Lay it only when the tunnel really starts.
- `giveTunnel()` for a lemming standing on a stair: first the place it walks to, as above; only if there is none, the old "start
  right here" (`here === 'cut' && atHand()`), so nothing taken today is refused; then the refusals as today. For a lemming on
  the ground nothing changes, except that a stair on its way that ends against a wall now leads to that wall.
- A lemming already on its way to a wall on the ground (R3), with a stair laid across its way since, goes on as today.
Think these through and tell me what you find: walking down a stair toward a wall behind its foot; a stair low over the ground
(within a step: today's 26 right ones); a wall whose face leans, forward or back, or is ragged; a crack over water, over a
deadly pit; a guard or a builder between; a second stair crossing; the level's sides; a glider; two tunnellers for the same wall,
the second arriving when it is bored (given back) and the count of twigs laid; First Snow's `leftEdgeSolidFromY`.
Checks in `tests/rules_fair.mjs`, both directions, failing before and passing after (say how many of yours fail on
`game_before/engine/rules.js`; there must be some for every point): cracks of 0 to 14 units, the Tunnel given every few units
from before the stair's foot to its end: always taken, spent once, right through the wall, the stair whole, never a cell of the
stair or the wall's ice lost, and three who follow come through alive on the far side; a crack of 15 to 23: refused and kept;
over water and over a deadly pit: the same as over ground and nobody lost; ice at that height: refused as hard and kept all
along the stair; a hanging wall: refused and kept; a leaning and an overhanging face; no wall at all: refused and kept;
the whole 201 of the checker's table on `up-and-over`: every one a full tunnel; and a few real places on First Snow,
Level 9 and Level 10 from `my/diag2.mjs`.
In the fuzz: whatever new thing you can state soundly (for example: a twig is laid only by a Tunnel that then takes ground).
Then as in change 2: `rules_fair`, `fast.sh` into `run/A3` (equal to before), `diag1` (T 201), `my/diag2.mjs` against the new rules
(it imports the live rules: run it as it is and say what is left refused with a wall within 24 and why, class by class), fuzz
1000 games on ALL ten levels on seeds 43 and 47: 0 failed. Every failure is replayed with `--replay` and judged: a real fault is
mended at the root with a check; the check's own fault is proved to be one, with the numbers.
Save the three files into `A/after_change3/`, then REPORT and STOP.

## Each report
What changed (function names, one line each); the checks added, and how many of them fail on the rules before; every number
asked for above; what you chose where I was silent, and why; what is not done or not run. Never claim a run you did not make.
