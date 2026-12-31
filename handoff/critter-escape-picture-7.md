# Critter Escape: the path-traced picture of Level 7 (`hold-the-line`)
NOT READY: a first picture is rendered, measured, independently checked and on this branch; the check found faults, and a second render that
cures them is running.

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

- Rendered with `--shade 32 --deep --water 0.45,0.57,0.16,0.030`: 1955 s in all on two cores (picture 1616 s, door tiles 76 and 77 s).
- `start.jpg` 1075 by 2329, progressive, quality 85, 397,058 bytes (quality 86 would be 418,208). `door.webp` 430 by 214, 7,484
  bytes. `level.json`: only `wayIn`, `doorPicture`, `doorway` added (`pictureWidth` was 1075 already).
- Sheet `burrow/playtests/2026-12-31-pictures/hold-the-line.jpg`; the tool as it is against the new picture:
  `hold-the-line-compare.jpg` beside it.

## Not done
- The independent look, the last checks, the final note.

## Checked (what, how, by whom, the numbers)
- So far by the helper that made it (Sonnet): worst misalignment 2.12 units (limit 3); sim ten home, 44.753 s; packed page 62 ok,
  0 failed, on this branch's page and on the newest page of `studio` (2e2ebfc). The independent check comes next.

## Not checked
- Everything else.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Nothing yet.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.
