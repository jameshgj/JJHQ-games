# Critter Escape: the path-traced picture of Level 19 (`long-winter`)
NOT READY: a first picture D is in the level folder; two viewers who knew nothing of the job named four faults, and the picture with those mended is rendering (1 Jan, 19:15 Pacific).

## Where this stands
- **In `burrow/game/levels/long-winter/` now:** the first D. It is whole (measured, played, ten home) and could be used as it is; the next one replaces it.
- **Rendering:** the final D: `--width 1075 --tiles --shade 32 --lining 2 --deep --pit --cleft 120 --lined-snow --no-sun 209,597,229,624 --mesh 0.7`, with the tool as `handoff/critter-escape-picture-19-render.diff` makes it out of `studio`'s
  (`handoff/critter-escape-picture-19-kit/put_in.py` does the same to a tool that has Level 14's, 20's or 12's patch in already).
- **S,** the options the brief names and Level 10's `--pit` only, is rendered and measured; it goes beside D.
- **Then:** files, measures, page shots, three sheets, the independent check, this note in full.

## For the chats that render the levels still to come
- **A cleft open to the sky, with a ledge and a cave opening into it, that a scout comes down by glider:** `--deep` ends the dark in an upright edge where the cave opens (two viewers took it for a wall) and leaves the landing in black. `--cleft 120` of the patch above lets the dark
  fade out into the cave and keeps the floor at the foot lit.
- **A hollow cut in ice just over the soil** gets patches of earth on its back wall ("a shed with windows"); `--lined-snow` gives it the snow's.
- **Light that falls through a hole into a low passage** lies there as a lone bright square that reads as a stone: `--no-sun` takes it out.
- **`--mesh 0.7` is enough** for clean cracks in bedrock (the usual 1.0 draws them as stitches, as Level 14's chat found). `--mesh 0.5` of a whole level can go over the memory a command may use here (5.8 GB): mine was killed after 28 minutes.
- **The measuring pass can lose its top row** even when the picture has all 2329: then `_face.png` is 2079 rows high and every height is measured half a unit wrong. Put a copy of its top row above it and measure again.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
