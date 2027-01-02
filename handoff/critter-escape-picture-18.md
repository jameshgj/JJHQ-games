# Critter Escape: the path-traced picture of Level 18 (`both-sides`)
NOT READY: a first full picture (D1) is in the level folder, measured and played; the last one (D3), with one blemish of D1 cured, is rendering; the independent check is still to come (1 Jan, 18:55 Pacific).

## Where things stand
- **D1** (in `burrow/game/levels/both-sides/` now): complete and usable. `start.jpg` 1075 by 2329, quality 80, 388,430 bytes; `door.webp`; `level.json` gains `wayIn`, `doorPicture`, `doorway` only.
  Ten home in `sim` (75.4 s). Packed with all twenty levels: `check_packed` 112 ok, 0 FAIL. Worst misalignment 2.24 level units (limit 3) everywhere but between the icicles, whose thin roots and points no picture can follow (6.5 at x 382, y 287: the roof, where nobody walks).
- **It needs two small options that the tool on `studio` does not have** (`handoff/critter-escape-picture-18-render.diff`): `--deep-at` and `--no-sun`. Why:
  1. `--deep` finds a drop by the length of each open column (over 200 units). The left drop ends on a slope, so only its right half is that long: the tool paints half of it black, with an upright edge like a curtain, and a black slit in the pit where nobody dies.
  2. The sun on the pit's floor draws a white ramp that hides the ice kerb under the snow plug, which is the clue of this level.
- **The last version, D3, is rendering now (19:30 Pacific).** In D1 the black of the right shaft ends at a straight upright edge where the shaft opens into the door's hall; a cold viewer named it the worst fault of the picture. Level 19's chat has already made the cure,
  `--deep-side 80` (`handoff/critter-escape-picture-19-render.diff` on its branch): D3 uses it as it is, so this chat's own patch is only `--deep-at` and `--no-sun`, seven added lines, no changed one; it goes on with the patches of Levels 12, 14, 19 and 20.
- **S**, the best the tool gives unchanged, is rendering too, to lie complete beside it.

## To make D3
With Level 19's patch and this one in the tool: `python3 tools/render_level.py both-sides --width 1075 --tiles --shade 32 --lining 2 --fine --deep --deep-by 230 --deep-at 28,157,422,464 --deep-side 80 --no-sun 166,490,210,618 --camy 229.4 --out <a new png>` (22 minutes), then `start.jpg` with Pillow at the highest quality of at most 400,000 bytes, progressive.
(`--camy 229.4`: the tool's own 229.5 gives 2328 rows, one short.) D1 was made the same way, without `--deep-side`.

## Not done
- D3 and S; the three sheets; the independent check.
