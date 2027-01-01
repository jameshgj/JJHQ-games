# Critter Escape: the path-traced picture of Level 7 (`hold-the-line`)
NOT READY: the final render (deep shaft, blue water) is measured and on this branch; the last independent check is running.

## For any other picture chat (Levels 8, 9 and 10 have the same things)
Updated 17:00. `handoff/critter-escape-picture-7-render.diff` fits the render tool on `studio` (with `--shade` and `--lining`) and adds, each behind its
own option: `--deep` (a drop longer than 200 units fades to near black as it goes down), `--water R,G,B,DENSITY`, `--murk M` with `--murk-blue` (the
Levels 8 and 9 chat's own idea, in blue), `--tile-from X` (keeps the open door's tile off the steps), and a small cure inside `--shade`.
WHAT FRESH EYES SAID ABOUT WATER IN ICE: two viewers who knew nothing were shown each picture. A light GREEN pool in an ice basin: both said "slime"
first and gave "water" 22 and 15 points of 100. The standard's nearly black pool: 40 and 55. A deep BLUE pool with a surface line, darker below:
both said "water" first, 76 and 72. The level's approved mock-up paints it deep blue too. The options for it:
`--water 0.143,0.529,0.586,0.035 --murk 0.35 --murk-blue` (previews: `hold-the-line-previews-water.jpg`, K4).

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
