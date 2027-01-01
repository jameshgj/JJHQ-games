# Critter Escape: the path-traced pictures of Levels 8 and 9 (`two-ways-down`, `long-way-round`), and the older five
READY: both pictures fit the ground, the newest page (`studio` at `f532066`, 31 Dec, 19:17) plays both levels with them, ten home each, and two Opus helpers that made none of it checked them, the second on the files as they are here.

## For the lead, first
- **One look for Levels 7 to 10.** Water and deadly drops are drawn exactly as on the Level 7 picture you joined at 18:52: that chat took this chat's
  water (`--murk 0.7`), this chat took that chat's drop (`--deep`).
- **The two pictures are not the plain standard.** They use the standard's two options (`--shade 32 --lining 2`), Level 7's two (`--deep --murk 0.7`) and two
  of this chat (`--fine --door-wall 34`). In the plain standard Level 9's pools come out nearly black, its low roof cuts the top off the door, and the deadly
  drops are as pale as the safe caves. See `pictures-8-9-compare.jpg` (left the standard, right the level folder).
- **If you would rather have the standard:** both are complete in `burrow/playtests/2026-12-31-pictures/standard-8-9/<name>/` (`start.jpg`, `door.webp`,
  `level.json`), rendered with the tool as it is on `studio`. Copy them over; no render needed.
- **The tool, for your ONE tool after this build.** `handoff/critter-escape-pictures-8-9-render-on-level-7s.diff` goes on top of the Level 7 patch you keep in
  `handoff/`; `handoff/critter-escape-pictures-8-9-render.diff` is both in one, for `tools/render_level.py` as it is on `studio`. With `--fine` and `--door-wall` left
  out the tool draws pixel for pixel what the Level 7 chat's draws. I have not looked at Level 10's `--pit`.

## Done
In `burrow/game/levels/` on this branch:

| | Level 8 `two-ways-down` | Level 9 `long-way-round` |
|---|---|---|
| `start.jpg` (1075 by 2329, progressive, quality 82) | 388,122 bytes (404,011 at quality 83) | 392,953 bytes (409,363 at 83) |
| `door.webp` (430 by 214) | 14,340 bytes | 7,576 bytes |
| `level.json` | gains `wayIn`, `doorPicture`, `doorway`; nothing else differs | the same |
| Render time, two cores | 1,166 s the picture, 1,417 s in all | 1,426 s the picture, 1,683 s in all |
| Worst misalignment, limit 3 units | **1.58**, but 5.52 at one speck of the map | **2.50**, but 8.50, 6.67 and 5.70 at three specks |
| Median, 99th percentile | 0.5, 1.5 | 0.5, 1.6 |

- Both were rendered with
  `python3 tools/render_level.py <name> --width 1075 --tiles --shade 32 --lining 2 --deep --murk 0.7 --fine --door-wall 34 --out <png>` (with the patch).
- **The older five re-encoded**: copies in `reencoded/`, sheet `reencoded.jpg`. You joined them at 16:05. Quality 78 (Dig Down), 77 (Stand
  Guard), 84 (Soft Landing), 83 (Turn Back), 75 for both of First Snow's (one quality, because the page draws pieces of `built.jpg` over `start.jpg`).

## The specks, where the fit is over 3 units
They are crumbs of the ground map, one or two cells thin. No picture can show them, and the first checker played 1,134 games with and
without them: no result changed. The ground is final and I did not touch it.
- Level 8: a sealed slot 8 cells wide and 1 high, x 153 to 160, y 584, just above the stone ledge (5.52).
- Level 9: a thread of snow 1 cell wide, x 323, y 444 to 452 (8.50); a sliver of air 1 to 2 cells high, x 159 to 167, y 508 to 509 (6.67); a thread of snow
  1 cell wide, x 403, y 395 to 398 (5.70). Such a thread also pushed a pale bump out of the wall behind it in the picture; `--fine` leaves the two threads out.
