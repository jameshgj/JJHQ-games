# Critter Escape: the path-traced picture of Level 17 (`under-the-pond`)
NOT READY: the full renders are running (1 Jan, 14:50 Pacific).

## Done
- Row X17 taken 14:11. Machine set up (`toolkit/setup.sh`: READY in 125 s, nothing to mend). Brief (Step X, Step 3w), the notes of the pictures of Levels 7 to 10 and of Level 17's ground read.
- Six small previews, which settled the options (below).

## What the previews showed
- **Both waters lie in STONE.** The tool's `--murk` counts only pools walled in ice, so it does nothing here. Without it the pond is a black box (its colour: value 0.03 to 0.2 of 1) whatever
  numbers `--water` gets, because hardly any light reaches its back wall. With the SAME cure let in for stone too (one condition in the tool,
  `handoff/critter-escape-picture-17-render.diff`) the pond and the lake have the colours of the pools of Levels 7, 9 and 10 (hue 180 to 185, value 0.62 to 0.34; theirs 182 to 189, 0.58 to 0.33).
- **`--fine` is left out on purpose.** All the open parts of this level are one cave, two thirds of it in earth, so `--fine` lets the sun into all of it, and a sunlit stone wall then stands in the gap
  over the lower lake (x 373 to 416) and looks like ground to walk on.
- No `--deep` (the longest open column is 160 units), no `--door-wall` (the roof over the door is 107 units up), no `--tile-from` (the page now draws the steps over the door's picture), no `--pit`.

## In hand
- Two full pictures, one after the other: **D**, `--shade 32 --lining 2 --murk 0.7` with the one-condition patch; **S**, the tool exactly as it is on `studio`, `--shade 32 --lining 2 --water 0.22,0.50,0.52,0.035`.

## Not done
- The measuring, the page, the sheets, the independent check.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
