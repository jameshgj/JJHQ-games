# Level 13 step-by-step: measurements (scripts and logs are in this folder)
## MAIN FINDING: the Guard is not needed (three Builds, all ten home)
- A Build to a RIGHT-going walker at x 412..412.9 or 422..422.9 (floor, by the deep hole) bridges to the far wall; walkers turn back, nobody lost.
- Each stretch is 0.9 units: 2.0 units in all, 0.08 s of game time per walker per pass (`node bridge3.mjs`, 240 fps, steps of 0.1).
- After it, two more Builds: all 602 windows (x1 219..302, x2 90..195) bring TEN home, from each of 5 tried bridge starts (`node bridge2.mjs`).
## 1. Fuzz: `node tests/fuzz_rules.mjs --level step-by-step --games 1000 --seed S` (fuzz_S.txt)
- Seeds 13, 59, 17, 71: failed games 0 each; all exit 0. (won 185/179/162/166; guards that fell 0.)
## 2. Solver: `node tests/solve.mjs step-by-step report --sims 8000 --seed 1|2` (solve_N.txt, step-by-step_N.json)
- Demo passes, 10 home. 8000 games tried per seed; passing runs 1023 (seed 1), 733 (seed 2).
- Job sets that passed (both seeds): guard + build x2; build x3; guard + build x3. None with fewer than two Builds.
- No Guard (build x3, 10 home; `node replay.mjs step-by-step_1.json "build x3"`): Build #0 at t 8.3, x 422.6 going right (the bridge);
  #4 at t 24.9, x 228.1 going left on the floor; #6 at t 52.2, x 134.3 going left, 30 up on the stair.
- Every passing run replayed (`node allwins.mjs 1|2`, the same search): NO pass without a Build begun on a stair.
  seed 1: guard+build x2 156, guard+build x3 787 (624 with one stair start, 163 with two), build x3 80 (one stair start each).
  seed 2: guard+build x2 181, guard+build x3 517 (401 / 116), build x3 35 (one each).
## 3. Frame rates: `node m3.mjs` (m3.txt; x1 219..302 and x2 to 195 in steps of 3)
- Guard 370 at 20, 30, 60 fps: 602 games each, all ten home.
- At 30 fps: Guard 252: 330 games; 275: 459 (35 more: second never given); 330: 602; 425: 602. Not ten home: NONE anywhere.
## 4. One stair: `node m4.mjs` (x 0..480 in steps of 0.5; 20, 30, 60 fps)
- Guard 370: left 552 Builds given, right 601-602: NOBODY home. No Guard: right 360-361 given (left: no walker goes left): nobody home.
## 5. The Guard given elsewhere: `node m5.mjs` (every walker, every 0.5 s to 40 s; demo's Builds)
- 152 Guards given, none refused, none on a stair: no walker goes left, so no demo Build and no stair, before the Guard is placed.
- All given going right on the floor. Every loss is a fall at x 430 (the hole). All games end "over" (nobody stuck).

| home/lost | games | Guard x | Guard t (s) | falls t (s) |
|---|---|---|---|---|
| 10/0 | 16 | 260.4..427.8 | 1.03..8.53 | - |
| 9/1 | 15 | 255.7..427.3 | 2..9.03 | 10.57..10.57 |
| 8/2 | 16 | 250.8..424.1 | 3.03..10.53 | 10.57..11.1 |
| 7/3 | 14 | 258.4..422.1 | 4.53..11.03 | 10.57..12.73 |
| 6/4 | 15 | 253.2..420.5 | 5.53..12.53 | 10.57..13.3 |
| 5/5 | 16 | 259.8..429.5 | 7.03..14.53 | 10.57..14.87 |
| 4/6 | 15 | 255.8..428.7 | 8.03..15.03 | 10.57..16.5 |
| 3/7 | 16 | 250.8..426.4 | 9.03..16.53 | 10.57..17.03 |
| 2/8 | 14 | 258.5..423.3 | 10.53..17 | 10.57..18.63 |
| 0/10 | 15 | 253.2..421.9 | 11.53..18.5 | 10.57..28.47 |

## 6. Player's time: `node m6.mjs` (Guard 370, 30 fps, to 120 s)
- Second Build spot (x 115..195, left, 3+ up), first Build at 240, from 21.2 s: a walker is there 67.5% of the time; longest without 5.6 s;
  stay of one walker: shortest 0.17 s, usual (median) 3.3 s, longest 3.5 s (37 stays).
- First Build spot (x 218..302, left, floor), from 6.4 s: 58.4%; longest without 11.1 s; shortest 3.3, median 3.5, longest 3.7 s (43 stays).
- The rules set `stuck` (card "No way on from here") at 50.1 s if the second is never given, 38.7 s if the first is not. Nobody is lost.
  The game steps on under the card (engine/view.js step() stops only for paused/over; not tried in a browser).
## 7. Longest fall survived: `node m7.mjs` (m7.txt; FATAL is 175)
- Demo (all taps at once): 36.0 (10 home, one landing). haz.mjs's games (8265, default arguments): 38.5 (Guard 240, extra Build t 12 to #8).
- Same haz games: ten home 7055; lost 1, home 9: 852; none home, none lost (stuck): 335; other: 23.
