# Critter Escape: Level 20, "Last Light" (`last-light`), queue job L20
READY: the ground and its solution are final; ten home; no way found round the idea. Two independent Opus checks each said NOT FAIR at first; what they found is mended, and their own scripts replayed on the installed level find nothing more.

## What differs from the table's row (read first)
- The tray is the table's: Guard 2, Dig 1, Tunnel 2, Slant 1, Glide 1, Build 2. All nine are used. No spare.
- "Held by a pit on stone" became a HOLLOW with a stone floor under a patch of snow in the run: the Dig opens it and the band drops in. A pit dug in a wide
  patch would have snow on both sides, and a Tunnel given the wrong way would be wasted in it.
- "A tunnel over ice from a stair" became: the stair lifts the scout over an ice kerb on to a ledge, and the Tunnel starts from the ledge, over the
  ice. One way, so the second Build cannot be wasted in the first room, and no Tunnel has to be given on a stair (your soft spots).
- "Nobody is lost" when a Guard is set first is true while that Guard stands, and if the band then comes down by the hollow (it ends in the well, alive). But
  a player who sends the top Guard walking, as in Level 14, loses the band at the long drop. I accept it: the drop is open, 245 deep and nothing stands under the lip
  that could help. A lip low enough to survive is what let a Guard-first play win (first check).
- It is the first level that runs from RIGHT to LEFT (`"flip": true` on the burrow). `gen20.py <folder> mirror=0` draws it the other way round.

## The idea, to tell a player after winning
Nobody needed a guard at the top: the hollow under the snow held the others safe until the way was ready.
One scout with a glider went first and opened everything from below: up over the ice, through the snow, and a stair to catch the rest.
That kept both guards for the two places that could not do without one, the deep drop and the well.

## The solution (`demo.js`; picture x; `node tests/sim.mjs last-light`: ten home, 123.8 s; a plain player 119.0 s)
1. Dig: number 2, on the snow patch (x 280, 7.5 s). The others drop into the hollow. 2. Glide: number 1, before the lip (7.9 s).
3. Build: the scout, coming back down the rocks (22.7 s). 4. Tunnel: from the ledge (28.3 s). 5. Build: down the next rocks, over the ice pit (32.9 s).
6. Guard: the scout, before the deep drop (47 s). 7. Tunnel: out of the hollow (47 s). 8. Slant: one that was turned back, going up the snow bank (68 s).
9. Guard: the first one down, before the well (78 s). 10. The upper guard sent walking (84 s), then the lower one (108 s). Longest fall survived 148.
Two other orders also bring ten home: the scout is let go (it floats down the deep drop, home) and the first of the band takes its place; or Glide before Dig.

## Checked
On the final ground (mask.bin sha256 87c4eaf2...). W = this chat, which built it; C1, C2 = two Opus helpers that did not.
- THE SWEEP (`--all`, W): 1,720 rows. `--spare` was not run: there is no spare.

  | tap | all | pass | refused | stuck | lost | not reached |
  |---|---|---|---|---|---|---|
  | glide | 69 | | | 36 | | |
  | dig | 4 | 5 | 75 | 10 | | |
  | build, build2 | 28 | | 302 | | | |
  | tunnel, tunnel2 | 14 | | 296 | 30 | | 44 |
  | slant | 9 | | 250 | | | 12 |
  | guard, guard2 | 62 | | 10 | 411 | 53 | |

  Every row stuck or lost, and why I let it stand:
  - glide 36: given to one already in the hollow, after number 1 walked off the lip without it. Plain.
  - dig 10: given to number 1 itself. All ten sit in the hollow, unhurt, and nobody is ahead. A likely first idea; it fails in ten seconds and one sees why.
  - tunnel 30: the hollow opened before the second stair stands (one row: the Tunnel asked for on the ledge's last half unit). They land hard in the ice pit and live.
  - guard 464: a Guard anywhere but at the two drops. No spare by design, the level is begun again. Lost (53) only where the deep drop is then open.
- a. Both deadly drops are open from the lip down: the run's lip 245, from the scout's stairs still 181 to 226 (229 stairs, W; 213 games, 1,917 falls, nobody lived, C2); the ice
  room's end 180. No soft cell in the walls beside them.
- b. No taps: first death 15.5 s after the first one is out. The first tap needed is the Dig by number 2, until 8.2 s; the Glide until 13.8 s.
- c. Dig by number 2, 3, 4, 5: 10, 9, 8, 7 home. First Guard: the scout anywhere on the ice floor 10; if it is let go, the band's 1st, 2nd, 3rd, 4th: 10, 9, 8, 7
  (one more or less where they overtake). Second Guard to the 1st, 2nd, 3rd, 4th down: 10 (1,654 of 1,667 plays), 9, 8, 7; the player has 4.7 to 8.1 s.
- d. No answer to a wrong Guard, by design. e. Every Build on the rocks at every frame (432) ten home or refused; a Slant is taken only going up the bank; a Tunnel only the right way.
- SOLVER: `solve.mjs --sims 6000`: no win found (it cannot send a guard walking). W's own search from the real solution, releases included (`skip.mjs`, 4,002 plays a case, run just before the
  last strip of ice went in): without the Dig, a Tunnel or the Slant, and with a Guard first at five places: 2 home at most, no win. C2: about 49,000 plays, no win without the idea; 750 Guard-first
  plays replayed on the final ground: 2 home at most. Searches, not proofs.
