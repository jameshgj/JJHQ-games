# PROGRESS
- done: before/ saved; mend (patch_rules.py, patch2.py, patch3.py); checks; fuzz line; measure 1-7
- in hand: nothing
- next: nothing

# REPORT

## Result
Mend in. rules_fair 1633/0. Ten sims unchanged. Stair table 970/970, followers 120/120. Checker's probes: 0 SLIVER, 0 PARTIAL.
All 14 fuzz batches 0 failed games. All 8 replays clean. My sketch-follow found two faults in the sketch itself (below).

## The mend (engine/rules.js)
- getsIn (new), hardIn (new), wallColumn (new, used by giveTunnel, begin and laySill).
- giveTunnel: getsIn asked for the start at once and at the wall (w0 given where a piece is still to be laid).
- begin(), tunnel branch: the sill step (now also asks getsIn), else b.aim = null and giveTunnel; refusal gives the tunnel back.
- floored()'s comment updated.

## Where getsIn differs from the sketch
1. w0 shortcut was wrong. laySill/addStep leave ground under the piece as ground, so short of the wall the piece is floor only
   where nothing lies there already: added && !isSolid(x, y+0.5). Case: Level 10, seed 4164 t28.92: a one-column brim at the
   feet, over air: piece laid, then given back. Now refused. Checks: "a brim" (18 fail without this line).
