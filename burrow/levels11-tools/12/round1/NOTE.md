# Level 12, "Blue Ice" (folder blue-ice)

## Changed from the table's row: the tray
Row: Dig 2, Tunnel 2, Slant 1. Built: **Dig 2, Tunnel 3, Slant 2** (one spare Tunnel, one spare "way down").
Why (measured with the exact tray or 2/2/2):
- A second Dig or Slant on the snow left beside a gap already opened is taken and wasted.
- A second Tunnel given to a follower while the first is still cutting the same wall spends both; with 2 Tunnels for
  2 walls that ends the level (the sweep showed it: "stuck [spare 0]" rows at the first wall with the 2/2/2 tray).
- Shaping it away needs snow gaps about 14 wide (a Slant then has about 0.25 s to be accepted) or walls paper-thin.

## The idea as built (to tell AFTER winning)
Blue ice will not be cut, and every job that tries is refused and kept. The way home shows white: three places where
snow goes right through an ice floor, and two white walls. Small pockets of snow shut inside the ice look soft but are not.

## Solution (demo.js), 10 home in 85.6 s
1. Dig on the snow gap on the surface, far right of the burrow.
2. Tunnel (a lemming walking left) through the white wall.
3. Slant on the snow gap in the second part of that room.
4. Tunnel (walking right) through the second white wall.
5. Dig on the last snow gap; everyone drops and walks left to the door.
Dig and Slant are interchangeable on the three gaps: any dealing of them works.

## Ground
Four floors 130 apart (every fall 130), ice 28 thick, snow gaps 26 wide and 10 deep over a hollow (at that depth a Slant
can never stop half-way on a fresh gap). White walls 32 wide. No water, no deadly drop, so points a to e do not apply.
blueprint.json is written by gen.py in this folder (sh build.sh rebuilds). The sky is painted as exact air: without it
the organic pass put 2 units of snow on the first gap, and a Slant spent itself on that hump.

## Sweep (final ground; sweep.txt, sweep.json)
| tap | all home | refused | stuck | lost |
|---|---|---|---|---|
| dig1 | 11 | 181 | 0 | 0 |
| tunnel1 | 33 | 153 | 0 | 0 |
| slant | 8 | 235 | 7 | 0 |
| tunnel2 | 41 | 257 | 39 | 0 |
| dig2 | 10 | 350 | 9 | 0 |
Every stuck row is an "early" one: the moved tap is made before the script's earlier taps, and the script then repeats a
job on a place already open.
- slant, 7 rows, and tunnel2, 39 rows: "spare demo" (the solution's own tap still wins).
- dig2, 9 rows: the sweep says "spare 0" because it only tries a second Dig; a Slant opens the last gap.
- All 55 were replayed and finished with the jobs left, all ten home (rows.mjs, rows.txt: 55 of 55).

## No dead end (scripts of this level; run BEFORE the look-alike pockets were made smaller; NOT re-run after)
Only snow 9 or more units under a floor's top changed since, inside the ice.
- nodead.mjs: all six dealings of Slant to one or two gaps, every job on every walker sampled each 0.2 s for 70 s at each
  of the five places: 89 taps spent a job without opening the next place; 0 left no way to finish with ten home.
- double.mjs: a second tap while the first worker walks or works: 23,742 tried, 4,933 taken, 0 left no way to finish.
A SECOND wasted job of the same kind can leave the level stuck (Start again). Not measured.

## Solver (solve.txt, 20,000 games)
6 job sets win; cheapest 5 jobs; every set has 2 or more Tunnels and 3 or more of Dig/Slant. None skips the idea.
NO INPUT: nobody lost. Late taps: tightest is the slant, safe to 0.5 s late; 1 s late on every tap passes 73%
(a refused job is kept and can be given again, which the scripted late player never does). Levels 9 and 8 score 100% here.

## Fuzz (1000 games each): seeds 13, 59, 17, 71: 0 failed.

## What a first-time player will likely try
Dig or Tunnel near the burrow: Dig says "Ice and stone cannot be dug.", Tunnel "No wall ahead to tunnel."; both kept.
Then the white cap on the right. A Slant near the far end of a gap is refused (its slope would run into ice) and kept.

## Not done
No independent check (step 6, the lead's). No page test, no pack, no path-traced picture. No rules, test or tool changed.
tests/solve.mjs wrote its usual tests/reports/blue-ice.json. Suggestion only: sweep.mjs's spare check could also try a
job that does the same work (Slant for Dig), which would clear the 9 dig2 rows.
