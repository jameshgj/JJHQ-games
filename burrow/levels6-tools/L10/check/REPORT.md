# Independent check of Level 10, "Home Before Dark" (Claude Opus 5.6)

**Verdict: not ready. The Guard is not needed (f is broken), and there is a second deadly place, the pool from its far side, that nobody listed.**

All scripts and tables are in `/home/claude/work/out/levels6/L10/check/`, written straight on `engine/rules.js` at 1/30 s a frame unless said. Times are game time. The first lemming comes out at 0.60 s.

## f. No pass without a Guard: NOT CONFIRMED
The spare Build does the Guard's work. Give it to one of the last two lemmings as it leaves the burrow, still walking right. While it builds it turns back the ones returning from the pool.
- **8 home, no Guard:** Build to lemming 0 at x 205.4, t 2.60. Build to lemming 9 (the last out) at x 168.1, t 9.03, walking right. Then the usual dig, tunnel, dig, dig. Two die in the shaft (t 11.57 and 14.67); over at 71.9 s. Replay: `node noguard_full.mjs 0 2.6 9 9.033`.
- **9 home, no Guard:** Build to lemming 0 at x 224.7, t 3.467. Build to lemming 9 at x 171.3, t 9.167. Replay: `node noguard_full.mjs 0 3.467 9 9.167`.
- **Search** (`f1.mjs`, tables `f1_*.json`): first Build to each of lemmings 0 to 5 at every frame while two or fewer were lost, second Build to every walking lemming at every later frame. 616,255 plays of the top floor; 1,105 lost two or fewer. All 1,105 were then played to the door (`f3.mjs`, `f3.json`): 1,003 bring 8 home, 102 bring 9.
- **How easy it is:** the first Build works from x 195 to 239, which includes the solution's own place (196 to 208). The second is always on lemming 8 or 9, walking right, x 161 to 201. The longest unbroken window is 11 frames, about 0.37 s (`f4.mjs`), so it takes luck or practice.
- **Other frame rates** (`f4.mjs`, 101 of the plays at the same clock times): 77 to 88 of 101 still pass at 20, 45, 60 and 120 frames a second.
- **Why it was missed:** by the brief, the builder tried the second Build only on lemmings coming back. His 8,000 random plays did not meet it.
- **Random plays, all jobs but Guard, top floor only** (`f2.mjs`): 60,000 with two Builds, 85 lost two or fewer, all using both Builds. 20,000 with only one Build in the level: none.
- **One Build only, every frame, lemmings 0 to 5** (`f0.mjs`, 465 plays): at most 4 across the pool, the same as the builder's figure. So taking away the spare Build would close this hole as far as these tries go; it also takes away the spare. I did not test a changed level.
- **The shaft:** no way to survive it or get out was found. It is a fall of about 247 to 260 against a deadly 175, and the level has no gliders.

## c. The right Guard has a wide window: CONFIRMED
`cd.mjs`; every frame at Build x 196 (`c196.txt`), every 5th frame at 19 other Build places from x 160 to 239 (`call.txt`, summary by `cs.mjs`). Each play went to the end.

| Coming back | Home (mine) | Builder | From x 160 to the lip |
|---|---|---|---|
| first | 10 | 10 | x 159.6 to 54.7, t 4.87 to 9.17 |
| second | 9 | 9 | x 159.6 to 54.1, t 7.67 to 12.23 |
| third | 8 | 8 | x 172.2 to 54.6, t 9.27 to 13.93 |
| fourth | 7 | 7 | x 207.4 to 54.4, t 10.67 to 17.07 |

The fourth gives 4 to 6 further right. The same 10 / 9 / 8 / 7 holds for every Build place tried from x 160 to 238. A Build at 239 fails: 1 home.

## d. A wrong first Guard can be answered: CONFIRMED
- **Guard on lemming 0 in front of the band** (`d.mjs`, `d_3_0.json`): 36 places from x 160.7 to 238.9 (every 3rd frame), 48 answers at each, 1,728 plays. Every place has an answer that brings 10 home.
- **The order:** sending the first guard walking and then building reaches 10 at all 36 places, so the builder's "Build first from x 172" is not a must. In that order 817 of 864 answers saved 8 or more, and the worst saved 5. In the other order many tries saved only 1 or 2, mostly because nobody could reach the Build place while the first guard stood in the way.
- **Guard on the first, second or third coming back, right of the burrow** (`d2.mjs`, `d2.json`): 116 places, 12 answers each, 1,392 plays. With the second Guard near the lip and the first sent walking within 5 s of it: 10, 10, and 9 or 10 home. If the first guard is left standing until the end: 2 to 9.

