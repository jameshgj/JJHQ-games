# Sentences for TAPS 2.8 (from queue job N1)
`burrow/game/TAPS.md` is the lead's and was not edited. These are for the joined rules on `work/critter-escape-rules-next`
(`engine/rules.js`); none of them is true of the ten-level build that is being delivered (2.7), but the one marked so.

## New section: "Rules that change with 2.8 (in `engine/rules.js`)"

- R3 (2.8). On a stair a Tunnel is for the wall the stair leads to. Wherever on the stair it is given, or on the way to it, the
  lemming walks on as any walker would to the place where the wall stands in its way, and starts there, at that height; the stair stays
  whole. Given within 8 units of that wall it starts at once.
  A stair that ends against a wall mostly stops a little short of it, because the builder had no room for another piece. A crack no
  wider than a stair piece is long (14 units) is not a drop to a tunneller: from the end of the stair it lays one more twig across it
  and goes into the wall, and those behind can follow. (`1872a0a`)
- R3, R1 (2.8). When a Tunnel given on a stair is refused, and so kept, it says why: ice or stone at the wall, "Ice and stone cannot be
  dug."; a wall with the level's side close behind it (24 units or less), "That is the edge of the level."; no wall within a
  tunnel's reach of the stair's end (24 units), or none with a floor to go on to at that height, "No wall ahead to tunnel."
  "There is nothing there to dig." is never the line of a Tunnel refused on a stair. (`1872a0a`, `49011fe`, `2d0bb6d`)
- R1, R2, R3, R4 (2.8). A job that ends having taken nothing is given back. A Dig, Tunnel or Slant whose ground another lemming
  had first: "It never reached the spot, so the dig is given back." (a Tunnel: "the wall"); where ice, stone or the edge stopped it
  before it had cut anything, that line instead, and it is given back too. A Build that cannot lay even its first piece after all:
  "It never reached the spot, so the build is given back." (`23e7994`)
- To add to R2 (2.7), true of the delivered build too: "Where there is no room to stand on the piece at the edge, the Build is refused
  and kept." (`8fba87d`)
- For tests: the random-play check counts a cell as diggable only if it is not ice or stone, under a stair or not (`066c9ec`).

The sentences of 2.7 stay as they are: ice or stone under a stair stays ice or stone (R1), the stair or thin floor as a floor (R3),
the stair's foot (R2), the longer stay at the door (E1).

## "Open after 2.7", line by line

| line | now |
|---|---|
| Two workers on one ground (a job spent with nothing cut; a Tunnel on a thin floor another digs; a Build whose ground a neighbour cuts) | CLOSED by `23e7994`: 22,000 random games on the joined rules, 0 failed; the checker's own game of a Build spent with nothing laid (`level1` 21100059) passes too |
| A Dig on a stair near ice is taken, walks a few units aside and is handed back | STAYS OPEN, unchanged: Level 9, 28 of 28 taken are handed back, Level 10, 60 of 60, Level 7, 14 of 104 (`gb.mjs`). Nothing is spent. The cure the checker offered: `clearSpot()` offers a spot only where `bite()` says 'cut' |
| A Tunnel refused on a stair sometimes says "There is nothing there to dig." | CLOSED by `2d0bb6d` |
| The Tunnel at the wall a stair leads to: a sliver, or refused within reach | CLOSED by `1872a0a` and `49011fe`: 201 of 201 tries are full tunnels; no sliver on First Snow, Level 9 or Level 10 |
| Two tunnels side by side can leave a wall one cell thick, where ice lies at the far foot | STAYS OPEN: nobody worked on it |
| A Dig at a wall's foot where a sliver of snow lies on ice is taken and spent (two corners of Level 10) | STAYS OPEN: nobody worked on it |
| The page: ice-blue chips on First Snow; the door's light on Level 7 | STAYS OPEN: the page is not part of this job |

## To add to the open list (old faults line (b) found on the way, none touched)
- Where an icy floor rises by one row just ahead, a Tunnel is refused with "Ice and stone cannot be dug." though the wall ahead is snow;
  on Level 10's second floor about one tap in six. A cure is offered: `burrow/rules8b/offered/ice-floor.patch` on
  `work/critter-escape-rules-8b`. It applies cleanly to the joined files (checked with `git apply --check` only, not run).
- A Slant at the end of a stair can cut stair pieces for nothing. Random game `level1` 13100110 shows it, on the joined rules as on those of today. (The made-up case `c317.mjs` is handed back now.)
- A Dig near the end of a stair can take stair pieces for more than a second before it reaches ground: random game `level1` 21100581, the
  same on every version of 31 Dec. Not traced.
- A wall with a thin skin of snow before ice is taken, and the Tunnel spent on the skin.
- A Dig on a stair's end that touches ground can cut it, the new twig too.
- A lemming in a pocket at the picture's edge may read "No wall ahead to tunnel." where the edge's line is meant; seen only on levels
  given jobs they do not have.