2. A block hanging with its underside 8 above the feet got through: tunnel() looks for open air on one row (y-8), which is
   clear, while the block stands above and still turns a walker (atHand's row y-10.5). Added lintel(): where the floor is lost,
   "open" also needs that row clear; where it stops as open after 1 s, something there is allowed only if floor lies under it
   (so a low lintel on plain ground is taken as before). Without it 18 checks fail.
3. Mirrored endsAtStair() (stair pieces in the box, no ground close behind: the job ends there). No check depends on this line.
The order of edge/hard tests, t, and the floor/open order match tunnel()/carve(). The dry run uses 0.02 s steps, the game
uses 0.02 or less, so where a floor edge falls within about 0.2 of a column the two could disagree; none seen, not proved.

## Why begin() cannot loop
begin() is not recursive: giveTunnel only starts a tunnel or sets b.aim, and begin() runs again on a later step.
A new aim is either further on (wallAhead walks forward from b.x), or a sill aim at the spot it stands on. The latter only
arises after the sill branch failed for a blocked (not arrived) lemming: the same conditions would fail it again if it had
arrived, and a guard that blocked it also makes wallAhead return null (it looks 8.5 ahead, walk() under 8.52 and only 8 when the
aim is where it stands). Wall found where it stands: started at once, no aim. Guard in front at a wall: it starts there if
it gets in, else is given back. No loop found by checks or fuzz; no case where it changes an existing check's expectation.

One consequence: looking again applies atHand(), which the old begin() did not. Two level1 tries (seeds 2114, 2144) where a
slant ate the wall meanwhile: second build tunnelled off 45 leftover cells; now given back.

## Checks
- 1633 now (947 before). Added 686, changed 16. Of those 702: 375 fail on the second build, 327 pass on both.
  No unchanged check fails on the second build. Every existing check still passes on the new rules except the 16 changed.
- Changed: section H, 16 checks (thin floor 1/5/9/10, both directions, given 60 and 3 before). Expected: taken, spent, 147/168/105
  cells. Now: refused noWall, kept, nothing changed. Right by the rule. The old numbers stay in the comment.
- Added: H thin wall (4), O leaning/cut back/hanging/brim/real stairs, P guard and builder, Q lengthened stair (stamped and by a
  real builder), R pieces not ground (fails with that break: 6), S 400 random rooms (4 checks).
- Pass on both, why: the bored-through controls (wall cut 11 rows below, lean 1 in 12, upright real stair, brim 11 deep): the
  second build bored them and must still; 5 leaning real stairs it already refused; 4-thick wall on thin floor it already took;
  guard/builder 10 and 40 short it already gave back; builder-adds setup check; "lays only what is missing" where nothing is
  missing; R (second build was right); two sanity checks of S (reach, count).
- "10 rows below": the floor test reads the 11th row, so faces with 1, 5, 10 rows left are refused and 11 is bored.
  Underside "n above" = the block's lowest cell is n+1 rows up. Nothing in O left me unsure except the underside-8 case (above).
- S: mine: 136 of 400 taken, 136 bored, 0 given back, piece laid in 116; refused nothing 150, noWall 43, hard 71.
  Second build: 237 taken, same 136 bored, 101 slivers, 91 pieces laid with no bore. Also run with seeds 1-7 and 9: all pass.
- fuzz_rules.mjs: 'digging'/'tunnelling' mark the record began.

## Measure
1. rules_fair 1633/0 (rules_fair_new.txt). Second build 1258/375 (checks_old.txt).
2. Sims all ten home: 78.809 70.366 50.292 58.182 87.947 34.609 44.753 83.909 79.829 97.552 (sims.txt).
3. Stair table: 970/970, followers 120/120 (stair_after.txt).
4. Probes (recheck/). A.txt identical to check/A.txt. B seeds are 2000 (level1), 3000, 4000, not 1000 for level1.
   old / second build / new (B3_*.txt):
   level1: bored 167/169/167; given back 3/3/5; refused in reach 2/0/0; unclear refused 16/16/16; sliver 0/0/0.
   L9 long-way-round: bored 62/68/63; bored unclear 0/3/0; in reach 37/28/36; unclear refused 64/60/64; ice 78/97/97;
     ice other words 23/4/4; SLIVER 0/4/0.
   L10 home-before-dark: bored 102/113/113; in reach 37/11/31; unclear 6/6/6; SLIVER 3/14/0; PARTIAL 2/6/0; ice 13/13/13.
   The 24 sliver tries: ALL refused and kept, none bored. L9 3018 (refused "nothing"), 3046, 3192, 3206 (noWall).
   L10 the 20: 4025x3 4054 4064 4075 4081x2 4105 4114x3 4124 4129x2 4137 4144 4161 4164 4177 (noWall or nothing; an.txt).
   Most often the floor fails at the wall's first column (checked by hand on 4081: one column set back 10 down), where the
   real tunnel stops too although floor returns a column further. A level maker may want to look at Level 10's left wall.
   In reach, L9 36: 28 'hard' at the key wall x356 (checker's doubt 1, as before); 3 = slivers above; 5 more (seeds 3100x2,
     3114, 3263x2) that the checker counted "bored": they ARE slivers (159/165 cells, then fell). His test skips columns <= 8,
     so missed them at the left edge. So the second build had 9 slivers on L9, not 4.
     Also 3 unclear (3007, 3020, 3251) it bored 171-271 and fell: now refused.
   In reach, L10 31: 20 former slivers; 7 'hard' at x19 (same as before, not traced); 3 leaning-back face (4046x2, 4055,
     doubt 2); 1 the probe's slip (lemming building).
5. Replays all clean: 1700358, 5900532 (shape9), 1700319, 1300299, 1300467, 1300815, 1300720, 1300369.
6. Fuzz seed 13 (1000 games; level1, home-before-dark, long-way-round, two-ways-down) and seed 5 (200 games, ten levels):
   0 failed games in all 14 (fuzz/*.txt, summary lines in each).
7. rules_step3.diff, rules_fair_step3.diff, fuzz_rules_step3.diff.

## Not done / still open
Sweeps and seeds 23, 67, 311, 733 not run. The page not looked at. Checker's doubts 1, 2, 4 (Dig/Slant slivers), 5, 7, 8
untouched; 3 (lengthened stair) is mended. A walker low on a stair that is refused hears "There is nothing there to dig."
(as designed: here = stair), not "No wall ahead to tunnel."

DONE
