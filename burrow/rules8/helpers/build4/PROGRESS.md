# build4 PROGRESS
- done: before/ saved; Q changed; U V W added; new file 2085 checks, 2053 pass 32 fail (all "pit 8 wide"); on snap3 rules 234 fail (fair_on_snap3.txt)
- in hand: measurements 1-7
- next: report
REPORT (build4). Checks brought to the rules as they are; measured again. engine/rules.js and tests/fuzz_rules.mjs untouched (identical to snap4). Only tests/rules_fair.mjs edited.

HEADLINE: my new checks show 32 failures, and the probes show a worse thing: edit (a) (the new floor-lost line in getsIn) now refuses walls that the tunnel would remove completely, which snap3 took. I would not hand on without mending it.

## Checks
rules_fair now: 2085 checks, 2053 pass, 32 fail (all "a pit 8 wide"). Before: 1693 (1679/14). Added 392, changed 16. Failing on snap3's rules: 234 (1851 pass of 2085).

Changed (section Q, 16; the comment says the last round had it walk on and why that was undone):
- 6 twig cases (gap 6+6, 6+3, 9+5; both ways). Was "walks on and tunnels there, spent once" -> now "given back at the old end of the stair, tunnel line, spent 0". Was "lays only what is still missing" -> now "nothing laid or cut, walks on, the wall turns it".
- 4 builder cases (gap 9, 10; both ways). Was "walks on up it and tunnels there" -> now "given back at the old end". ("the builder lays one piece" kept.)
Added in Q (4): "nothing laid or cut, walks on, the wall turns it" for the builder cases.
Added U (288): 96 pit (th 1,3,5,8 x wd 8,12,16 x flat, stair gap 0,3,8 x both ways; each is distances 3,22,26,40 x 5 quarter places); 32 dug shaft; 160 slivers (th 9 from column 0; th 12, 40 from columns 0 and 1; flat and stair; per distance).
Added V (16): wall 5 or 20 thick, both ways. Added W (84): gaps 3,6,9 x on/before stair x 7 spacings x both ways.

Two decisions of mine in U:
- Pit 8 wide: by the letter of (a) the far side (tall snow) lies in the strip, so "refused"; you expected "taken" and the tunnel does clear the wall. I assert "taken"; they FAIL. With only floor-level snow beyond the pit, 8 wide is taken.
- Slivers on a stair from 22+ back: the code answers 'nothing' ("nothing there to dig"), not 'noWall', because its bite there is stair pieces only. I accept either at those places; kept/unchanged is asserted. See DOUBTS.
Fraction of a unit: in the probed cases no answer flipped among the five quarter places at one distance. It does flip with distance (8 wide pit: wall 5 taken from 22, refused from 3; wall 8 taken from 3 and 22, refused from 26 and 40).

New/changed checks that pass on snap3 too (174 of 408): 160 sliver checks (snap3 already refused these; they guard the other side, and all 160 fail on a copy with getsIn always yes); 8 in V (set-up: taken, carved away); 6 in W (spacing 20, where snap3 also gave the second back). The other 234 fail on snap3.

