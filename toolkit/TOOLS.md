# Tools

Every tool the studio's scripts need, for a new cloud machine. Versions are those on the lead's machine on 2026-12-31.

**One step, from a fresh clone of `studio`:** `bash toolkit/setup.sh [--no-blender] [--no-assets] [--webkit]`
It ends with `READY` or `NOT READY: ...`. If you install something new, add it here and in `setup.sh` in the same commit.
Never put a password, key or private link in either file (the repository is public).

## System

The lead's machine: Ubuntu 24.04.5 LTS, x86_64, 2 cores, 7.8 GB memory, no graphics chip. Most of the tools below came
with the cloud image; how the image installed them is not known, so "how to get it back" is what `setup.sh` does.

| Tool | Version here | What it is for | How to get it back | Licence |
|---|---|---|---|---|
| Node.js (with npm 10.9.9) | 22.24.0, in `/opt/node22` | every `.mjs` script: rules tests, pack, page tests | `https://nodejs.org/dist/v22.24.0/node-v22.24.0-linux-x64.tar.xz` | MIT |
| Python | 3.13.18, `/usr/local/bin/python3` (Ubuntu's own `/usr/bin/python3` is 3.12.3) | level blueprints and renders, sprites, mock-ups. `bpy` needs 3.13 | part of the cloud image. **`setup.sh` cannot install it** | PSF |
| Chrome for Testing | 159.0.8154.112. `/usr/bin/google-chrome` is a launcher for Playwright's Chromium (`/opt/pw-browsers/chromium-1243`), adding `--no-sandbox` as root | headless tests, packed-page check, filming, WebGL stills | `https://storage.googleapis.com/chrome-for-testing-public/159.0.8154.112/linux64/chrome-linux64.zip` | Google Chrome terms; Chromium source is BSD-3 |
| WebKit (Playwright build 2359) | 26.6, in `/home/claude/work/out/webkit/browsers/webkit-2359` (about 300 MB with its ffmpeg); driven by the Python package `playwright` 1.63.0, which is on the cloud image | the Safari engine (Linux port) for `tests/webkit_pass.py`: the packed page run in the engine iPhones use. Not iOS Safari: says nothing about the phone's memory, speaker or silent switch | `bash toolkit/setup.sh --webkit`, or by hand `PLAYWRIGHT_BROWSERS_PATH=/home/claude/work/out/webkit/browsers python3 -m playwright install webkit` (from `cdn.playwright.dev`) | WebKit: BSD-2 and LGPL-2.1; Playwright: Apache-2.0 |
| ffmpeg, ffprobe | 6.1.1 (Ubuntu `7:6.1.1-3ubuntu5`; a second copy is in `/usr/local/bin`, origin unknown) | clips; `toolkit/blend/walk.sh`, `toolkit/audio/music_sketch.py` | `apt-get install ffmpeg` | GPL build (x264) |
| Inter font | `fonts-inter` 4.0 | `tools/blueprint.py` sketches, mock-up sheets | `apt-get install fonts-inter` | SIL OFL 1.1 |
| DejaVu fonts | `fonts-dejavu-core` 2.37 | fallback in `blueprint.py`; `caption_clip.py`, `mock_board.py`, `make_c_sheet.py`, `make_hunter_sheet.py`, `lemming2.py` | `apt-get install fonts-dejavu-core` | DejaVu (free) |
| Libraries for `bpy` | `libgl1` 1.7.0, `libx11-6` 1.8.7, `libxext6` 1.3.4, `libxfixes3` 6.0.0, `libxi6` 1.8.1, `libxrender1` 0.9.10, `libxkbcommon0` 1.6.0, `libsm6` 1.2.3, `libice6` 1.0.10, `libuuid1` 2.39.3 | loading Blender's module | `apt-get install` those names | MIT/X11 and similar |
| Libraries for Chrome | present on the image | only if Chrome is downloaded | list in `setup.sh` (Chrome section) | various |
| curl, unzip, xz-utils, ca-certificates | 8.5.0, 6.0, 5.4.5, 20261130 | downloads in `setup.sh` | `apt-get install` those names | various |
| git | 2.43.0 | the repository (no Git LFS is used) | on the image | GPL-2.0 |

## npm packages

Installed in `/home/claude/work/node_modules` (and `puppeteer-core` again in `toolkit/node_modules`, git-ignored).

| Package | Version | What it is for | How to get it back | Licence |
|---|---|---|---|---|
| puppeteer-core | 26.3.0 | drives Chrome. `tests/check_packed.mjs`, `phone_qa.mjs`, `tests/lib/messy_common.mjs` load it through `/home/claude/work/x.js`; the toolkit's scripts import it | `npm install puppeteer-core@26.3.0` | Apache-2.0 |
| esbuild | 0.28.2 | `tools/pack.mjs` bundles the game into one page | `npm install esbuild@0.28.2` | MIT |

Their dependencies come with them. The image's global npm packages are not used by this project.

## Python packages (pip)

| Package | Version here | What it is for | How to get it back | Licence |
|---|---|---|---|---|
| bpy (Blender as a module; there is no Blender program) | 5.3.1 (428 MB download) | `lemkin.py` and the other `toolkit/blend/` renders, `tools/render_level.py`. Includes `mathutils`, `bmesh`, `bpy_extras` | `pip install bpy==5.3.1` (Python 3.13 only) | GPL-3.0-or-later |
| numpy | 2.5.3 | renders, sprites, blueprints | `pip install numpy==2.5.3` | BSD-3 |
| Pillow (reads and writes WebP too; no `cwebp` tool is used) | 13.0.0.post1 (`setup.sh` installs 13.0.0 if none is there) | pictures, door tiles, sheets | `pip install pillow==13.0.0` | MIT-CMU |
| scipy | 1.18.1 | renders, `blueprint.py`, sound | `pip install scipy==1.18.1` | BSD-3 |
| scikit-image | 0.26.0 | marching cubes in the renders | `pip install scikit-image==0.26.0` | BSD-3 |
| opencv-python-headless (`cv2`) | 5.0.0.93 | only `blend/bake_sprite.py`, `blend/ground_tile.py` | `pip install opencv-python-headless==5.0.0.93` | Apache-2.0 |

### Not installed here, and not installed by `setup.sh`

| Package | What needs it | How to get it |
|---|---|---|
| torch (CPU), diffusers, transformers, accelerate, safetensors, huggingface_hub | `toolkit/gen/klein_cpu.py`, `fetch_models.py` (picture generation; not used by Critter Escape's build or tests) | `pip install` them; `python3 gen/fetch_models.py` fetches the model (about 15 GB, Apache-2.0). Versions unknown |

## The game page

The page asks Google Fonts for Inter (SIL OFL) when it has a network; tests block that request.

## Outside assets (not committed)

All from Poly Haven (`https://polyhaven.com`), licence CC0. They go in `/home/claude/work/assets`: 54 files, 259 MB.

| What | Files | Fetched by |
|---|---|---|
| 13 ground, rock and bark textures, 2k JPG, four maps each: `snow_01`, `snow_02`, `farm_soil`, `mud_forest`, `brown_mud_dry`, `brown_mud_rocks_01`, `rocks_ground_02`, `rock_face_04`, `rock_face_03`, `rock_boulder_dry`, `withered_grass`, `forrest_ground_01`, `bark_willow` | 52 | `python3 toolkit/fetch_assets.py /home/claude/work/assets` |
| sky `horn-koppe_snow_8k.hdr` (97 MB): `render_level.py`, `terrain.py`, `run_scene.py` | 1 | the same script |
| sky `horn-koppe_snow_4k.hdr` (23 MB): `lemkin.py` line-up views, `chase_bake.py` | 1 | **`setup.sh` only**; `fetch_assets.py` does not fetch it |

`toolkit/fetch_assets.py` with no folder writes to `toolkit/assets/`, and the toolkit copies of the `blend/` scripts look
there. Run the copies in `/home/claude/work/blend/`, or set `ASSETS=/home/claude/work/assets`.

## Not in the repository

Only on the lead's machine. Paths are under `/home/claude/work/`. **A worker cannot get these until they are pushed.**

| Path | Size | Why it matters | Push? |
|---|---|---|---|
| `blend/lemkin.py` | 73 KB | the generator that rendered the nine coats (`COAT=`). `toolkit/blend/lemkin.py` is older, and `lemkin_coats.patch` does not turn it into this one | **Yes, first** |
| `out/coats/bake.py`, `frames.py`, `pack.py`, `FRAMES.md` | 6 KB | bake and pack the coat sheets | **Yes** |
| `out/coats/sheets/lem_2..9_*.webp` | 1.95 MB | full-quality coat sheets (`game/assets/lem_2..9.webp` are different, smaller files) | Yes |
| `out/coats/<coat>/*.png` (248 frames) | 29.7 MB | source frames. Remake: `bake.py`, about 32 s a frame, about 2 h 15 min | if re-packing without re-rendering |
| `out/levels4/full.sh`, `tiles.sh`, `align.py` | 2 KB | run the level picture renders | Yes |
| `out/levels4/*.png` | 35 MB | full-size level renders; `--tiles-only` reads them. The game's `start.jpg` files are in the repo | no, unless a worker remakes tiles only |
| `out/burrow/render.py`, `compose.py` | 17 KB | made the burrow picture (`assets/burrow.webp` is in the repo) | Yes |
| `out/sound/*.py`, `*.mjs`, `page.html` | 20 KB | sound board build, measurements and tests (`burrow/sound/` has `sound.js` only and the board) | Yes |
| `out/levels6/` `gen.py`, `falls.py`, `make_sketches.py`, `final.sh`, `run_probes.sh`, `sweep.sh`, `inst.mjs`, `look.mjs`, `try.mjs`, `where.mjs` | 20 KB | level design helpers (`gen2.py`, `mk.sh`, `probe.mjs`, `twin.mjs` are in `tools/levels6/`) | useful |
| `out/cuter/` scripts and boards | 4.1 MB | the "cuter lemming" proposals | only if that work continues |
| `blend/lemkin_v1..v5.py`, `*.orig.py`, `*.bak.py`, `terrain2*.py` | 0.45 MB | old versions | no |
| `out/preview*`, `out/messy`, `out/join`, `out/p25` and the other run folders (`out/` is 3.3 GB in all) | 3.3 GB | results of past runs | no |
| `assets/` | 259 MB | fetched by `setup.sh` | no |

`blend/lemming.py`, `lemming2.py`, `rig.py`, `walk.sh` differ from the repo copies only in output paths. `blend/terrain.py`
here is an older version than the repo's. The game source in `critter/` was all in the repo when this was written.

## Paths that are hard-coded

`setup.sh` creates these. With `PREFIX=` set it rewrites `/home/claude` (and the Chrome path, if it downloaded one) in
its **copies** under `PREFIX`; scripts run from the clone itself are not rewritten.

| Path | Files that assume it |
|---|---|
| `/home/claude/work/x.js` (with `node_modules` beside it) | `burrow/game/tests/check_packed.mjs`, `phone_qa.mjs`, `tests/lib/messy_common.mjs`; `out/sound/quick.mjs`, `render.mjs`, `test.mjs` |
| `/home/claude/work/critter` | `tools/levels6/gen2.py`, `mk.sh`, `probe.mjs`, `twin.mjs`, `tests/README.md`; `out/coats/pack.py`, `out/cuter/common.py`, `out/levels4/*`, `out/burrow/*`, `out/levels6/*` |
| `/home/claude/work/out/...` | `tools/pack.mjs` (example), `tests/phone_qa.mjs`, `messy_taps.mjs`, `tests/lib/messy_common.mjs`, `messy_clips.mjs`, `tools/levels6/mk.sh`; `toolkit/film.mjs`, `make_hunter_sheet.py`, `make_hunter_scene.py`; `out/cuter/*`, `out/levels4/*`, `out/levels6/*`, `out/sound/*` |
| `/home/claude/work/assets` | `out/coats/bake.py`, `out/burrow/render.py`, `out/cuter/render_c*.sh`, `wool_one.sh`. `tools/render_level.py` and `work/blend/*.py` find it by relative path |
| `/home/claude/work/blend` | `out/coats/bake.py`, `out/cuter/render_c.sh` |
| `/home/claude/work/audio` | `toolkit/audio/music_sketch.py` |
| `/home/claude/work/models` | `toolkit/gen/fetch_models.py`, `klein_cpu.py` (default; `MODELS=` overrides) |
| `/usr/bin/google-chrome` | `tests/check_packed.mjs`, `phone_qa.mjs`, `tests/lib/messy_common.mjs`; `toolkit/*.mjs`, `toolkit/demos/*.mjs`, `toolkit/post/*.mjs` (many take `CHROME=`); `out/sound/*.mjs` |
| `/usr/share/fonts/...` (Inter, DejaVu) | `tools/blueprint.py`; `toolkit/caption_clip.py`, `mock_board.py`, `make_c_sheet.py`, `make_hunter_sheet.py`, `blend/lemming2.py`; `out/cuter/common.py`, `out/levels6/make_sketches.py` |
