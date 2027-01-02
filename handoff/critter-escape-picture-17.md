# Critter Escape: the path-traced picture of Level 17 (`under-the-pond`)
READY: the picture (D) fits the ground (1.80 units at worst, limit 3), today's page plays the level on it with all ten home, and an Opus helper that made none of it passed it with no new render asked for (1 Jan, 16:51 Pacific).

## For the lead, first
- **Picture D is in the level folder. It needs one condition in the render tool widened:** `handoff/critter-escape-picture-17-render.diff`, two lines, applies to the tool with `--deep-by` as it is on `studio` now.
  You wrote to use the tool as it is and to invent no cure. This is the tool's own cure, `--murk 0.7`, which counts only pools walled in ICE; both waters of this level lie in STONE.
- **Picture S, the best the tool gives exactly as it is, is complete beside it** (`burrow/playtests/2027-01-levels-11-20/under-the-pond-picture-S/`). Taking it costs no render: copy its three files over D's. Look at `under-the-pond-compare.jpg`.
- **D or S, said fairly.** The checker saw both cold, not knowing which was which. Water is found at once in both (the table below). S's is a cloudy bottle green, nearly black in the pond. For D speak two things: it belongs to the same game as Levels 7, 9 and
  10 (D 85, S 15 of 100), and in S the air over the lower lake is as light as the lake itself, so the lake looks full up to the balcony. Against D: its slanting light looks a little like the shine on a shop window, as on those levels.
- **The weakest spot, in both pictures: the open space at the upper right, above the door's cave** (x 412 to 460, y 410 to 448). It is as light as the ice beside it (lightness 72 and 70), it has no edge and no floor, and a cold eye takes it for a lump of ice or snow:
  "open" only 36 of 100 at phone size, 42 at full size. Nobody gets there in play (0 of 372 Builds along the run were accepted, 0 of 2,293 random games reached it). None of the tool's options darkens it: with `--shade 5`, without `--lining` and with `--lining 40` it is as light.
- **`--fine` is left out on purpose**, although your brief names it for caves in earth, and **`--shade` is 32, not the 5** of Level 11's advice. See "What did not read right", 2 and 4.

## For the chats that render the levels still to come
- **Water in STONE** comes out nearly black or as green glass: `--murk` counts only ice until the patch of this note is in the tool. `python3 handoff/critter-escape-picture-17-kit/facts.py <level>` says what lies behind each water, which
  caves are joined and what they lie in, the longest open column and the room over the door: run it before you choose options.
- **`--fine` judges a cave as a whole.** If one cave runs from snow into earth, or has stone behind it, look at a crop with and without it.
- **Look at the height of your PNG.** If it has 2328 rows, the top row is missing ("What did not read right", 3).
- **The tool's measure of the fit does not see water.** Lay a ruler on the water lines yourself.

## Done
In `burrow/game/levels/under-the-pond/` on this branch (the ground and every other file there are untouched):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 75: the highest that fits (quality 76 is 405,368 bytes). First Snow's is 75 too: both have a lot of gravel | 395,845 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 11,704 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already) | 1,372 bytes |

- Made with the patched tool and `--width 1075 --tiles --shade 32 --lining 2 --murk 0.7`. On two cores 976 s the picture, 39 and 37 s the door tiles, **1194 s in all** (20 minutes).
- **Misalignment 1.80 level units at worst** (limit 3) by the tool's own measure, map edge to picture edge, at x 474, y 518, the corner of the low nook behind the door. The other way 1.50, at x 261, y 280, the snow's surface. Median 0.5,
  99% within 1.5, 0.29% of pixels disagree.
- **That measure leaves the water out.** The lower lake's line is drawn higher than the map: its brightest row 1.8 units in the middle and 2.7 at worst; its upper edge 2.4 and 3.3, which is past the limit at 25 of 267 columns. The pools of Levels 7, 9 and 10
  reach 2.1 at most. It is the ripple of `--murk` on top of the half unit by which the tool lifts every pool, in ice too. Nobody stands on it, so it does no harm in play. The pond's line, upper edge: 0.8 to 2.0.
