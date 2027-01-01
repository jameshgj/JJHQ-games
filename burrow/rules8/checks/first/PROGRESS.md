# PROGRESS
- A done: A.mjs/A.txt. new: 0 slivers, 0 wrong refusals. B probe B.mjs works; HBD seeds 1016,1017 left wall x~20: SLIVER/PARTIAL spent on new rules
- B 2100 tries done: new rules SLIVER+PARTIAL: level1 0, L9 4, L10 20 (old 0/0/5). Investigating each class
- FAULT: walls whose face leans out over the gap (L10 left wall x~20 y 249-278; L9 x~150-160 y 306-313): tunnel taken, sill laid, one bite (~145-173 cells, 7-9 wide), then falls: SPENT. Old rules refused+kept most of these. cause: floored() still asks for ground 10 below when the feet are past the stair, face recedes below.
- DOUBT: L9 28x refused 'hard' at the key wall (356,360): lemming on a low stair 3-12 above floor; its way leads down to 360 where the tunnel fits under the ice. giveTunnel returns 'hard' from `here` before looking at the way. Same on old rules.
- DOUBT: L10 4046, 4055 refused: face leaning back (ground 1..9 above feet) in the gap -> sillTo null
- C1/C2 made cases done. FAULT: guard/builder in the way on a stair with aim.sill -> begin(arrived=false) starts tunnel where it stands: 42 cells, SPENT (C2 "guard at end of stair before"). DOUBT: stair lengthened on its way -> given back though wall flush. Dig/Slant slivers on stair at wall: same old and new.
- C3 random small rooms new 400: no invariant broken (1529 jobs, 97 given back)
- C4: guard set in the way after the tunnel is taken: 42 cells spent for gx 140..149.5 (fault); walls leaning out 2/12: 6 real stairs all sliver; leaning back 1/12: 2 of 3 refused
- E: rules_fair new 947/0; look/old 635/312; sims same both; 1700358 fails old, clean new; 5900532 fails old, clean new (lem 3 & 6 both spent, both took ground). fuzz seed 4471 running (fuzz_*.txt)
- F: F.sh running (9 breaks x fuzz L9,L10 300 games seed 4471 + rules_fair), results F_*.txt
- Scratch mend tried (mend/, m/): any ground <=10 deep counts as floor for tunnels begun on a stair + sill aim blocked -> give back. Second part mends the guard fault (0 of 7 spent). First part only partly: L10 slivers+partials 20->12, L9 4->4. rules_fair still 947/0.
# Check of rules 8. "New" = snap2/critter/engine/rules.js, "old" = pristine/critter/engine/rules.js
Verdict: NOT ready to hand on. Right on up-and-over, whose wall is nearly upright. On Levels 9 and 10, a Tunnel now gets spent on a sliver at walls that lean out, where this morning it was mostly refused and kept. A guard set in the way also makes it spend itself on a sliver. The give-back and held-pieces parts held in everything I tried.

## Classes (my own test: a job-free copy walks on by the OLD rules to its first turn or fall, then I read the cells there)
right: bored = spent, and no tall diggable face within 9 columns of where it stopped. right: refused = no tall face (10 rows of ground above the feet) within 10 columns of the stair's end, or ice/stone in its first 7 columns.
REFUSED in reach = refused though such a face is there. SLIVER = spent, face still there, under 168 cells taken. PARTIAL = the same, 168 or more (all six were 168-173, so really slivers).
unclear = something else lies in the gap (ledge, lump, foot, another stair).

## A. up-and-over, left wall (A.mjs, A.txt). 85 stairs started 84..216 by 1.5; gaps 0..10 all occur. 1,796 tries, each on both rules
| who | class | old | new |
|---|---|---|---|
| builder, first 14 frames | right: bored | 3 | 532 |
| | SLIVER | 73 | 0 |
| | REFUSED in reach | 456 | 0 |
| | right: refused | 45 | 45 |
| builder, stair that rose 9 or less | right: bored | 279 | 279 |
| walker on stair, facing | right: bored | 30 | 299 |
| | SLIVER | 26 | 0 |
| | REFUSED in reach | 243 | 0 |
| | right: refused | 41 | 41 |
| walker on stair, facing away | right: refused | 340 | 340 |
| walker before stair, facing | right: bored | 27 | 121 |
| | SLIVER | 9 | 0 |
| | REFUSED in reach | 85 | 0 |
| | right: refused | 9 | 9 |
| walker before stair, facing away | right: refused | 130 | 130 |
Given back 0, taken where there is no wall 0. Five followers, on a sample of the bored tunnels: old 30 of 115 through (23 tunnels), new 825 of 825 (165 tunnels).

