# R8 measurements: four rule sets (morning / now / r8b / mine)

Sets: cmp/<set>/critter/engine/rules.js. All outputs in cmp/results/. The lead's sweeps/fuzz were still running (sweeps_first.done absent), so one run at a time.

## 1. Stair table (results/stairtable_<set>.txt)
- morning: TOTAL: 24 stairs, 970 places, full tunnel 119, refused: nothing 526, refused: noWall 319, sliver 6; followers through 15 of 120
- now: TOTAL: 24 stairs, 970 places, full tunnel 125, refused: nothing 674, refused: noWall 171; followers through 25 of 120
- r8b: TOTAL: 24 stairs, 970 places, full tunnel 970; followers through 120 of 120
- mine: TOTAL: 24 stairs, 970 places, full tunnel 970; followers through 120 of 120
Command: nice node /home/claude/studio/burrow/rules8/stairtable.mjs <cmp/set/critter/engine/rules.js, absolute>  (unchanged script; it reads up-and-over from /home/claude/work/critter, whose mask.bin equals cmp's and whose level.json differs (diff shows door/wayIn picture fields that no rules.js mentions))

## 2. First finder's probe, of 201 tries (results/tunstair2_<set>.txt)
- morning tries 201 {"tunnelled":26,"refused: No wall ahead to tunnel.":161,"SPENT, under 200 cells dug":14}
- now tries 201 {"tunnelled":40,"refused: No wall ahead to tunnel.":161}
- r8b tries 201 {"tunnelled":201}
- mine tries 201 {"tunnelled":201}
Command: nice node /home/claude/studio/burrow/rules8/tunstair2_first_half.mjs <rules.js> <set>  (unchanged)

## 3. Random Tunnel gives (results/B_<set>_<level>.txt), 700 tries, seed0 1000. Cells: morning rules / set under test

| level1 | now | r8b | mine |
|---|---|---|---|
| right: refused, no wall | 505/505 | 505/500 | 504/504 |
| right: bored through | 170/170 | 170/172 | 171/172 |
| refused, unclear place | 16/16 | 16/8 | 16/12 |
| taken, bored, but my test saw no wall | 3/3 | 3/8 | 3/3 |
| given back | 1/1 | 1/2 | 1/2 |
| PARTIAL | 1/1 | 1/1 | 1/1 |
| REFUSED though a wall is in reach | 3/3 | 3/0 | 3/1 |
| SLIVER | 1/1 | 1/1 | 1/1 |
| bored, unclear place | - | 0/8 | 0/4 |

| long-way-round | now | r8b | mine |
|---|---|---|---|
| right: refused, no wall | 430/430 | 430/430 | 428/428 |
| refused, unclear place | 82/82 | 82/75 | 82/82 |
| right: refused, ice/stone | 71/77 | 71/92 | 73/91 |
| right: bored through | 83/84 | 83/94 | 82/84 |
| refused at ice/stone, other words | 20/14 | 20/0 | 21/3 |
| REFUSED though a wall is in reach | 11/11 | 11/2 | 11/11 |
| SLIVER | 2/1 | 2/0 | 2/0 |
| taken though ice/stone | 1/1 | 1/0 | 1/1 |
| bored, unclear place | - | 0/7 | - |

| home-before-dark | now | r8b | mine |
|---|---|---|---|
| right: refused, no wall | 549/549 | 549/545 | 550/550 |
| refused, unclear place | 15/15 | 15/7 | 15/15 |
| REFUSED though a wall is in reach | 40/40 | 40/2 | 39/27 |
| right: bored through | 58/60 | 58/98 | 59/73 |
| SLIVER | 2/0 | 2/0 | 2/0 |
| right: refused, ice/stone | 36/36 | 36/36 | 35/35 |
| bored, unclear place | - | 0/8 | - |
| taken, bored, but my test saw no wall | - | 0/4 | - |

The morning column differs a little between sets because the game is PLAYED (builds and all) with the set under test. B.mjs makes no forced tunnel: "REFUSED though a wall is in reach" is its own walk-ahead test (oracle), on the morning rules.
Examples (seed@time/lemming x,y dir; up to 5 a class; full list results/B_examples.txt and the B_ files):
- now level1, taken, bored, but my test saw no wall: 1016@15.55/4 57.3,296 -1 [null]; 1115@35.75/5 18.1,294 1 [null]; 1115@47.45/9 16.7,296 1 [null]
- now level1, given back: 1028@15.20/2 229.9,295 -1 [null]
- now level1, PARTIAL: 1075@14.57/8 38.1,165 1 [null]
- now level1, REFUSED though a wall is in reach: 1078@37.10/0 38.1,272 -1 [noWall]; 1101@49.85/2 43.0,272 -1 [noWall]; 1108@32.40/2 230.3,276 1 [noWall]
- now level1, SLIVER: 1133@35.90/2 349.7,286 -1 [null]
- now long-way-round, REFUSED though a wall is in reach: 1042@38.43/7 282.2,343 1 [hard]; 1103@25.10/9 313.3,324 -1 [noWall]; 1127@32.00/7 348.7,351 1 [building]; 1149@31.67/9 173.4,288 -1 [noWall]; 1162@47.40/9 30.6,351 -1 [noWall]
- now long-way-round, refused at ice/stone, other words: 1064@34.05/8 303.1,360 1 [nothing]; 1064@39.85/8 307.7,351 1 [nothing]; 1107@49.33/6 333.5,351 1 [nothing]; 1153@21.97/9 33.9,348 1 [noWall]; 1153@33.40/9 310.6,327 1 [nothing]
- now long-way-round, taken though ice/stone: 1202@34.95/5 332.2,465 -1 [null]
- now long-way-round, SLIVER: 1261@45.20/6 166.0,300 -1 [null]
- now home-before-dark, REFUSED though a wall is in reach: 1017@21.93/7 81.6,288 -1 [nothing]; 1017@26.87/5 213.5,297 -1 [noWall]; 1025@14.65/6 23.7,282 -1 [noWall]; 1025@16.50/5 26.9,282 -1 [noWall]; 1042@43.50/7 450.4,229 1 [noWall]
- r8b level1, taken, bored, but my test saw no wall: 1016@15.55/4 57.3,296 -1 [null]; 1030@21.97/9 153.0,282 -1 [null]; 1030@23.70/9 111.1,294 -1 [null]; 1030@26.40/9 45.7,276 -1 [null]; 1039@25.30/9 231.7,303 1 [null]
- r8b level1, given back: 1028@15.20/2 229.9,295 -1 [null]; 1108@32.40/2 230.3,276 1 [null]
- r8b level1, PARTIAL: 1075@14.57/8 38.1,165 1 [null]
- r8b level1, SLIVER: 1133@35.90/2 349.7,286 -1 [null]
- r8b long-way-round, REFUSED though a wall is in reach: 1042@38.43/7 282.2,343 1 [hard]; 1127@32.00/7 348.7,351 1 [building]
- r8b home-before-dark, taken, bored, but my test saw no wall: 1028@63.65/8 320.0,440 1 [null]; 1028@66.80/8 400.3,416 1 [null]; 1151@21.10/8 35.2,264 -1 [null]; 1208@28.75/8 441.5,228 1 [null]
- r8b home-before-dark, REFUSED though a wall is in reach: 1072@31.47/7 308.3,300 1 [hard]; 1167@29.02/5 438.3,440 -1 [hard]
Changes to copies (probes/B.mjs unchanged; probes/lib.mjs): NEW = cmp/$SET rules, OLD = cmp/morning rules, levels = cmp/now/critter/levels.
Command: cd cmp/probes && SET=<now|r8b|mine> nice node B.mjs <level> 700 1000

## 4. Followers after a Tunnel on real levels (results/fol_<set>.txt), 30 places a level, 5 walkers each
- now level1: through 130 of 150; places with a laid piece 0; where {"through":130,"home by the door before the tunnel":20}
- now long-way-round: through 148 of 150; places with a laid piece 0; where {"through":148,"home by the door before the tunnel":2}
- now home-before-dark: through 148 of 150; places with a laid piece 0; where {"through":148,"turned before the tunnel on ground":2}
- r8b level1: through 145 of 150; places with a laid piece 19; where {"through":145,"home by the door before the tunnel":5}
- r8b long-way-round: through 146 of 150; places with a laid piece 16; where {"through":146,"home by the door before the tunnel":4}
- r8b home-before-dark: through 150 of 150; places with a laid piece 25; where {"through":150}
- mine level1: through 125 of 150; places with a laid piece 0; where {"through":125,"home by the door before the tunnel":25}
- mine long-way-round: through 148 of 150; places with a laid piece 7; where {"through":148,"home by the door before the tunnel":2}
- mine home-before-dark: through 146 of 150; places with a laid piece 13; where {"through":146,"home by the door before the tunnel":4}
No walker is counted as died or "went on below" (the script's outcomes for a fall into a gap) in any set.
Changes: probes/third/{fol.mjs unchanged, rc/P.mjs unchanged, rc/lib.mjs: NEW = cmp/$SET, OLD and S2 = morning, FORCE = NEW (unused by fol), levels = cmp/now}.
Command: cd cmp/probes/third && SET=<set> nice node fol.mjs 30

## 5. Cross-runs (results/fair_*.txt; only FAIL lines are printed)
| run | passed / failed |
|---|---|
| mine's file on now | 1234 checks passed, 853 failed |
| mine's file on r8b | 1500 checks passed, 587 failed |
| r8b's file on mine | 607 checks passed, 126 failed |
| now's file on mine | 514 checks passed, 40 failed |
| own: now | 554 checks passed, 0 failed |
| own: r8b | 733 checks passed, 0 failed |
| own: mine | 2087 checks passed, 0 failed |
Command: cp cmp/<from>/critter/tests/rules_fair.mjs cmp/<on>/critter/tests/rules_fair_{r8,r8b,now}.mjs; cd cmp/<on>/critter && nice node tests/<copy> > ../../results/<name>.txt 2>&1
Grouping: rerun with `node --import cmp/probes/tagfail.mjs` (test files unchanged; tags each FAIL with its line; *.tagged.txt, same totals), then python3 -I probes/group.py (results/fair_groups_*.txt, 3 titles per group there; below, 2 titles per group, the leading "FAIL: " dropped).

### fair_mine_on_now (total 853)
- **222 fail: rules 8, B: a stair that stops short of the wall** `R8 gap 1, heading 1, given on the top piece: taken and spent, got noWall` `R8 gap 10, heading -1, given on the top piece: a full tunnel at height 64 (0 ground cells, rows 1000000000..-1, )`
- **8 fail: rules 8, E: ice or stone at the top** `R8 ice, gap 1, heading 1, given before the stair: refused as hard, kept, nothing changed; got noWall` `R8 ice, gap 1, heading -1, given before the stair: refused as hard, kept, nothing changed; got noWall`
- **12 fail: rules 8, F: a wall a walker would drop through the stair at** `R8 overhang, heading 1, given 20 before it: taken and spent, got nothing` `R8 overhang, heading -1, given 20 before it: taken and spent, got nothing`
- **2 fail: rules 8, G: turned by a guard on its way up** `R8 turned on its way, heading 1: a guard in its way, given back (4/4, Guard: stands still and turns the others back.)` `R8 turned on its way, heading -1: a guard in its way, given back (4/4, Guard: stands still and turns the others back.)`
- **16 fail: rules 8, H: thin plain ground is no floor to a tunnel** `R8 a floor 1 thick, heading 1, given 60 before the wall: refused as noWall, kept, nothing changed; got taken` `R8 a floor 1 thick, heading -1, given 60 before the wall: refused as noWall, kept, nothing changed; got taken`
- **6 fail: rules 8, I: nothing for nothing** `R8 the one that removed nothing is given back, once, with the line; the other is not (2/4, Dig: straight down, until it breaks through or meets ice or stone. | Dig: straight down, until it breaks through or meets ice or stone.)` `R8 two tunnels, one 0 behind the other, heading -1: none is spent having removed nothing (2 spent, 1 cut ground)`
- **22 fail: rules 8, L: stair pieces go only with ground** `R8 held, a dig on a piece 3 above the ground: no carve takes pieces without ground (3 of 64 did)` `R8 held, a second digger takes the thin floor under the pieces first: the pieces all stand (28 cells gone)`
- **12 fail: rules 8, M: no piece to be laid after all** `R8 the wall is carved away on its way to the stair end, heading 1: taken, on its way` `R8 the wall is carved away on its way to the stair end, heading -1: taken, on its way`
- **285 fail: rules 8, O: walls that lean out over open space** `R8 a wall cut back 3, 1 rows below the feet, gap 0, heading 1, given on the top piece: refused as noWall, kept, nothing changed; got taken` `R8 a wall cut back 6, 10 rows below the feet, gap 0, heading -1, given on the top piece: refused as noWall, kept, nothing changed; got taken`
- **20 fail: rules 8, P: stopped on its way to lay the last piece** `R8 a guard 0.5 short of the stair end, heading 1: given back (walk, 4/4, Guard: stands still and turns the others back.)` `R8 a guard 0.5 short of the stair end, heading -1: given back (walk, 4/4, Guard: stands still and turns the others back.)`
- **10 fail: rules 8, Q: the stair is lengthened while it is on its way** `R8 gap 6 and the stair lengthened by 6, heading 1: given back at the old end of the stair, spent 0 (walk at 48.0 of undefined, 4/4, )` `R8 gap 9 and the stair lengthened by 5, heading -1: given back at the old end of the stair, spent 0 (walk at 272.0 of undefined, 4/4, )`
- **6 fail: rules 8, R: stair pieces are not ground taken** `R8 nothing but pieces 16 ahead when the wall goes, heading 1: given back (3/4, Tunnel: straight ahead through snow or soil.)` `R8 nothing but pieces 16 ahead when the wall goes, heading -1: given back (3/4, Tunnel: straight ahead through snow or soil.)`
- **2 fail: rules 8, S: no sliver in random rooms** `R8 random rooms reach both boring and piece laying: 19 of 400 taken (18 bored through, 0 given back, a piece laid in 0), refused nothing 298, noWall 71, hard 12` `R8 random rooms: no tunnel spent on a sliver, 1 were: 72 (hanging 5,0, gap 0, 128 cells); 19 of 400 taken (18 bored through, 0 given back, a piece laid in 0), refused nothing 298, noWall 71, hard 12`
- **18 fail: rules 8, T: ice in its bite on a stair, snow where its way leads** `R8 ice above, 3 up on a stair that comes down to the wall, heading 1: taken and spent, got hard` `R8 ice above, 3 up on a stair that comes down to the wall, heading -1: taken and spent, got hard`
- **126 fail: rules 8, U: thin walls** `R8 a wall 1 thick, a pit 8 wide, stair gap 3, heading 1: taken and cut through, out into the gap; 20 of 20 wrong: 3+0 refused noWall; 3+0.25 refused noWall; 3+0.5 refused noWall; 3+0.75 refused noWall` `R8 a wall 8 thick before a dug shaft, stair gap 8, heading -1: taken and cut through, out into the gap; 20 of 20 wrong: 3+0 refused noWall; 3+0.25 refused noWall; 3+0.5 refused noWall; 3+0.75 refused noWall`
- **84 fail: rules 8, W: two tunnellers at a gap** `R8 two at gap 3, 0 apart, on the stair, heading 1: bored through once, no second spent on leftovers (refused / refused, spent 0)` `R8 two at gap 3, 0 apart, on the stair, heading -1: bored through once, no second spent on leftovers (refused / refused, spent 0)`
- **2 fail: rules 8, X: lumps before the wall are not the wall** `R8 lumps before the wall, heading 1: refused and kept, nothing cut, no piece laid (taken, 144 cells cut, 1 spent)` `R8 lumps before the wall, heading -1: refused and kept, nothing cut, no piece laid (taken, 144 cells cut, 1 spent)`

### fair_mine_on_r8b (total 587)
- **12 fail: rules 8, B: a stair that stops short of the wall** `R8 gap 6 on the way, heading 1: taken, walking to the stair end, nothing laid or cut yet` `R8 a ledge standing free in the gap, heading 1: refused as noWall, kept, nothing changed; got taken`
- **6 fail: rules 8, C and D: too far to a wall, or no wall at all** `R8 gap 11, heading 1, given on the top piece: refused as noWall, kept, nothing changed; got taken` `R8 gap 11, heading -1, given on the top piece: refused as noWall, kept, nothing changed; got taken`
- **16 fail: rules 8, H: thin plain ground is no floor to a tunnel** `R8 a floor 1 thick, heading 1, given 60 before the wall: refused as noWall, kept, nothing changed; got taken` `R8 a floor 1 thick, heading -1, given 60 before the wall: refused as noWall, kept, nothing changed; got taken`
- **24 fail: rules 8, L: stair pieces go only with ground** `R8 held, a dig on a piece 3 above the ground: no carve takes pieces without ground (3 of 64 did)` `R8 held, a tunnel from the far side takes the wall first, heading -1: the pieces all stand (6 cells gone)`
- **6 fail: rules 8, M: no piece to be laid after all** `R8 the wall is carved away on its way to the stair end, heading 1: taken, on its way` `R8 the wall is carved away on its way to the stair end, heading -1: taken, on its way`
- **249 fail: rules 8, O: walls that lean out over open space** `R8 a wall cut back 3, 1 rows below the feet, gap 0, heading 1, given on the top piece: refused as noWall, kept, nothing changed; got taken` `R8 a wall cut back 12, 5 rows below the feet, gap 0, heading -1, given on the top piece: refused as noWall, kept, nothing changed; got taken`
- **32 fail: rules 8, P: stopped on its way to lay the last piece** `R8 a guard 0.5 short of the stair end, heading 1: given back (tunnel, 3/4, Guard: stands still and turns the others back.)` `R8 a guard 0.5 short of the stair end, heading -1: given back (tunnel, 3/4, Guard: stands still and turns the others back.)`
- **20 fail: rules 8, Q: the stair is lengthened while it is on its way** `R8 gap 6 and the stair lengthened by 6, heading 1: given back at the old end of the stair, spent 0 (walk at 226.1 of 187.5, 3/4, Tunnel: straight ahead through snow or soil.)` `R8 gap 9 and the stair lengthened by 5, heading -1: given back at the old end of the stair, spent 0 (walk at 91.9 of 133.0, 3/4, Tunnel: straight ahead through snow or soil.)`
- **160 fail: rules 8, U: thin walls** `R8 a wall 9 thick, no floor from its column 0, on the flat, heading 1, from 3: refused, kept, nothing changed (0 taken, 0.25 taken, 0.5 taken, 0.75 taken, 1 taken)` `R8 a wall 9 thick, no floor from its column 0, on the flat, heading -1, from 3: refused, kept, nothing changed (0 taken, 0.25 taken, 0.5 taken, 0.75 taken, 1 taken)`
- **60 fail: rules 8, W: two tunnellers at a gap** `R8 two at gap 3, 1 apart, on the stair, heading 1: bored through once, no second spent on leftovers (bores 777 / bores 63, spent 2)` `R8 two at gap 3, 1 apart, on the stair, heading -1: bored through once, no second spent on leftovers (bores 777 / bores 63, spent 2)`
- **2 fail: rules 8, X: lumps before the wall are not the wall** `R8 lumps before the wall, heading 1: refused and kept, nothing cut, no piece laid (taken, 880 cells cut, 1 spent)` `R8 lumps before the wall, heading -1: refused and kept, nothing cut, no piece laid (taken, 880 cells cut, 1 spent)`

### fair_r8b_on_mine (total 126)
- **12 fail: R1, R3: a job that took no ground, because another had it first, comes back** `R1 heading 1: tunnel stopped by ice with nothing taken: back, and the reason stays (3/4, It never reached the wall, so the tunnel is given back.)` `R1 heading -1: slant stopped by ice with nothing taken: back, and the reason stays (3/4, It never reached the spot, so the slant is given back.)`
- **32 fail: R2: the foot of a stair joins the ground its builder stands on** `R2 heading 1 at a sharp brink over water: no empty column between the bank and the stair, 20 of 60 starts had one (0 refused)` `R2 half a unit short heading 1: one piece from column 160 to 176, got 162 to 176, builder at 170.5`
- **8 fail: 2.6, R3: a stair, or a thin floor, is a floor to a tunneller** `R3 heading 1: through a wall on a floor 1 thick (x 116, y 100, 1260 cells left)` `R3 heading -1: through a wall on a floor 1 thick (x 204, y 100, 1260 cells left)`
- **74 fail: 2.6, R3: on a stair a Tunnel is for the wall the stair leads to** `R3 heading 1, a crack of 11 before the wall: through it, the stair whole, three follow: 24 of 24 wrong, -30::noWall | -23::noWall | -16::noWall` `R3 heading -1, a crack of 18: refused and kept: 5 of 24 wrong, 12:nothing not noWall | 33:nothing not noWall | 54:nothing not noWall`

### fair_now_on_mine (total 40)
- **32 fail: R2: the foot of a stair joins the ground its builder stands on** `R2 heading 1 at a sharp brink over water: no empty column between the bank and the stair, 20 of 60 starts had one (0 refused)` `R2 half a unit short heading 1: one piece from column 160 to 176, got 162 to 176, builder at 170.5`
- **8 fail: 2.6, R3: a stair, or a thin floor, is a floor to a tunneller** `R3 heading 1: through a wall on a floor 1 thick (x 116, y 100, 1260 cells left)` `R3 heading -1: through a wall on a floor 1 thick (x 204, y 100, 1260 cells left)`

## Not run
- Nothing on the list was skipped; the B2.mjs fallback was not needed. No forced-tunnel comparison (B.mjs has none). fol.mjs run at its default 30 places only.
