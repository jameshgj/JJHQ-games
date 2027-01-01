# Critter Escape: the path-traced picture of Level 13 (`step-by-step`)
NOT READY: the picture is made, measured and played; its independent check is running (1 Jan, 16:05 Pacific).

## For the lead, first: one choice, no render needed
- **Picture 1 is in the level folder.** It is made with the tool exactly as it is on `studio`, as you asked.
- **Picture 2 lies beside it, and I would take it:** `burrow/playtests/2027-01-levels-11-20/step-by-step-deep-175/start.jpg`. Copy that ONE file over the level's `start.jpg`; the door and `level.json` serve both.
- The only difference is the deadly shaft. It is the first that runs from snow into earth half-way down. `--deep` spreads its dark over the whole length (323 units), so the snow half stays pale, the earth half is nearly black, and the
  drop falls apart into a pale column over a dark box. In picture 2 it is black by 175 units (the fall that kills) and reads as one. Look at `step-by-step-compare.jpg`: picture 1, picture 2, Level 7.
- Picture 2 needs one number more in the tool: `--deep-by 175`, in `handoff/critter-escape-picture-13-render.diff`. You wrote "invent no cure of your own"; that is why it is not in the level folder.

## For the chats that render the levels still to come
- **A deadly drop that passes from snow into earth:** look at it at phone size. If it looks like two things, `--deep-by 175` of the patch above joins them. (On Level 7 the snow reaches almost to the foot, so this never showed.)
- **`--fine` is not only for caves in earth.** Without it a thin white scratch of sun lies on the wall wherever a ledge ends over a drop: here in the shaft (x 441 to 447, y 549 to 569) and beside the rock (x 87 to 96, y 496 to 516).
- **`--door-wall 34`: try it on a crop first.** It is right where the door stands some 400 units under the camera (Level 9). Here it is 157, and the page would cut every critter at full size as it goes in, 39 to 43% of it.
  `handoff/critter-escape-picture-13-kit/door_before_render.py` tells you from one 80-second crop.
- **Cheap first:** the whole level at `--width 538 --spp 16` takes 4 minutes and shows nearly everything; a crop at full size (`--view 0,370,130,190 --width 291 --no-check`) 80 seconds; the full picture with its door 14 to 18 minutes.
- Level 11's kit works once its name, folder and boxes are changed; my kit adds the door test and two smaller sheets.

## Done
In `burrow/game/levels/step-by-step/` on this branch (the ground and every other file there are untouched, byte for byte):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 83: the highest that fits (84 is 407,084 bytes) | 394,765 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 7,596 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already) | 1,417 bytes |

- Options: `--width 1075 --tiles --shade 32 --lining 2 --deep --fine`. The level has no ice and no water, so no `--murk` and no `--water`. Every number is the tool's own; none was set by hand.
- Render time on two cores: 936 s the picture, 34 s and 30 s the door, **1,106 s in all**. (Picture 2: 854 s in all; quality 83, 394,376 bytes; 84 is 406,932.)
- **Misalignment 1.80 units at worst** (limit 3), map edge to picture edge, at x 60, y 473, the inner corner of the foothold. The other way 1.50, at x 222, y 290, the snow's surface. Median 0.5, 99% within 1.5, 0.23% of pixels
  disagree. The same numbers for picture 2.
- `node tests/sim.mjs step-by-step`: ten home, 71.032 s, as before.
- PAGE_TWENTY
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `step-by-step.jpg` (the sheet you asked for, with Levels 7 and 10 beside it), `step-by-step-compare.jpg` (the two pictures, and what the options do), `step-by-step-in-the-page.jpg`.

## What did not read right, and what I did about it
1. **Scratches of sun** on the wall of the shaft and beside the rock: gone with `--fine`.
2. **The shaft in two halves:** see the top. Lightness of its back wall (0 to 100) 50, 100, 150 and 200 units down: picture 1 66, 61, 44, 4; picture 2 65, 46, 10, 2; Level 7 59, 52, 35, 19. Outside the shaft the two pictures differ by 2 of 255 at most.
3. **The door's pale stone frame** loses its upper right corner behind the hanging snow (from x 50, above y 426). The red door and its dark rim are whole. `--door-wall 34` frees the frame and spoils the way in (above), so I left it.

What is still not quite right, and left:
- **The foothold** (x 60 to 70, y 473) is there, true to the map and with snow on it, but it is 8 pixels wide on a phone: a viewer who knew nothing gave 12 points of 100 to noticing it as a step. It catches the second stair, whose steps then cover it.
  Its snow is half in the shade and looks like a crumb (x 64 to 69, y 465 to 471).
- The foot of the shaft is flat black with a hard, straight edge, as on Levels 7 to 10.
- In the page a critter that falls is drawn half over the snow beside the shaft: it drops right at the lip (the rules).
- The ground's own shapes: the ruler-straight passage, the square niche of the door, the straight face of the rock.
- As on every level: level lines in the snow, the cave wall darkest in its middle, the door dark red in the shade.

## At the door
The page begins to trim a critter going in when it has shrunk to 77% of its size and takes 13 to 16% of it, 2.9 units at most off one side, over 1 unit for 0.08 s at most (Level 7: 75%, 11 to 14%, 2.5 units; Level 9: 78%, 16 to 18%, 3.6 units; Level 11's script,
from the page's own formula). Measured on the page's canvas: 14 to 19% here, 7 to 15% on Level 7. The tiles meet the picture without a seam (4 of 255 at most at their rim). The steps are drawn over the open door.

## Checked (what, how, by whom, the numbers)
"Builder": a Sonnet helper (files, measures, page shots, sheets). "Checker": an Opus helper that made none of it.
- **Cold look at picture 1** (checker, told only that it is a phone game in winter; points out of 100): the hall is open 74, in the page 84; the low passage open 80; the rock solid 97; the door easy to find 82. The shaft: one thing 60, two things 40; who walks
  off the end dies 68, lives 14, unclear 18 (in the page 74, 11, 15); its lower half a deep hole 57, a black board 22, solid 18. It named the black lower half and the hard line across the shaft as the picture's first two faults. Picture 2 came of that.
- CHECKER_PART2

## Not checked
- A real phone, sound, the Safari engine, the full test.
- Picture 2 by someone wholly fresh: the checker had seen picture 1 before.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** `start.jpg`, `door.webp`, `level.json` in `burrow/game/levels/step-by-step/` (and picture 2's `start.jpg` over the first, if you agree); the three sheets; this note, the patch and the small kit.
2. **Look at** `step-by-step-compare.jpg` first, then `step-by-step-in-the-page.jpg`.
3. If you take picture 2, put the patch into the tool, so that it can be made again. With the option left out the tool draws as before: 0 of 54,480 pixels differ (the shaft, 120 pixels wide).

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` and the render tool on this branch are untouched; the change to the tool is the patch. Setup ran READY in 95 s.

## To make them again
On a machine set up from `studio`, in `/home/claude/work/critter`: `python3 tools/render_level.py step-by-step --width 1075 --tiles --shade 32 --lining 2 --deep --fine --out <a new png>` (18 minutes), then save the PNG with Pillow as `start.jpg` with `quality=83,
progressive=True, optimize=True`. Picture 2: in the clone `git apply handoff/critter-escape-picture-13-render.diff`, copy the tool over, and add `--deep-by 175`. The full-size PNGs (4 MB each) are not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- A second full render, although the first fits every line of the brief: 14 minutes of machine time, so that you can choose and nobody has to render again.
