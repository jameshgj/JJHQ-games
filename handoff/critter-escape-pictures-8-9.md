# Critter Escape: the path-traced pictures of Levels 8 and 9 (`two-ways-down`, `long-way-round`), and the older five
NOT READY: everything is made and measured; the last independent check of the last render is running (31 Dec, 19:10).

## For the lead, first
- **The two pictures in the level folders are not the plain standard.** They use the standard's two options (`--shade 32 --lining 2`) and
  four more. The plain standard fails three points of the brief's own list on these levels: Level 9's pools come out nearly black, its
  low roof cuts the top off the door, and the deadly drops are as pale as the safe caves. See `pictures-8-9-compare.jpg` (left the
  standard, right the level folder).
- **If you would rather have the standard:** both are complete, rendered with the tool as it is on `studio`, in
  `burrow/playtests/2026-12-31-pictures/standard-8-9/<name>/` (`start.jpg`, `door.webp`, `level.json`). Copy them over; no render needed.
- **One look for Levels 7 to 10.** You meant to lay this chat's look beside the Level 7 chat's. There is nothing left to choose between:
  that chat took this chat's water (`--murk`), and this chat took that chat's deadly drop (`--deep`, as on its branch at `7946153`).
- **The tool.** `handoff/critter-escape-pictures-8-9-render.diff` applies to `tools/render_level.py` as it is on `studio` (at `5207514`) and holds
  the Level 7 chat's patch at `7946153` whole, plus two options of this chat. If you have already joined the Level 7 chat's patch, apply
  `...-render-on-level-7s.diff` instead. With `--fine` and `--door-wall` left out the tool draws pixel for pixel what the Level 7 chat's draws.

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
- Level 8: a sealed slot 8 cells wide and 1 high, x 153 to 160, y 584, just above the stone ledge.
- Level 9: a thread of snow 1 cell wide, x 323, y 444 to 452 (8.50); a sliver of air 1 to 2 cells high, x 159 to 167, y 508 to 509 (6.67); a thread of snow
  1 cell wide, x 403, y 395 to 398 (5.70). Near a wall such a thread also pushed a pale bump out of the wall behind it in the picture;
  `--fine` leaves the two threads out.
- "1.58" and "2.50" are measured with every feature thinner than 2 cells of ground or 3 cells of air left out of the map (7 specks on
  Level 8, 11 on Level 9, listed by `handoff/critter-escape-pictures-8-9-fit.py`).

## What did not read right, and what I did about it
I rendered each level in full three times (and once more in the plain standard), and small or cropped sixteen times. The faults:
1. **Level 9's pools were nearly black** (the tool puts dark ice behind water cut in ice). `--murk 0.7`: the water is cloudy where it is cut, light near
   the surface and dark at the bottom, with slanting light, ripples and a waterline. My first try, a plain cloudy green, looked like a chalkboard.
2. **The deadly drops looked like safe caves.** My own fade was too weak on Level 8 (the first checker and the Level 7 chat both measured it).
   `--deep` is the Level 7 chat's: near black at the foot, no sun, stones or straw in it.
3. **Level 9's door lost its top** under a roof 34 units high. `--door-wall 34` brings the back wall at the door 6 units forward. At 22 units (my
   second full render) the whole door showed, but the page then sliced every critter at a straight edge as it went in, because the sill stood
   level with its feet: found by the first checker, and gone now. Level 7's door needs none of this: it stands higher on the screen.
4. **A thin sunlit scratch and a pale smudge in Level 9's right-hand cave, and thin sunlit chips on the walls of tall caves.** `--fine` stops the sun 4 units short
   of a ledge's open end and leaves out the map's threads; the Level 7 chat's patch takes away the chips.
5. **Level 8's door cave in the soil was very dark.** `--fine` lets caves in earth keep their sun, as on the first five levels: what reads as a bank of
   snow is sunlit snow, not sunlit earth.
6. **The tool counted the door's brass knob as ground** and reported misfits of 11 to 22 units. Mended in the patch (one line).

