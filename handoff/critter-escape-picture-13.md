# Critter Escape: the path-traced picture of Level 13 (`step-by-step`)
READY: two finished pictures, both fitted, played and independently checked. The one in the level folder is the tool's own and misses ONE line of your list, the deadly shaft; the one beside it meets it, and one command takes it (1 Jan,
16:20 Pacific).

## For the lead, first: one choice, no render needed
- **Picture 1 is in the level folder.** Made with the tool exactly as it is on `studio`, as your brief asks. The independent check passes its files, its fit and its play, but not its shaft: it does not "read as a deep open drop", and the
  grassy edge half-way down looks like a ledge.
- **Picture 2 lies beside it. The check passes it, and the checker and I would take it.** Only the shaft differs; the door and `level.json` serve both. In the root of the clone:
  `cp burrow/playtests/2027-01-levels-11-20/step-by-step-deep-175/start.jpg burrow/game/levels/step-by-step/start.jpg && git apply handoff/critter-escape-picture-13-render.diff`
- **Why it is not in the folder already:** it needs one new number in the tool, `--deep-by 175`, and you wrote "invent no cure of your own". That is yours to lift, not mine.
- **What happens in the shaft:** it is the first that runs from snow into earth half-way down. `--deep` spreads its dark over the whole length (323 units), so the snow half stays pale, the earth half is nearly black, and the drop falls apart into a
  pale column over a dark box. In picture 2 it is black by 175 units (the fall that kills) and reads as one, like Level 7's. Look at `step-by-step-compare.jpg`.

## For the chats that render the levels still to come
- **A deadly drop that passes from snow into earth:** look at it at phone size. If it looks like two things, `--deep-by 175` of the patch above joins them. (On Level 7 the snow reaches almost to the foot, so this never showed.)
- **`--fine` is not only for caves in earth.** Without it a thin white scratch of sun lies on the wall wherever a ledge ends over a drop: here in the shaft (x 441 to 447, y 549 to 569) and beside the rock (x 87 to 96, y 496 to 516).
- **`--door-wall 34`: try it on a crop first.** It is right where the door stands far under the camera (380 units on Level 9). Here it is 155, and the page would cut every critter at full size as it goes in, 39 to 43% of it.
  `handoff/critter-escape-picture-13-kit/door_before_render.py` tells you from one 80-second crop.
- **Cheap first:** the whole level at `--width 538 --spp 16` takes 4 minutes and shows nearly everything; a crop at full size (`--view 0,370,130,190 --width 291 --no-check`) 80 seconds; the full picture with its door 14 to 18 minutes.
- **If you hand back a patch of the tool,** make it with `git diff -U1` and try it before and after the other chats' patches: mine and Level 17's first refused each other, only because their context lines overlapped.
- Level 11's kit works once its name, folder and boxes are changed; my kit adds the door test and two smaller sheets.

## Done
In `burrow/game/levels/step-by-step/` on this branch (the ground and every other file there are untouched, byte for byte):

| File | What | Size |
|---|---|---|
| `start.jpg` | picture 1: 1075 by 2329, progressive JPEG, quality 83, the highest that fits (84 is 407,084 bytes) | 394,765 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 7,596 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already) | 1,417 bytes |

- Picture 2: `step-by-step-deep-175/start.jpg`, the same size and quality, 394,376 bytes (84 is 406,932).
- Options: `--width 1075 --tiles --shade 32 --lining 2 --deep --fine`; picture 2 adds `--deep-by 175`. The level has no ice and no water, so no `--murk` and no `--water`. No number of `level.json` was set by hand.
- Render time on two cores: 936 s the picture, 34 s and 30 s the door, **1,106 s in all**; picture 2 854 s in all.
- **Misalignment 1.80 units at worst** (limit 3), by the tool's own measure, map edge to picture edge, at x 60, y 473, the inner corner of the foothold. The other way 1.50, at x 222, y 290, the snow's surface. Median 0.5, 99% within 1.5, 0.23% of
  pixels disagree. The same numbers for picture 2. The checker's ruler: see "Checked".
- `node tests/sim.mjs step-by-step`: ten home, 71.032 s, as before.
- **The page for twenty levels** (`studio` at a88c65d, 15:55), packed with the fifteen levels that exist: `check_packed` **87 ok, 0 FAIL** with picture 1, and the same with picture 2. On the page this branch was cut from: 75 ok and 2 FAIL with each,
  both that test's own (its list of ten names, and the card of Under the Pond, which stood in the twelfth place).
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `step-by-step.jpg` (the sheet you asked for, with Levels 7 and 10 beside it), `step-by-step-compare.jpg` (the two pictures, and what the options do), `step-by-step-in-the-page.jpg` (on the page for
  twenty levels).

## What did not read right, and what I did about it
1. **Scratches of sun** on the wall of the shaft and beside the rock: gone with `--fine`.
2. **The shaft in two halves:** see the top. Lightness of its back wall (0 to 100) 50, 100, 150 and 200 units down: picture 1 66, 61, 44, 4; picture 2 65, 46, 10, 2; Level 7 59, 52, 35, 19. Outside the shaft the two renders differ by 2 of 255 at
   most; the two JPEGs by up to 19 on single scattered pixels (0.06% of them by more than 8), which cannot be seen.
3. **The door's pale stone frame** loses its upper right corner behind the hanging snow (from x 50, above y 426). The red door and its dark rim are whole. `--door-wall 34` frees the frame and spoils the way in (above), so I left it.

