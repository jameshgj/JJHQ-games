# Part 1, written BEFORE opening rules.js, level.json, demo.js, sketch.png or the builder's folder
(seen so far: start_flat.jpg, a crop of it, the tray: Guard 1, Tunnel 2, Slant 2, Build 2; burrow (146,440) walking right; door (442,514))

What I read from the picture
- A low white corridor, floor y 440, from a wall at x 93 to the lip of a small pond at x 333. Pond about 60 wide, a stone lip on the far side.
- Ice right over the corridor from x 153 on: only about 20 of headroom. Behind the burrow (x 93 to 153) the roof is plain snow.
- A long thin grey slab lies under the corridor (y 480 to 490). Left end at x 131, just left of the burrow; on the right it joins the pond's basin.
- Under it soil, and an open cave with a dark slot at x 204 to 218; its floor ("balcony") is at y 543 from x 204 to 372. Under it a big lake.
- Then a gap of 44 over the lake to a stone ledge with a sloped corner; the door is on top of it, 30 higher than the balcony.
- A stone floor carries the soil on the left at the same height as the balcony (y 543), rising to the left edge.

Tries, in order
1. BUILD on the first lemming at the pond's near lip. Why: the pond is the first danger, it is small, the door is to the right, I hold two
   stairs. Worry: the ice is low, the stair may bump it. 
2. GUARD on the first one near the brink, so the band turns. Then the grey slab: nothing dug from the corridor to the right of x 131 can get
   down. The corridor goes on to the left behind the burrow "for a reason". So SLANT on a lemming walking LEFT, just past the burrow
   (x about 135), down through snow and soil past the slab's left end to the stone floor. There TUNNEL to the right, level, along the stone
   floor into the dark slot. Then BUILD at the right end of the balcony, over the lake to the ledge.
3. If the slant to the left goes wrong (too far left, or nobody turns round down there): let them turn at the left wall (x 93) and SLANT to
   the RIGHT from there, so that the hole already goes the way I want. By eye it will just about hit the slab's left end (38 across,
   40 down), so I trust it less.

# Part 1, as it went (scripts play1.mjs to play4.mjs, all at 1/30 s)
Game 1 (try 1): Build on the first at x 300, 318, 328 and on the next two at the lip: five times "No room to build here." Nothing spent, but all
ten in the pond by 19 s, 0 home. (The level's own opening line, which I had not seen when I wrote the tries, says "the ice hangs too low for steps":
a player who reads it skips this game.) The line after a loss: "The stone under the pond reaches back below the burrow. Go round its end."
Game 2 (try 2): Guard on the first at 313 (8.0 s), Slant left at 134 (15.4 s) ran past the slab to the stone at (40,534), Tunnel right from
(39,535) at 27.9 s opened the cave at 45.4 s, Build at 363-366 on the balcony at 52.5 s, 7 s after the opening. 8 home at 70 s, 9 at 92 s, nobody
lost; the guard released afterwards made ten at 125 s. WON on the second game.
Game 3 (try 3): Slant right from the left wall at 94 to 110 runs on to the slab at (135..151,480): "Ice and stone cannot be dug." One slant spent,
the band goes down that hole and back. The second Slant, to the left out of that hole, still wins with ten (four places tried, four wins).
What gave the idea away: the long grey slab right under the corridor, and that the corridor goes on behind the burrow. The loss line says it outright.
Unclear: (1) Slant on someone walking over plain snow under the ice roof is refused with "Ice and stone cannot be dug." It is the ROOF that is
in the way (the cut is 21 tall, the corridor 20), not the ground underfoot; a player with the right idea who taps at x 154 to 310 may drop the idea.
(2) The dark slot at x 204 to 218 looks like a way in from above; it is not. Unfair: nothing. Surprise: the end of the balcony, 7 s after the opening.