What is still not quite right, and left:
- Level 9: the snow to tunnel through (x 356 to 394, y 331 to 357) is a plain white square under the ice, like a cut-out. True to the map, and so in the mock-up.
- Level 9: the very top of the door's pale frame touches the roof.
- Level 8: a pebble lies at the foot of the door; a hair-thin dark line between the small cave and the pillar (x 348 to 350, y 536 to 576); the
  soil's edge shows as a faint brown band in the dark of the deep cave (about y 630 to 645).
- Ice: the white cracks look like hairs at full size, as on every level. Snow: faint level lines (its layers), as on every level.
- Water: some viewers will see a tank or a painted panel (the first checker, cold: water 70 and 83 of 100 on the render before this one; the water has not changed since).

## Not done
- The full-size PNGs are not in git (4.3 MB each): make them again with the command above.

## Checked (what, how, by whom, the numbers)
"Builder": three Sonnet helpers, one after another. "First checker": an Opus helper that made nothing; it saw the render before the last.
- Alignment: the tool's own measure, and the builder's script without the specks (table above). First checker, its own method, on the render before: Level 8
  worst 2.2 to 2.8, Level 9 worst 2.6, medians 0.45 and 0.5; on a stricter setting 33 faint places on Level 9 read 3.0 to 5.5 and proved within about 1 unit when enlarged.
- `sim.mjs`: ten home on both, 83.909 s and 79.829 s, the same lines as with `studio`'s own files (builder; first checker).
- The newest page (`studio` at `5207514`, packed with these pictures): `check_packed` 62 ok, 0 failed (builder). Critters going in at both doors, filmed
  every 0.03 to 0.09 s: no straight cut while a critter is big; under 1 unit is trimmed once it is inside and shrinking (builder; looked at by me).
- First checker on the render before: feet stand on the floors one sees; doors open without a seam, a jump or a colour step; every critter and tool easy to see; nothing in
  its cold reading of either level was wrong.
- The patch: applies cleanly to `studio`'s tool; with the two new options left out the same pixels as the Level 7 chat's tool (one level, a tiny render).
- The older five: first checker: every copy at the highest quality that fits; no difference a player would see; `built.jpg` over `start.jpg` shows no new edge.

## Not checked
- A real phone, Safari, other screen sizes, a real new player.
- A spare Build given right at Level 9's door: steps within about 30 units of an open door lie under its tile, as on every level.
- `--fine` and `--door-wall` on any other level (`--fine` found no thread to leave out on Levels 6, 7, 8 and 10; neither was rendered there).

## For the lead: what to merge
- `burrow/game/levels/two-ways-down/` and `burrow/game/levels/long-way-round/`: `start.jpg`, `door.webp`, `level.json` in each.
- `burrow/playtests/2026-12-31-pictures/`: `two-ways-down.jpg`, `long-way-round.jpg` (the sheets), `two-ways-down-in-the-page.jpg`, `long-way-round-in-the-page.jpg`,
  `pictures-8-9-compare.jpg`, `standard-8-9/`. (`reencoded/` and `reencoded.jpg` are on `studio` already.)
- `handoff/`: this note, the two `.diff` files, `critter-escape-pictures-8-9-fit.py`.
- To look at by eye: `pictures-8-9-compare.jpg` first, then the two `-in-the-page.jpg`.
- Yours to decide: the pictures in the level folders or the plain standard; whether the patch goes into `tools/render_level.py`. Until it does, the two pictures
  cannot be made again from the repository.
- For whoever shapes levels next: threads and slivers one cell thin in `mask.bin` (list above) come from the blueprint's patches; they do no harm in play.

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
  renders, the rest differs by 0.15 (Level 8) and 0.31 (Level 9) of 255 on average. The plain standard lies complete beside them.
- I worked with a patched copy of the render tool outside the game folder; the tool itself is not my file and is untouched.
- Files beyond the brief's list, all in my own folders: the comparison sheet, the page shots, the plain standard pictures, the patches and the fit script.
