# Level 18, "Both Sides" (`both-sides`): progress

## The design (worker chat, 1 Jan)
A shelf with a drop at each end. LEFT: a wide crevasse, 177 deep (just deadly), so that ANY stair under the lip breaks the
fall. RIGHT: a narrow shaft, about 205 deep, too narrow for a stair. Under the shelf, from left to right: the crevasse's
floor, a pit with ice sides (one way: nobody climbs back out), an ice wall with a plug of snow at its foot, the door hall,
a ledge under the shaft with the door tucked beneath it. The pit's floor lies 8 lower than the hall's: from the pit a Tunnel
meets the 8-high ice kerb under the plug (refused, kept); from the hall it runs over the kerb, and the band steps up 8.
So: the stair can only be built by whoever went down on the left, the plug only opened by whoever went down on the right.

## Done
- L18 taken (11:49 Pacific), machine set up (READY), brief and standards read.
- Measuring helper: sweep (sweep.txt, replays rp.txt), points a to e (ae18_*.txt, misc.txt, shelfb.txt, first_w.txt),
  solver (solve.txt), own search (skip_*.txt: 60,000 a tray, no win with a job less, no win round the idea), fuzz 4 x 1000,
  0 failed. NOT FAIR found: a Build given on the shelf loses lemmings (shelfb.txt; a roof 20 above the shelf cures it).
- Measuring helper, round 2 (new ground): sweep, a to e at 30 and 60, solver, searches (full 40,000, one job less 25,000
  each: no win with a job less, none round the idea), fuzz 4 x 1000 (0 failed), falls (169.5 longest). Nothing found NOT FAIR.
## In hand
- The shape: gen18.py, blueprint, mask, sketch; a first demo.
## Next
- Sweep and reshape; points a to e; solver; fuzz; the independent Opus check.

## Round 2 (1 Jan, about 14:30): the shape after the first sweep (`round1/` holds its tables and shape)
Round 1 was fair but for one thing: a Build tapped on the shelf carried walkers over a guard and off the edge (up to nine lost). And
the likeliest wasted tap was a Build given before the left scout had turned. Both are cured by shape in `gen18.py`:
- a gallery over the shelf with a fringe of icicles: every Build on the shelf is refused ("No room to build here.");
- an ice slope up from the crevasse's foot to its far wall (the idea is Level 14's): going up it every Build is refused, coming back
  down every Build from x 30 to 151 brings ten home, the last five units are refused;
- a step in the pit, so that the fall from the end of the highest stair is safe; a longer hall (the Tunnel can be given for 7.8 s).
Done by the worker chat on the new ground: build2.mjs, shelf2.mjs, edge.mjs, pit2.mjs, first.mjs. In hand: the whole measuring again
(Sonnet), and the independent check (Opus).

## Round 3 (1 Jan, about 16:00 to 17:30): after the independent check's MISS
An ice rim at the crevasse's foot (the scout paces until he is given the Build), one spare Guard (every Guard slip has a way back), a left drop of 180. Proved
again on the final ground: pace3, fall3, back, first, shelf2, edge, pit2, the sweep, ae18, the solver, skip (five trays), the fuzz (four seeds), a look in the
real page. The independent check, round 2: PASS. Everything is in `handoff/critter-escape-level-18.md`.

DONE
