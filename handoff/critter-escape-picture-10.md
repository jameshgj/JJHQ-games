# Critter Escape: the path-traced picture of Level 10 (`home-before-dark`)
NOT READY, but usable: the picture on this branch fits the ground (2.12 units at worst, limit 3) and the page plays the level with it; one last render, the same
but for two dry stalks that stood on nothing over the pit, is running (since 18:46 Pacific); then the independent check.

## Done
- Row P10 of `burrow/QUEUE.md` marked taken and pushed to `studio` (that one line only).
- Setup with Blender and assets: READY in 83 s; `check_packed` 62 ok, 0 failed (with the flat stand-in picture).
- Two full renders that are superseded, because Level 7's final options changed while this chat worked (green water, then blue, then
  `--murk 0.7`). They showed the one thing of Level 10 that Level 7's options do not cure: the sun comes in over the edge of the open pit
  and lights the top half of its back wall, which reads as a bank of snow hanging where the map is open.
- A small option for that, `--pit`, in `handoff/critter-escape-picture-10-render.diff`: it goes on top of studio's `tools/render_level.py` with Level 7's
  patch as of 7946153. The tool on this branch is untouched.

## In hand
- Picture D, in the level folder now: Level 7's final options (commit 7946153, unchanged at 18:45) plus `--pit`:
  `--width 1075 --shade 32 --lining 2 --deep --murk 0.7 --pit --tiles`. The last render replaces it.
- Picture S, complete, in `burrow/playtests/2026-12-31-pictures/home-before-dark-picture-S/`: the same without `--pit`.

## Not done
- The last render, its measures and sheets, the independent check.

## Checked (what, how, by whom, the numbers)
- By the helper that measured it (Sonnet), on D: 2.12 units off the ground at worst; `start.jpg` 388,868 bytes at quality 82; `sim` ten home;
  `check_packed` 62 ok, 0 failed.

## Not checked
- Everything else.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Nothing to merge yet.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.
