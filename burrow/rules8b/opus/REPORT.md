# The independent check of rules 8b (an Opus helper that built none of it)

Scripts are beside this file (they read the two sets of rules from fixed paths: see `h.mjs`; `NEW=` and `OLD=` change them).
"Old" is the rules of this morning on today's levels; "new" the rules of this branch.

## First look, 31 Dec, 17:26 to 18:36, on commit 6a4e0e4
1. Fuzz bookkeeping. Of 22 breaks made on purpose 11 were caught and 11 not (300 games a level, most on Levels 9 and 10).
   Caught: a job back though it took ground, or back twice; a neighbour's ground counted as one's own; the old floor probe; a tunnel that quits
   early; a twig over ground; a stair's foot one column short, or never joined to the left; a job kept when its wall was never reached.
   Not caught: 1.1 whatever is wrong with the Tunnel ON A STAIR (random play hardly ever taps it there: refusing every one gives 0 failed);
   1.2 a tunneller that falls for want of its twig; 1.3 a tunnel that stops and wrongly says "ice"; 1.4 a Slant or Dig that stops short;
   1.5 a Dig cutting stair pieces alone, and a Build that lays nothing staying spent (never came up).
2. A stair or a thin floor is a floor: PASS. 23,576 Tunnels at every floor column of all ten levels: 74 differ, all of them stopped after one step before and
   do their work now. 1,500 made shelves: full 2,198, short 0 (old: 615 and 1,569). 13,468 Slants and Digs alike.
3. The stair's foot joins: PASS. 2,000 Builds within 6 units of a brink on each of Levels 5, 7, 9, 10: no gap, nobody lost (old: 3,497 gaps, somebody lost at 1,572).
   47,152 Builds on every floor column of ten levels: 618 differ, only in their first piece. 360 games with the Build tapped in the last 6 units: 83 ended with 0 to 3
   home before, none now, none worse. The 30 places where a follower who used to drop harmlessly through the hole now walks up the stair and dies off its end: on Level 9 they are on
   a hanging ledge, and a Build begun 3 to 6 units further back ends the same way with the old rules: the stair leads nowhere there.
4. The Tunnel on a stair: 24,600 random Tunnels on or before stairs of Levels 5, 9, 10: none on a sliver, none taken without a wall, tapped on the stair none refused where
   a soft wall was in reach. 12,000 old against new: nowhere right before and wrong now. 1,350 followed by a band of five: nobody fell at the twig, no second twig.
   `give()` takes 0.1 ms, 1.4 ms at worst. FAULTS:
   4.1 (old) an icy floor that rises one row just ahead: refused with "Ice and stone cannot be dug." though the wall is snow (Level 8 350 of 1,431 places, Level 9 109 of 499,
   Level 10 311 of 1,588). 4.2 (new) Level 9 could be won with no Guard: 25 of 102 tries. 4.3 the words on a stair. 4.4 (old) a wall with a thin skin of snow before ice is
   taken and spent. 4.5 a Dig on the twig, like one on any stair's end that touches ground, can cut it.
5. Nothing taken, given back: PASS. 10,000 games of two or three on one ground, and 1,200 on stairs: nothing came back that took ground, nothing twice, no count over the level's own.
On the page: the twig looks like the next piece of the stair, nothing flickers (150 frames on each of four stairs), no page error. Pictures: `../look/`.

## Second look, 19:01 to 19:16, on commit fc99fb9 (after the border rule and the words)
(a) Level 9 without a Guard: PASS: 0 of 102, and 0 of 6,900 random games with no Guard. Nothing of the kind on Level 10 or First Snow.
(b) The border rule refuses nothing that led somewhere: PASS: 432 places taken before and refused now; every one of those tunnels had stopped at the level's side.
(c) Nothing else changed: PASS: 785 games played in step, 8,000 old against new, 4,500 tries judged from the grid again. One slip in the words: a lemming standing in a pocket at the
    picture's edge is refused and keeps its Tunnel, but reads "No wall ahead to tunnel." for "That is the edge of the level."; seen 4 times, only on levels given jobs they do not have.
Not run by the checker: the sweeps, the fuzz of the brief, the browser tests, a phone.
