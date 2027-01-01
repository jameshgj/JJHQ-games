# Critter Escape: Level 15, "The Waiting Pit" (`waiting-pit`)
NOT READY yet (the ground is mended after the first independent check; all proofs are running again on it, then the checker looks a second time)

The tray is the table's: Dig 1, Tunnel 1, Build 2, no Guard. Two things differ from the table's words, each the smallest change that made it fair:
- The two stairs are at two places (the water, and a wall 16 high one floor down), not one begun on the other. A builder that ends its own stair over open water has a
  quarter of a second before it walks off the end, so a second stair begun on the first would be a matter of pausing at the right frame, and the band drowns if it is missed.
- The band is penned on its way BACK, not on its way out: the first lemming builds, the ones behind it are turned back towards the shaft, and the first of them digs. So
  nobody has to dig before he has seen why, and the first tap is the Build, 8 seconds after the first lemming is out.

Folder of the level: `burrow/game/levels/waiting-pit/`. Scripts: `burrow/levels11-tools/15/` (`gen15.py` writes the blueprint; its header says what each number is for).

## For Levels 18 to 20: what a pit on stone needs (proved in play here)
- A pit pens whoever falls in from 10 units deep on. Here it is 28 to 57 deep: nobody is hurt, and a Tunnel out of it (21 high) runs under the ice on top.
- A Tunnel goes the way the lemming faces, and in a pit 13 wide it turns every half second. So that the WRONG way is refused and kept, the ground right beside the pit on
  that side must be stone or ice at the height of the pit's floor wherever the pit is dug: a bed of stone that falls by one row or more in EVERY column away from that side
  (drawn as steps, `crisp`; with a slope of 1.06 two columns came out level and the Tunnel was spent on a sliver). The snow above it must be `crisp` too.
- At the near end of the patch the stone needs an upright face 12 or more high. Where a bed tapers out, a Dig leaves a dent that holds nobody, and the job is gone.
- Everything else one can walk on is ice or stone at the surface: a Dig anywhere else is refused and kept.
- While the digger is still at work, a Tunnel given to somebody else in the pit goes off at the wrong height. So the next one should fall in only after the dig is done:
  depth / 11 seconds. Here the second one back is 5.7 s behind the first, the dig takes 2.5 to 5.2 s.
- One that follows less than about 0.65 s behind the digger walks through the dent before it is deep.
- A builder at work turns back those who reach it in its ten seconds: three of them when they come out 1.45 s apart, four to six at 0.9 s. They come back in pairs
  (lemmings 2 and 3 walk at different speeds), which is why 1.45 was chosen.
- A Build where none is wanted can be made to be refused: under a roof lower than 21 above the feet somewhere in the next 17 units. Over a slope going down a roof up
  to 28 high does it (the two chutes here), which looks natural.
- A stair that runs up to a wall leaves a slot of 0 to 10 units. Where that slot must stay open (people drop through it) hang a bulge of ice over it; where it must not
  (over a deadly shaft) let the far side be a bank rising one in one: the stair's end then always lies on it.
