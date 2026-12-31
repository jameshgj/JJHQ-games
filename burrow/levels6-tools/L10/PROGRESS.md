# Level 10 (home-before-dark): deadly drop back. Builder's notes

## Status
done: step 1 (gen10.py, try10.sh, mkdemo10.py, lib/ae/skip/xb10/rec/ans scripts; first candidates).
      step 2 on scripts (candidate c2 meets a, b, c, d, f-skip, point 7).
in hand: step 3 (install, sim, masks).
next: sweep.

## Candidates
| name | change | why dropped / kept |
|---|---|---|
| c1 | shaft back, Level 9's top-left shape at floor 300, ice step 20 high (top 280) | a-d good; a late Build (x 221..237) is cut short on the ice step: whole band lost (point 7 / e). dropped |
| c_286 | ice step 14 high (top 286) | Build 234..237 still cut short (builder on the shelf, 2 lower). dropped |
| c_290 | ice step 10 high (top 290) | good, but the ice block nearly vanishes from the picture. superseded |
| c_290ns | no ice shelf under the near lip | first death 3.43 s (< 3.5). dropped |
| c2 | ice block in two steps: 10 high on the pool side, 18 high on its far face | kept: no late stair cut short at any x 160..238 |

c2 numbers: first death 3.67 s; Guard on returner 1: 10 (x 158..56), 2: 9 (160..55), 3: 8 (171..56), 4: 7; no guard 4 home;
second Build instead of Guard: max 5; Build at every x 160..238: no guard 4 home, guard 1st..4th 10/9/8/7; 239..240 (feet at the water) 1.
step 3 done: c2 installed (blueprint, demo, build, start_flat copy); sim 10 home 103.204 s, idle first death as above;
masks and sketch looked at (reads as the mock-up; difference: a low snow roof over the shaft-to-burrow stretch, as Level 9).
next: step 4, the sweep -> home-before-dark_after.{txt,json}
c3 (kept, installed): as c2 but the second left chamber's floor 580 -> 574 (gen10 f3). Why: a spare Build given to a LEFT
walker on floor 440 made a stair over the dig2 hole and a 176 fall (7 lost at x 268..296, same in helper B's version);
at 574 no such loss at any x (lb10.mjs build), longest safe fall 148. sim 10 home. Sweep restarted on c3.
left-walker checks: lb10.mjs (all floors), rescue.mjs (second job after a stuck lower-floor Build).
step 4 done: sweep of c3 (589 s) -> home-before-dark_after.{txt,json}; summ.py -> summ.txt; ans.mjs -> ans.txt (85 guard rows:
47 answered with 10, 20 with 9, 9 with 8, 9 under 8: right chamber x 355..395 at t 14..15.8, three already lost at the tap:
why.mjs). Dig/tunnel lose nothing; Build lost only at x 240. rec.txt (d): release first + second guard near lip >= 8 at every x.
cfine.txt, skip.txt (max 5), ae.txt, falls.txt (148), lb.txt. rescue440/580.txt: a spare Build to a left walker downstairs.
in hand: step 5 (solve running in run/, then fuzz 13 59 17 71).
step 5: solve done (8000 sims, 718 winning runs, 16 job sets kept, none without a Guard: wins.txt). fault.mjs: no tunnel
from a stair removed nothing. fuzz 13 59 17 71 done: 0 failed. Final tables done. Nothing left in hand.

## REPORT

Level 10 (home-before-dark) has its deadly shaft back, installed and pushed. a to i are met. Two things fall short of
"no way to strand the band": a spare Build used downstairs, and a Build with feet at the water (both below).

SHAPE (gen10.py, built from before/)
- Shaft x 14..54 (lip x 54), open down to y 560, a 260 fall (L=56, x0=14, depth=560). Its inner wall is ice x 54..68,
  y 320..604. The hollow and ice ramp are gone.
- Burrow and spawn 168 -> 160 (S). Pool x 232..292 -> 236..276 (W, w=40), for the 3.5 s and so that a late Build crosses.
  pin (168,300) keeps the rest of the ground as it was.
- spawn.every 1.5 -> 0.9, so a fourth lemming comes back and a Guard on the third can save 8.
- Low snow roof from the shaft to the burrow (x 14..164, y 200..270; rx=150, ry=270, rt=200), as on Level 9: a stair
  built back over the drop is refused or stops short.
- Ice block on the far bank is now two steps: x 276..298 at top 290, x 292..298 at top 282 (was 292..314 at 280;
  st=290, sw=22, st2=282, sw2=6). A taller first step cut late stairs short and drowned the band.
- Floor of the second left chamber 580 -> 574 (f3): a spare Build to a left walker on floor 440 made a stair over the
  dig hole and a deadly fall (7 lost at x 268..296; same in helper B's version).
- Kept: ice shelf under the near lip, flush ice on the far bank (ie=372) and lower right chamber, staggered dig floors,
  burrow hole, jobs 2/2/4/2, need 8. Old words restored. Water label moved. demo.js: Build x 196..208, Guard on a
  returner x 120..146, third dig at floor 574.

NUMBERS (installed level; files in L10/)
a. Shaft open from the floor at y 300, fall 260, lip in view under the roof (masks png, sketch.png).
b. No taps: first death 3.67 s after the first is out (water, x 241). ae.mjs <level> 54 -> ae.txt.
c. Guard on returner, x from..to (seconds), home. cfine.mjs -> cfine.txt:
   1st: 159.6..54.7 (4.87..9.17) 10. 2nd: 159.6..54.8 (7.67..12.20) 9. 3rd: 169.7..54.6 (9.37..13.93) 8.
   4th: 170..54.4 (12.23..17.07) 7, lost. 5th: 6 (ae.txt).
   Right of the burrow (wrong first Guard): 1st x 200..161 saves 1..5; 2nd x 220..163: 1..7; 3rd x 240..174: 1..7.
   A second Guard then saves 9 or 10 (rec.mjs -> rec.txt).
   Early/late Build (xb10.mjs <level> 1 54 -> xb.txt): at every Build x 160..238, Guard 1st/2nd/3rd/4th = 10/9/8/7
   (Guard tried at six places on each walk back).
d. Wrong first Guard on lemming 0 at every x 160..240 (rec.mjs <level> 54 196 208 -> rec.txt, recsum.py). Order: second
   Guard on the first back, near the lip; send the first guard walking; then Build. Home 8 to 10 (8 at one x, 9 at 19,
   10 at 61). For x >= 172, Build first then release gives 10. For x <= 171 release must come first.
   A second Guard placed early (up to 70 from the lip) with release first gives only 6..7 at x 226..228 and 234..238.
   Sweep Guard rows (ans.mjs -> ans.txt, guardrows.txt): 85 lost; second Guard saves 10 on 47, 9 on 20, 8 on 9.
   Under 8 (best 7): 9 rows, a Guard on a walker in the right chamber going right, x 355..395, t 14..15.8. Three are
   already dead or falling at that tap, so it was lost before the tap (why.mjs -> why.txt).
e. See the sweep and "strands" below. Dig/Tunnel to left walkers on every floor: nothing lost (lb10.mjs -> lb.txt).
f. solve.mjs report --sims 8000 (run/): 8000 games, 718 winning runs, 16 job sets kept, none without a Guard
   (home-before-dark_solve.txt, wins.txt). A second Build in place of the Guard on the 1st/2nd/3rd back, every x:
   at most 5 home (skip.mjs -> skip.txt). No Build position passes with no Guard: max 4 home (xb.txt).
g. sim.mjs: 10 home, 103.204 s.
h. Longest survived fall 148 (B2/falls.mjs -> falls.txt).
i. Fuzz 1000 games each, seeds 13, 59, 17, 71: 0 failed (home-before-dark_fuzz<seed>.txt).

SWEEP (sweep.mjs --all --spare; before = home-before-dark_before.txt, after = ..._after.txt, summ.py -> summ.txt)
| job    | before                                             | after                                              |
| build  | all 13, lost 1                                     | all 16, lost 1                                     |
| guard  | all 474, refused 4, stuck 4, lost 4                | all 23, lost 85                                    |
| dig1   | all 39, refused 97, stuck 2, not reached 1         | all 39, refused 118                                |
| tunnel | all 25, refused 86, stuck 95, not reached 10       | all 25, refused 117, stuck 82, not reached 1       |
| dig2   | all 38, refused 207, stuck 47, not reached 55      | all 38, refused 222, stuck 44, not reached 54      |
| dig3   | all 43, refused 217, stuck 94, not reached 86      | all 37, refused 241, stuck 90, not reached 72      |
Lost and stuck rows after:
- build, 1 lost: x 240, feet at the water. Plain danger (too late); the demo's tap still wins when given in time.
- guard, 85 lost: the Guard is used away from the drop, so the shaft is open. x 161..200 (19 rows) is the wrong first
  Guard, second Guard saves 10. x 204..320 on the stair, water or far bank (50 rows): second Guard saves 8..10.
  Right chamber x 324..395 (16 rows): 8 on 7 rows, 7 on 9 rows (above). Plain: nobody is guarding the drop.
- tunnel 82, dig2 44, dig3 90 stuck: a second dig or tunnel in the wrong place (mostly the right chamber and far-right
  holes). Nobody is lost and every row is "spare demo": the right tap still wins.

SOLUTION (sol.mjs -> sol.txt): Build #0 x 196 at 2.2 s; Guard #1 x 146 at 5.4; Dig #0 x 400 at 16.1; Tunnel #0 x 339
(floor 440) at 31.0; Dig #0 x 165 (floor 440) at 41.9; Dig #6 x 215 (floor 574) at 50.4; release the guard at 62.4.
10 home. Uses Guard 1, Build 1, Dig 3, Tunnel 1.

FOR THE LEAD
1. Strands: the spare Build, given to a left walker downstairs, can leave the band stuck. Floor 440: some positions
   between x 196 and 227, and x 364..432 and 444 (0 home). Floor 574: x 224..256 (6 home). A spare Dig or Tunnel got
   10 home in every case tried (rescue440*.txt, rescue580.txt) except one, x about 225 on floor 440: none found in 954
   tries. Helper B's version has the same stuck places (lbb_before.txt); the sweep does not reach them. I left it: it is
   not near any sensible Build, and mending needs lower ceilings (changes the picture) or Build 1 (removes the retry).
2. Build at x 239..240 gives 1 home: the stair starts 3 units ahead of the builder. I saw no shape that mends it.
3. A spare Build to a left walker on the top floor can cost one lemming (9 home, x 144..164 and 176..184, lbb.txt).
4. The roof leaves 30 units over the floor; a lemming is about 32 tall (Level 9 is the same). Check it on screen. The
   mock-up has open sky above the drop; here snow covers it from the left as far as the burrow.
5. The solver's late-tap test: Build window 1 s (helper B's version 2 s), Tunnel 1 s (same); 2 s sloppy taps pass 53%
   (was 56%). The real Build stretch is x 160..238, about 3 s of walking.
6. The possible rules fault: fault.mjs (Build and Tunnel by right walkers at the wall, later digs held back) found 0 of
   187 second tunnels removing nothing, so I put no ice there.

MY CHOICES where the brief was silent: the two-step ice block; floor 574; a 30-high roof copied from Level 9; demo
Build at 196. I changed the co-author line in L10/save.sh to this model's name.

NOT DONE / NOT RUN: no browser or phone check; the other tests in tests/ (beyond sim, sweep, solve, fuzz); no
path-traced picture (start.jpg and start_flat.jpg are the flat one; it needs a new render); no handoff note; no
independent check.

DONE

# ROUND 2 (builder helper, Claude Sonnet 5.6)
Brief: BRIEF-builder-round2.md. Checker: check/REPORT.md. First round's result files are now in round1/.
Text above this line is round 1's and its numbers no longer count.

## Step 1 (tidy): done. Next: step 2 (gen10.py A to D, try/, quick proofs).

## Step 2 (gen10.py A to D, quick proofs on try/r2b): done. Next: step 3 (install).
gen10.py defaults = the new level: builds=1, roof=0, st=290, st2=282, sw=32, sw2=8, flat=262, foot=256, square=1.
Round 1 version: builds=2 roof=1 (and flat=0 foot=0 square=0 sw=22 sw2=6). square=0 equals manager/trial_blueprint.json exactly.
Mend beyond A-D (square=1): in the trial's built mask.bin the low part of the block was not flat on top (ice fillet, 290
up to 282 over x 285..299, the organic pass rounding the inner corner); one crisp air rect [276,262,300,290] squares it.
Now block.py: top of ground 290 x276..299, 282 x300..307, 300 x308..371; face at 307|308 clean rows 282..299.
Quick proofs on r2b (outputs in r2/): ae.mjs b 3.67, guard 1st..5th 10/9/8/7/6; far_y.mjs demo 10 home, no dig 200 s
lost 0 at 160..238, 9 lost at 239; f_one.mjs 340 plays, max 4 home; reg/far.mjs lost 0 by 80 s; reg/dl.mjs dig1 from
16..40 s all 10 home; reg/f0.mjs 465 plays max 4 across; reg/tt2.mjs 0 walls of 1630/3272/2746 (30/60/50 fps).