# Part 2, claim by claim (my own scripts; 1/30 s unless said)
| no | verdict | numbers |
|---|---|---|
| 1 | MISS at 1 s late | 0, 0.3, 0.6 s late: 10 home at 1/30, 1/60, 1/120. 1 s late (same lemming, all taps): 0 home at all three. The Tunnel lands at y 503, runs into the stone at x 123 and is spent; demo.js has no second. A player's spare Tunnel then wins with 10 |
| 2 | PASS | Flood fill: with the gap left of the stone (x < 130, y 485) and the air over the pond closed, the door cannot be reached at all. Over the pond the roof is at row 419, a piece needs its top at 438 or lower, from floor 440 the first has 437. 6000 random games: 899 never dug round, 0 home, nobody past the pond. Best try: a Tunnel high on the slope (y 451 to 459) lowers the corridor's floor, then two stairs: 1567 Builds, furthest twig x 347 of 394 |
| 3 | PASS | Guard on the 1st: 10 home at 63 of 63 places (x 147 to 333); 2nd: 9 at 63; 3rd: 8 at 63; 4th: lost. Slant, Tunnel, Build on the first pass: 188 of 188 refused each. Without any Guard: 0 home |
| 4 | PASS | first loss 8.47 s after the first is out (8.48 at 1/60 and 1/120) |
| 5 | MISS in one narrow place | see fault 2. Everything else (all jobs, places 4 x 8, both ways, four stages; Slant begun at 140, and at 106 for the stage before the Tunnel): refused and kept, or still won. A Build in the slope's mouth while the tunnel is dug: 5 home if left alone, 10 with the spare Slant. Two wrong jobs in a row: 229 of 260 still give ten; of the 31 others I looked at 7: both Builds wasted, both Slants spent on the slab, or a Slant and a Build in the mouth; one of the 7 turned out to be winnable after all |
| 6 | PASS | 8500 random games: every loss at the pond's brink (x 335; two at 343, off a stub of stair) or off the balcony's end (x 370). No deadly fall, no dig into water |
| 7 | PASS with advice | see advice 3 |
| 8 | PASS | Guard 10 of 10 places ten home, on the one behind nine. Slant < at 153 to 104: ten; 170, 158, 98, 95 refused. Slant > at 94 to 142: ten with the spare. Tunnel at y 535 to 511: ten; 508 to 470: spent, ten with the spare. Tunnel facing left: ten. Build at 210 to 288 refused, 296 to 371 ten. Guard released from 10 s before the opening on: ten; 15 s before: 9, 20 s: 7, 30 s: 1 (the band walks into the pond, in plain view) |
| 9 | PASS for what I ran | No Tunnel from a stair is needed; the stair ends on stone. Two Slants or two Tunnels on the same ground 0.1 to 2.5 s apart: ten home. Slant at 106, jobs close to the picture's left side: nothing lost |

## Faults, with replay (from this folder)
1. Solution 1 s late: 0 home. `node c1.mjs` (first three lines), `node c9.mjs` (last line: the spare wins). Likely mend, NOT tried: let demo.js tap the Tunnel lower (y 525 or more).
2. A needless second Build on the standing stair, at one unit in ten of it (x 346, 356 ... 416 for a stair begun at 303; 8 of 128): the second stair passes over the
   door and ends flush with the right wall, so nobody drops to the ledge: 5 home, stuck (1 to 8, by who taps). The other 118 places: ten.
   `node trap2.mjs 356 1 finished`; unit by unit `node trap2.mjs`. Likely mend, NOT tried: lower the roof over the ledge's right end to about y 484.
3. Advice, the balcony: 7.0 s from the opening to the first fall; a Build is refused before x 296, so the real window for ten is 3.8 to 6.5 s. Too late by half a
   second loses the level when they come in a bunch: Slant at 140, the usual place, Build at +7.5 s: 7 home (third fall at +7.6). At Slant 108: eight until +8.5 s.
   Wrong one of the bunch: 2nd 8 to 10, 3rd 8 to 9, 4th 7 (lost). `node c7.mjs`, `node c10.mjs` (last line).
4. Wording, not this level's: at eight home the line says "All ten are home." In all eleven level files (`allHome`). `node play3.mjs`.

## Not checked
The page, the picture with door and burrow drawn in, a real phone or browser; the sweeps at 1/60 and 1/120 (only claims 1 and 4 were); the second-stair trap for first
stairs begun elsewhere than 303; the builder's own fuzz, sweep and solver; TAPS.md and the rules-check note behind claim 9 (I used Step L's list); falls' lengths; 24 of the 31 lost pairs.

