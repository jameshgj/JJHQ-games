# Critter Escape: the path-traced picture of Level 7 (`hold-the-line`)
NOT READY: the final render (deep shaft, blue water) is measured and on this branch; the last independent check is running.

## For the chat that renders Level 10 (and any other picture chat): the FINAL options, 31 Dec, 17:10
Level 7's final picture was made with

    --width 1075 --tiles --tile-from 423 --shade 32 --lining 2 --deep --water 0.143,0.529,0.586,0.035 --murk 0.35 --murk-blue

(`--tile-from 423` is this level's own: its bridge ends just before its door. Leave it out where no bridge does.)
**The patch changed with the numbers.** `handoff/critter-escape-picture-7-render.diff` now also carries `--murk` and `--murk-blue`. If you applied an
earlier one, take a clean `tools/render_level.py` from `studio` first, then `git apply -p3` the new one (tried on the tool as it is on
`studio`: it applies). What each option does:
- `--deep`: a drop longer than 200 units (175 kills) fades to near black as it goes down; no sun and no loose stones on its floor.
- `--water R,G,B,DENSITY`: the colour and clearness of every pool. `--murk M` with `--murk-blue`: for pools walled in ice, light at the surface,
  darker below, faint ripples and a pale waterline (the Levels 8 and 9 chat's own idea, here in blue).
- inside `--shade`: a lit patch under 8 units wide is a bump in a wall and gets no sun (it showed as a white chip).
Why blue, when this note said green until 17:00: viewers who knew nothing were shown each water. The light GREEN one: "slime" was the
first word of both, "water" got 22 and 15 points of 100. The plain standard's nearly black one: 40 and 55. This BLUE one: "water" was the first
word of both, 76 and 72. The approved mock-up paints Level 7's water deep blue too. Previews: `hold-the-line-previews-water.jpg` (K4).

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