## Step 3 (install): done. Next: step 4 (all measurements on the installed level) and 5 (sweep).
Installed blueprint (try/r2b), demo.js unchanged, built, start_flat.jpg = start.jpg; mask.bin same as try/r2b.
tests/sim.mjs: 10 home, 103.204 s. blueprint.py notes "floor steps of 7 to 9 units: (54,313) (299,290)": the lip's
rounded corner over the shaft, and the 8-unit step on the block. Looked at home-before-dark_masks.png and sketch.png:
the block reads as a stepped block (low slab, narrow tall edge on its far side), the drop is open under open sky.

## Step 4 (first pass) found one far-side drowning; shape mended (kerb), now installed. Measuring everything again.
First installed version (two rectangles, "kerb=0"): full results kept in r2/nokerb/ (sweep, solve, ga, lb, etc.) and
scratch/e2_nokerb.json. Failure: after a Build given at the burrow (x 160) the band walks over the block; an extra Guard
on a walker crossing its top (x 292.9..307.9, or at the face's foot x 308.2; t 11..21) turns the followers off the low
part into the pool (ga.mjs 160 10: 54 plays drown, up to 9). With the demo's Build (196) nobody drowned from the far side.
Mend (gen10 kerb=4, pen=10, now default): low part = kerb x 276..280 top 290, dip 280..290 floor 300, step 290..300 top
291, tall 300..308 top 282. Walkers sent back now turn at the kerb (10 above the dip). kerb=0 reverts to the manager's
B; kerb=0 square=0 equals trial_blueprint.json. Picture cost: the kerb reads as a thin ice post before the block.
Also: check/e.mjs's stage() counts an extra Guard as the solution's Dig, so its "stuck" Guard rows are not real
(one.mjs 7 15.13: 10 home); ga.mjs does not have that flaw.

## Steps 4, 5, 6 on the installed (kerb) level: done. Next: step 7 (report).
tables: home-before-dark_after.{txt,json} (sweep, row for row the same as the no-kerb sweep), summ.txt, ans.txt, why.txt,
rec.txt, home-before-dark_solve.txt, wins.txt, home-before-dark_fuzz{13,59,17,71}.txt, r2/*.txt (ae cfine xb nc dg ga_*
lb tt2 bl f0 f_one far far_y dl skip sol falls a block noguard). e.mjs grid: scratch/e2_kerb.json (read with zones.py).