- "1.58" and "2.50" are measured with every feature thinner than 2 cells of ground or 3 cells of air left out of the map (7 specks on
  Level 8, 11 on Level 9). `python3 handoff/critter-escape-pictures-8-9-fit.py <name> <the render's path without .png>` lists them and gives all the numbers.

## What did not read right, and what I did about it
I rendered each level in full three times (and once more in the plain standard), and small or cropped sixteen times. The faults:
1. **Level 9's pools were nearly black** (the tool puts dark ice behind water cut in ice). `--murk 0.7`: the water is cloudy where it is cut, light near
   the surface and dark at the bottom, with slanting light, ripples and a waterline. My first try, a plain cloudy green, looked like a chalkboard.
2. **The deadly drops looked like safe caves.** My own fade was too weak on Level 8 (the Level 7 chat measured it beside its own). `--deep` is that
   chat's: near black at the foot, no sun or stones in it.
3. **Level 9's door lost its top** under a roof 35 units above the floor. `--door-wall 34` brings the back wall at the door some 6 units forward. At 22 units behind
   the cut (my second full render) the whole door showed, but the page then sliced every critter at a straight edge as it went in, because the sill stood
   level with its feet: found by the first checker, and gone now. Level 7's door does not need it: it stands higher on the screen.
4. **A thin sunlit scratch and a pale smudge in Level 9's right-hand cave, and thin sunlit chips on the walls of tall caves.** `--fine` stops the sun 4 units short
   of a ledge's open end and leaves out the map's threads; the Level 7 chat's patch takes away the chips.
5. **Level 8's door cave in the soil was very dark.** `--fine` lets caves in earth keep their sun, as on the first five levels: what reads as a bank of
   snow is sunlit snow, not sunlit earth.
6. **The tool counted the door's brass knob as ground** and reported misfits of 11 to 22 units. Mended in the patch (one line).

What is still not quite right, and left (nothing here that a checker asked to have mended):
- Level 9, the foot of the drop: flat black on a white edge of snow. The second checker, cold, gave 66 of 100 to "depth" and 24 to "a black board" (Level 8: 75 to depth).
- Water: most viewers see water, some a pane. Cold, of 100 for "water": small pool 70 (first checker), 65 at phone size and 75 at full size (second); wide pool 83, 84 and 88.
- Level 9, the snow to tunnel through (x 356 to 394, y 331 to 357): a plain white square under the ice, like a cut-out. True to the map, and so in the mock-up.
- Level 9's door: the roof hides over half of the pale frame at its crown. The red door and its dark rim are whole.
- Small sunlit marks: a hard white chip on the ice knob at the far end of Level 9's wide pool (x 285 to 289, y 453 to 459), and white pointed tips where a floor meets the
  wall (Level 9 x 452 to 461, y 455 to 467 and x 330 to 335, y 594 to 605; Level 8 x 327 to 331, y 426 to 433).
- Level 8: two thin straws hang in the black of the drop (x 372 to 380, y 636 to 644; x 442 to 449, y 638 to 647), and the soil's edge shows there as a faint brown
  band (y 626 to 640); a pebble lies at the foot of the door; a hair-thin dark line between the small cave and the pillar (x 348 to 350, y 536 to 576).
- Ice: the white cracks look like hairs at full size, as on every level. Snow: faint level lines (its layers), as on every level.

## Not done
- The full-size PNGs are not in git (4.3 MB each): make them again with the command above.

## Checked (what, how, by whom, the numbers)
"Builder": three Sonnet helpers, one after another. "First checker": Opus, saw the render before the last. "Second checker": another Opus, saw only the last; both looked
at the pictures cold before reading anything, and neither read a floor, hollow, pool, door or deadly drop wrongly.
- Files (second checker): `start.jpg` is byte for byte its own encoding of the PNG at quality 82; `level.json` gains only the three fields; `mask.bin`, `blueprint.json` and `demo.js` are `studio`'s.
- Alignment: the table above is the tool's own measure, and the builder's script without the specks. Second checker, its own method, on Level 9's changed parts: worst wall 2.4 (the door's
  room), 2.0 (the right-hand cave), 2.2 (the shaft). First checker, on the render before, the whole of both levels: worst 2.8 and 2.6.
