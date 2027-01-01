# THIRD CHECK. Rules: snap6/critter unless said
- final/recheck2 (named in the brief) does not exist. fifthbuild/recheck2 is it, moved (NEW=snap5). lead7/recheck2 is the lead's own snap6 run. My rc/ = check2's original probes, NEW pointed at snap6, always-yes copy built by me from snap6.
- A: E4 pits all rows = this morning, both ways; stair gap0 rows = snap2 (morning took slivers there for walls 8+). Second wall 80 on: given back. F3 gap pairs: both spent 0 of 21 (snap3 19), flush 5 of 7 as snap2.
- B: P.mjs rooms 9000: slivers 6, getsIn-alone refusals 1201, thin 18, 190-399 70. Real 7100: slivers 0, thin 0. Same as lead7 run. R.mjs 3400: slivers 0, ONE dig-down try 190-399 refused only by snap6.
- My probe M.mjs, seeds 901-903, 12,000 rooms: slivers snap6 50 / snap3 56 / snap2 1171 / morning 631; lump cut but real wall left 177 (snap3 124); refused by getsIn alone though forced opens: 4; forced 190-399: 220.
- Dig Down 521/70.1: forced 357 cells, refused only by snap6: floor lost exactly at face+9, test order.
- C: comment "real tunnel loses its floor at the same column's edge" FALSE when no floor at first step; made case floor 6 deep, wall 8 thick, x 128.83: one-column skin left, tunnel spent. Open stops also differ by one column.
- Off stairs, real levels, 10,000 places (1000 a level), morning v snap6: tunnel differs at 27 (11 slivers refused, 16 now walk on to the wall and bore 190+), dig and slant at 0.
- D: up-and-over A.mjs rows = snap2 = snap3, followers 825/825. B2 tables = snap3 except First Snow 3 tries (seeds 2091, 2114, 2144) where snap6 spends 48/45/45 cells as morning; snap3 2310/back/back.
- C off stairs rooms: 7099 tunnels 6563 same; refused instead of sliver 402, instead of 190-399 125; dig/slant 0 of 2366.
- D followers: First Snow 125/150 (25 went home by the red door at x 412 first), Level 9 143/150 (7 home by door first), Level 10 150/150; no one turned, stuck or died.
- E: rules_fair snap6 2085/0, morning 1157/928; sims identical; 7 replays exit 0. Breaks: getsIn yes 521, no 969, through true 521, begin no ask 24, FACE AS FIRST GROUND: NOT CAUGHT (2085/0).
# THIRD CHECK of rules 8 (snap6/critter/engine/rules.js unless said)

**Verdict: I found no fault in the rules that must hold this back. One thing must be mended in the checks: `rules_fair` does not notice if the "wall's face" change is undone. The second checker's FAULT 1 and DOUBTS 1 and 2 are gone. One comment in `getsIn` is false, and there are 8 doubts, two of them seen on real levels.**

Setup: `final/recheck2/` does not exist. I used check2's original probes, with NEW pointed at snap6 and my own always-yes copy. snap5's results I read from `fifthbuild/recheck2/out`. In the old probes' printouts the column "snap3" means snap6.

## A. The second checker's findings
- **FAULT 1 (thin walls before pits): gone.** All 25 pit rows of E4 read as this morning; heading left gives the same. Walls 2 to 10 thick before a really dug shaft: same cells as this morning (wall 5: 105).
- E4's stair rows are not as this morning, and should not be. Flush: morning takes 147-cell slivers at walls 8 to 12, snap6 cuts through. Gap 5: morning refuses all 12, snap6 opens all 12.
- **DOUBT 2 (second wall 80 further on): gone.** Given back.
- **DOUBT 1 (two tunnellers at a gap): gone.** Both spent in 0 of 21 (snap2 0, snap3 19). Flush walls: still 5 of 7, the second on 21 to 63 cells, as snap2.
- 2,000 real pairs, both spent: morning 312, snap2 110, snap6 110. The lesser under 190 cells: 37 / 29 / 29.

