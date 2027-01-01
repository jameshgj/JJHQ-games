done: reproduced; traced (lemmings 6 and 3); smallest case on copy and present engine; trial of mend on private copies
in hand: nothing
next: nothing

# Report

## 1. Reproduced
Seed 5900532: "a spent Dig, Tunnel or Slant removed no ground", tunnel given at 313,354, lemming 6, 94.16 s (replay_5900532.txt). The traced run fails identically.

## 2. What happened (trace.txt; lemming 3 in trace_lem3.txt)
Gives to lemming 6 in step 1594 (92.394 s):
- tunnel: TAKEN (counts 2->1). x=312.86 y=354 dir 1, walking, on a stair (6 stair rows 354..359 under it, then hard ice from 360). bite() = 'stair', atHand() = false, wallAhead() = {355.86,345}, bite() there = 'cut'. So it was set walking: aim {x:355.86,y:345,dir:1,baked:false,job:'tunnel'}.
- build: refused 'none'. tunnel (second): refused 'none'. Neither changed anything.
Lemming 3 took the other tunnel in the same step (counts 1->0), aim x=355.74 y=345: same spot.

93.37 s: lemming 3 arrives, begins; its first substep removes 150 ground cells (box i355..362, j324..344), then ends at once. That moves the wall face from about col 355 to col 363.
94.138 s: lemming 6 arrives. begin() (L359): bite() = 'cut', startTunnel.
 one substep of 0.0127 s: endsAtStair() finds nothing in the box (inBox null) -> false, b.bit stays false. carve() of x 355.98..362.98, y 324..344.99 (cols 355..362) removes 0 cells (no 'dug' event). x -> 355.976. End test L839: open=false, isSolid(x, y+10)=false -> ends. L855 -> 'fall', and it lands on the stair in the next substep ('walk' at 94.164).
Removed: 0 ground, 0 stair. counts.tunnel stays 0. Not given back: the only refunds are begin() L369-372 (bite not 'cut') and endsAtStair() L801-803 (stair pieces in the box); the L839-857 exit has none. No say either.

At the give (cols 287..346): # ground, = stair, H hard, ! / L lemming
 338 ..........===============!..................................
 341 ==HHHHH========..........!..................................
 345 HHHHHHHHH................!............................======
 350 HHHHHHHHHHH..............!..................===============.
 353 HHHHHHHHHHH..............L........===============...........
 354 HHHHHHHHHHH.............=========================...........
 357 HHHHHHHHHHH...=========================.....................
 360 HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH
 column under feet (rows 354..383): ======HHHHHHHHHHHHHHHHHHHHHH##
 ahead 30 cols: feet ........===============.......  chest all air  head =========.....................

At the end (cols 330..389; unchanged by this tunnel):
 325 ..................HHHHHH.........###########################
 340 .........................!.......###########################
 344 .........................L.......###########################
 345 ...........===============##################################
 349 .=========================##################################
 352 ================..........##################################
 355 ======....................##################################
 360 HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH
 column under feet (rows 345..374): =====..........HHHHHHHHHHHHHHH
 ahead 30 cols (feet, chest, head alike): 7 air then ground

## 3. Root cause
tunnel() L839 `!isSolid(state, b.x, b.y + STEP + 1)` looks at ONE cell 10 below the feet. A floor thinner than that with air under it reads as "no floor", so the tunnel ends after its first substep though it stands on solid cells.
Why zero rather than a sliver: bite() steps a fixed 0.02 s (L448), advance 0.18, leading edge 355.86+0.18+7 = 363.04 -> col 363 (ground) -> 'cut' (L474, before its own floor test L485). The game's substep was 0.0127 s, advance 0.115, leading edge 362.975 -> col 362, air. L443-444 draws in the trailing edge only, not the leading edge. That mismatch is harmless if the tunnel goes on to the next substep; L839 stops it first.
Smallest example (smallest.mjs): a lemming on a 5-row stair piece (rows 345..349), air under it, floor at row 360, wall face at col 363, feet at x=355.86 (7.14 short), substep 0.0125 s. Tunnel: taken, spent, 0 cells. With substep 0.02: 21 cells then stops. The zero window is a wall face between x+7+9*substep and x+7.18; otherwise it is the sliver.

## 4. Same family as the known stair fault?
Yes. Same line (L839), same cause. Lemming 3 in this very game is the known fault exactly (150 cells, stops at once); it made the new face that lemming 6 then met 7.14 away, where the first substep falls short and even the sliver is missing. It is not a separate fault in begin(), endsAtStair() or the R2 rules; the bite()/tunnel() step mismatch is the second ingredient that turns "sliver" into "nothing".
Also: not stair-specific. The same case with the 5-row floor made of ground gives the same numbers (smallest_ground.mjs).

## 5. Proposed mend (NOT applied to the game)
    function floored(state, x, y, job) {
      if (job !== 'tunnel') return isSolid(state, x, y + STEP + 1);
      for (let k = 0; k <= STEP + 1; k++) if (isSolid(state, x, y + k + 0.5)) return true;
      return false;
    }
Use it at L485 (bite), L839 (tunnel end), L855 (walk or fall), L798 (endsAtStair walk or fall).
(As trialled in rules_mend_trial_any.js; for a whole-number y it looks at rows y..y+10.)
Tried on private copies only: smallest cases (stair and ground) now tunnel on; seed 5900532 has no failure and ends 'won'. NOT run: scenarios, fuzz at scale, demo solutions.
What else it changes:
- every Tunnel over a floor thinner than 10 rows (stair or ground crust) now carries on instead of stopping; levels or solutions that rely on a tunnel stopping on a thin floor would change.
- the Tunnel dry run (bite), so what give() accepts for a tunnel, and wallAhead spots.
- the walk/fall choice at the end of a tunnel (L855, L798).
- Slant deliberately untouched (same lines, but R4's crust handling depends on them). Whether Slant has a like fault on stairs: not tested.
- A stair-only variant (rules_mend_trial.js: keep the old test, or job is tunnel and isStair under feet) is narrower but leaves the thin-ground case broken (shown).
Separate safety net worth having: at the L839 exit, if (!b.bit) give the tunnel back (R3), as L801-803 does. endsAtStair() already sets b.bit when ground is in the box; note it is set from the box before carving, so check that. Alone it cures the zero case, not the sliver.

## 6. Present levels
The earlier shape differs from the present level only in mask.bin (level.json is identical). Yes, it can happen: the present engine is identical to the copy's (diff), and smallest.mjs / smallest_ground.mjs against /home/claude/work/critter/engine/rules.js give the same numbers. It needs no particular level shape, only a thin floor with air under it near a wall (any Build can make one). Seed 5900532 replayed on the present game does not fail ('won', no fails). I did not search for a failing seed on present levels.

## Not found out
- Whether a present level's normal play reaches this; how often.
- Whether the mend breaks scenarios or demo solutions.
- Slant on thin floors.

## Files (all in /home/claude/work/out/rules8/t2/)
replay_5900532.txt, trace_fuzz.mjs, trace_fuzz3.mjs, rules_traced.js (logging only), mk.py, trace.txt, trace_lem3.txt, smallest.mjs, smallest_ground.mjs, rules_mend_trial.js, rules_mend_trial_any.js, mend_fuzz.mjs, mend_any_fuzz.mjs

DONE
