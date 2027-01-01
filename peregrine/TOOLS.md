# Peregrine: tools

Every tool this game's work uses: its version, what it is for, and how to get it back. Update this file the day anything is installed. No passwords, keys or private links belong here. The studio's shared list is `toolkit/TOOLS.md` (kept by the coordinating chat); this file is Peregrine's own list and is complete for building and testing the game.

One step for a new machine: `bash peregrine/setup.sh` (ends with READY or NOT READY).

## Needed to build and test the game

Versions as found on the lead chat's cloud machine on 31 Dec 2026.

| Tool | Version | What it is for | How to get it back |
|---|---|---|---|
| Node.js | v22.24.0 | runs every test and every tool script (`peregrine/tests/*.mjs`, `toolkit/*.mjs`) | comes with the cloud machine; else from nodejs.org, version 22 |
| puppeteer-core | 26.3.0 | drives Chrome for the tests, stills and clip sheets | `cd toolkit && npm install --no-save --no-package-lock puppeteer-core@26.3.0` (what `peregrine/setup.sh` and `toolkit/setup.sh` do) |
| WebKit, Playwright build 2359 (calls itself 26.6), with the Python package `playwright` (on the cloud image) | in `/home/claude/work/out/webkit/browsers` | the Safari engine (Linux port) for `peregrine/tests/webkit_pass.py`: the level run in the engine iPhones use; it gives WebGL2 without a graphics chip | `bash toolkit/setup.sh --no-blender --no-assets --webkit`, or by hand: `PLAYWRIGHT_BROWSERS_PATH=/home/claude/work/out/webkit/browsers python3 -m playwright install webkit` (installed on the lead's machine on 31 Dec, 17:55) |
| Google Chrome for Testing | 159.0.8154.112, at `/usr/bin/google-chrome` | the browser the tests run the game in; here it draws in software | comes with the cloud machine; else `npx @puppeteer/browsers install chrome@stable` and set `CHROME=<path>` |
| Python | 3.13.18 | boards, sheets and small tools (`*.py`) | comes with the cloud machine |
| Pillow | 13.0.0 | boards, clip sheets, titles on pictures | `pip install --break-system-packages pillow` |
| numpy | 2.5.3 | measuring pictures (edges, flow, brightness) | `pip install --break-system-packages numpy` |
| ffmpeg | 6.1.1 | joining frames into a clip (`toolkit/clip.mjs`, `toolkit/film.mjs`) | comes with the cloud machine; else `apt-get install ffmpeg` |
| git | any | the studio branch, work branches, hand-offs | comes with the machine |

How Chrome is started for a test on a machine with no graphics chip is in `README.md` (setup and gotchas) and in `peregrine/tests/messy_lib.mjs`.

## A copy on James's MacBook

The studio branch, with this file and `peregrine/setup.sh`, is kept in `~/claude-tools/jjhq-games` on his MacBook (a shallow clone made on 31 Dec 2026, with the build branch `peregrine-td` beside it). Refresh it with `git -C ~/claude-tools/jjhq-games pull --ff-only`.

## Needed only on James's MacBook, for checks on a real graphics chip

Why the MacBook: the cloud machines have no graphics chip, and a phone has one, so frame cost and true drawing can only be seen there. Nothing is installed for it: it uses what is on the Mac already.

| Tool | Version | What it is for | How to get it back |
|---|---|---|---|
| Google Chrome (his own app) | his current version | runs the game on the Apple M2's chip (ANGLE Metal) for the ten-moment scan, the frame-cost bench and phone-sized pictures | already his; nothing to install |
| git, node (Homebrew paths on `PATH`) | his current versions | fetch the scratch branch `peregrine-gpucheck`, run a test file | already his |
| scratch folder `/tmp/peregrine-gpucheck` | throwaway | a shallow clone, a Chrome profile, logs and pictures | made again by the commands in `peregrine/tests/README.md` and `peregrine/STATUS.md`; nothing in it matters |

## Used earlier for the art, not on today's machine

Not needed for the top-down build. Not checked on 31 Dec: take the details from the files named.

| Tool | What it was for | Where the way back is written |
|---|---|---|
| Blender as the `bpy` pip module (5.3.x), Cycles on the processor, with numpy, scipy and scikit-image | path-traced ship, scouts, skull and rock | `README.md` (the line on hero art) and `toolkit/blend/` |
| The picture generator, FLUX.2 [klein] 4B (Apache-2.0) on the processor alone (`toolkit/gen/`: `fetch_models.py`, `klein_cpu.py`, `cutout.py`, `measure.py`) | pictures steered by our own 3D models, then cut out | `toolkit/gen/fetch_models.py` fetches its models; `README.md` (the line on generated art) |