## B. 2,100 random gives, 700 a level, same situations on both rules (B.mjs; B_*.txt keeps seed, time, lemming)
| class | First Snow old/new | Level 9 old/new | Level 10 old/new |
|---|---|---|---|
| right: refused, no wall | 511/511 | 436/436 | 537/537 |
| right: refused, ice/stone | 0/0 | 78/97 | 13/13 |
| right: bored | 167/169 | 62/68 | 102/113 |
| SLIVER + PARTIAL | 0/0 | 0/4 | 5/20 |
| REFUSED in reach | 2/0 | 37/28 | 37/11 |
| ice/stone, refused in other words | 0/0 | 23/4 | 0/0 |
| unclear, refused | 16/16 | 64/60 | 6/6 |
| unclear, bored | 0/0 | 0/3 | 0/0 |
| given back (another lemming cut first) | 3/3 | 0/0 | 0/0 |
| my test saw no wall, bored 344 cells | 1/1 | 0/0 | 0/0 |
Net: +19 proper tunnels, +19 slivers. Spent with no ground removed: 0 old, 0 new.
Pieces laid across: 41 (2 + 13 + 26), 1 to 9 columns of new stair. In 19 the wall was left standing (Level 9: 4, Level 10: 15); 3 more on Level 9 (unclear places) also ended in a fall after 171-271 cells.
New-rules tries that are not "right":
- Slivers. Level 9 seeds 3018, 3046, 3192, 3206. Level 10 seeds 4025 (3 times), 4054, 4064, 4075, 4081 (2), 4105, 4114 (3), 4124, 4129 (2), 4137, 4144, 4161, 4164, 4177. See FAULT 1.
- Level 9, 28 refusals: all at the wall at x 356. See DOUBT 1.
- Level 10, 11 refusals: 3 at a face leaning back (4046 twice, 4055, DOUBT 2); 7 "hard" for walkers on the ground whose way ends at x 20, y 333 (cause not traced); 1 is my probe's slip (lemming was building). One of Level 9's 4 "other words" is the same slip.
- The 82 "unclear, refused" were not looked at one by one.

## C. Made cases (C.mjs helpers; C1, C2, C4, C5, C6 cases; C3 random rooms)
Went wrong or doubtful: FAULTS 1-2 and DOUBTS below.
Held: gaps 0 to 10 taken, 11 and 12 refused, both directions; water or a long drop under the gap; ice behind 6 of snow refused, behind 9 or 25 bored up to it; a low roof over the end or the gap; a 2-thick wall; holes in the wall (a hole through the chest rows stops the tunnel inside the wall, by the old "open" test); given while turning or just landed; a guard on the piece once laid; a second Tunnel 1, 8 or 0 behind the first (given back).
C3: 650 random small rooms on the new rules, 2,428 cutting jobs, 154 given back, 2 to 6 lemmings with builders and guards. Never: a count above the level's, a job back twice or after taking ground, pieces going without ground, a dug box too small, a spent job with no ground, anyone walking on air. "Inside ground" 3 times, all where my setup or the open left side put them. The same probe on the old rules (200 rooms): 74 reports of pieces going alone, 19 of jobs spent for nothing, so it can see those faults.
Dig and Slant on a stair at a wall: same old and new in all 16 cases. Close to the wall they ARE spent on slivers: Dig 4-28 ground cells (and 28-48 stair cells), Slant 22-154.
Gain from give-backs: I found no way to profit. A free piece is possible (C4, last case: a thin wall is cut from the far side after the piece is down; piece stays, Tunnel comes back) but it costs another Tunnel.

## D. Line by line (snap2 rules.js)
- floored(): the cause of FAULT 1. Past the stair's end it again asks for ground 10 below the feet.
- begin(), the else branch: the cause of FAULT 2. A `sill` aim that was blocked goes through it.
- begin(), sillTo at the old end: if the stair has grown meanwhile it gives the job back instead of asking wallAhead again (DOUBT 3).
- sillTo(): ground 1 to 9 above the feet gives null, so a face leaning gently back is refused (DOUBT 2). It ignores a guard or builder standing in the gap.
- Ways out of dig/tunnel/slant: all pass jobOver. endsAtStair passes it twice, harmless because b.bit is then true. b.bit is right on the paths I read. walled() is the same test as stride()'s first. laySill/sillTo are the same in both directions in my cases.
- Page (read, not drawn): laySill's `bare` leaves ground under the piece unmarked as wood, but drawStep paints the twig over it. If that ground is dug later, no woodCleared comes and the painted twig stays. The bigger `dug` box and the lone 'step' look harmless.
- Change not in your list: any tunnel that comes out on to a stair now goes on over it, also one begun on plain ground (from reading, not run).
- The rule itself (3): sound, and safer than letting the builder lay a shorter last piece, which would change every Build on every level. But it should be taken only if a dry run of the WHOLE tunnel from the piece's end gets through, or at least well in.