## B. getsIn against the real tunnel
Classes: *sliver* = spent, under 190 cells, wall still ahead, not stopped by ice, stone or edge. *Opened* = the wall is cut through.

Its probes:
| | snap3 | snap5 | snap6 |
|---|---|---|---|
| real levels, 7,100 places + 3,400 in play: slivers taken | 0 | P: 0 (R not read) | 0 |
| rooms, 9,000: slivers taken | 3 | 11 | 6 |
| rooms: refused by getsIn alone | 1314 | 1290 | 1201 |
| of those, forced: thin wall opened | 97 | 72 | 18 |
| of those, forced: 190 to 399 cells | 88 | 97 | 70 |
| of those, forced: 400 or more | 0 | 0 | 0 |

Real levels, P, refused by getsIn alone: First Snow 6, Level 9 5, Level 10 34, other seven 14. Forced: 56 slivers, 3 of 271 cells (Level 9, seed 9, no. 515, 592, 646: a ceiling over a stair is nibbled, refusal right). All 18 "thin wall opened" are rooms of the 'hole' shape (ragged slots inside a wall).

My own probe (`M.mjs`, seeds 901 to 903, 12,000 rooms, all the shapes you named, 40% on a stair; "opened" judged by the columns cut and a walker sent after):
| | morning | snap2 | snap3 | snap6 |
|---|---|---|---|---|
| sliver | 631 | 1171 | 56 | 50 |
| a lump before the wall cut, the real wall left | 41 | 183 | 124 | 177 |
| opened | 5867 | 8186 | 6618 | 8201 |
| refused | 5208 | 2085 | 4971 | 3417 |

Refused by getsIn alone, forced: 1108 slivers, 220 of 190 to 399 cells (largest 398), 4 opened (3 of them only a lump), none 400 or more.

(i) on real levels: none. (ii) on real levels, 190 or more: the three ceilings above, and this one:

**Dig Down, R probe, seed 521, 70.1 s, lemming 3 at x 277.3, y 359, facing right.** Forced 357 cells. Morning, snap2 and snap3 take it; only snap6 refuses.
```
 xxxxxxxxxxxxxxx..............ooooooooooooooooo xxxxx   o = what it would take
 xxxxxxxxxxxxxxx@.............ooooooooooooooooo xxxxx
 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx  floor 10 to 11 deep
 xxxxxxxxxxxxxxxxxxxxx......................xxxxxxxxx  cave
```
The face is column 291 and the floor goes at column 300, exactly 9 in. The floor test stands before the "9 columns" test, so it is refused. By number 6 as written that is right.

Three worst made cases (pictures in `M_90x.json`, `rc/out/worst.txt`):
```
1. refused, would open: stair to a slab 12 thick leaning out (seed 901 no. 358). Forced 235 cells and a walker gets past.
   snap2 and snap3 take it. 1 in 12,000.        ========xxxxxxxxxxxx
2. taken, then a sliver: slab overhead, coming down steeper than 45 degrees, over a stair (40 of the 50; 42 to 184 cells)
        xxxx
            oooo
   =============....xxxx
3. taken, only a lump cut: floating lump, then the stair's end, then the wall (102 cells, falls off the stair; 156 on stairs, 21 off)
      xxxoo      oooo
      xxxoo  ==================
```