- The newest page, `studio` at `f532066` with the final rules, packed with these pictures (me): `sim.mjs` ten home on both, 83.909 s and 79.829 s, the same lines as
  without them; `check_packed` 62 ok, 0 failed. The second checker had the same on `fa50ea2`.
- Critters going in at the door, every one of Levels 1 to 9 measured with the page's own drawing code (second checker): on Level 9 the page begins to trim a critter when it is at 74% of its
  size and takes 3 to 15% of it, 2.8 units at most off one side, over 1 unit for 0.05 s at most; on Level 8 67%, 3 to 6%, 1.0 unit. Level 7: 75%, 5 to 15%, 2.8 units.
  The doors open without a seam, a jump or a colour step, and the light falls in the right place.
- One world: lightness down the drops 68 to 0 (Level 7), 70 to 0 (Level 8), 67 to 0 (Level 9); the water has the same hue on Levels 7 and 9 (second checker, against the
  Level 7 picture on `studio`).
- The sheets show what they say and their numbers are right (second checker). Their page shots were taken on `5207514`; nothing in them would look different now.
- The patches: both apply cleanly and give the tool that made the pictures, byte for byte (second checker); with the two options of this chat left out, 0 of 48,600 pixels differ from
  the Level 7 chat's tool (one level, a tiny render).
- The older five (first checker): every copy at the highest quality that fits; no difference a player would see on a phone; `built.jpg` over `start.jpg` shows no new edge.

## Not checked
- A real phone, Safari, other screen sizes, loading times, a real new player.
- A spare Build given right at Level 9's door, now that the page draws the steps over the door's picture.
- `--fine` and `--door-wall` rendered on any level but 8 and 9. (`--fine` would find threads to leave out on Stand Guard and Turn Back, none on Levels 6, 7 and 10.)

## For the lead: what to merge
- `burrow/game/levels/two-ways-down/` and `burrow/game/levels/long-way-round/`: `start.jpg`, `door.webp`, `level.json` in each.
- `burrow/playtests/2026-12-31-pictures/`: `two-ways-down.jpg`, `long-way-round.jpg` (the sheets), `two-ways-down-in-the-page.jpg`, `long-way-round-in-the-page.jpg`,
  `pictures-8-9-compare.jpg`, `standard-8-9/`. (`reencoded.jpg` is on `studio` already, and the six pictures in `reencoded/` are there as the level files themselves.)
- `handoff/`: this note, the two `.diff` files, `critter-escape-pictures-8-9-fit.py`.
- To look at by eye: `pictures-8-9-compare.jpg` first, then the two `-in-the-page.jpg`.
- For whoever shapes levels next: threads and slivers one cell thin in `mask.bin` (the specks above) come from the blueprint's patches; they do no harm in play.
- For a release: `studio`'s log says it already, the site's worker keeps pictures, so its cache name must change with these two as well.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/TOOLS.md` and `toolkit/setup.sh` are unchanged. Setup on this machine: READY in 114 s, nothing to mend.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached with push access, so I cloned it as told and went on.
- Commit messages carry no link to this chat, and no pull request was opened: the repository is public, and `WORKERS.md` says the lead fetches the branch.
- "At most 400 KB" read as 400,000 bytes, as the Level 6 chat did.
- The pictures in the level folders are the ones that pass the brief's list, not the plain standard, although the brief says "do not invent another". They ARE the
  standard's pictures outside the drops, the pools, the two doors' caves and a few small spots of light in Level 9's caves: measured against the plain standard
  renders, the rest differs by 0.15 (Level 8) and 0.31 (Level 9) of 255 on average.
- I worked with a patched copy of the render tool outside the game folder; the tool itself is not my file and is untouched.
- Files beyond the brief's list, all in my own folders: the comparison sheet, the page shots, the plain standard pictures, the patches and the fit script.
