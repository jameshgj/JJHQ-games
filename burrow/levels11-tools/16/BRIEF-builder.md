# Level 16, "Over the Ice" (`over-the-ice`): the builder's brief (from the worker chat that leads this level)

You turn a tested prototype into the real level and prove it. The design is settled: keep its logic; move numbers only where a proof below
demands it, by as little as possible, and say so. Machine: two cores, at most two heavy runs at once, detached (`setsid nohup ... &`) with
logs in `/home/claude/work/out/L16/`, looked at no more often than every 5 minutes. No network but `git push` through `save.sh`. Never touch
the rules, the page, the tests, the tools or another level. No agents of your own. Near 130,000 tokens stop starting new things and report.
Keep `PROGRESS.md` here (done, in hand, next). After every step: `bash save.sh "what"` (it commits and pushes the branch).

## The level in words
All numbers are level units, y down. Three caves side by side, a way home below them.
- THE ROOM (middle): floor y 400 from x 228 to 356, high roof. The band comes out of a burrow at x 288, walking right. Its RIGHT wall
  (x 356..380), next to the door, is ice from roof to floor. Its LEFT wall is snow standing on a block of ice: the ice is 23 high (top y 377) and
  sticks out 10 into the room as a step (x 218..228); above it the snow face stands at x 218.
- So a Tunnel is refused at both walls. A stair begun in the far half of the room (x 291..356, going left) comes up over the ice step, and a
  Tunnel given on it goes through the snow above the ice, x 218 to 184.
- BEYOND THE WALL (left cave): the ice runs on through the wall and sticks out as a shelf (x 154..184, top y 377, 12 thick). Walkers leave the
  shelf at x 154 and drop exactly 30 on to a ridge (F: top y 407, x 66..156). They walk left, towards a PIT (x 12..66, floor y 467, 60 deep).
  Right under the shelf a SHAFT (x 156..184) goes down to the gallery and the door: whoever walks RIGHT on the ridge drops into it. So the one
  Guard belongs on the ridge: it turns the band into the shaft.
- THE PIT kills nobody. Its way out is the level's idea once more: its right wall is the ridge's snow on an ice step 11 high, 10 wide
  (x 56..66, top y 456): a Build from the left part of the pit, then a Tunnel from that stair through the ridge into the shaft. That is what
  the spare Build and the spare Tunnel are for.
- AN ICE CURTAIN hangs from the left cave's roof at about x 118..130, its tip 36 above the ridge (y 371): a stray stair begun on the shelf stops at
  it, so the band still comes down on the ridge. Without it such a stair carries everybody over the Guard into the pit.
- Below: the gallery from the shaft to the right, under the room, to the red door at (372, 520) under the ice wall; behind the ice wall a tall
  open cave (x 380..468) comes down to the same floor: that is why that wall looks like the way.
- Nobody can die anywhere: no water, no fall near 175.
- Tray: Guard 1, Build 2, Tunnel 2. Need 8 of 10. `spawn`: x 288, y 400, dir 1, first 0.6, every 1.2.

Prototype with rectangles: `proto/shape3.mjs` (the numbers), `proto/lib.mjs` (`play()`), `proto/t4.mjs`, `proto/t5.mjs`, `proto/monkey2.mjs` (the
tests it passed; run them first: that is what the real level must do too). Two differences wanted in the real one: gallery floor and door at
y 520 (prototype 510), gallery roof about y 455; and it must look like a dug, weathered place, not rectangles.

## Why the exact numbers matter (from `engine/rules.js`; do not lose these)
- The drop from shelf to ridge must be at most 30 (377 to 407). Over 30 a lemming crouches 0.2 s where it lands; a Guard tapped then stands
  exactly where the others land and about half of them walk on past it.
- A builder lays no piece that overlaps a wall, so a stair stops 0 to 9 short of it. An ice step at least 10 wide, whose top is no more than 2
  above a stair piece's top, lets one more piece go over it. That is why both ice steps are 10 wide, 23 and 11 high.
- The room is 128 wide so that a stair begun right at the ice wall still reaches (twelve pieces end 127 on).
- The ridge must reach under the shelf's end by 2 (x 154 against 156), or they fall straight into the shaft.
- The room's roof at least 92 above its floor: a second stair is often begun on top of a first one that went the wrong way.