## a. The danger is plain: CONFIRMED from the mask
`a.mjs`. No solid cell at x 14 to 53 from y 300 to 559; shaft floor at 560. The ice lining is at least 14 thick on every row from y 300 to 559. The top floor from x 56 to 369 has at least 15 rows of ice in every column outside the pool, and the pool's sides are ice. Walkers at three paces who step off the lip die. The builder's lining figure "from y 320" is really from the floor down. I judged the look from `sketch.png` only.

## b. Nobody lost in the first 3.5 s: CONFIRMED
`a.mjs`. First loss at 4.267 s, which is 3.67 s after the first comes out, by water. Builder: 3.67.

## e. No near miss loses or strands anyone: NOT CONFIRMED
`e.mjs` (`e2_3_1.json`, summary `es2.txt`): the solution in play, one extra or moved Dig, Tunnel, Build or Guard to every walking lemming at every 3rd frame; 11,493 plays. No Dig or Tunnel lost anybody, as claimed. Three things break the rest.
1. **A second Tunnel tap can end the level for good.** If the spare Tunnel goes to a lemming 2 to 3.5 units from the one already tunnelling, both tunnel side by side and leave a wall one cell thick at x 286. Both Tunnels are spent. Case: first Tunnel at t 24.70 (lemming 3), second to lemming 9 at x 333.5, y 440, walking left, t 25.13. Everyone is shut in with 0 home. About 560 single further taps were tried in each of two such cases (`rescue.mjs`) and none got anyone home. It happens at 6 of 1,504 taps at 30 frames a second, 13 of 3,024 at 60, 5 of 2,480 at 50 (`tt2.mjs`). It is rare, but it follows a sensible tap. It may be a fault in the rules, not the level's shape; I did not trace the cause.
2. **A Build past the pool drowns the band.** "The only Build that loses is at the water's edge" is wrong for the spare Build. Given at x 320 to 396, walking right, it turns the followers back; they walk under their own stair into the pool at x 276. Of 331 such taps, 275 lost someone and 154 lost the level, up to 9 dead. Case (from an earlier run, `e_3_0.json`): lemming 7 at x 383.6, y 303, t 16.9: 9 lost. A Build given on the stair at x 260 to 279 is also bad: 63 of 90 lost someone, some by a fall of over 175 into the first dig.
3. **A spare Guard past the pool does the same.** At x 320 to 396, 251 of 335 lost someone and 187 lost the level. This is the standard's "not fair" point 2, a Guard that turns the band back into water.

**Stuck after a spare Build downstairs:** I find more places than the builder. Floor 440, walking left: x 160 to 240 and 320 to 400. Floor 574, walking right: x 160 to 212. In 39 of 40 cases tried, one further tap brings 10 home (`rescue.mjs`, `rescue2.mjs`). The one with no way on was x 227.2 on floor 440, which matches the builder's "about 225".

## g. The level's own solution: CONFIRMED
`node tests/sim.mjs home-before-dark`: 10 home, 103.204 s. My own play (`g.mjs`): 10 home, 96.6 s.

## h. Longest fall survived on the solution's way: CONFIRMED
147.5 units, landing on the door floor (`g.mjs`). Builder: 148. Measured for one set of dig places only.

## i. Winnable after Level 9: partly CONFIRMED
- **Build:** about 3.5 s, from the burrow to x 238.
- **Guard:** 4.3 s of walk on the first one back; about 9 s in all before the third reaches the lip. Both are fair.
- **First Dig:** much tighter than anyone has said; see the next point.
- I did not play Level 9 to compare.

## Not on the list: a hidden clock on the first Dig
The stair works one way only. Coming back from the right, a lemming walks under the stair (its top is 14 above the bank at x 276) and into the pool. With Build and Guard both right, lemming 0 turns at the far wall at 18.8 s, and the first one drowns at 27.4 s (`far.mjs`, `far.txt`).
- First Dig given by 22 s: 10 home. At 24 s: 6 home, level lost. At 28 s: 4. At 32 s: 2 (`dl.mjs`, every 2 s).
- Lemming 0 reaches diggable snow at about 14.8 s, so the player has roughly 8 s, and nothing in the picture warns of it. A child who builds and guards correctly and then stops to think loses the level. I would call this unfair, and it is the same cause as e2 and e3. A way back over the pool, or something that stops the band walking back into it, would cure all three; not tested.

## My view
By the standard the level is not fair yet: the shaft side is good (a to d hold), but the pool kills from its far side without warning, and a double Tunnel can end the game. The Guard is the easiest way to pass, not the only one: the spare Build replaces it, for up to 9 home.

## Not checked
- The real page: taps, slow motion, pictures. Nor the builder's scripts, `sweep.mjs`, `solve.mjs` or the fuzz.
- Passes without a Guard that lean on Dig or Tunnel on the top floor, beyond the random plays. In the full grid such taps were noted, not followed.
- Two or more wrong taps in one play, except the single rescue taps.
- Point e at every frame (every 3rd only), and stuck cases with a spare Guard downstairs: whether they can be saved.
- Any changed level.