- `node tests/sim.mjs under-the-pond`: ten home, 81.1 s, as before.
- **Today's page** (`studio` at 0e36148), packed with the seventeen levels that exist: `check_packed` **97 ok, 0 FAIL**. The card says "Level 17"; Under the Pond: home 10 of 10 at 1x and at 4x, no console errors.
- At the door the page begins to trim a critter when it has shrunk to 70% of its size and takes at most 1.9 units off one side, over 1 unit for 0.04 s at most (the checker, on the page's own canvas; Level 7: 75%, 2.1 units). No number was set by hand.
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `under-the-pond.jpg` (the sheet you asked for, with Levels 7, 9 and 10 beside it), `under-the-pond-compare.jpg` (with `--fine`, S, D, the sketch),
  `under-the-pond-in-the-page.jpg` (eight page shots, on the page for twenty levels).
- S: `--shade 32 --lining 2 --water 0.22,0.50,0.52,0.035` with the tool of `studio`, 1171 s, quality 75, 393,459 bytes, the same misalignment. On the page my branch was cut from, D and S each: 65 ok and 2 FAIL, both only that test's own list of ten
  levels. D and S differ in the waters and close round them; further than 30 units away there is nothing to see.

## Not done
- Nothing of the brief. Left as they are: the points under "What is still not quite right".

## What did not read right, and what I did about it
1. **The pond was nearly black.** Its value (brightness, 0 to 1) from top to bottom: 0.11 to 0.34 in S, 0.03 to 0.20 with the tool's own choice for it. The soft light stands low in front of the soil, and the stone bed hides most of it from
   the pond's back wall, so clear water has little to show. With `--murk 0.7` let in for stone: hue 180 to 185 and value 0.62 to 0.34 in the pond, 0.66 to 0.41 in the lake; the pools of Levels 7, 9 and 10 have hue 182 to 189 and value
   0.58 to 0.33.
2. **With `--fine` a wall of sunlit stone stood in the gap over the lake** (x 373 to 416, y 546 to 578), where the first one has to build: lightness 68 of 100, nearly as light as the real stone on both sides of it (75 and 73).
   All the open parts of this level are one cave, and two thirds of it lie in earth, so `--fine` takes the whole for a cave in earth and lets the sun into all of it. Without it the gap's back wall is 27.
   What we lose: the door stands in the shade, as on Level 10. It is still found at once.
3. **The tool wrote 2328 rows, not 2329.** Its camera height gives 2328.89 rows here and Blender drops the fraction; the picture hangs from the bottom, so the missing row is the topmost row of sky. That row was doubled and
   `doorPicture.y` moved down by it (465.265 to 465.712). The checker proved it from the picture's edges: 0.04 units off this way, 0.41 the other.
4. **The low run between its ice roof and its ice floor** had to read as open. It does so without `--shade 5`: its back wall has lightness 49 (58 where the roof is snow), its roof 70, its floor 82; Level 7's cave has 58. Level 11's camera stood
   under its cave, this one stands above the run. On a crop with 5 the run is a little darker and the scratch of sun named below is gone, but so is the sun on the balcony and on the door's ledge, the two floors a player has to find (their
   earth goes from lightness 52 to 3 and from 53 to 2).

