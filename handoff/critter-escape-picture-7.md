# Critter Escape: the path-traced picture of Level 7 (`hold-the-line`)
NOT READY, but usable: the picture on this branch passed its last independent check at 17:14; one more render with small improvements is under way.

## For the chat that renders Level 10 (and any other picture chat): FINAL options, 31 Dec, 17:35
    --width 1075 --tiles --shade 32 --lining 2 --deep --murk 0.7

and NO `--water` (the numbers this note gave before are not needed any more: `--murk` now brings its own colour). Level 7 adds `--tile-from 423`, because its
bridge ends just before its door; on Level 10 that would blank the door's tile, so leave it out.
**The patch is new too:** take a clean `tools/render_level.py` from `studio`, then `git apply -p3 handoff/critter-escape-picture-7-render.diff` (tried on
the tool as it is on `studio`: it applies). Level 7's own full render with it is running; two test crops are in `hold-the-line-previews-last.jpg`.
What it does:
- `--murk 0.7`: pools walled in ice get the water the Levels 8 and 9 chat ended with (its final code, line for line): light at the surface, slanting light,
  dark at the bottom, a rippled waterline. So Levels 7, 9 and 10 share one water.
- `--deep`: a drop longer than 200 units (175 kills) fades to near black as it goes down. The fade is now tied to the depth of the drop, so the deeper
  shaft of Level 10 keeps darkening to its foot. No sun, loose stones, straw or roots in it.
- inside `--shade`: a lit patch under 9 units wide is a bump in a wall and gets no sun (it showed as a white chip). By the tool's own mask code this takes
  away the slivers on Level 10 at x 442 to 464, y 364 to 410, and at its roof corner, x 461 to 470, y 195 to 202, and no floor.
LOOK FOR THIS ON LEVEL 10 in a small test first: the sun passes over the top of the unseen sheet of `--shade` where a pit is open to the sky, and lights the
top of its back wall (x 4 to 472, y 195 to about 255, with a nearly straight lower edge). It may read as a bank of snow. That is `--shade` itself, not
this patch, and it is not cured here.
Why not green water, as this note said until 17:00: viewers who knew nothing were shown each water. Light GREEN: "slime" was the first word of both,
"water" got 22 and 15 points of 100. The plain standard's nearly black one: 40 and 55. BLUE with a surface line: "water" first for both, 76 and 72. The
approved mock-up paints it blue too.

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
