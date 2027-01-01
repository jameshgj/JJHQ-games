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