## C. Line by line
- **The comment "the real tunnel loses its floor at the same column's edge ... so has cut to the same column" is false in one case:** when there is no floor already at the first step. Then the step length decides. It can also flip "open", so the reach is 7 instead of 19. Made case: floor 6 deep, wall 8 thick, walker at x 128.83: the dry run says yes, the real tunnel at 1/60 or 1/30 s takes 147 cells and leaves a skin one column thick; at 1/50 s it opens the wall. 210 of 6,144 such tries (among them walls 8 thick from 1 to 7 away, and 2 thick from 6 away). Once it has walked one step on floor the claim held in 1,306 of 1,306.
- "Open" stops differ by one column in 54 of 2,002, by 4 in 1. I saw no sliver from it.
- **Yes where the real tunnel stops at once:** the skin above; roof slabs and lumps (`floorAt(x + 8)` says yes to any nibble over good floor). I found no other reason.
- **No where the real one runs through:** the leaning slab; the 9-column edge. None at 400 or more.
- `through` counts one free column as room, so a slit one column wide in a thick wall would pass (from reading; not built).
- Direction left, level sides, `w0`: no wrong column found (E4 mirrored; gaps 0 to 11 both ways in my rooms).
- `begin()` does not ask `atHand`, `giveTunnel()` does. I found no harm from it.

**Changes off stairs since this morning.** 10,000 places on the ten real levels: Tunnel differs at 27, Dig and Slant at 0. 7,099 made rooms: Tunnel differs at 536, Dig and Slant 0 of 2,366 each.
| change | real | rooms | made case | meant |
|---|---|---|---|---|
| sliver, now refused | 11 | 402 | thin floor 4, wall 13 | yes (6) |
| 190 to 399 cells with the wall left, now refused | 0 here; Dig Down above | 125 | floor 9 deep from 2 in, wall 30: 210 cells | yes (6), but see doubt 1 |
| sliver from a ledge, now walks on to the wall and bores 190 or more | 16 | 8 (opened) | floor 8 deep, wall 7: 42, now 147 | yes (6) |
| spent on nothing, now refused | 0 | 1 | floor 3 deep, wall 30 | yes (4) |
| second tunneller, 0 cells, now given back | not counted | E6, 10 and 25 behind | wall 20 thick | yes (4) |
| floor becomes a stair inside the wall: goes on | not counted | E6: 798, now 2730 | cavity 30 wide | yes (1) |

## D. Real levels
Up-and-over: every row the same as snap2 and snap3 (bored 532 / 279 / 299 / 121, no sliver, none refused in reach); followers 825 of 825.

700 tries a level, morning / snap2 / snap3 / snap6:
| | First Snow | Level 9 | Level 10 |
|---|---|---|---|
| bored | 167/169/167/169 | 62/68/90/90 | 102/113/113/113 |
| sliver | 0/0/0/0 | 0/4/0/0 | 5/20/0/0 |
| refused in reach | 2/0/0/0 | 37/28/9/9 | 36/10/30/30 |
| refused, no wall | 511 in all | 407 in all | 501 in all |
| refused, ice/stone | 0 | 78/97/97/97 | 13 in all |
| ice/stone, other words | 0 | 22/3/3/3 | 0 |
| unclear, refused | 16 in all | 62/58/62/62 | 6 in all |
| unclear, bored | 0 | 0/3/0/0 | 0 |
| given back | 3/3/5/3 | 0 | 0 |
| bored, its test saw no wall | 1 in all | 0 | 0 |

Every snap6 try that is not "right" was also there in snap3:
- Level 10, 30: 20 at the left wall (forced under 190 cells, wall left): right. 3 at a face leaning back (4046 twice, 4055): not from getsIn, it could bore 280 to 306. 7 "hard" off the stair: could bore 378.
- Level 9, 9: 8 forced under 190, right. 1 "hard" off the stair (3020), could bore 798. 3 in other words: wall is ice, right.
- Unclear, 84: 4 fall to getsIn alone (two of 271 cells, two under 190). The other 80 are refused with getsIn always yes too; I did not look at them one by one.
- First Snow, 3 given back: the wall had been cut by another. 1 bored 344 cells.

**New against snap3, First Snow, 3 tries of 2,100** (seeds 2091, 2114, 2144): the Tunnel is spent on 48, 45 and 45 cells of leftovers of another's cut. Morning the same. snap3 gave two back and bored 2,310 at a wall further on with the third. My classes call these "bored", so the sliver row does not show them.

