# Critter Escape: the path-traced picture of Level 6 (`up-and-over`)
NOT READY: work in progress. Setup is done and READY; the render has not started yet.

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

## Done
- Clone, setup, branch.

## Not done
- The render, the measurements, the looks, the sheet.

## Checked (what, how, by whom, the numbers)
- Setup's own self-test, above.

## Not checked
- Everything else.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Nothing yet.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned
  it as told and went on.
- Commit messages carry no link to this chat: the repository is public, and a chat link is a private link.
