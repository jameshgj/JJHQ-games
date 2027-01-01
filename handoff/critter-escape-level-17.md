# Critter Escape: Level 17, "Under the Pond" (queue job L17)
READY: the ground and its solution are proved fair, and an Opus helper that built none of it checked them twice. Two things differ from the brief, both below: the tray, and one of 4,000 fuzz games.

**The tray is not the table's.** It is Guard 1, Slant 2 (spare 1), Tunnel 2 (spare 1), Build 2 (spare 1); the table gives Slant 1 and Build 1.
Why: with the table's numbers 61 rows of the sweep are stuck or lost with no way back.
- Slant, 11 rows: the slope towards the pond, which is the first idea of the level, ends on stone. The spare makes that a lesson and not a restart.
- Build, 50 rows: a Build tapped in a tunnel or on a slope lays one or two twigs under the low roof and is spent. No shape prevents it, because every tunnel is 21 high.

To have it harder, set `"slant"` to 1 in `blueprint.json`, `level.json` and `gen17.py`: the ground stays as it is, and those 11 rows then mean "begin again".

**The fuzz: 1 of 4,000 games failed** (seed 17, game 1700084), by a rules fault that is already on your open list in `TAPS.md` ("A Slant at the end of a stair can cut stair pieces for nothing"). `level1` 13100110 fails with the same words. It needs a Build wasted across a slope's mouth and then a Slant on those twigs. I did not bend the level round it.

## Done
Everything is in `burrow/game/levels/under-the-pond/` (the level) and `burrow/levels11-tools/17/` (scripts and results).

**The ground.** The burrow opens into a low run, 20 high. To the right its roof and floor are ice, as far as an open pond. The pond's stone bed reaches back to the left, under the burrow, and ends at x 130. Below it lie soil, then a stone shelf with a crack that leads out on to a balcony. Under the balcony is a second, open lake; across it, 30 higher, the door.

**The idea, as a player could be told it after winning:**
1. The pond's stone bed reaches back under the burrow, so a slope towards the pond always ends on stone.
2. Go down the other way, away from the door, until you are past the end of the stone, and then tunnel back underneath it.
3. The tunnel comes out above a second lake, so the first one out has to build at once.

**The solution** (`demo.js`), ten home in 81.1 s by `node tests/sim.mjs under-the-pond`:

| step | tap | with instant taps |
|---|---|---|
| 1 | Guard to the first lemming, in the slot at x 214 | 3.6 s |
| 2 | Slant to the first one walking left, at x 144 | 6.9 s |
| 3 | Tunnel to one that has just turned at the slope's foot | 18.4 s |
| 4 | Build to the front one on the balcony, at x 298 | 40.3 s |
| 5 | the guard sent walking when the first is at the door | 50.9 s |

**How the shape came about** (older shapes kept in `first-shape/` and `second-shape/`): in the first, a Guard on the first lemming could lose the level. The second was fair in every row but too easy, because the slope towards the pond worked at once.

## Not done
- The path-traced picture (job X17). `start.jpg` is the flat picture, the same bytes as `start_flat.jpg`.
- The level is not in the page's list of levels: that is yours.

## Checked (what, how, by whom, the numbers)
By me, on the final ground; outputs in `results/`, the sweep in `sweep.txt`.

**The sweep** (`node tests/sweep.mjs --level under-the-pond --all --spare`), rows by outcome:

| job | all ten home | refused and kept | stuck or lost, with a way back | not reached | no way back |
|---|---|---|---|---|---|
| guard | 38 | 0 | 0 | 0 | 0 |
| slant | 10 | 34 | 11 stuck | 26 | 0 |
| tunnel | 11 | 42 | 48 stuck | 26 | 0 |
| build | 17 | 155 | 49 lost, 1 stuck | 0 | 0 |