**Followers on real levels (new, `fol.mjs`; 30 tunnels of 190 cells or more a level, begun on a stair or a laid piece; five walkers at the foot):**
| | got to the tunnel's end | the rest |
|---|---|---|
| First Snow | 125 of 150 | 25 went home: the red door stands before the tunnel |
| Level 9 (8 with a laid piece) | 143 of 150 | 7 went home, same reason |
| Level 10 (14 with a laid piece) | 150 of 150 | |

None turned back, fell or died. Most of these tunnels end at the level's edge or at ice (First Snow 30, Level 9 30, Level 10 27 of 30), so "got through" there means "got to the end of it".

## E. Numbers
- `rules_fair`: snap6 2085 pass, 0 fail. Morning's rules: 1157 pass, 928 fail. As said.
- Ten sims: identical in snap6 and pristine, ten home in each. Seven replays: none fails.
- Fuzz seed 8087, 300 games each on the five levels: 0 failed games on all five.

| break | rules_fair fails |
|---|---|
| getsIn always yes | 521 |
| getsIn always no | 969 |
| `through` always true | 521 |
| `through` always false | 132 |
| **face = first ground of any kind** | **0: NOT CAUGHT** |
| begin() without asking getsIn | 24 |

## FAULTS
1. **The checks do not guard the new "wall's face".** With the old face put back, all 2085 still pass, yet 25 of 10,766 tries come out otherwise (21 in my rooms: 7 slivers, 14 of 190 cells or more; 4 in check2's rooms; 0 on 2,000 real places). Mend: add one check. Made case: stair, gap 4, wall 40 thick; one lump 12 columns before the wall, 5 wide, 5 to 8 up; one 4 before it, 4 wide, 4 to 13 up; walker 14 from the stair's end, heading left. snap6 refuses; the old face takes it and spends 135 cells.

In the rules themselves: none that I would hold them back for.

## DOUBTS
1. **The 9-column edge.** A tunnel whose floor goes exactly 9 columns in is refused though it would take up to 357 cells. Real: 1 in 10,500 (Dig Down), and it was taken this morning. If you want it back, put the 9-column test before the floor test; I did not try that.
2. **Leftovers are spent again:** 3 of 2,100 real tries (First Snow), 45 to 48 cells. Follows from number 7; as this morning.
3. **Skin one column thick from a thin ledge** (C). No sliver in 10,500 real tries. I tried a mend: it refuses 50 good tunnels in 8,886 rooms, so I do not advise it. Correct the comment.
4. **A lump before a gap:** the lump is cut, no piece is laid, the lemming falls short of the wall. 156 of 12,000 rooms on stairs, more than snap3; none seen on real levels.
5. Roof slabs nibbled from a stair: 40 of 12,000 rooms; none on real levels.
6. Leaning slab that could be opened is refused: 1 of 12,000; snap3 took it.
7. Two tunnellers at a flush wall: still 5 of 7. Ice in the bite off a stair: still 8 of 2,100. Both as before.
8. TAPS.md does not have today's rules.

## NOT CHECKED
The page in a browser. The sweeps and the fuzz seeds now running. A slit one column wide (reading only). Most of the 70 and 220 made-room refusals of 190 to 399 cells one by one (sorted by machine; I looked at a handful). 80 of the 84 unclear tries one by one. Check2's `C.mjs` (endless rounds) and `D.mjs` (number 8) on snap6; of number 8 I ran only the made cases in E2, which come out as meant. Followers through tunnels begun off stairs, and with guards or other lemmings about. The new checks one by one. Steps longer than 1/14 s.

What I decided: the missing folder's stand-in, as above. My judge was wrong at first (it called opened pits slivers); I mended it and re-ran all three seeds, and only those numbers are here. I also took a rounding to one decimal out of my copy of `P.mjs` before counting columns. While the fuzz ran I ran other probes beside it, so not always one at a time. Everything I made is in `check3r/`, save one scratch file in /tmp/claude-0, now deleted.
DONE
