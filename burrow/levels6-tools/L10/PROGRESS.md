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
