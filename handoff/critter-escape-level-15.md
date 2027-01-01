# Critter Escape: Level 15, "The Waiting Pit" (`waiting-pit`)
NOT READY (in work: the shape stands and its solution brings all ten home; the sweep, points a to e, the solver, the fuzz and the independent check are still to come)

Folder of the level: `burrow/game/levels/waiting-pit/`. Scripts: `burrow/levels11-tools/15/` (`gen15.py` writes the blueprint).

## The idea as built (1 Jan, afternoon)
The scene of Level 10 (a deadly shaft behind, a burrow, water ahead) with no Guard in the tray: Dig 1, Tunnel 1, Build 2. The first
lemming builds over the first water; the others are turned back towards the shaft. The first one that comes back digs in the snow patch
on the way: stone lies under it, and its pit pens all who follow. The builder goes on and bridges a second water one floor down; then a
Tunnel out of the pit comes out in a hollow under the ice, and everybody walks home.

## For Levels 18 to 20: numbers that hold so far (all from play with `engine/rules.js`; to be confirmed by the checker)
- A pit pens whoever falls in from 10 units deep on; here it is 30 to 75 deep (a fall that hurts nobody).
- A Tunnel given in a pit goes the way the lemming faces, and in a pit 13 wide it turns every half second. To have the wrong way
  REFUSED (and the job kept), the ground right beside the pit on that side must be stone or ice at the height of the pit's floor,
  wherever in the patch the pit is dug. A stone bed that falls away from that side by one row or more per column does it.
- At the patch's near end the stone needs an upright face at least 12 high: on a bed that just tapers out, a Dig leaves a dent nobody is held by.
- The ground outside the patch is ice or stone at the surface, so that a Dig anywhere else is refused and kept.
- A second lemming must come at least about 0.7 s after the digger, or it walks through the dent before it is deep enough. Lemmings
  turned back by a builder come back about 2.5 s apart when they come out 0.9 s apart.
- The same lemming cannot begin a second stair on top of its own first one over water: it has a quarter of a second before it walks off the end.