- Slant, 11 stuck: the slope to the right, on to the stone. Plain in the picture.
- Tunnel, 48 stuck: tapped while the slope is still being dug, too high on it (it runs into the stone), or facing away.
- Build, 50: one or two twigs in a tunnel or on the slope. The sweep calls two of them (x 139, y 445, in the slope's mouth) "spare 0", because it only tries a second Build. The spare Slant opens a new way down: of 215 Builds in the mouth 180 win by going on and 35 with the spare Slant (`mouth.mjs`).

**Points a to e** (`measure.mjs`):
- a. Both waters are open and their edges are in view.
- b. With no taps the first is lost 8.5 s after the first one is out. A first tap at 8 s still brings ten home.
- c. The Guard works anywhere from the burrow to the brink: on the first lemming ten home, on the second nine, on the third eight, on the fourth seven (lost).
- d. There is only one Guard, so there is no wrong first Guard to answer. The same question at the lower lake: from the moment the tunnel opens the player has 4.1 s until the first one is on the balcony and 3.5 s more to its brink. A Build up to 3 s after that first step brings ten home, up to 5 s eight, 6 s seven (lost).
- e. Nothing but the one tunnel that is meant to opens a way to water. Every Slant place, by tenths of a unit at the edges, is refused and kept or leads to ten home (`slants.mjs`). On a finished slope a Tunnel at any height is refused, right at the first go (y 503 and lower) or covered by the spare (`tunnels.mjs`). A second Tunnel at any moment: 362 of 362 games ten home. A needless second stair: 1,795 of 1,796 ten home, the other eight or nine.

**The idea cannot be skipped.** On the map, with the pond's gap closed, the only link from the burrow to the door is left of the stone's end (`cut.py`); over the pond every Build is refused. `node tests/solve.mjs under-the-pond report --sims 8000`: 722 wins with 8 sets of jobs, every one with a Guard, a Slant, a Tunnel and a Build. Before the Guard no other job is accepted anywhere.

**Slow players.** The solver's sloppy player, up to 1 s late on every tap, brings ten home in 200 of 200 runs; up to 2 s late it passes 68%.

**Fuzz**, 1000 games each: seeds 13, 59 and 71, 0 failed; seed 17, 1 failed (above).

**The page**, in a scratch pack where this level stood in for Level 9: ten of ten at 1x and 4x (`results/check_packed.txt`; its two FAIL lines say only that Level 9 is missing); stills at phone size in `results/page_stills.jpg` (the door's pale box there is Level 9's door picture, lent).

**By the Opus helper, with its own scripts** (`check/REPORT.md`, both rounds):
- Round 1: fair, and the idea cannot be skipped. Two misses, both mended: the solution failed with every tap 1 s late (the soil under the stone is now deeper, and `demo.js` taps at the slope's foot), and a second stair could run over the door and end flush at the wall (now a low nook is behind the door).
- Round 2, on the mended ground: PASS. 2,705 second Builds all ten home; 1,077 single jobs taken, all still winnable; two wrong jobs in a row still pass in 272 of 300.

**What a first-time player tries first.** The helper, from the plain picture: a Build at the pond, refused every time ("No room to build here."), and the band drowned. In its second game it saw the long grey slab and the run going on behind the burrow, and won.

## Not checked
- A real phone, real taps, sound, and the full test lists.
- The sweep at other frame times than 1/30 s. The solution itself was run at seven, from 1/20 to 1/144 s: ten home.
- Of the 28 lost pairs of wrong jobs, one was not looked into (`check/REPORT.md` sorts the rest).
- Why one second-stair game brought eight or nine home instead of ten.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. Merge `burrow/game/levels/under-the-pond/` and `burrow/levels11-tools/17/`. Nothing else is changed on this branch.
2. Look at `burrow/game/levels/under-the-pond/sketch.png` and `burrow/levels11-tools/17/results/page_stills.jpg`. In the low run the critters' heads stand in front of the ice and snow, as they do in tunnels.
3. For the picture (X17): the door stands at x 442, as Level 7's at 443. There are two waters, the pond and the lower lake. The crack's tall end (x 204 to 218) looked to the helper like a way in from above; in shadow it will not.
4. Two dips of one cell in the run's floor (x 100 and x 145) are meant. They close a strip half a unit wide where the rules take a Slant and stop it at once: `gen17.py` says why, and other levels with a low ice roof may want the same.
5. Not this level's: `allHome` ("All ten are home.") is what the rules say when the EIGHTH is home, in all eleven level files. I left it as it is elsewhere.
6. The queue prompt asks for the add_repo tool, which this run did not have; the repository was already attached. No pull request was opened: you fetch the branch, and one would send James a notice.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
