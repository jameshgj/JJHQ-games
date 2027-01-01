# t4: explaining the fuzz stair failures
Done: read engine, fuzz, t3 notes.
In hand: tracer (rules_traced.js + trace.mjs).
Next: games 1-5, find game 6, group, mends, check idea, report.
- tracer works; games 1-5 replayed identically (replay_*.txt = orig_*.txt); analysed: an_*.txt, p2..p5.py
  1: L6 dig took counted row 450-452. 2: L0+L4 digs took counted cells. 3: L5 shaft dig removed floor under L0 (tunnel ended by floor test). 4: L6 tunnel ahead took wall. 5: L6 dig took the one counted cell, then hard rock.
Done: game 6, counterfactuals, mend trials, report (report.md, copied below).
In hand: nothing. Next: nothing.
# Why the six fuzz games fail the stair check (rules as in t3/critter)

## Answer in short
All six are two or more cutters at one place. In none did the dry run and the real steps disagree, and none is a lone cutter destroying pieces for nothing:
with the other cutter(s) halted from the moment the job was given, all six stair failures vanish (FREEZE runs, cf.mjs).
The rules still have one root weakness that lets it happen: a cut destroys stair pieces on the PROMISE of ground (endsAtStair -> bite 'cut'), and another cut can break the promise.
In all six the job was begun at once (no walk to a spot). All six replays match the untraced fuzz output exactly (game 6: found by scanning home-before-dark 1300000..1300999; it is seed 1300369; the only other hit there is 1300720).

## Per game
1) level1 1700319. L9, SLANT given t=34.0 at 250,443. L6 given DIG the same instant at 260,445; L5 digging the shaft at 262 (given t=21.2).
   L9 carves: 34.367..34.533, stair 30+40+6+6 = 82, ground 0. Dry run each time 'cut' (t=0.46..0.54), counting row j=450..452, i=257..266 (8 cells each time, 24 distinct), e.g. box x257.4..264.4 y429.1..450.1.
   All 24 were dug by L6 (t=34.367, 34.467, 34.567; 14 ground per carve). L5 takes them too: freezing L6 alone still fails; freezing L5+L6 passes (L9 gets 222 ground).
   End: t=34.667 endsAtStair, bite 'stair' -> slant branch, state walk; bit false so GIVEN BACK. Destroyed 82 stair, 0 ground.
   Verdict: two cutters (counted ground taken by another).
2) level1 1300299. L8, SLANT t=41.867 at 3,172. L4 DIG (17,173) and L0 DIG (27,172) the same instant.
   Stair with ground until 42.567; then stair only 42.633..44.2; next ground 44.533 (1.9 s, limit 1.5). endsAtStair 'cut' throughout.
   Dry runs 42.633..42.867 counted 8 cells each, dug by L4 (42.7..42.867); 42.967..43.867 counted 1..8 cells, dug by L0 (42.967..43.867); from 43.967 it counted column 34 (21-22 cells), which L8 itself dug at 44.533.
   End: ran on to 48.767, tunnel()'s end (slant -> fall). Not given back. Destroyed 165 stair (129 in stair-only carves), took 1290 ground.
   Verdict: two diggers ahead of it. Mild: the lemming did reach ground, just later than promised.
3) level1 1300467. L0, TUNNEL t=30.5 at 257,406. L5 digging the shaft below (box columns 250..273; given t=21.05).
   Carves 30.9..31.2: stair 24+3+3+3 = 33, ground 0. Dry run 'cut' (t=0.78..0.46), counting column 274, j=385..405 (21 cells). Those were NEVER dug by anyone.
   L0 was walking its tunnel on stair pieces; L5 dug cell (265,416) at 31.45; at 31.5 tunnel()'s floor test !isSolid(x, y+STEP+1) ended the job (state fall, lands on the stair at once). Face would have reached column 274 about 0.13 s later.
   End: not endsAtStair, so not given back. 33 stair, 0 ground.
   Verdict: two cutters (the other removed the floor, not the counted ground).
4) long-way-round 1300815. L3, TUNNEL t=103.0 at 337,360. L6 TUNNEL the same instant at 343,360, a few units ahead.
   One stair-only carve, 104.25 (10 cells, i348..349 j354..358). Dry run 'cut' t=0.68 counting column 361, j=339..359 (21 cells); L6 dug all 21 at 104.25.
   L3 then followed in L6's tunnel (L6 dug 630 cells of i361..393, L3 63), so owes stayed set from 104.25 until L3's tidy carves at 107.55.
   End: tunnel() break-through (open, t>1), walk at 378,360. Not given back. 10 stair; 63 ground, all by the tidy (keep) carves, none by its own bite.
   Verdict: two cutters.