So these are `"crisp": true`, exact to the unit: the room's floor and lowest 30 units of air; both ice blocks, the shelf, the ice wall's face
(x 356, no skin of snow on it); the snow face x 218 from y 377 up to the roof; the ridge's top and both its ends; the shaft's mouth; the pit's floor,
ice step and snow face x 66; the curtain's tip. Everything else may wander: roofs, the caves' corners, the gallery, the surface. Left margin
x 0..12 ice beside the pit and the left cave, right margin x 468..480 ice beside the gallery (a Tunnel into a snow margin would be spent for
nothing). Snow surface about y 250, soil from about y 570 (wobble as in Levels 9 and 10), stone at the foot from 975 as they have it.
The curtain is tapered (wide at the roof, about 10 at the tip), of ice.

## Steps
1. `gen16.py` here writes `/home/claude/work/critter/levels/over-the-ice/blueprint.json` (read `tools/blueprint.py`'s header, and Level 10's
   blueprint and `burrow/levels6-tools/L10/gen10.py` for the manner); build with `python3 tools/blueprint.py levels/over-the-ice` from
   `/home/claude/work/critter`. Words: name "Over the Ice", kicker "Level 16", start "The door is just behind the blue wall. Eight must get home. Try
   for all ten.", allHome "All ten are home.", lostHint "Ice cannot be dug. Look at where the snow begins.", teaches "A stair lifts a tunnel
   over the ice."; `"burrow": {"x": 288, "y": 400, "flip": false}`; `solution` four steps with places: Build from the far end of the room, up
   to the left wall; Tunnel from the stair, over the ice; Guard the way to the pit; Send the guard home last. `start.jpg` is a copy of
   `start_flat.jpg` (see which of them the tool writes). LOOK at `mask.png` and `sketch.png` with the Read tool: is every part above plain to see?
   Write `cells.mjs`: it reads `mask.bin` and checks every exact number above; it must say OK.
2. `demo.js` in the manner of Level 10's: Build to a left-walker at about x 340 on the floor; Tunnel to a left-walker on the finished stair; Guard on
   the first one on the ridge, left of the curtain (about x 110); the guard sent walking when nobody else is above y 430. `node tests/sim.mjs
   over-the-ice`: ten home. Save.
3. Point copies of the prototype's tests at the BUILT level (read level.json and mask.bin) and run them in steps of 1 unit: the first Build at every x, both
   directions; the second Build after every kind of wrong first one; the Guard on the first to fifth lemming, alone and followed by the
   rescue from the pit; the Guard at every place in the room, on the stair, in the tunnel, on the shelf, on the ridge, each let go later and followed by the
   rescue; no Guard at all and the rescue; a Build in the pit at every x, both directions, then the Tunnel; a stray Build at every place beyond the wall, before
   and after the Guard; one extra Tunnel on every walker in every cave; a Build and a Guard at every x in the gallery. Anything that ends with fewer than
   eight home and no answer left: list it with place and reason. Random play, 3000 games: pass rate (prototype 1.2%), deaths (must be 0), longest fall.
4. `node tests/sweep.mjs --level over-the-ice --all --spare --json <here>/sweep.json > <here>/sweep.txt`: rows by outcome. No row may be lost. For every
   stuck row: what is its way back, proved by a play (a wrong Guard has no spare Guard: its answer is the rescue from the pit)?
5. `node tests/solve.mjs over-the-ice report --sims 20000` (it writes `tests/reports/over-the-ice.json`: copy that here, leave nothing else there), then
   `skip.mjs`: replay every win it found, and every win of your random play, and show that in each one a Tunnel was begun in the room with its feet
   at y 377 or higher, from a stair. Any win without that is a hole in the level: find it and close it.
6. Fuzz: `node tests/fuzz_rules.mjs --level over-the-ice --games 1000 --seed 13`, and 59, 17, 71: 0 failed. Replay and explain any failure.
Hand back, in under 450 words: the final numbers that differ from this brief and why; step 2's result and time; step 3 as a small table; the sweep by
outcome; solver, skip, fuzz; everything that is still not answered. Your scripts and tables stay in this folder (no file over 2 MB).
