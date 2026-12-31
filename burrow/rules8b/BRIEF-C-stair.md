# Brief C (Sonnet builder): the Tunnel at the wall a stair leads to

You build ONE change to the rules of the browser game Critter Escape, prove it, and report once at the end. I (the lead of this job)
have measured the fault and designed the cure below. Tell me where the design is wrong (with the case that shows it) instead of
quietly working round it. Aim to report within about an hour and a half of clock time (`date` now and then); if something long is
still running then, report what is done and what is not.

## Where and what
- Work in your own copy of the game: `/home/claude/work/out/rules8/stair/critter/` (made for you; it already holds the three changes
  finished before yours: the fuzz check's bookkeeping, the tunnel's floor on a stair, the stair begun at the brink). You may edit
  ONLY `engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs` in it. Another builder is changing the same three files
  elsewhere at the same time (a job that took no ground is given back: `dig()`, `tunnel()`'s endings, `endsAtStair()`,
  `stopDigging()`, and the fuzz's charging of cuts), and I join the two: keep your edits local, touch no line you do not need, leave
  those functions and that part of the fuzz alone, and put your checks in `rules_fair.mjs` as one block at the very end (before
  the last two lines that print the count and exit).
- The three files as you got them: `/home/claude/work/out/rules8/joined3/` ("before" for your change; make a copy of the game with
  them if you need to run them). The whole game as it was before any of today's changes: `/home/claude/work/out/rules8/game_before/`.
  Never edit either.
- Your scripts and notes: `/home/claude/work/out/rules8/stair/`; keep `stair/PROGRESS.md` (done, in hand, next).
- Do not touch `/home/claude/studio` (the git clone: I commit), `/home/claude/work/critter` (the other builder's). No network, no git,
  no publishing, no connectors, no memory, no messages to anyone, no other helpers, nothing deleted outside your folder. Two cores,
  shared: one heavy run of yours at a time; what takes more than two minutes is started with `setsid nohup ... &` and looked at no
  more often than every 5 minutes.
- Scripts that import the game through a fixed path: `/home/claude/work/out/check3/lib.mjs` and `check4/lib.mjs` have
  `ROOT='/home/claude/work/critter'`. Copy what you use into `stair/` and change ROOT to your copy.
- Read first: `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`, "## Step 1b", thing 1 only (this change in the lead's words);
  `/home/claude/work/critter/TAPS.md`, R1 to R3; `engine/rules.js` whole; `tests/rules_fair.mjs`: the helpers (`made`, `empty`, `put`,
  `box`, `laid`, `stamp`, `twigs`, `span`, `fx`, `along`, `follow`) and every block whose title names R3 or R1, and the last block
  (`stairToWall`, `wallColumn`, `leftIn`: use them); `tests/fuzz_rules.mjs`, its head and the parts you add to.
- Style: the file's own. Short functions, a comment that says WHY in plain words with the rule's number, British spelling, no
  version numbers in code. No new exports.

## The fault (measured today)
`node /home/claude/work/out/rules8/my/diag1.mjs <critter folder>`: the checker's table on `up-and-over`: a stair is built against the left
wall from 24 places and a Tunnel given at 201 moments near its top. With your starting files: 40 full tunnels, 161 refused with "No wall
ahead to tunnel." though the wall stands in front of the lemming's nose. Each line shows why: the builder stops when the next piece has no
room, so the stair stops SHORT of the wall by a crack of 1 to 10 empty columns ("crack N"), and `wallAhead()` sees a drop there.
`my/diag2.mjs` (copy it, change its import) surveys every stair one can build on First Snow, Level 9 and Level 10 and sorts what a Tunnel at
the top does: hundreds refused for the same crack, some over water or a deadly drop.

## The rule (it will go into TAPS; build exactly this)
"On a stair a Tunnel is for the wall the stair leads to. Wherever on the stair it is given, or on the way to it, the lemming walks on as
any walker would to the place where the wall stands in its way, and starts there, at that height: the stair stays whole. A stair that ends
against a wall mostly stops a little short of it (the builder had no room for another piece). That crack is not a drop to a tunneller: from
the end of the stair it lays one more twig across it, no longer than a stair piece, and goes into the wall; those behind can follow. Ice
or stone there: refused, kept (R1). No wall within a tunnel's reach of the stair's end, or no floor to go on to at that height: 'No wall ahead
to tunnel.', kept. It is never spent on a sliver."

## How I would build it (names are suggestions; say what you changed)
1. `crackAhead(state, x, y, dir)`: for a place on a stair (`isStair(state, x, y + 0.5)`). Go on from that column at the same height. A
   column has a GROUND floor when ground lies in its rows `y` to `y + STEP`; it has a stair floor when only stair pieces do; else
   it is empty. Skip the stair floors; count the empty columns; stop at the first GROUND floor. Answer: the empty columns (none when the
   stair touches the wall or runs out on ground) and that first ground column; or null when more than `STAIR.len` (14) columns are
   empty, or none has a ground floor within that: then a tunnel has nothing to go on over there (a wall that hangs in the air).
2. `wallAhead(state, b)` today answers where `stride()` says null, and null for a drop or for `THROUGH`. New: when the walker stands on a stair
   piece at (x, y):
   - `null` (turned): the place, but only if `crackAhead()` is not null there (else a wall that hangs over the stair's end: a sliver and a fall);
   - `undefined` (the end of the stair): the place, if ground stands at chest height (`y - STEP - 1.5`, as `atHand()` and `wallClose()`
     measure it) within `TUNNEL_REACH` ahead of it at this height, and `crackAhead()` is not null; else null as today;
   - `THROUGH` (it would go down through the stair): the same, but the wall within `wallClose()`'s 8 (a low roof alone is no wall).
   Off a stair nothing changes.
3. The dry run there. `bite()` gets one more argument: the column up to which the floor is promised (the first ground column of
   `crackAhead()`), so that it does not end at the crack. One small function asks for "what would a tunnel begun here take first": plain
   `bite()` off a stair; on a stair 'none' when `crackAhead()` is null, else `bite()` with the promise. Use it in `giveTunnel()` for the
   place, and in `begin()`.
4. Starting. One function starts every Tunnel (from `giveTunnel()` when it stands at the place already, from `begin()` when it walked
   there). On a stair with a crack it first lays the twig: `addStep(state, x0, b.y, len, STAIR.th, false, 0)` whose columns run from 4
   before the crack (pieces overlap by 4) to exactly the last empty column. No cell of the wall may be touched: `addStep()` marks ground
   it covers as wood, and wood over ice can be cut (see `carve()`). `addStep()` emits `step`, so the page draws a twig: no page change.
   `stepPlaced` is the builder's own: not emitted. The lemming then tunnels on from the end of the stair, over the twig, into the wall
   (its box reaches 7 ahead; `open && t > 1` leaves it time for 24 units).
5. `giveTunnel()`. For a lemming NOT on a stair: exactly as today, except that a stair on its way now leads to its wall (point 2). For one on a
   stair: first the place it walks to; if that can be cut, take it (walk, or start when it is there already). Only if there is no such place, the old
   "start right here" (`here` is 'cut' and `atHand()`), again only when `crackAhead()` from here is not null. Then the refusals: 'hard' if
   either look found ice or stone; the level's edge as today; else 'noWall'.
   The words: on a stair keep "There is nothing there to dig." only where its very first bite (7.18 units ahead, the 21 rows over its
   feet) holds stair pieces and no ground (R1's sentence, and two of the 480 checks look for it); everywhere else on a stair R3's "No wall
   ahead to tunnel."
6. A lemming already on its way to a wall on the ground (R3), with a stair laid across its way since, goes on as today, and so does one that such a
   stair has carried up to the very wall: it tunnels there (`begin()`, `wallClose()`), now with its floor.

## Think these through, try each, and say what you found
Walking DOWN a stair toward a wall behind its foot; a stair low over the ground (within a step: it should walk to the wall and start there, the
stair whole); a face that leans forward or back, or is ragged; a face that overhangs the crack; a crack over water, over a deadly pit; a
guard or a builder between; a second stair crossing the first, or a second stair begun at the end of the first; the level's sides, and First
Snow's `leftEdgeSolidFromY`; a glider; two tunnellers for the same wall, the second arriving when it is bored (its Tunnel comes back, no
second twig); a wall that is gone when the walker arrives (given back, no twig laid); a stair that leads OVER a low wall.

## Checks in `tests/rules_fair.mjs` (both directions; there must be some for every line here that fail on `joined3/rules.js`; say how many)
- cracks of 0 to 14 empty columns, the Tunnel given every few units from 30 before the stair's foot to its end: always taken, spent once, right
  through a wall 30 thick, the stair whole (no stair cell gone), no cell of the wall marked as wood outside the tunnel, and three who
  follow come out alive on the far side;
- a crack of 15 to 23: refused, kept, nothing changed;
- a crack over water and over a pit too deep to survive: as over ground, nobody lost;
- ice at that height: refused as hard and kept, all along the stair, also with ice right behind 7 units of snow (taken: it digs the snow and
  says why it stops, R6);
- a hanging wall (nothing under it at the lemming's feet): refused, kept; an overhanging face, a face leaning back, a ragged one: taken,
  right through, followers alive;
- no wall at all: refused, kept, all along the stair;
- the pending tunneller of R3 carried up to the very wall by a stair laid since: right through (today it stops after a step);
- the checker's 201 tries on `up-and-over`: every one a full tunnel (over 1000 cells);
- a dozen real places from your copy of `diag2.mjs` on First Snow, Level 9 and Level 10, the deadly ones among them.
All checks there today (554) pass unchanged: never edit or delete one; if one fails, stop and tell me which and why.

## In `tests/fuzz_rules.mjs`
Whatever new thing you can state so that it is sound. For example: a twig laid by a Tunnel (a `step` with no builder) is followed by
that Tunnel taking ground, or its Tunnel is given back; no Tunnel is refused with "No wall ahead to tunnel." to a walker on a stair when the
test's own follower (write your own, do not call the rules' helpers) finds a snow wall across a crack of 14 or less at the end of that stair.
Show that it fails on `joined3/rules.js` and passes on yours.

## Numbers I want
- `rules_fair` whole; how many of yours fail on `joined3/rules.js`.
- `my/fast.sh <your critter> /home/claude/work/out/rules8/stair/run`: sims and demo stair hashes equal to `/home/claude/work/out/rules8/run/before/` (diff).
- `my/diag1.mjs <your critter>`: T 201, R 0, S 0.
- your copy of `diag2.mjs` on the three levels, before and after: what is still refused with a wall within 24, class by class, and why each class is
  right; any SLIVER left, and why.
- random: 3,000 Tunnels given to walkers on stairs of First Snow, Level 9 and Level 10 (build at a random place and direction, follow anyone who
  walks the stair, give at a random moment): how many taken, full, refused by reason; any that ends with the wall still in front of it.
- fuzz, 1000 games on each of the ten levels, seed 71, and `level1`, `long-way-round`, `home-before-dark` also on 73. Known and NOT yours: about
  1.5 games in 100 fail with "a spent Dig, Tunnel or Slant removed no ground" or "stair pieces went ..." because two lemmings work on the
  same ground (the other builder is mending that). Judge each failure of those kinds by replaying it with `joined3/`: if it fails there too,
  it is that; if not, it is yours. Any other kind is yours: replay (`--replay`), judge, mend at the root with a check, or prove it is
  the check's own fault, with the numbers.

## The report
What changed (function names, one line each); the checks added and how many fail before; every number asked for above; what you chose where
I was silent, and why; what is not done or not run. Never claim a run you did not make. Leave the three files as they are in your copy: I take
them from there. Write DONE at the end of `stair/PROGRESS.md`.
