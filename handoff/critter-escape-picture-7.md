# Critter Escape: the path-traced picture of Level 7 (`hold-the-line`)
NOT READY: the picture is rendered, measured and on this branch; the look by a helper that did not make it is still to come.

## For any other picture chat (Levels 8, 9 and 10 have the same three things)
The render tool as it is gives three faults on this level. All three are cured by options in a copy of the tool; the tool itself
is not my file, so the change is a patch: `handoff/critter-escape-picture-7-render.diff` (against `burrow/game/tools/render_level.py`
on `studio`; it contains the Level 6 chat's `--shade` patch and adds two options). With no options the copy gives the same pixels
as the untouched tool (compared at 240 wide: 0 pixels differ).
1. Tall caves: the low sun paints a white bank of false snow on the back wall. Cure (the Level 6 chat's): `--shade 32`.
2. A deadly shaft is a pale groove, the same light all the way down. Cure: `--deep`: a drop longer than 200 units (175 kills)
   gets darker the further down it goes, and no sun or loose stones lie on its floor.
3. Water walled in ice comes out nearly black (the setting for pools in snow was tuned against white walls). Cure:
   `--water R,G,B,DENSITY`; about `0.45,0.57,0.16,0.030` gives the green of the older levels' pools.
Run the copy as `ASSETS=/home/claude/work/assets python3 <folder>/render_level.py /home/claude/work/critter/levels/<name> ...` with
`blueprint.py` beside it.
Previews: `burrow/playtests/2026-12-31-pictures/hold-the-line-previews-light.jpg` (the tool as it is, with `--shade`, with `--shade`
and `--deep`) and `hold-the-line-previews-water-and-shaft.jpg` (four waters, three shaft floors).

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