## Measure
1. rules_fair: 2053 pass, 32 fail; full list in fair_new.txt. All 32: "R8 a wall {1,3,5,8} thick, a pit 8 wide, {on the flat | stair gap 0,3,8}, heading {1,-1}: taken and cut through", refused noWall (stair gap 0, wall 8, from 22: 'nothing').
2. Sims: ten home; 78.809 70.366 50.292 58.182 87.947 34.609 44.753 83.909 79.829 97.552 (as required).
3. Stair table: 970 of 970 full tunnel, followers 120 of 120.
4. First checker's probes (recheck/). SLIVER and PARTIAL: 0. This morning / snap2 / snap3 / now:
| up-and-over | bored | sliver | refused in reach | right refusal |
| builder | 3/532/532/532 | 73/0/0/0 | 456/0/0/0 | 45 all |
| builder, low | 279 all | 0 | 0 | 0 |
| on stair, facing | 30/299/299/299 | 26/0/0/0 | 243/0/0/0 | 41 all |
| before, facing | 27/121/121/121 | 9/0/0/0 | 85/0/0/0 | 9 all |
| facing away | 0 | 0 | 0 | 470 all |
Followers now 825 of 825. A.txt is identical to build3's.
700 tries a level. B.mjs (as asked, keeps builder/guard tries) is in B_*.txt; the table below uses the second checker's B2.mjs (recheck2/out/B2_*), which is what his table came from:
| | First Snow | Level 9 | Level 10 |
| refused, no wall | 511/511/511/511 | 407/407/407/407 | 501/501/501/501 |
| refused ice/stone | 0 | 78/97/97/97 | 13/13/13/13 |
| bored | 167/169/167/166 | 62/68/90/90 | 102/113/113/113 |
| sliver+partial | 0/0/0/0 | 0/4/0/0 | 5/20/0/0 |
| refused in reach | 2/0/0/0 | 37/28/9/9 | 36/10/30/30 |
| ice/stone other words | 0 | 22/3/3/3 | 0 |
| unclear refused | 16/16/16/16 | 62/58/62/62 | 6/6/6/6 |
| unclear bored | 0 | 0/3/0/0 | 0 |
| given back | 3/3/5/6 | 0 | 0 |
| bored, its test saw no wall | 1/1/1/1 | 0 | 0 |
5. Second checker's probes (recheck2/; snap3 figures from his report).
B(i) taken, then a sliver: real 0 of 10,500 (7,100 P + 3,400 R) both. Made rooms: snap3 3 of 9,000; now 2, both seed 22:
 no 2237, 152 cells (morning: sliver 47). Low lip before a block, heading left:
   xxxxxxxxxxxxxooooooo.......
   xxxxxxxxxxxxxooooooo.......
   xxxxxxxxxxxxxoooooooooooo..   <- stair lip
   xxxxxxxxxxxxxxxxxxxxx======
 no 2400, 9 cells (morning refused 'hard'). 3-thick wall with ice in it:
   ..........xxx....
   ..........x##....
   ooooooo==xxx.....
   =====xx=xxxx.....
B(ii) refused by getsIn alone, then forced (snap3 -> now):
| | tries | refused | sliver | 190-399 | thin wall opened | small, out | 400+ |
| First Snow | 1200 | 6->6 | 6->6 | 0 | 0 | 0 | 0 |
| Level 9 | 1200 | 5->5 | 2->2 | 3->3 | 0 | 0 | 0 |
| Level 10 | 1200 | 34->34 | 34->34 | 0 | 0 | 0 | 0 |
| other seven | 3500 | 14->14 | 14->14 | 0 | 0 | 0 | 0 |
| made rooms | 9000 | 1314->1606 | 1108->1115 | 88->97 | 97->98 | 20->295 | 0->0 |
(plus 1 given back in rooms, both). Thin wall opened, now not 0: all 98 are rooms, sorted by machine: 97 have ground only beyond the last column cut (95 one column on, 1 three, 1 five; 96 of the 97 snap3 refused too), 1 is the off-by-one (FAULT 1). Four looked at by eye.
Of these refused rooms (recheck2/out/wide.txt), snap3 TOOK 285: 275 "small, out" and 9 "190-399" where the forced tunnel cut every cell of the strip (284, FAULT 1), and 1 thin-wall case.
R (3,400 real tries; my split: First Snow, 9, 10, Turn Back, Two Ways Down 500 each, Dig Down, Soft Landing 450 each; seed 500): slivers 0 (mine of snap3 run side by side: 0). Refused now and taken by snap3: 4, all Turn Back. The thin-wall case he met (First Snow seed 517, t 29.4, lem 9) is still refused.
E, off-stair changes:
 1 thin floor, wall 9 or 40: refused (meant). Wall 7 is now refused too, though a 7-thick wall is wholly cut (FAULT 1).
 2 thin wall before pit: E2 (14 wide) taken; E4 pits 13,16,18,24 all taken; pit 8 refuses the thinnest walls, up to somewhere between 2 and 9 thick depending on distance (FAULT 2); dug shafts and stair+shaft all opened.
 3 two walls 3 thick on thin floor: opens the first again (63).
 4 wall gone, second 80 on: given back.
 5 floor becomes a stair: goes on (2730), as snap2/snap3.
 E5 (carried up by a longer stair): given back 6 of 6 at gap 10 though re-given there it is TAKEN (his doubt 4; now intended by (b)).
 E6 two on plain ground 3 apart, second wall: [357,63] spent 2 on morning, snap2, now.
