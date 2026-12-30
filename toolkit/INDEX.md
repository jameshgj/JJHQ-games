# Toolkit index

First version, 2026-12-29: written by a helper from each tool's own header comment and the README, and not yet checked line by line. The chat that owns a tool corrects its line, and every new tool gets a line. Loose ends found on that pass: `make_hunter_sheet.py`, `make_hunter_scene.py`, `audio/music_sketch.py` and `gen/fetch_models.py` have workspace paths written into them; `make_hunter_scene.py` needs a terrain picture the README does not say how to make; `compose_game.py` overlaps `compose_kin.py` and `compose_level.py`; `closeup`, `clip`, `strip`, `play` and `film` overlap; `blend/lemming.py` is the old legless model, kept as a record.

Scope: every file under `/home/claude/studio/toolkit/`, all subfolders. 72 files in all: 71 text files indexed below, and 1 binary (`toolkit/out/portable_check.png`) counted but not described. Read-only pass; nothing in the toolkit was changed. Game names: Critter Escape = folder `burrow`; Lemming run = folder `lemming-run`; Peregrine = folder `peregrine`.

## What to use for what

- Start here to make any other lifelike animal (written for James's dogs project): `toolkit/HANDOVER-photoreal-animals.md`
- Render the upright hero character and its job poses as sprites: `toolkit/blend/kin_sprites.sh` (calls `toolkit/blend/lemkin.py`)
- Render one upright character or a three-style lineup: `toolkit/blend/lemkin.py` (`VIEW=lineup` or `VIEW=sprite POSE=...`)
- Render the lifelike four-legged walk sprites through one stride: `toolkit/blend/sprites.sh`
- Render the chase-view run cycle from behind: `toolkit/blend/chase_run.sh`
- Convert a Blender float render (.npy) to a game PNG: `toolkit/blend/bake_sprite.py`
- Cut a generated picture off its black background: `toolkit/gen/cutout.py`
- Generate or edit a picture on the CPU: `toolkit/gen/klein_cpu.py` (fetch the model first with `toolkit/gen/fetch_models.py`)
- Render the level cutaway with real ground: `toolkit/blend/terrain.py` (needs `toolkit/fetch_assets.py` and `toolkit/export_level.mjs` first)
- Check the lifelike gait with no Blender: `python3 toolkit/blend/rig.py`
- Take a quick WebGL still of a level job: `node toolkit/shoot.mjs '<job json>' out.png`
- Check that a playable page can be steered, and film or still its moments: `toolkit/touch_test.mjs`, `toolkit/strip.mjs`, `toolkit/clip.mjs`, `toolkit/closeup.mjs`
- Put numbered captions on a clip, or lay stills out as a lettered board for James: `toolkit/caption_clip.py`, `toolkit/mock_board.py`
- Play the Critter Escape demo to the end and count the result: `node toolkit/demos/burrow_run.mjs <url> <outdir>`

## Art (Blender)

| Path | What it does | How it is run | Needs | Game |
|---|---|---|---|---|
| toolkit/blend/bl_common.py | Shared Blender helpers: resets the scene, imports meshes, sets the camera and renders to numpy. | Not run directly; imported by the Blender scripts. | bpy, numpy, mathutils | Peregrine (hard-surface ship, per README) |
| toolkit/blend/rig.py | Norway lemming skeleton, trot gait, two-bone leg IK and the body as signed-distance shapes; run alone it draws a stick-figure gait check. | `python3 blend/rig.py` (writes gait_check.png) | numpy only | Lemming run and Critter Escape (shared rig) |
| toolkit/blend/lemming.py | First legless path-traced version of the Norway lemming, kept as a record. | `RES=700 SPP=48 NHAIR=120000 OUT=... python3 lemming.py`; env VIEW=beauty or side | bpy, numpy, scikit-image, scipy | None (legacy; superseded by lemming2.py) |
| toolkit/blend/lemming2.py | Path-traced skeleton-based Norway lemming with fur, snow that holds footprints, and beauty, x-ray and sprite views. | `PHI=0.08 RES=640 SPP=20 NHAIR=80000 OUT=... python3 lemming2.py`; env VIEW, PHI, FUR, LABELS, CAM, FURCACHE, SUN, KEYDIR, BORDER | bpy, numpy, scikit-image, scipy, rig.py | Lemming run (chase sprites); Critter Escape (lifelike walk) |
| toolkit/blend/lemkin.py | Upright storybook lemming with hair-curve fur, posed from a pose table, with a CUTE slider from 0 to 1 and a weasel species option. | `CUTE=0.5 POSE=wave RES=900 SPP=24 NHAIR=60000 OUT=out/kin.png python3 lemkin.py`; env VIEW=lineup or sprite, POSE, CUTE, SPECIES, NHAIR, BORDER | bpy, numpy, scikit-image, scipy | Critter Escape |
| toolkit/blend/kin_sprites.sh | Bakes the upright lemming's eight job poses as game sprites. | `kin_sprites.sh [outdir] [cute] [width]`; env NHAIR, SPP | Blender bpy (via lemkin.py) | Critter Escape |
| toolkit/blend/sprites.sh | Bakes side-view walk sprites with fur that holds still between frames. | `sprites.sh [frames] [width] [outdir]`; env SPP, NHAIR, HAIRW | Blender bpy (via lemming2.py) | Critter Escape (mock-ups of the lifelike walk) |
| toolkit/blend/walk.sh | Renders the x-ray anatomy view through one stride and joins the frames into a looping clip. | `walk.sh [frames] [size]`; env OUT_DIR, FPS, SPP, OUT | Blender bpy, ffmpeg | Critter Escape |
| toolkit/blend/chase_run.sh | Renders run-cycle sprites of the lifelike lemming seen from behind and above. | `chase_run.sh [frames] [size] [outdir]`; env SPRCAM, KEYDIR, SUN, NHAIR, SPP | Blender bpy (via lemming2.py) | Lemming run |
| toolkit/blend/chase_bake.py | Bakes the pieces of the chase demo (ground, trail, rock, stone, drift, sedge, backdrop) under one sky and sun. | Inside Blender with `KIND=rock OUT=... python3 chase_bake.py`; env KIND, OUT, SEED, SPP, EL, ASSETS | bpy, numpy, mathutils, Poly Haven assets | Lemming run |
| toolkit/blend/run_scene.py | Concept still of many lifelike lemmings running across snow toward the viewer. | `RES=360 SPP=12 LOD=0.3 OUT=out/run/test.png python3 run_scene.py`; env ASSETS, NBAND, COLS, LOD, CAMX | bpy, numpy, scipy, bpy_extras, lemming2 rig | Lemming run |
| toolkit/blend/poof.py | Renders a soft lit cloud puff (snow, dust or mist) for the moment a lemming is lost. | `KIND=snow SEED=1 RES=192 OUT=out/poof/p1.png python3 poof.py`; env KIND, SEED, RES, SPP, DENS, OUT | bpy, mathutils | Critter Escape |
| toolkit/blend/bake_sprite.py | Turns a linear float render (.npy, premultiplied RGBA) into a game sprite PNG with HDR headroom and optional glow. | `python3 bake_sprite.py in.npy out.png [size] [hdr] [glow]` | numpy, opencv (cv2) | Peregrine, Critter Escape, Lemming run (shared) |
| toolkit/blend/ground_tile.py | Makes a tileable lunar-style ground tile with craters and a baked sun shadow. | `python3 ground_tile.py <seed> <sun_elev_deg> <out_prefix> [N]` | numpy, opencv (cv2) | Peregrine (flight look, per README) |

## Sprites and sheets

| Path | What it does | How it is run | Needs | Game |
|---|---|---|---|---|
| toolkit/gen/cutout.py | Cuts a generated picture off its plain black background into a linear RGBA .npy ready for the sprite baker. | `python3 cutout.py in.png out.npy [fill] [gain] [lamp] [check.png] [thresh]`; env BOX, CONTRAST | numpy, scipy, PIL | Purpose clear; game unclear |
| toolkit/gen/measure.py | Reads the brightest lamp spots in a baked sprite and prints their world offsets for the game's glows. | `python3 measure.py sprite.png <sprite size m> [pitch deg]` | numpy, scipy, PIL | Peregrine (craft lamps, per README) |
| toolkit/make_c_sheet.py | Puts a close-up of the chosen upright lemming above a row of labelled expression panels. | `python3 make_c_sheet.py hero.png out.jpg small1.png:label ...` | PIL, DejaVu font | Critter Escape |
| toolkit/make_hunter_sheet.py | Builds the mock-up sheet for the least-weasel hunter: two styles on snow, a scale strip with our lemming, and facts. | `python3 make_hunter_sheet.py out.jpg`; reads hard-coded /home/claude/work/out/weasel/ | PIL, DejaVu font | Critter Escape |
| toolkit/mock_board.py | Lays pictures out as a lettered mock-up board for a phone: a heading, then tiles in a grid, each with a title and one line. | `python3 mock_board.py out.jpg <cols> <tile width> "Header|sub" "img|Title|line" ...` | PIL, DejaVu fonts | Peregrine; any game |
| toolkit/make_hunter_scene.py | Makes an in-level still of the weasel hunter coming down the shaft, in style A or B. | `python3 make_hunter_scene.py A\|B out.jpg`; reads hard-coded /home/claude/work/out/ | PIL | Critter Escape |
| toolkit/make_run_board.py | Writes the chase game's phone screen (still plus menus) as an HTML page. | `python3 make_run_board.py marks.json /_blob/<id> out.dc.html [preview.html local-image]` | Python standard library | Lemming run |
| toolkit/make_boards.py | Rewrites the design-canvas game screens to point at new art, with selection rings and job badges. | `python3 make_boards.py Game.dc.html marks.json /_blob/<id> "alt text"` | Python standard library | Critter Escape (per README) |
| toolkit/compose_kin.py | Places the upright job-pose sprites in a level render, with floors taken from the level's own mask. | `python3 compose_kin.py terrain.png out.jpg spritedir "x0,y0,w,h" [K]`; env LEVEL_DIR | PIL, numpy, level_t0.bin from export_level.mjs | Critter Escape |
| toolkit/compose_level.py | Mock-up compositor: drops the walk sprites into a level render. | `python3 compose_level.py bg.png out.jpg spritedir "x0,y0,w,h" [LC]`; env FALLBACK | PIL, numpy | Critter Escape |
| toolkit/compose_game.py | Makes a game-screen mock-up with baked lemmings and a few jobs shown; overlaps compose_kin.py and compose_level.py. | `python3 compose_game.py bg.png out.jpg spritedir "x0,y0,w,h" [length]`; env SKIP_TOP | PIL, numpy | Critter Escape |
| toolkit/pack_burrow.py | Packs the digging demo's plates (before and after digging) and the lemming sprite sheet into the demo's assets folder. | `python3 pack_burrow.py <page folder>`; reads out/terrain/full_v3.png | PIL, numpy | Critter Escape |
| toolkit/pack_chase.py | Packs the chase demo's baked pieces into web pictures and writes assets/manifest.json. | `python3 pack_chase.py <bake folder> <page folder>` | PIL, numpy | Lemming run |

## Levels and terrain

| Path | What it does | How it is run | Needs | Game |
|---|---|---|---|---|
| toolkit/blend/terrain.py | Path-traces the level cutaway from the level's own mask, with scanned ground textures, boulders and a photographed sky. | `RS=0.3 SPP=16 OUT=out/terrain/test.png python3 blend/terrain.py`; env VIEW, H, DOOR, NOSTAIR, LEVEL_DIR, ASSETS | bpy, numpy, scikit-image, scipy, assets and level_t0.bin | Critter Escape |
| toolkit/export_level.mjs | Saves the level's raw mask textures (level_t0.bin, level_t1.bin, layout JSON) for offline rendering. | `node export_level.mjs <outdir>`; env CHROME | puppeteer-core, Chrome, photoreal/index.html | Critter Escape |
| toolkit/fetch_assets.py | Downloads the CC0 Poly Haven textures and sky into assets/ (not committed). | `python3 fetch_assets.py [dir]` | Python standard library, network | Critter Escape and Lemming run (renders) |
| toolkit/floors.mjs | Prints the floor heights of the level at given points, plus the standard moment line-up. | `node floors.mjs '[[x,y],...]'`; env CHROME | puppeteer-core, Chrome | Critter Escape |
| toolkit/mask.mjs | Exports the level's solid/empty grid (2-unit cells) as base64 bits. | `node mask.mjs`; env CHROME | puppeteer-core, Chrome | Critter Escape |
| toolkit/photoreal/level.js | Builds the hand-authored burrow layout into signed-distance textures (480 by 1040 world units). | Loaded by photoreal/index.html; not run directly | Browser with WebGL2 | Critter Escape |

## Game pages and demos

| Path | What it does | How it is run | Needs | Game |
|---|---|---|---|---|
| toolkit/photoreal/index.html | Test page that loads the level, shaders and render harness for the WebGL2 cutaway. | Open or serve it; shoot.mjs and export_level.mjs load it | Browser with WebGL2 | Critter Escape |
| toolkit/photoreal/main.js | Render harness: builds the level, compiles a look, renders in tiles to an HDR target and applies post; exposes window.__render. | Loaded by photoreal/index.html | Browser with WebGL2 | Critter Escape |
| toolkit/photoreal/shaders.js | GLSL for the photoreal cutaway renderer, one program per look and creature. | Loaded by photoreal/index.html | Browser with WebGL2 | Critter Escape |
| toolkit/flight/index.html | Test page that loads the flight renderer. | Open or serve it | Browser with WebGL | Peregrine (per README) |
| toolkit/flight/flight.js | Flight renderer: a tilted low pass over ground tiles with path-traced sprites; exposes window.__ready and window.__render. | Loaded by flight/index.html | Browser with WebGL; tiles from blend/ground_tile.py | Peregrine (per README) |

## Checks and filming

| Path | What it does | How it is run | Needs | Game |
|---|---|---|---|---|
| toolkit/shoot.mjs | Headless Chrome renders one job JSON to a PNG through the chosen harness page. | `node shoot.mjs '<job json>' out.png`; env PAGE, CHROME | puppeteer-core, Chrome, SwiftShader | Critter Escape (level renderer) |
| toolkit/play.mjs | Runs a playable page's seeded autopilot, saves stills at given game times and prints game state. | `PAGE=<index.html> OUT=<dir> node play.mjs 3,9,18`; env CHROME, SIM_SKIP | puppeteer-core, Chrome | Peregrine (its page exposes __simInit; per README) |
| toolkit/strip.mjs | Saves stills of a playable page at exact game times for a filmstrip or clean mock-up frames. | `PAGE=... OUT=... node strip.mjs "12.6:15:0.1"`; env W, H, SCALE, NOHUD | puppeteer-core, Chrome | Peregrine (playable pages, per README) |
| toolkit/clip.mjs | Films a few seconds of a playable page frame by frame, optionally staging the scene. | `PAGE=... OUT=... node clip.mjs <start s> <length s>`; env SETUP, EACH, FPS, NOHUD | puppeteer-core, Chrome | Peregrine (per README) |
| toolkit/caption_clip.py | Burns a caption box with numbered steps onto a clip's frames and writes them out in playing order, so a move can be shown once at real speed and once slow. | `python3 caption_clip.py <frames dir> <out dir> <plan.json>`, then ffmpeg; the plan format is in the header | PIL, DejaVu fonts | Peregrine; any game |
| toolkit/closeup.mjs | Saves one posed close-up still of a playable page with listed enemies placed. | `PAGE=... OUT=... T=2 node closeup.mjs '[{...}]'` | puppeteer-core, Chrome | Peregrine (header names peregrine/game/game.js) |
| toolkit/touch_test.mjs | Loads a playable page as a phone does and checks that touch, mouse and arrow keys steer it; exit code 1 on failure. | `PAGE=<index.html> node touch_test.mjs` | puppeteer-core, Chrome | Peregrine (per README) |
| toolkit/film.mjs | Films a playable page for N frames with its autopilot and writes frames for ffmpeg. | `node film.mjs <frames>`; env PAGE, FILM_DIR, SIM_SKIP, SIM_ARGS, CHROME | puppeteer-core, Chrome, ffmpeg (later) | Peregrine (per README) |
| toolkit/snap.mjs | Screenshots a local preview page at phone size, 2x. | `node snap.mjs preview.html out.png` | puppeteer-core, Chrome | Critter Escape or Lemming run (preview pages) |
| toolkit/gltest.mjs | Checks whether headless Chrome offers WebGL2 and prints the renderer details. | `node gltest.mjs` (path hard-coded to /usr/bin/google-chrome) | puppeteer-core, Chrome | None (environment check) |
| toolkit/post/post.js | Shared picture finishing for any WebGL2 page: HDR target, anti-aliasing, motion blur from camera travel, glow, film tone, guards against bad numbers, lost-context recovery, light from the surroundings; `README.md` beside it says how to wire it in, `demo.html` shows and measures it (`#bench`), `peregrine_swap.mjs` proves Peregrine's picture is unchanged by it. | Load it in the page, then `Post.create(gl,...)`; test: `node post/post_test.mjs` | Browser with WebGL2; tests: puppeteer-core, Chrome | Any game (lifted from Peregrine) |
| toolkit/demos/burrow_run.mjs | Plays the Critter Escape demo through on its own clock, logs the outcome and saves pictures. | `node demos/burrow_run.mjs <url> <outdir> [seconds] [every] [scale]` (URL must be localhost) | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_jobs.mjs | Plays each Critter Escape job by rule and presses the buttons, to check the reachable rules. | `node demos/burrow_jobs.mjs <url>` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_touch.mjs | Plays the Critter Escape demo by hand with real tap events, then other jobs by rule. | `node demos/burrow_touch.mjs <url>` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_pinch.mjs | Checks the camera controls with real multi-touch events: pinch, drag and a tap that still picks a lemming. | `node demos/burrow_pinch.mjs <url>` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_look2.mjs | Screenshots what a player can dig and build, including a hole dug down from the lower gallery. | `node demos/burrow_look2.mjs <url>` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_film.mjs | Films the Critter Escape demo playing itself, frame by frame. | `node demos/burrow_film.mjs <url> <frames dir> [secs] [fps] [scale]` | puppeteer-core, Chrome, ffmpeg (later) | Critter Escape |
| toolkit/demos/burrow_exit_look.mjs | Close look at leaving by the door: frames at each arrival around the door. | `node demos/burrow_exit_look.mjs <url> <out> [zoom]` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_kinds_look.mjs | Close look at the three ways a lemming can be lost (snow, dry earth, pool), one row of frames each. | `node demos/burrow_kinds_look.mjs <url> <out>` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_kinds_film.mjs | Films the three ways of being lost, one after another, with a lemming staged above each spot. | `node demos/burrow_kinds_film.mjs <url> <out>` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_poof_look.mjs | Close look at the first loss on soil and in the pool, with no gliders dug for. | `node demos/burrow_poof_look.mjs <url> <out>` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_poof_film.mjs | Films what losing one looks like in real play, as two shots in one frame folder. | `node demos/burrow_poof_film.mjs <url> <out> [scale]` | puppeteer-core, Chrome, ffmpeg (later) | Critter Escape |
| toolkit/demos/burrow_water_look.mjs | Close look at a lemming going into the pool. | `node demos/burrow_water_look.mjs <url> <out>` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_wave_look.mjs | Checks that the lemming who completes the level waves, and saves a close picture. | `node demos/burrow_wave_look.mjs <url>` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/burrow_probe.mjs | Opens the Critter Escape demo and evaluates a JavaScript snippet given on the command line, printing the result. | `node demos/burrow_probe.mjs <url> '<js>'` | puppeteer-core, Chrome | Critter Escape |
| toolkit/demos/page_errors.mjs | Opens a page and prints its console messages, page errors and failed requests. | `node demos/page_errors.mjs <url>` | puppeteer-core, Chrome | Critter Escape (its fail text id is burrow-specific) |
| toolkit/demos/chase_run.mjs | Plays the chase demo through on its own clock, logs the outcome and saves pictures. | `node demos/chase_run.mjs <url> <outdir> [seconds] [every] [auto 1\|0]` | puppeteer-core, Chrome | Lemming run |
| toolkit/demos/chase_film.mjs | Films the chase demo playing itself, stepping one frame at a time. | `node demos/chase_film.mjs <url> <frames dir> [secs] [fps] [scale]` | puppeteer-core, Chrome, ffmpeg (later) | Lemming run |
| toolkit/demos/chase_test.mjs | Runs the chase demo at phone size, steps it by hand and saves pictures at labelled times. | `node demos/chase_test.mjs <url> <outdir> <label:seconds[:job]> ...` | puppeteer-core, Chrome | Lemming run |

## Other

| Path | What it does | How it is run | Needs | Game |
|---|---|---|---|---|
| toolkit/gen/klein_cpu.py | Runs FLUX.2 [klein] 4B on the CPU alone for text-to-picture and picture editing with reference pictures. | `python3 gen/klein_cpu.py jobs.json`; env MODELS | torch (CPU), diffusers, transformers, accelerate, safetensors; model from fetch_models.py | Shared art tool (all games) |
| toolkit/gen/fetch_models.py | Downloads the FLUX.2 [klein] 4B model from Hugging Face into $MODELS (about 15 GB). | `python3 gen/fetch_models.py`; env MODELS (default /home/claude/work/models) | huggingface_hub, network | Shared art tool (all games) |
| toolkit/audio/music_sketch.py | Synthesises original music loops with numpy and scipy (oscillators, envelopes, filter, reverb, limiter, a bar-grid sequencer), writes WAV and MP3, and prints the checks a workspace with no ears can run: peak, loudness, energy by band, exact bar length. | `python3 audio/music_sketch.py`; writes to /home/claude/work/audio (the path is written in near the top) | numpy, scipy, ffmpeg | Peregrine (Starskull was a working title); the synth parts suit any game |
| toolkit/examples/lemming-solo-job.json | Sample job file for shoot.mjs: one lemming on the level. | Pass as the first argument to shoot.mjs | None (data) | Critter Escape |
| toolkit/examples/cast-lineup-job.json | Sample job file for shoot.mjs: a lineup of the creature cast in the studio view. | Pass as the first argument to shoot.mjs | None (data) | Critter Escape (lineup) |
| toolkit/package.json | Declares the toolkit's Node dependency, puppeteer-core ^26.3.0. | `npm install` in toolkit/ | Node.js, npm | All (shared) |
| toolkit/.gitignore | Ignores node_modules/, package-lock.json and __pycache__/. | Git only | None | None |
| toolkit/out/portable_check.png | Binary image (240 by 160 RGBA), counted but not described; looks like a leftover test output. | n/a | n/a | n/a |

## Notes for the studio (found during indexing)

- Several scripts hard-code `/home/claude/work/...` paths (`make_hunter_sheet.py`, `make_hunter_scene.py`, `music_sketch.py`, `gen/fetch_models.py`), and `make_hunter_scene.py` reads `terrain/pinch_v3.png`, a file the README does not say how to make. Check these before a fresh-workspace run.
- `blend/lemming.py` is the legless legacy version (README: keep as a record); `blend/lemming2.py` replaces it.
- `compose_game.py` overlaps `compose_kin.py` and `compose_level.py`; README names `compose_game.py` and `compose_kin.py`, so one may be out of date.
- `closeup.mjs`, `clip.mjs`, `strip.mjs`, `play.mjs` and `film.mjs` overlap; all depend on the playable page exposing window.__simInit, __simFrame and __simSkip.
- Browser demos and `shoot.mjs`, `mask.mjs`, `floors.mjs`, `export_level.mjs`, `gltest.mjs` call `/usr/bin/google-chrome` by default (CHROME overrides it in most); `demos/*.mjs` block every request that is not localhost.
- `blend/poof.py`, `blend/terrain.py`, `blend/chase_bake.py` and `blend/lemkin.py` all need Blender's bpy module, which the README installs with pip (bpy 5.3.x); Cycles runs on CPU.
- Purpose unclear: 0 files. Several tools (gen/cutout.py, Starskull music) have a clear purpose but no clear game.
- From the Peregrine chat, which owns them: of the five page tools that overlap, use `strip.mjs` for stills at exact times, `clip.mjs` for clips and staged scenes, and `touch_test.mjs` before every update of a playable page. `play.mjs`, `film.mjs` and `closeup.mjs` are earlier versions, kept because older notes call them.
