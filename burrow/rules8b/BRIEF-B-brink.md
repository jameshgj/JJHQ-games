# Brief B (Sonnet builder): a stair begun at the brink joins the ground its builder stands on

You build ONE change to the rules of the game Critter Escape, prove it, and report once at the end. I (the lead of this job)
have measured the fault and designed the cure below; tell me where the design is wrong (with the case that shows it) instead
of quietly working round it.

## Where and what
- Work in your own copy of the game: `/home/claude/work/out/rules8/brink/critter/` (make it:
  `mkdir -p /home/claude/work/out/rules8/brink && cp -r /home/claude/work/out/rules8/game_before /home/claude/work/out/rules8/brink/critter`).
  You may edit ONLY `engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs` in it. Another builder is changing the
  Tunnel in the same three files in another folder at the same time, and I join the two afterwards: keep your edits small and
  local, touch no line you do not need, put your checks in `rules_fair.mjs` right BEFORE the line
  `// ------------------------------------------------------------------ 2.5, R3: a stair across the way does not take a pending job`,
  and leave `bite()`, `tunnel()`, `atHand()`, `wallAhead()`, `giveTunnel()`, `begin()` and the fuzz's `dug` bookkeeping alone.
- Untouched copy as it was: `/home/claude/work/out/rules8/game_before/` (never edit it; run "before" there).
- Your scripts and notes: `/home/claude/work/out/rules8/brink/` ; keep `brink/PROGRESS.md` there (done, in hand, next).
- Do not touch `/home/claude/studio` (the git clone: I commit), `/home/claude/work/critter` (the other builder's), or the sweeps
  that are running. No network, no git, no publishing, no connectors, no memory, no messages to anyone, no other helpers. Two
  cores, shared: one heavy run of yours at a time, started with `setsid nohup ... &` when it takes more than a minute or two,
  looked at no more often than every 5 minutes.
- Read first: `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`, "## Step 1" (how a rules pass is done here) and
  "## Step 1c" (this change, in the lead's words); `TAPS.md` R1 and R2; `engine/rules.js` whole; `tests/rules_fair.mjs` lines
  418 to 566 and 949 to 1068 (the helpers and the Build checks); `tests/fuzz_rules.mjs` whole.
- Style: the file's own. Short functions, a comment that says WHY in plain words with the rule's number, British spelling, no
  version numbers in code.

## The fault (reproduced today)
`node /home/claude/work/out/check4/fine.mjs hold-the-line 354.5 357.9 0.1` : ten home up to x 355.9, from 356.0 only 1 home.
`node /home/claude/work/out/check4/fine.mjs long-way-round 236 240.9 0.1` : ten home up to 238.9, from 239.0 only 1 home.
(The script never ends if its last x is past the place where the walker drowns: 357.9 and 240.9 are the last it can stand.)
`my/brink.mjs` in `/home/claude/work/out/rules8/my/` draws the cells. The first piece starts 3 units ahead of the builder's feet
(`stairStart()`: `sx = b.x + dir * 3`), so begun in the last steps before the edge it leaves one or two empty columns between the
bank and its near end; whoever follows falls through them. The same happens when a second Build is begun at the end of a stair in
mid-air. The edge may be rounded: on Level 7 the last two columns of the bank are one unit lower.

## The cure
- "A stair's foot always joins the ground its builder stands on. Where whoever follows would fall before stepping on to the first
  piece, the piece reaches back to the edge of the ground (or of the stair the builder stands on)."
- How I would build it: in `nextPiece()`, for the first piece of an ordinary stair (`b.q === 0 && !b.baked`), ask how many
  columns it must reach back (0, 1 or 2: from the piece's first column back to the column next to the builder's own). Walk a
  follower on from the builder's place, column by column, with `stride()` on the ground as it is: it gets on to the piece when
  the piece's top is no more than `STEP` above it at the piece's near end. If it gets on, or if there is ground under it all along
  the first piece's length (it walks beneath: that is today's behaviour), nothing changes: 0. If it would fall, or come to
  water, before it gets on, the piece reaches back to the column after the last one from which it can still step up on to it.
- The longer piece is one piece: `build()` passes the longer reach to `addStep()` (near end further back, FAR END THE SAME CELL as
  today: mind the rounding of `x0 + len`), so the page draws one twig. Everything else, the builder's moves and every later piece
  included, stays exactly as it is.
- Room: the columns reached back over need room to stand on the piece like the rest of it (`noHeadroom()`); if there is none the
  Build is refused and kept ("No room to build here."), because it could not be stepped on to. `roomToBuild()` is a dry run of
  `nextPiece()`, so it follows.
- A Build begun with ground under its whole first piece must lay exactly the pieces it lays today: when the reach back is 0 the call
  to `addStep()` must be the same as today, to the last bit.
- The stair the picture knows (`baked`, First Snow's pool) is not touched.

## Proofs
1. Checks in `tests/rules_fair.mjs` (say how many, and how many of them fail on `game_before/engine/rules.js`): both directions;
   a bank with a sharp edge and a rounded one, over water and over a pit; a Build at every tenth of a unit in the last 6 units
   before the edge: no empty column between the bank and the stair; three who follow walk on and nobody is lost; begun 3 units or
   more back: the first piece is exactly the cells it is today (write out which); a second Build at the very end of a
   stair over water: joined; a low roof over the brink; a steep slope, up and down, where the follower does not fall:
   unchanged. The 480 checks of today must still pass, unchanged: never edit or delete one; if one fails, tell me which and why.
2. For every place on every level (all ten, both directions, every half unit of every floor a lemming can stand on:
   `my/diag2.mjs` shows how to list the floors), lay a Build with the old rules and with the new: where the reach back is 0
   the stair cells are the same cell for cell; list how many places differ, and prove that at each of them the old stair left a
   hole somebody falls through and the new one does not. No stair cell may lie where ground is (`stair` set only on open cells).
3. `my/fast.sh <your critter folder> /home/claude/work/out/rules8/run/B`: compare with `run/before/` (`diff`): sims and the demos'
   stair hashes equal.
4. The checker's `fine.mjs` on Levels 7 and 9 with your rules (copy `/home/claude/work/out/check4/` to `brink/check4/` and change
   ROOT in its `lib.mjs`): every tenth from the start of the good window (Level 7: x 282.2; Level 9: find it) to the brink gives ten
   home. Say the old and the new last good x. Also at every hundredth in the last 3 units.
5. In `tests/fuzz_rules.mjs` a new thing to fail on, stated so that it is sound: when a builder has laid its first piece, whoever
   follows from the place it stood on does not fall before the stair (write the test's own follower, do not call the rules'
   helper). Show it fails on the old rules (which level, how many games of 1000) and passes on the new.
6. Fuzz, 1000 games: `level1`, `up-and-over`, `hold-the-line`, `long-way-round`, `home-before-dark` on seeds 53 and 61: 0 failed.
   Every failure is replayed (`--replay`) and judged: a real fault is mended at the root with a check; the check's own fault is
   proved to be one, with the numbers. (On `long-way-round` a failure "stair pieces went and no ground with them or after" may be
   the check's old fault, which the other builder is mending: say so, with the seed.)

## The report
What changed (function names, one line each); the checks added and how many fail before; every number asked for above; what you chose
where I was silent, and why; what is not done or not run. Never claim a run you did not make. Leave the three files as they are in
your copy: I take them from there. Write DONE at the end of `brink/PROGRESS.md`.
