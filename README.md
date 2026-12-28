# JJHQ game studio: shared context

This branch is the shared memory for the photoreal game projects on this site. It is not part of the live site, which is served from `main`. Any Claude chat working on one of these games reads this file first, then the game's own `STATUS.md`, and pushes an update here whenever something durable changes.

## How James wants to work

- Mock-ups before anything is committed or pushed to `main`. Push with git from the command line, and only after he says yes. This `studio` branch is the exception: keep it current without asking.
- One level first to settle look, feel and controls. Then the rest.
- Keep the work moving without check-ins. Ask only for real decisions. Send results early and keep replies short; he is usually on his phone.
- One thing to paste, not a pile of files. Handoffs are a line or two that point here.
- Big extras (co-op, level editor) wait for V2.

## What good looks like

- Photoreal means lifelike: real anatomy, lighting, shadow and texture. Toy-like or cartoony is a miss. His kids should learn the real animal from the game.
- Look at real reference before modelling. The image search tool returns titles only, so open photo pages in the browser, enlarge them into contact sheets and screenshot them. Write what you saw into the game's `reference/` notes. Do not copy photos into the repo.
- Build animals skeleton first: bones, legs and feet, then skin, then fur. Animation uses the animal's real gait with feet planted, and the ground reacts (prints, contact shadows, kicked-up snow or soil).
- Machines follow the same rule: structure first (frame, tanks, engines, hard points), then hull, then surface (tiles, blankets, markings, wear). Light them the way the real place is lit, and let the ground react (shadows that soften with height, scars, dust).
- Judge every render beside a real photo and say what still differs.
- Later levels must be truly hard, through level design and scarce tools, not pixel-perfect taps. Research how classic puzzle games build difficulty before designing levels.
- Every game is original: own name, characters, art, levels and music. Real animals and familiar kinds of play are fine. Another game's characters or levels are not copied.

## Pipeline that works

See `toolkit/`.

- Workspace: cloud Linux, 2 CPU cores, no GPU. Budget render time accordingly.
- Hero art (`toolkit/blend/`): Blender as the `bpy` pip module (5.3.x), Cycles on CPU, with numpy, scipy and scikit-image. Body from signed-distance shapes, meshed with marching cubes, fur as hair curves with the Principled Hair shader, OIDN denoise. About 40 s for a 560 px test, about 6 min for a 960 px still with 220,000 hairs.
- Level look (`toolkit/photoreal/`): WebGL2 cutaway. The level is a 2D mask turned into signed-distance textures, ray-marched as a slab with depth, soft shadows, procedural materials, HDR with bloom and tone mapping. Phone portrait first (9:19.5).
- Headless renders (`toolkit/shoot.mjs`, `toolkit/film.mjs`): Chrome for Testing driven by puppeteer-core with SwiftShader, tiled rendering, then ffmpeg for clips. `toolkit/examples/` has sample job files.
- Real-time fur shaders in WebGL top out at toy-like. Path-trace the animals and bake them to sprites.
- Hard-surface craft (`toolkit/blend/bl_common.py`, used by `peregrine/ship/`): the same signed-distance airframe and marching cubes, then paint maps projected from above, generated from the same geometry file so paint and structure agree. A 512 px sprite frame takes about 15 s. `bake_sprite.py` turns a linear render into a sprite with HDR headroom.
- Flight look (`toolkit/flight/`): a tilted, into-the-screen pass over ground tiles. `toolkit/blend/ground_tile.py` makes a tileable crater tile with a baked sun shadow; the page reuses it at five scales, lights it with a lunar photometric law, and draws path-traced sprites, tracers and craft shadows over it. It shares the cutaway renderer's post grade.
- `shoot.mjs` and `film.mjs` take `PAGE=<path to a harness index.html>`; the default is the cutaway renderer. Any harness page exposes `window.__ready` and `window.__render(job)`.
- In-game plan: bake materials at load, update the distance field locally when the terrain changes, animals as baked sprite atlases, deterministic simulation, and a solver bot that proves every level can be beaten.

## Gotchas

- Blender 5.3: `scene.cycles_curves.shape` must be `'THICK'`.
- Do not send the owner's name or handle to outside sites, for example in a User-Agent string.
- Scripted calls to Wikimedia get rate-limited. Use the browser.
- Long turns get interrupted. Send interim results early.
- Another session also pushes to `main`. Fetch before any push there.
- This repository is public. Keep personal details and anything private out of this branch.
- All commands in a session share one memory limit. A full-size numpy paint map (4,000 px, many float layers) was killed without an error message; check that the output file really changed, and work at three-quarter size.
- scikit-image marching cubes returns normals that point inward for a signed-distance field. Negate them.
- Commons thumbnails now come from `thumb.wikimedia.org`. With the browser pane hidden, the media search page stays empty; use `Special:Search` with `profile=images` instead.

## Games

- `burrow/`: photoreal lemming digging game. See `burrow/STATUS.md`.
- `peregrine/`: photoreal into-the-screen shooter over real places in the solar system. See `peregrine/STATUS.md`.

## Keeping this current

When a decision, lesson or tool changes, edit this file or the game's `STATUS.md`, copy changed tools into `toolkit/`, and push to `studio`. Start a new game by adding a folder beside `burrow/` with its own `STATUS.md`.