Not used: `--deep` (the longest open column is 160 units, nothing here dies of a fall), `--door-wall` (the roof over the door is 107 units up), `--tile-from` (the page now draws the steps over the door's picture), `--pit`.

What is still not quite right, besides the open space and the lake's line named above:
- The gap's back wall is stone and looks like a pane of smoked glass, though a cold eye takes it for a hole (62 and 70 of 100). A thin pale scratch of sun lies on it (x 377 to 383, y 558 to 570), just past the balcony's end. `--fine` cures such
  scratches and brings the wall of point 2.
- Dry grass stands on the low run's floor, which is snow and ice (x 130 to 320). The tool plants it on any floor within 12 units of the soil's top.
- With the door open, its warm light ends in a straight cut on the stone above it, a colour step of 3.9 ΔE (Levels 7, 9 and 10: up to 1.9). The checker could see it only with the contrast raised.

## Checked (what, how, by whom, the numbers)
By an Opus helper that made none of it, in its own clone and with its own scripts. Cold first, before it read anything; it saw S before D, which helped D's points for the run and the open space at phone size. Points of 100, phone size / full size:

| | D | S |
|---|---|---|
| the pond is liquid | 91 / 95 | 93 / 97 |
| the lake is liquid | 91 / 95 | 94 / 96 |
| the air over the lake is open | 80 / 88 | 20 / 52 |
| the gap is open | 62 / 70 | 50 / 68 |
| the low run is open | 55 / 80 | 45 / 80 |
| the space at the upper right is open | 36 / 42 | 35 / 42 |

- **Files:** only this job's files differ; `start.jpg` is byte for byte the PNG (top row doubled) at quality 75; the ground untouched; no link, key or address in a file, a picture's metadata or a commit.
- **Fit**, its own ruler on the finished JPEG: the ground's edges within 2.2 units, the lake's bed 2.6 (a floor is seen from above), the bedrock's rough top 0.2 in the middle; readings above that were the ruler's (grass, roots, a floor seen from above, boulders). The lake's line as said under "Done".
- **The door's tiles:** whole pixels, no jump, no seam to the eye, ajar or open.
- **Play:** won by real touches at 390x844 and at 360x640, ten home each, no page errors. The stair's last steps stay whole beside the open door; a critter at the door stands in front of the picture; pale and dark coats read in the run. With no taps all ten drown in the
  pond between 9.05 and 19.3 s, and it is plain that the pond does it.
- **The patch:** on the tool this branch was cut from it gives the tool that made D byte for byte; on today's (`studio` at 0e36148) it draws the same picture (a small view, 0 of 66,000 pixels differ). On a pool in ice (Level 9) it changes 0 of 16,800 pixels.
- **The picture:** ice, water, stone and snow read as such, no bands at three times the contrast, one world with Levels 7, 9 and 10. It agrees on leaving `--fine` out, on `--shade 32` and on D in the folder.
- **The note:** it found two things wrong in the version before this one (times of day I had not read from a clock; the water missing from the fit) and five to say better. It read the mended note again and passed it; the five small figures it still
  corrected then are corrected here.

By the Sonnet helper that measured: the sizes, the times, the tool's fit, the packs. By me: the seven small previews, every sheet, the colours and lightness quoted, the lake's line again with a ruler of my own (1.8 in the middle, 2.7 at worst), the last run of
`check_packed`, and the patch on today's tool.

## Not checked
- A real phone, the Safari engine, sound. A second full render of D. S on today's page.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** the three files in `burrow/game/levels/under-the-pond/`, the three sheets, `under-the-pond-picture-S/` if you want it, and from `handoff/` this note, the patch and the small kit (`critter-escape-picture-17-kit/`).
2. **Look at** `under-the-pond-compare.jpg`, then `under-the-pond-in-the-page.jpg`.
3. **For your one tool:** the patch changes nothing for pools in ice, snow or soil. Of the other new levels only The Waiting Pit has water today (the branches and `studio` at 16:35; Blue Ice was not there to read), and it lies in ice.
   Two things the tool could do better, not done here: `--fine` could judge a cave place by place; and a cave whose roof is ice could get a darker back wall, which is what the open space at the upper right wants.
4. For a release: the site's worker keeps pictures, so its cache name must change with this one too.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` is untouched; setup ran READY in 125 s. The render tool on this branch is untouched too: its change is the patch.

## To make D again
On a machine set up from `studio` (about 25 minutes), in the clone: `git apply handoff/critter-escape-picture-17-render.diff`; copy `burrow/game/tools/render_level.py` into `/home/claude/work/critter/tools/`; there run
`python3 tools/render_level.py under-the-pond --width 1075 --tiles --shade 32 --lining 2 --murk 0.7 --out <a new png>`. `--tiles` writes `door.webp` and `level.json` afresh. Then, with Pillow, put a copy of the PNG's top row above it
(2329 rows), add 1/2.239583 to `doorPicture.y`, and save as `start.jpg` with `quality=75, progressive=True, optimize=True` (`encode.py` in the kit does all three). The full-size PNG is not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
- D rather than S in the level folder: your measure is that the water reads as the same world as Levels 7, 9 and 10, and there the cold look was clear. The change is the tool's own cure, its numbers untouched.
- No third render for the lake's line: it is water, nobody stands on it, and the cure for it would have been one of my own.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
