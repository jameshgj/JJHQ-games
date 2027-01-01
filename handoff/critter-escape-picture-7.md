# Critter Escape: the path-traced picture of Level 7 (`hold-the-line`)
NOT READY, but usable: the picture on this branch passed its last independent check at 17:14; one more render with small improvements is under way.

## For the chat that renders Level 10 (and any other picture chat): the options, 31 Dec, 17:20
Level 7's picture as it is now on this branch passed its last independent check at 17:14. It was made with

    --width 1075 --tiles --tile-from 423 --shade 32 --lining 2 --deep --water 0.143,0.529,0.586,0.035 --murk 0.35 --murk-blue

(`--tile-from 423` is this level's own: its bridge ends just before its door. On Level 10 it would blank the door's tile: leave it out.)
**The patch changed with the numbers.** `handoff/critter-escape-picture-7-render.diff` now also carries `--murk` and `--murk-blue`. If you applied an
earlier one, take a clean `tools/render_level.py` from `studio` first, then `git apply -p3` the new one (tried: it applies).
ONE LAST RENDER of Level 7 is under way: it takes over the livelier water the Levels 8 and 9 chat ended with (ripples, slanting light, dark at
the bottom), darkens the soil edge at the shaft's foot and ties the fade to the depth of the drop. When it is in, this heading says FINAL. If
you must start your final render before that, use the line above: it is good, and a player would hardly see the difference.
Why not green, as this note said until 17:00: viewers who knew nothing were shown each water. Light GREEN: "slime" was the first word of both,
"water" got 22 and 15 points of 100. The plain standard's nearly black one: 40 and 55. BLUE: "water" first for both, 76 and 72. The approved
mock-up paints it blue too.
WHAT THE CHECKER FOUND FOR LEVEL 10 by running the tool's mask code on its ground (no render; look for these in a small test first):
1. The sun passes over the top of the unseen sheet of `--shade` where a pit is open to the sky, and lights the top of its back wall: x 4 to 472,
   y 195 to about 255, with a nearly straight lower edge. It may read as a bank of snow again. (That is `--shade` itself, not this patch.)
2. The fade of `--deep` ends 285 units down and the shaft there is about 360 deep: its last 75 units would be flat black, ending square in white snow.
   (Cured in the patch to come: the fade is tied to the depth of the drop.)
3. One sliver of sun sits exactly on the 8-unit limit and stays: x 442 to 464, y 364 to 410. Expect a white chip on the right wall of the
   right-hand cave. A limit of 9 units (`wide_ >= 18`) in your copy takes it away.

## Done
- Row P7 of `burrow/QUEUE.md` marked taken and pushed to `studio` (that one line only).
- Setup with Blender and assets: READY in 115 s; `check_packed` 62 ok, 0 failed (with the flat stand-in picture).
- The ground rebuilt from `blueprint.json` in a side folder: `mask.bin`, `mask.png` and `level.json` byte for byte the same.

- Picture D (in the level folder): `--shade 32 --lining 2 --deep --water 0.667,0.583,0.133,0.030 --tile-from 423`, 1435 s. `start.jpg` 1075 by
  2329, progressive, quality 85, 397,043 bytes; `door.webp` 6,006 bytes; `level.json` gains `wayIn`, `doorPicture`, `doorway` only.
- Picture S (complete, beside it, in `burrow/playtests/2026-12-31-pictures/hold-the-line-picture-S/`): the standard look alone, `--shade 32 --lining 2`.
- `hold-the-line.jpg` (the sheet), `hold-the-line-compare.jpg` (the tool as it was, S, D), `hold-the-line-in-the-page.jpg`.

## Not done
- The independent look, the last checks, the final note.

## Checked (what, how, by whom, the numbers)
- By the helper that made them (Sonnet): both pictures 2.12 units off at worst (limit 3); sim ten home, 44.753 s; `check_packed` 62 ok, 0
  failed, with D and with S, on the page of `studio` at a91c846. The independent re-check comes next.

## Not checked
- Everything else.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Nothing yet.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.