What is still not quite right in both, and left:
- **The foothold** (x 60 to 70, y 473) is there, true to the map and with snow on it, but 8 pixels wide on a phone: the cold viewer gave 12 points of 100 to noticing it as a step. In the solution the second stair passes over it. Its snow is half in the
  shade and looks like a crumb (x 64 to 69, y 465 to 471).
- The foot of the shaft is flat black with a hard, straight edge, as on Levels 7 to 10.
- In the page, not the picture: a critter that falls is drawn half over the snow beside the shaft, because it drops right at the lip; and the first one out wears the palest coat, which stands out from snow and cave only 45 points of 100.
- The ground's own shapes: the ruler-straight passage, the square niche of the door, the straight face of the rock.
- As on every level: level lines in the snow, the cave wall darkest in its middle, the door dark red in the shade.

## At the door
The page begins to trim a critter going in when it has shrunk to 77% of its size and takes 13 to 16% of it, 2.9 units at most off one side, over 1 unit for 0.08 s at most (Level 7: 75%, 11 to 14%, 2.5 units; Level 9: 78%, 16 to 18.5%, 3.6 units; Level 11's
script, from the page's own formula). Measured on the page's canvas: 14 to 19% here, 7 to 15% on Level 7. The tiles meet the picture without a seam. The steps are drawn over the open door.

## Checked (what, how, by whom, the numbers)
"Builder": a Sonnet helper (files, measures, page shots, sheets). "Checker": an Opus helper that made none of it, with its own scripts, on commit e35fdff; what changed after it is listed below.

| The checker's points out of 100 | picture 1, cold | picture 1 in the page | picture 2, second look |
|---|---|---|---|
| the shaft is one thing / two | 60 / 40 | 66 / 34 | **82 / 18** |
| who walks off the end dies / lives / unclear | 68 / 14 / 18 | 74 / 11 / 15 | **80 / 6 / 14** |
| its lower half: deep hole / solid / black board | 57 / 18 / 22 | 64 / 15 / 19 | **72 / 9 / 16** |
| the grassy edge could be stood on | 36 | | **13** |

It was less fresh at the second look and says to take about 10 points off the gain. Of Levels 7, 9 and 10 it wrote that all fade from blue to black in the same way, and that picture 1 is the odd one out.
- **The rest of the picture, cold:** the hall is open 74 (84 in the page), the low passage 80, the rock solid 97, the door easy to find 82.
- **Files: PASS.** Both JPEGs are byte for byte their PNG at quality 83; 14 files differ from `studio`, all where they may; no metadata, link, key or address in files or commits.
- **Fit: PASS,** its own ruler on the finished JPEG, worst in units: hall 1.8, slope 1.7, passage 1.4, shaft in the snow 1.8, shaft in the earth 1.3 (one reading of 3.1, dark earth beside it), niche 1.0, foothold 1.0, the rock's top 3.0. The shaft's drawn foot ends
  1.8 above the map along most of its width, 2.3 at worst.
- **Play: PASS.** Ten home in `sim`. Won by its own real taps, ten home in 73.6 s, at 390x844 and at 360x640. Feet on the drawn floors, slope, stairs and ledge; the door's tiles in line, 1.7 of 255 at most at their rim; no page errors.
- **By eye: picture 1 MISS on the shaft, all else good; picture 2 PASS WITH ADVICE** (the foothold, the shaft's foot, the door's frame: above). Stone reads as stone; no bands in sky or snow at three times the contrast.
- **After the check** I changed: this note, where it was wrong or too kind; the page sheet (retaken on the page for twenty levels, picture 2's falls added); the patch, whose new line now stands above `--deep`, so that it goes on before or after Level 17's. The patch as it is now draws the same
  pixels as `studio`'s tool without the option, and the same as the copy that made picture 2 with it (0 of 54,480 differ in each, the shaft at 120 pixels wide).

## Not checked
- A real phone, sound, the Safari engine, the full test.
- Picture 2 by someone wholly fresh. The checker advises one look; I left it out for the budget.
- By the checker: the render times, the percentages at the door, the trials without `--fine` and with `--door-wall`, the patch's pixel proofs (mine alone).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Look at** `step-by-step-compare.jpg` first, then `step-by-step-in-the-page.jpg`.
2. **Merge** `start.jpg`, `door.webp`, `level.json` in `burrow/game/levels/step-by-step/`, and picture 2 with the command at the top if you agree; the three sheets; this note, the patch and the small kit. A trial merge with `studio` at a88c65d has no conflict.
3. If you take picture 2, the patch must go into the tool, or `studio` cannot make the picture again. It goes on together with Level 17's, in either order.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` and the render tool on this branch are untouched; the change to the tool is the patch. Setup ran READY in 95 s.

## To make them again
On a machine set up from `studio`, in `/home/claude/work/critter`: `python3 tools/render_level.py step-by-step --width 1075 --tiles --shade 32 --lining 2 --deep --fine --out <a new png>` (18 minutes), then save the PNG with Pillow as `start.jpg` with `quality=83,
progressive=True, optimize=True`. Picture 2: put the patch into the tool first and add `--deep-by 175`. The full-size PNGs (4 MB each) are not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- Picture 1 stays in the folder although the check prefers picture 2: two lines of the brief pull against each other here, and the choice between them is the lead's. The second render cost 14 minutes, so that nobody has to render again.
- Budget: the builder used about 190,000 tokens, the cold look 89,000, the check was held to about 100,000: past the 300,000 of the other briefs.