5) home-before-dark 1300720. L9, DIG t=16.567 at 119,291. L6 given DIG the same instant at 121,291.
   Carves 16.6..16.867: stair 4+1+1+1 = 7, ground 0. Every dry run 'cut' on ONE cell, (125,296). L6 dug it at 16.933.
   At 17.033 L9's box reached hard rock: carve answered 'hard', stopDigging. b.bit was true (inBox had seen that hard ground), so NOT given back.
   End: 7 stair, 0 ground. Alone (L6 frozen) it digs exactly that 1 ground cell, and 69 stair cells, then stops on the rock: passes the check.
   Verdict: two cutters. Note R1 as written lets one corner cell of ground justify 69 stair cells.
6) home-before-dark 1300369. L8, TUNNEL t=49.533 at 437,303. L7 given DIG the same instant at 459,296.
   First carves take ground with stair (25 ground in all, 49.567..50.3). Stair only 50.4..50.967: 6 x 5 = 30 cells. Dry runs 'cut' counting (460,294) and (460,295), never dug by anyone.
   L7 dug the floor row 313 at columns 452..465 by t=51.0; at 51.067 bite answered 'stair' (inferred: its floor test now fails at x>=452, before it reaches column 460; with L7 frozen the failure is gone).
   End: endsAtStair, tunnel branch, walk at 450.9,303; bit true so not given back. 122 stair, 25 ground.
   Verdict: two cutters (floor removed).

## Pictures (at the first stair-only carve, before it; 50x40; identical rows merged; full in pictures.txt)
# ground, H hard, = stair, . air, @ the lemming (row just above its feet), digit = another cutter
--- game 1: x from 233 to 282; @ = lemming 9 (on its feet row) at 253.26,446.00 dir 1
415-440 #################........................#########
441-444 #################.....===============....#########
445     #################...@.===============....#########
446     #################............5...........#########
447     #################........................#########
448     #################..........6.............#########
449     ####################..............################
450-454 ##################################################
--- game 2: x from -14 to 35; @ = lemming 8 (on its feet row) at 6.45,175.15 dir 1
145-169               ....................................
170                   .........===============...........#
171                   #.====...===============........####
172                   ###===...===============..........##
173                   ####==...===============..........##
174                   #####=...===============..........##
175                   ######@.......===.................##
176                   ##########.................0......##
177                   ##########.......4................##
178                   ##########..............############
179-184               ####################################
--- game 3: x from 240 to 289; @ = lemming 0 (on its feet row) at 260.11,406.00 dir 1
376-402 ##########........................################
403-404 ##########......===============...################
405     ##########......====@==========...################
406-407 ##########......===============...################
408     ##########............5...........################
409     ##########........................################
410-415 ##################################################
--- game 4: x from 327 to 376; @ = lemming 3 (on its feet row) at 347.97,360.00 dir 1
330-331 .............................HHHHHHHHHHHHHHHHHHHHH
332-336 =======......................HHHHHHHHHHHHHHHHHHHHH
337-338 .............................HHHHHHHHHHHHHHHHHHHHH
339-353 ..................................################
354-356 ........===============...........################
357-358 =======================...........################
359     =============.......@.....6.......################
360-361 #############HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH
362-369 HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH
--- game 5: x from 89 to 138; @ = lemming 9 (on its feet row) at 119.18,291.00 dir -1
261-281 ..................................................
282-284 =========.........................................
285-286 ===================...............................
287     ....===============...............................
288-289 ....=========================.....................
290     ..............===============.@...................
291     ..............===========.......6.................
292     ..............===========.........................
293     ........................===============...........
294-295 ........................=========================.
296     ..................................==########=====.
297     ................................HH#############===
298     ...........................HHHHHHH################
299     ............HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH######
300     ......HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH######
--- game 6: x from 424 to 473; @ = lemming 8 (on its feet row) at 444.86,303.00 dir 1
273-276 ......................................############
277-279 =====.................................############
280-281 ===============.......................############
282-284 =============.........................############
285     ..........===.........................############
286-287 ..........===...............=======...############
288     ............................=======...############
289-290 ............................=======..#############
291-293 .....................................#############
294-295 ....................................##############
296-300 ..........................................########
301     #.........................................########
302     #####...............@.....................########
303-304 ############################..............########
305     ############################.......7......########
306     ############################..............########
307-312 ##################################################

## g. Causes and mends
Cause A, the counted ground is dug by another cutter first: games 1, 2, 4, 5.
Cause B, another cutter removes the floor under the path, so the cutter ends (3) or its dry run changes its answer (6).
Both have one root: stair pieces are destroyed before the ground that justifies them.

