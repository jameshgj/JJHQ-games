# Critter Escape: the path-traced picture of Level 7 (`hold-the-line`)
NOT READY: work in progress. The look is being settled on small previews; the full render comes next.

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

## Not done
- The full render, the measurements, the looks, the sheet.

## Checked (what, how, by whom, the numbers)
- Nothing of the final picture yet.

## Not checked
- Everything else.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Nothing yet.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.
