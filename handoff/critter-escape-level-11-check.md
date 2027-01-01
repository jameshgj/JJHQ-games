# Level 11 "Break the Fall": independent check (step 6)

Verdict: **READY.** No change to the ground is required. Two corrections to the note; one optional improvement; one thing for the lead to know.
Scripts: k.mjs (harness), p1 measures, p2a mask, p2b search, p3 taps, p4 x-scan, p5 recovery and cure, p6 delays; output in the .txt/.log files. Nothing of the game was changed (hashes in before.md5 still match).

## The note's claims
| claim | designer | mine | verdict |
|---|---|---|---|
| sim.mjs, ten home; --to-end | 62.036 s | 10 home, 62.036 s, both | PASS |
| lip to foot | 240 | 240 (lethal, 10 of 10 die with no taps) | PASS |
| slope into cave | at most 40 | 50 to 51 | **FAIL** (number wrong, harmless: 175 kills) |
| cave mouth to foot | 120 | 120 | PASS |
| no taps, first loss | 11.6 s (out at 0.6) | 11.6 s, so 11.0 s after the first is out | PASS |
| Guard on 1st / 2nd / 3rd / 4th | 10 / 9 / 8 / 7, every x 171-379 | the same, at all 105 places each (every 2 units) | PASS |
| latest good tap after first is out | 9.3 / 9.8 / 11.5 s | 9.33 / 9.77 / 11.47 s | PASS |
| first tap not needed before 8 s | - | 9.3 s for ten, 11.4 s for a pass | PASS |
| Slant L works x 209-300; R x 6-165 | | L 210-300, R 4-164 (ten home each) | PASS |
| ice cap refuses and keeps the Slant | x 300-380 | L refused from 302, R from 293-294; kept | PASS |
| no Slant loses anyone | 0 rows | 0 losses in 1904 two-Slant games, unless the Guard is then let go | PASS |
| a wasted first Slant leaves a passing second | 130 of 130 | 17 of 17 first places; the spare wins at 28 to 42 of about 72 to 97 places | PASS |
| face ice all the way, no win skips the cave | | see below | PASS |
| Guard not strictly needed (two Slants) | yes | yes: 188 of 966 passes | PASS |
| Slant in the cave / at the foot refused and kept | 67 + 13 spots | 4 spots tried, all refused | PASS (sampled) |
| all taps 1 s late; sloppy to 2 s | ten; 67% | ten; 70% of 300 (2 s late on all: 0 home) | PASS |
| x 285 scratch | "about 285" | x 284 to 292 | PASS (see below) |
| fuzz | 13, 59, 17, 71 | 23 and 4242, 1000 each: 0 failed | PASS (own seeds; theirs not re-run) |
| sweep.mjs row counts; solve.mjs 20,000; random.mjs 8.5% | | | NOT CHECKED (own scan and search used instead) |

## Can the idea be skipped? No
- Mask: column 379 is ice at y 380-459 and 500-619; the only gap is the cave mouth, y 460-499. Flooding everything that is not ice or stone from the cliff top, the cave barred, never reaches the face and never gets below y 499.
- Search: 24,000 random games, seeds 101 to 606, whole tray, guard let go at random: 966 passes, 0 with anyone home who had not been in the cave, and no lemming in any game got home another way. No win with fewer than two jobs. (A 500-game trial, seed 1, says the same.)

## Taps of my own (G = Guard at x 350)
| tap | what happens | fair? |
|---|---|---|
| 1 Slant R x 296, first lemming | refused, kept; then the solution: 10 | yes |
| 2 G, Slant L x 303 | refused, kept; then L 260: 10 | yes |
| 3 G, Slant L x 205 (5 short) | ends on ice at 85,499; band held; spare at 255: 10 | yes |
| 4 Slant R on the first at the burrow | ends on ice at 237,446, pens all ten; spare R 150: 10 | yes |
| 5 G, Slant R x 168-171 (just late) | pens the band; spare R 120: 10. Spare L 260 joins the trench: stuck, none lost | yes |
| 6 Slant R 220, then R inside that trench | both end on ice: stuck, none lost, start again | yes (second mistake) |
| 7 Slant R 220, then L inside it, x 238 / x 267 | 10 home / stuck, none lost | yes |
| 8 Slant in the cave (x 183, 246, 371), at the foot (396) | refused, kept: 10 | yes |
| 9 Guard at the burrow x 171 | holds all; Slant L 120 ends on ice, then R 120: 10 | yes |
| 10 Guard in the trench, on the slope, in the cave, at its mouth, at the foot | 10 each, once let go | yes |
| 11 Two Slants in a row on neighbours, x 220 | both spent in one trench: stuck, none lost | yes |
| 12 Guard let go 8 s after the slope is begun | 3 walk off: 7 home, level lost | yes: plain, lip in view, walkers beside it |

## A first-time player, from the sketch
The picture shows the lip, the ice cap, the cave and the door plainly.
- First try A, Guard at the edge, then Slant on the first one that turns back: refused on the ice until x 300, then it works. Waiting 0, 1, 2, 3 or 4 s before tapping: ten home every time. An attentive player can win at the first try.
- First try B, Slant on a lemming walking to the cliff: x 171-283 ends on ice in a trench that pens the whole band, nobody lost. Second: a Slant from the left (x 10-160) or on a walker coming back up that slope (roughly x 200-250) wins. The solution's own place, x 260, does NOT work after a rightward Slant at about x 170-230, because it runs into the old trench. Then both are spent: start again, none lost.
- No loss is a surprise: every death I saw is a walk off the open lip.

### The Slant at about x 285
It is x 284 to 292 (9 units, 0.4 s of walking; also for the 2nd to 4th lemming). The slope ends 1 to 8 units deep, a walker steps out of it. Alone: all ten walk off. **FAIR**: the game says the ice cannot be dug, the scratch ends at 6.2-6.7 s, the first death is at 11.7-12.0 s, and a Guard on the leader up to 10.0 s still brings ten home (8 up to 12.0 s), with one Slant left, which is all that is needed. The Slant kills nobody; the lip does, as with no tap.
Optional, smallest cure (tried in memory only): raise the ice cap's top 8 units (x 300-380 from y 380 to y 372; 9 is the most a lemming steps). The strip shrinks from 9 units to about 1 (x 291.5-292); Guard 10/9/8/7, Slant L 210-300 and the first death (11.67 s) stay. 6 units leaves 2.5. It would need the demo, sweep and fuzz again. I do not require it.

## For the lead
1. The Guard can be skipped with two Slants (the first one's trench does its work). The idea, the cave, is still needed, and it uses the spare. I would accept it.
2. Page words, not this level: with the Guard at the lip and nothing done for a while (43 to 49 s), the stuck card adds "Or tap a guard twice to send it walking." Followed here while the band is still up, it sends about nine off the cliff though a spare Slant would win. The same may hold on every level with a Guard at a deadly drop; worth a look in the page's rules. The card's text is from TAPS.md S1; I did not run the page.

Corrections to the note: the drop into the cave is 51, not "at most 40"; say that after an early rightward Slant the solution's own x 260 no longer works.