- LATE TAPS: every tap 0.5 s late ten home. Tightest: the Tunnel from the ledge (12 wide): the scout faces the wall about half of the time; otherwise it is refused and kept. C2: an unsteady
  hand, every tap at a random sensible place: 998 of 1,000 ten home.
- FUZZ, 1000 games each: seeds 13, 59, 17, 71: 0 failed.
- THE CHECKERS (`burrow/levels11-tools/20/check/REPORT.md`, `check2/REPORT.md`). C1: a Guard first won with ten, because the scout's first stair also broke the fall from the lip, which left a Dig and
  a Tunnel over to cheat with; also a demo that hung by a thread and two wasted jobs. Mended: the run climbs to a lip 66 higher; an icy brow over the bank's foot; stone on the side wall; the demo.
  C2, on that shape: the idea holds; one Slant wasted in the mouth of the scout's tunnel. Mended with the strip of ice C2 had tried on its own copy of the map (the installed map differs from
  that copy in 8 cells of snow edge). W then replayed C2's scripts on the installed level: no such Slant in 140,668 offers; one wrong tap anywhere; the sensible places (246 plays); the demo at five frame rates.
- THE PAGE (W): a scratch pack played the demo of an earlier shape in headless Chrome at phone size: the hole, the hollow, stairs and slope draw properly (`pageshots.mjs`). Not repeated on the final shape.

## A first-time player
Most likely first: glider to number 1, a Guard on number 2 up in the run. The scout's work goes well; the Guard is sent walking and the band dies at the long drop, or the player finds the hollow after all
and then has one Guard for two drops: the band sits in the well. Or: the Dig by number 1, all in the hollow, nobody ahead. Neither checker could do this blind (both knew the idea).

## Not checked
- Real taps, touch sizes, the twenty-level page, the path-traced picture. Neither checker saw the last strip of ice installed, only C2's own copy of that cure.
- A picture problem I know of: the run and the hollow are 20 high, like a tunnel the lemmings dig, and a lemming is drawn about 32 tall, so hats overlap the ice.

## For the lead
- To merge: `burrow/game/levels/last-light/` and `burrow/levels11-tools/20/` (`gen20.py` and `mkdemo20.py` make the level; `build.sh` runs the first).
- Look at: `sketch.png`. For the picture: `--deep` for the cleft at the left and the shaft at the right; the patch, the hollow, the bank under the shelf and the ice pit must stay easy to see.
- FOR THE RULES' LIST (any level with a Guard below a fall over 30): a Guard given in the 0.2 s a lemming crouches after landing stands exactly where the others come down, and those that land a hair
  beyond it walk on. Here only if the scout was let go: 5 to 8 die, and someone who keeps tapping while it falls hits that moment (88 of 200 such players, C2). No shape cures it.
- Tiny, left alone: a first stair begun at x 90 to 95 is one twig, and for 0.07 s after it a second Build is taken; a Guard at the burrow's step (x 383 to 385) pens the others in two units.
- How it was done: this chat built the ground itself, no Sonnet helper; the two checks went well past the brief's 300,000 tokens. I finished because the level was not fair at that line.

## For James
Nothing.

## Tools added
None.
