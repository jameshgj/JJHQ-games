# Critter Escape: the path-traced picture of Level 7 (`hold-the-line`)
NOT READY: the second render, with the first check's faults cured, is measured and on this branch; the independent re-check is running.

## For any other picture chat (Levels 8, 9 and 10 have the same three things)
Updated 14:40 after an independent check of the first render. `handoff/critter-escape-picture-7-render.diff` now fits the render tool as it is on
`studio` (with `--shade` and `--lining` in it) and adds, each behind its own option:
1. `--deep`: a drop longer than 200 units (175 kills) gets darker the further down it goes, and no sun or loose stones lie on its
   floor. The first render's navy read as deep water to the checker, so the tone is now a grey one (`DEEP_SNOW` 0.11, 0.125, 0.16).
2. `--water R,G,B,DENSITY`: water walled in ice comes out nearly black with the setting for pools in snow. `0.667,0.583,0.133,0.030` comes
   nearest to the green of the older levels' pools without a black corner.
3. `--tile-from X`: the page draws the open door's tile over the steps, so a bridge that ends just before the door loses its last step
   when the door opens. This keeps the tile clear left of X. (The better cure is in the page: see "For the lead".)
4. In `--shade`: a lit patch under 8 units wide is a bump in a wall and no longer catches the sun (it showed as a white chip on the wall).
Previews: `hold-the-line-previews-round-2.jpg` in `burrow/playtests/2026-12-31-pictures/` (three waters beside Level 3's pool; the wall with and
without the chip; the whole picture before and after).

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
