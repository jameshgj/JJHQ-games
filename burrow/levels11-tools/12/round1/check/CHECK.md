# Level 12 "Blue Ice": independent check (1 Jan 2027, final ground; level files unchanged by this check)

## Verdict: READY as a fair ground. One line of the brief is NOT met, for the lead to decide: it can be won by tapping about (see "Difficulty").

## The note's claims
| claim | designer | mine | verdict |
|---|---|---|---|
| ten home, time | 10, 85.6 s | 10, 85.581 s | PASS |
| no water, no deadly fall | every fall 130 | 0 water cells; longest landing 130 in 4,000 random games (loss.log) | PASS |
| nobody can be lost | none | 0 lost in those 4,000 games (1,000 of them with 9 of each job), nor in any probe | PASS |
| idea cannot be skipped | no such win | mask: close any one of the five openings and the door is cut off (topo.py). In 4,000 games: nobody in a room not yet opened, nobody home before five openings, never under 5 jobs | PASS |
| Dig and Slant interchangeable on the gaps | yes | both open all three, from both sides; all 6 dealings finish | PASS |
| a Slant near the far end of a gap is refused, kept | yes | 7 to 8 of the 26 units refuse it | PASS |
| sweep table | 103 home, 1176 refused, 55 stuck, 0 lost | re-run: the same, line for line | PASS |
| no dead end after one wasted job (old ground) | 89 tries + double taps, 0 | final ground: 5,206, 0 | PASS |
| two wasted jobs may strand it | not measured | yes: see below | PASS |
| fuzz | 13, 59, 17, 71: 0 failed | seeds 101 and 2027: 0 failed | PASS (their four seeds not re-run) |
| solver, 20,000 games; late taps 73% | - | not re-run | NOT CHECKED |
| replay of the 55 stuck rows | 55 of 55 | not replayed one by one; my single strays cover such cases | NOT CHECKED |

## 3. No way back
(a) ONE stray job: 135,747 taps tried (each job, every walker, every 3 units, both directions, every stage, all six dealings, with
nobody at work and while the right worker walks or works). 21,883 taken; 5,206 wasted a job. Cases that cannot be finished: NONE.
All still bring ten home. (one.mjs, one.log)
Where a job can be wasted at all: a second Tunnel while the first tunneller walks or cuts; a second Dig or Slant on a gap being
opened; a Dig or Slant on the snow left beside an opened gap (x 384-395 on gap 1, 152-162 on gap 2).
(b) TWO stray jobs, 269 random pairs: 87 (32%) cannot be finished. The split is exact: 87 of 87 pairs of two Dig/Slant; 0 of 182
pairs of one Tunnel and one Dig/Slant. Two wasted Tunnels did not come up in the random pairs. Tried separately: it takes THREE
Tunnels given at wall 1, and then the level is stuck. Two at each wall still wins. (two400.log, triple.txt)
Sensible or careless? Mostly careless: a second Dig on a gap already open, twice. Three Tunnels at one wall is an impatient child
who sees the first lemming still walking. Nobody is lost; the game says "stuck" about 20 s after the last progress (seen at 62 s).
(c) One tap a few units off never ends the level. PASS.

## The tray (simulated player who knows the idea, aim error 8 units, 100 games each; clumsy.log)
| Dig/Tunnel/Slant | never taps again while one works | 1 in 10 | 3 in 10 | always |
|---|---|---|---|---|
| 2/2/1 (table) | 100% | 79% | 49% | 32% |
| 2/2/2 | 100% | 79% | 48% | 31% |
| 2/3/1 | 100% | 99% | 98% | 88% |
| 2/3/2 (built) | 100% | 98% | 99% | 88% |
The spare Tunnel is needed. The spare Slant makes no difference to this player; it is needed for (c) only: without it three
Dig/Slant serve three gaps, so one wasted one ends the level. Neither spare lets any opening be skipped. Keep the tray.

## Difficulty: "who has not the idea cannot win by tapping about" FAILS
A player who knows nothing (random job on a random walking lemming, up to 300 s):
| tap about every | passes |
|---|---|
| 0.5 s | 91% |
| 1 s | 93% (median win at 139 s, in a 60-game run) |
| 2 s | 76% |
| 4 s | 28% |
Same player, one tap a second, 60 games each: Levels 7 to 10: 0%; Level 11: 2%; Levels 1, 2, 4, 6: 17 to 62%.
Cause: every wrong job is refused free, nobody can be lost, and the band paces over the one right place until it is hit. That is
the table's own idea, not a fault of this shape, and the table's tray still gives 50%. It takes about 150 taps, which a real
player may not have the patience for. The level is therefore a rest after Level 11, not a step harder.

## 4. My taps (taps.txt). All fair; after each one the level was finished with ten home
| tap | what happens |
|---|---|
| Dig 5 units short of gap 1 (x 365, right) | refused "Ice and stone cannot be dug.", kept |
| Dig just past gap 1, walking left (x 366) | refused, kept |
| Slant late on gap 1 (x 391), on white snow | refused, kept; the words puzzle a little: it stands on snow |
| Slant late on gap 2, walking left (x 156) | the same |
| Dig on the white pocket by the burrow (x 209) | refused, kept |
| Slant on the pocket under room 1 (x 333) | refused, kept |
| Dig on the pocket in the third floor (x 104) | refused, kept |
| Tunnel facing away from wall 1 (x 400, right) | refused, kept |
| Slant, and Dig, at the foot of wall 1 (x 286) | refused, kept |
| Tunnel beside the burrow (x 110) | "No wall ahead to tunnel.", kept |
| Dig at the last unit of gap 3 (x 380) | taken, opens |
| Dig at the left lip of gap 2 (x 154) | taken, opens |
| Dig on the snow left beside open gap 1 (x 390) | taken and WASTED; still finished with the spare |
| Tunnel the wrong way in the second room (x 200, left) | refused, kept |

## 5. A first-time player, from sketch.png (my reading of the picture, plus the runs above; no person played)
First: Dig near the burrow, perhaps over the white oval: refused in words. Second: the white cap at the far right, the only white that
breaks the surface. The first lemming reaches it about 12 s in, so nothing is hurried. Dig opens it and all ten drop in. Then the
white wall, the next white cap, the next white wall, the last cap. Each room holds the band beside its one way on, so the order is
findable by looking and cannot be got wrong. They can always go on, unless they waste two Dig/Slant or two Tunnels.
The ovals are a fair decoy: closed in blue on all sides, no cap at the surface, no hollow beneath, and they cost nothing.

## Changes
Required to the ground: none. Required of the picture to come: the ice floors must be BLUE right up to the walking surface. The flat
picture draws a pale white strip along every ice floor, and the level's hint says to dig "only where the snow shows white".
Suggestions: the lead decides whether an easy Level 12 is wanted; do not cut the tray to make it harder (that punishes double taps).

## Limits
My first clumsy player had a fault (it gave up while the last worker was still working): its rows in sloppy.log and trays.log are
void, clumsy.log replaces them. Only the "knows nothing" rows of those two files are used here. No page test was done.