## E. Numbers
- rules_fair: new 947 pass, 0 fail. look/old/critter: 635 pass, 312 fail.
- Ten sims: identical in both folders, all ten home.
- 1700358: fails with this morning's rules and check, clean now. But this morning's RULES with the NEW check are clean too. Lemming 4 cut the 3 stair cells and took ground 0.76 s later; the old check charged lemming 8. So this game shows a false alarm mended, not a rules fault.
- 5900532 on the earlier Level 9: fails old, clean new. Lemmings 3 and 6 are both spent; 3 took 759 ground cells, 6 took 42 left over.
- Fuzz, new rules, seed 4471, 300 games each on level1, long-way-round, home-before-dark, two-ways-down: 0 failed games, so nothing to replay.
- Ten new checks drawn by a seeded generator (lines 1472, 1556, 1559, 1591, 1611, 1645, 1746, 1748, 1757, 1802): each tests what it says; 1611, 1746 and 1757 only check that a job was taken. 1556/1559 put the guard 40 short of the stair's end, too far to meet FAULT 2. Elsewhere: the overhang cases hang 13 below the feet, and no wall face recedes below the feet, so FAULT 1 is not met.

## F. The fuzz bookkeeping
`turn` is sound by reading: every 'dug' and given-back line comes inside stepLem, which first writes that lemming's clock; other writes of b.t come only from give() and release(), with no digging. Gap: a job that starts and ends within one step with nothing taken and no give-back is not reported (`began` is still false), except where digStopped came.
Breaks made one at a time (brk.py), fuzz seed 4471, 300 games each on Levels 9 and 10:
| break | fuzz: failed games L9 + L10 | rules_fair fails |
|---|---|---|
| jobOver never gives back | 2 + 4 | 17 |
| jobOver always gives back | 128 + 167 | 121 |
| cut never holds pieces | 0 + 0 (1 of 300 on level1) | 22 |
| endsAtStair does nothing | 0 + 0 | 1 |
| given back twice | 0 + 0 | 6 |
| floored as before | 0 + 0 | 39 |
| piece never laid | 0 + 0 | 176 |
| laySill marks the ground as wood | 0 + 0 | 14 |
| stair pieces count as ground taken (b.bit) | 0 + 0 | **0: nothing catches it** |
C6.mjs is a case that does catch the last one (a Tunnel is lost).

## FAULTS
1. A Tunnel is spent on a sliver where the wall's face recedes below the feet (leans out over the gap, or is a block hanging 10 or less below the feet). It lays the piece, takes one bite (about 145-173 cells), finds no ground 10 below, stops and mostly falls. Real: Level 10's left wall (x about 20, y 249-278) and Level 9 (x 150-160, y 306-313). Made: C1.mjs "leans out over" 3 or more in 12, C4.mjs "leans out" 2 in 12. A scratch mend (mend.py: any ground up to 10 deep is a floor for a tunnel begun on a stair) kept rules_fair at 947 but only cut Level 10 from 20 to 12 and left Level 9 at 4. So refuse unless the whole dry run gets in.
2. Tunnel taken with the piece still to lay, then a guard set in its way 0.5 to 10 short of the stair's end: it starts where it stands and is spent on 42 cells, no piece laid (C4.mjs, 7 places tried, 6 spent). Giving it back when a `sill` aim is blocked mends all of them in my scratch copy.
3. No test, fair or fuzz, looks for a sliver, which is how 1 and 2 got through. Add one with 1 and 2.

## DOUBTS
1. Level 9's key wall (x 356, floor 360, ice above y 339): a lemming 3 to 12 up on a low stair there is told "Ice and stone cannot be dug", though its way leads down to the floor, where the tunnel fits. 28 of 700 tries; nothing is spent; the old rules did it too.
2. A face leaning gently back: refused at some gaps (C1 "leans back 3 in 12"; C4, 3 of 12 real stairs). Kept, not spent, but against "none refused where a wall is within reach".
3. A stair lengthened while the lemming is on its way: given back even if it now meets the wall flush (C2.mjs).
4. Dig and Slant slivers on a stair at a wall: unchanged, but rules_fair now pins two Slant slivers (44 and 88 cells) and the thin-floor Tunnel slivers (105-168) as right.
5. A close second tunneller can be spent on leftovers (42 cells in 5900532).
6. The fuzz is weak on the new rules: of nine breaks it saw two on Levels 9 and 10.
7. The left-over painted twig (D). Someone should look at it on the page.
8. TAPS.md does not have today's rules yet.

## NOT CHECKED
The page in a browser. Sweeps, and the fuzz seeds now running. Tunnel tries on levels other than the four above. Followers in B. Three cutters at one place as a made case (only at random in C3). The baked shaft with held pieces. The 7 "hard" refusals on Level 10 beyond their numbers. Whether a player would often meet FAULT 1: my Builds and Tunnels were random and I gave extra jobs (12 Builds, 9 Tunnels).

My files: /home/claude/work/out/rules8/check/ (nothing outside it was changed).

DONE
