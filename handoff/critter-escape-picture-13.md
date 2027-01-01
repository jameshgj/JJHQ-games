# Critter Escape: the path-traced picture of Level 13 (`step-by-step`)
NOT READY: the picture is rendered and in the level folder; the looks by people who did not make it are still to come (1 Jan, 15:35 Pacific).

## Done
- Row X13 taken at 14:44. Brief (Step X, Step 3w), the notes of the pictures of Levels 7 to 11 and of Level 13's ground read.
- Full render with the tool as it is on `studio`: `--width 1075 --tiles --shade 32 --lining 2 --deep --fine` (1,106 s in all). Fit 1.80 units at worst (limit 3).
- `start.jpg` (394,765 bytes, quality 83), `door.webp` (7,596 bytes), `level.json` (three fields added). `sim.mjs` ten home, 71.032 s. The pack of thirteen levels plays this one on its picture, every line ok.

## In hand
- Cold looks at the picture (the shaft, the foothold, the hall), then the independent check, the sheets, this note.

## Decisions I made and why
- `--fine`: without it a sunlit scratch shows on the wall of the shaft (x 441 to 447, y 551 to 569) and one on the hall's wall.
- No `--door-wall`: the red door is whole without it, and with it the page would cut every critter at full size as it goes in (39 to 43 % of it, against 14 to 16 % now).
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
