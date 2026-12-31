# Critter Escape: the path-traced picture of Level 6 (`up-and-over`)
NOT READY: work in progress. The picture is rendered and measured and is on this branch; my look is done; the look by a
helper that did not make it, and the sheet, are still to come.

## Setup on this machine (first run of `toolkit/setup.sh` with Blender on a new machine)
One run, from a fresh clone of `studio` at `811ee12`, on 31 Dec 2026: `bash toolkit/setup.sh` (with Blender and assets).
It took **84 s** by its own count (1 min 24 s by the clock) and ended READY. Nothing in `toolkit/setup.sh` or
`toolkit/TOOLS.md` needed mending.

    == self-test
    ok    Node 22 or newer (v22.24.0)
    ok    Chrome starts (Google Chrome for Testing 159.0.8154.112 )
    ok    puppeteer-core and esbuild
    ok    Python packages: numpy pillow scipy scikit-image opencv
    ok    Blender module (bpy)
    ok    ffmpeg
    ok    fonts Inter and DejaVu
    ok    outside assets (54 files)
    ok    rules_fair: 480 checks passed, 0 failed
    ok    pack of the game
          check_packed plays every level twice in headless Chrome; this takes a minute or more
    ok    check_packed: 62 checks, 0 failed
    ok    one tiny lemming frame (/home/claude/work/out/setup_selftest/lemming.png)
    setup took 84 s
    READY

What the machine had and what setup fetched:
- The machine: Ubuntu 24.04.5, 2 cores (Xeon 2.1 GHz), 8 GB memory, 60 GB free, no graphics chip. The same kind as the lead's.
- Already on the image: Node 22.24.0, Python 3.13.18, Chrome for Testing 159.0.8154.112 at `/usr/bin/google-chrome`, ffmpeg
  6.1.1, the fonts, numpy 2.5.3, Pillow 13.0.0, scipy 1.18.1, scikit-image 0.26.0, opencv 5.0.0.
- Fetched by setup: `bpy` 5.3.1 (pip), `puppeteer-core` and `esbuild` (npm), and the 54 Poly Haven files (259 MB).
- One warning in the lemming frame's log, harmless: `CUEW initialization failed` (Cycles looks for a graphics chip, finds
  none and renders on the processor).

## Done (so far)
- Rendered three times (15 to 17 minutes each on two cores). Picture A is as `tools/render_level.py` renders it. B adds
  `--shade 32` (inside the cave the sun's own light falls only on floors). C adds `--lining 2` as well (the back of the gap is
  snow and the ice is its lining). C is what is in the level folder on this branch. Why: in A the low sun lights the lower
  back wall of the cave and the white patch reads as a bank of snow standing in the cave; in B the gap read as dark blue
  water to the helper that checked it. The three do not differ outside the cave (measured).
- `start.jpg` 1075 by 2329, progressive, quality 82, 388,212 bytes. `door.webp` 430 by 214, 5,738 bytes. `level.json`: only
  `wayIn`, `doorPicture`, `doorway` added.
- Misalignment 1.80 level units at worst (limit 3). `sim.mjs`: ten home, same line as before. Packed page: 62 checks, 0 failed.

## Not done
- The look by a helper that did not make it, on picture C (it has looked at A and B). The final note.

## Checked (what, how, by whom, the numbers)
- So far by the helper that ran the render (Sonnet) and by me; the full list comes with the final note.

## Not checked
- The look by a helper that did not make the picture has not been done yet.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Not ready to merge yet. On the branch now: `burrow/game/levels/up-and-over/` (`start.jpg`, `door.webp`, `level.json`),
  the sheet `burrow/playtests/2026-12-31-pictures/up-and-over.jpg`, the comparison `up-and-over-compare.jpg`, the page
  shots `up-and-over-in-the-page.jpg`, picture A's two files in `up-and-over-picture-A/`, and the change to the render
  tool as a patch, `handoff/critter-escape-picture-6-shade.diff` (not applied: the tool is not my file).

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned
  it as told and went on.
- Commit messages carry no link to this chat: the repository is public, and a chat link is a private link.