Note on claim 5: the first sweep (`c5_a.txt`) lists 27 rows as lost. Its rescuer was too simple: it never used the spare Tunnel once the cave was open, nor the
spare Slant. Re-tested with a better one (`c5b.mjs`, `c10.mjs`, `c11.mjs`): every Slant inside the tunnel (x 56 to 198) gives ten, every Build in the mouth ten;
only the second Build on the stair (fault 2) stays lost.

# Round 2: the changed ground (copy in `ground2/`, mask a2d607f97921, level d52b7d80c35a; the same as the live folder when I finished)
Every command below starts with `LEVEL_DIR=$PWD/ground2/`. Round 1's commands read the LIVE folder, so they no longer show round 1's faults (I kept no copy of the old ground).
| no | verdict | numbers |
|---|---|---|
| 1 | PASS (was MISS) | every tap 0, 0.3, 0.6, 1, 1.3 s late: 10 home at 1/30, 1/60, 1/120. 1.6 s late: 0. Each tap late by its own random 0 to 1.3 s: 150 of 150 games ten. `node r2.mjs late` |
| fault 2 | GONE | a second Build on the stair, standing and being built, each unit and both ways, first stairs begun at 291, 297, 304, 310, 318, 327, 335, 345, 355, 363, 371: 2705 taken, all ten home; 82 refused. `node r2.mjs stair2` |
| 2 | PASS | flood fill at row 478: gap left of the stone and air over the pond closed, no way to the door. 5000 random games, 698 never dug round: 0 home. Highest twigs now end at x 199 (pond at 334; round 1: 347), so the lowered-floor line is shut. `GY=478 node c2_flood.mjs`, `GY=478 node rnd.mjs skip 5000 301` |
| 3 | PASS | Guard on 1st, 2nd, 3rd: 10, 9, 8 home at 63 of 63 places each; other jobs on the first pass 188 of 188 refused each. `node c3.mjs` |
| 4 | PASS | first loss 8.47 s (8.48 at 1/60, 1/120) |
| 5 | PASS (was MISS) | 3639 single jobs, Slant begun at 140 (four stages) and 108 (two): 2562 refused and kept, 1077 taken, all still won. Two rows my rescuer missed (Slant on the slope at 78,502 and 55,526 while the tunnel is dug) give ten by a Tunnel from the new pit's wall: `node r2_d.mjs 78 502`. `node r2.mjs c5 BCDE 140` |
| 6 | PASS | 2500 random games: losses only at x 335 (pond) and 375 (balcony's end), no deadly fall. `GY=478 node rnd.mjs all 2500 402` |
| taps | PASS | ten new ones: nine give ten home, the Guard on the 2nd gives nine. `node r2taps.mjs` |

Two wrong jobs in a row (`node r2.mjs pairs 300 91`): 272 of 300 still pass (266 with ten). The 28 my rescuer could not save (it is not exhaustive):
| kind | games | could a player see it coming? |
|---|---|---|
| both Tunnels spent, the wall still stands | 9 | yes, the tray shows none left |
| both Builds spent before the balcony | 6 | yes |
| both Slants spent on the slab | 1 | yes |
| a Slant wasted and a Build in the slope's mouth | 7 | partly: the twigs lie in view, that the band walks over the hole on them is a surprise |
| a Slant inside a Tunnel's bore (a pit): getting out takes one Tunnel more than is left | 4 | not before, plainly once it happens: the band paces in the pit |
| a Build at the tunnel's mouth (198,526), then a wasted Tunnel: 7 home | 1 | not looked into |

Better or worse? Nothing got worse that I could find. Better: the balcony forgives more (eight home with the Build until +8.25 s at the worst Slant place, +10.5 s at 140, where +7.5 s gave seven before); ten still
needs it between +3.5 and +6.75 s. The floor is now visibly ice from x 178, so "Ice and stone cannot be dug." is true there; only on the snow from about 154 to 178 is it still the roof. Still open, game-wide: "All ten are home." at eight.
Not checked in round 2: the page, a phone, the drawn door; sweeps at 1/60 and 1/120 (only claims 1 and 4); Slant places other than 140 and 108 for claim 5; stage E with 108; three wrong jobs in a row; whether the 28 are truly lost.