Idea as given ("leave them, carve with keep, go on through"): tried in rules_keep.js. NOT recommended.
  For: two lines; all six games pass; 900 games (level1 1300200-499, home-before-dark 1300600-899, long-way-round 1300700-999): no stair failures, won/lost/stuck identical per game.
  Against: the pieces are left for good. A Dig from on top of a stair 3 cells above ground (lid.mjs) leaves all 56 of 56 cells over the shaft as a lid others walk on (rules as they are: 0). In tunnels and slants they would be left as fragments behind (from the code; not measured).

Better, same size of risk: HOLD them, and take them in the same carve as the next ground (rules_held.js). Not applied to the game.
    // in dig() and tunnel(), in place of carve(...):
    function cut(state, b, x0, y0, x1, y1, baked) {
      if (inBox(state, x0, y0, x1, y1) !== 'stair') return carve(state, x0, y0, x1, y1, baked, false, b.held);
      // add every stair cell of the box to b.held (a Set of cell numbers), then:
      return carve(state, x0, y0, x1, y1, baked, true);
    }
    // carve(..., keep, held): after the 'hard'/'edge' checks, if held and inBox is 'ground': clear the held cells that are
    // still stair (emit 'woodCleared'), widen the 'dug' box to cover them, held.clear().
    // startDig() and startTunnel(): b.held = null.
  Results: all six pass; the same 900 games: no stair failures, won/lost/stuck identical; jobs taken differs in 2 games of 900 (keep: 6). lid.mjs: 0 left.
  What else changes: pieces stay visible and solid until the cut reaches ground (up to about a second); a job that never reaches ground leaves them; while kept they are in the box again, so endsAtStair is asked again and can end and give back a job that now runs on (seen with keep in games 3 and 5).
  Because no stair-only carve by a cut can then happen, the two fuzz stair kinds pass by construction; keep them as a regression check.
  Not checked: the view's redraw of the widened box, scenarios and other test files, the other seven levels, today's edits to rules.js by the other helper (the snippet is against t3's copy).

## h. Telling the two-cutter case apart in the fuzz (if the rules stay)
Remembering only the counted ground cells is NOT enough: it excuses 1, 2, 4, 5 but not 3 and 6, whose counted cells were never dug (the floor went). The fuzz also cannot see them: bite() is not exported.
Extending it to "counted cells or probed floor cells removed by another" would cover these six, but needs engine hooks and copies the dry run's logic.
Exact and workable: a shadow run. At the first stair-only carve of an episode, clone the state (grids, lems, counts, seen; fresh emit), stop every OTHER cutter in the clone, and step it until this lemming takes ground, its job ends, or 1.5 s pass. Ground taken: the failure is another cutter's doing, excuse it. Otherwise: real.
  Cost: one clone and under 2 s of game time per episode. I did not build it into the fuzz; the FREEZE runs are the same test by hand (all six excused; game 1 needs BOTH other diggers stopped).
  Limit: stopping the others exactly at that moment leaves what they had already dug; that is right, the dry run saw it.

## i. Under today's rule "a cut that removed no ground at all is given back"
  game                 ground taken   job comes back?                              stair still gone
  1 level1 1700319          0         already comes back today (no change)            82
  2 level1 1300299       1290         no                                             165
  3 level1 1300467          0         yes                                             33
  4 long-way-round         63         no if tidy carves count as removing ground;     10
                                      yes if only the bite's own carve counts
  5 hbd 1300720             0         yes (today not, because of the hard rock)         7
  6 hbd 1300369            25         no                                             122
The rule alone never brings the pieces back. I did not read the other helper's implementation.

## Not found out
- In game 6, which test inside the last dry run ended it was not traced (inferred from the dug cells and the FREEZE run).
- The "removed no ground" failures left in the batches (also in games unrelated to stairs) were not examined, including long-way-round 1300825, which the hold mend reports and keep does not (the rules as they are report it too).

## Files (all in /home/claude/work/out/rules8/t4/)
rules_traced.js, trace.mjs (+ mk.py), an.py, p2.py..p6.py; an_<level>_<seed>.txt (timelines), pictures.txt, replay_*.txt, orig_*.txt, log_*.json;
cf.mjs (SKIP/FREEZE counterfactuals), an_without*.txt, cf_*.txt; scan.mjs, scan_hbd.log; rules_keep.js, rules_held.js, mkm.py, batch_{base,keep,held}.mjs, b_*.txt, lid.mjs.
DONE