F3 made, gaps 3,6,9: both spent with second under 168: snap2 0 of 21, snap3 19 of 21, now 0 of 21. Flush (gap 0): 5 of 7 (as snap2, snap3).
F3 real, 2,000 pairs, morning/snap2/snap3/now: both spent 312/110/119/110; lesser under 190 cells 37/29/30/29.
C (900 games, seeds 81000+, 19,809 gives; his 19,797): highest begin per job 2 (his 4); longest aim 18.4 s (16.6); no aim after 60 s, no double return, no count above the level's (reports 0).
D number 8: rooms 1,842 gives (same), 465 now taken (463); under 190 cells: 5 on ice, 17 at the edge (same). Real, 1,200 a level: 239 gives (same), 14 taken (same), none under 190.
6. Seven replays: exit 0, none fails. Fuzz seed 5, 200 games each: failed games 0 on level1 (won 30, lost 32), long-way-round (43, 123), home-before-dark (47, 94), two-ways-down (36, 5), stand-guard (38, 136).
7. rules_fair_step4.diff (199 lines).

## FAULTS IN THE RULES
1. NEW with edit (a): the strip counts columns the tunnel itself removes (column floor(x+7) is cut; the real tunnel, stepping on, can take the next too). Walls wholly removable are refused; snap3 took them.
 Made (build4/edge.mjs; edge_snap3.mjs runs it on snap3): wall 8 thick, floor 6 deep under it from its face; wall 9 thick, same from its 2nd column: refused now, forced takes all 168/189 cells, snap3 takes them. (Wall 7 on an all-thin floor, E2, the same.)
 How often: Turn Back seed 519 (4 of 500 R tries, one spot: t 30.8-41.9, 195 cells, both strip columns cut by the real tunnel; run recheck2/Rd3.mjs turn-back 500 500); made rooms 284 of 9,000 that snap3 took (275 of them under 190 cells).
 An untested idea: let the strip begin beyond the last column the real tunnel reaches (at least one column further than now). It would need the sliver probes again.
2. A wall before a pit 8 wide with tall snow beyond is refused (the strip's far end, x+8.5, touches the far side). The 32 failing checks; same on snap3. The same line refuses the checker's real case, First Snow seed 517: a 1-column wall, then a gap with a low floor part-way, the far side one column past the cut.
Older, not from today's edit, listed because they miss the checker's measures:
3. Two tunnellers at a FLUSH wall both spent, the second on 21-63 cells (build4/flush_two.mjs: 1,470 cells, 2 spent, spacing 1-24). Since snap2. Also plain ground with a second wall close behind (E6, since this morning).
4. 2 slivers in 9,000 made rooms (above); none on real levels.

## DOUBTS
- At a wall that leans out, from a lower stair piece, the words are "There is nothing there to dig." with a wall in view (his doubt 7).
- A tunnel that has floor for a second is taken even if the floor then gives out: 40 thick, no floor from column 3, from 22: taken, 11 columns cut, the rest stays. Depends on how far off the lemming is (probeU.mjs).
- Wall 12 thick, same place: taken, one column left standing.
- Carried up by a longer stair: given back, yet taken if tapped again on the spot.

## Not run / not done
No sweep, no long fuzz, no page in a browser, TAPS.md not looked at. R.mjs split is my own (he did not record his). The "mend" column in R/Pm is his old snap3 sketch, not used. Of the 98 thin-wall rooms only 4 looked at by eye. I did not try any mend.
Scripts kept in /home/claude/studio/burrow/rules8/ (count_checks.py, count_sections.py, probeU.mjs, probeU2.mjs, edge.mjs, flush_two.mjs, thinP.mjs, wide_P.mjs, Rd3.mjs; the last three run from build4/recheck2).

DONE
