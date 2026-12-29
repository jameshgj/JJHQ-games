# JJHQ game studio: shared context

This branch is the shared memory for the photoreal game projects on this site. It is not part of the live site, which is served from `main`. Any Claude chat working on one of these games reads this file first, then the game's own `STATUS.md`, and pushes an update here whenever something durable changes.

## How James wants to work

- Mock-ups before anything is committed or pushed to `main`. Push with git from the command line, and only after he says yes. This `studio` branch is the exception: keep it current without asking.
- Mock-ups he has agreed to before anything new is built, not only before it is committed. He repeated this on 2026-12-28 after an animation pass and new job buttons were built on a proposal he had not answered: "Remember to do mocks we agree on before build". Fixing what he has asked to be fixed is fine; a new feature, animal, world, rule or look gets a still (or a short clip for movement) and waits for his yes.
- Real research first: "do real research for your inspiration so it's grounded in reality". Read real sources and look at real pictures before designing an animal, a hunter, a plant or a place, and write what was found, with links, into the game's `reference/` folder. Do not design from memory.
- One level first to settle look, feel and controls. Then the rest.
- Keep the work moving without check-ins. Ask only for real decisions. Send results early and keep replies short; he is usually on his phone.
- One thing to paste, not a pile of files. Handoffs are a line or two that point here.
- Big extras (co-op, level editor) wait for V2.

## What good looks like

- Photoreal means lifelike: real anatomy, lighting, shadow and texture. Toy-like or cartoony rendering is a miss. His kids should learn the real animal from the game.
- Realism of rendering is not the same as realism of body plan. On 2026-12-28 James saw the lifelike four-legged lemming doing puzzle jobs (dropping down a shaft, drifting, building) and called it stupid-looking and odd. For a puzzle game with jobs he wants the same real fur and light on an upright, cute character in the spirit of animated-film animals, of our own design. Lifelike four-legged animals belong in a game whose play is their natural movement. Other casts follow the same rule.
- Look at real reference before modelling. The image search tool returns titles only, so open photo pages in the browser, enlarge them into contact sheets and screenshot them. Write what you saw into the game's `reference/` notes. Do not copy photos into the repo.
- Build animals skeleton first: bones, legs and feet, then skin, then fur. Animation uses the animal's real gait with feet planted, and the ground reacts (prints, contact shadows, kicked-up snow or soil).
- Machines follow the same rule: structure first (frame, tanks, engines, hard points), then hull, then surface (tiles, blankets, markings, wear). Light them the way the real place is lit, and let the ground react (shadows that soften with height, scars, dust).
- Judge every render beside a real photo and say what still differs.
- A photoreal still does not show that something is a game. For anything with action, send a clip or a playable test early, not only stills.
- A playable demo is judged on movement as much as on the picture. On the first Burrow demo (2026-12-28) James called it good for a first go "with lots of room to improve animations, especially exit", and asked what losing a lemming looks like. A pose that bobs is a placeholder; arriving, leaving, turning, landing and being lost each need real frames.
- Feature-animation eyes are a craft to study, not a glint to add. Asked for cuter eyes, a painted highlight and a glow were added and James answered "you've just put more glare on it" and told us to study how the animation studios build eyes. What appeal comes from is written under the upright character below.
- Later levels must be truly hard, through level design and scarce tools, not pixel-perfect taps. Research how classic puzzle games build difficulty before designing levels.
- Every game is original: own name, characters, art, levels and music. Real animals and familiar kinds of play are fine. Another game's characters or levels are not copied.
- The games are meant to teach wildlife (2026-12-28): the hunters are the real animals that prey on the hero, using their real tactics, so the kids learn about prey and predator both, and plants and habitat too; the realistic game even more than the cute one. Later worlds he has in mind: water with ducks, desert with snakes. Losing an animal is gentle: it goes in a poof of cloud and nothing else is shown.

## Pipeline that works

See `toolkit/`.

- Workspace: cloud Linux, 2 CPU cores, no GPU, and a 6 GB memory limit on commands (a process over it is killed). Budget render time accordingly. The processor is a recent Xeon with AMX: bfloat16 arithmetic runs about 5x faster than float32, which is what makes picture generation possible here.
- Generated art (`toolkit/gen/`): `klein_cpu.py` runs FLUX.2 [klein] 4B (Apache-2.0) on the processor alone, about 2 minutes for a 768 px picture (21 s a step, 4 steps). It makes pictures from text and edits pictures: give it a plain render of our own 3D model as a reference and it returns a finished version in the same shape and view. `fetch_models.py` downloads the model (15 GB, under a minute). How it fits: big weight matrices stored as 8-bit rows and widened only while a layer runs, bfloat16 arithmetic, each stage in its own process, attention computed a slice at a time. Needs `torch` (CPU wheel), `diffusers`, `transformers`, `accelerate`, `safetensors` from pip. It uses about 5 GB of the 6 GB: keep reference pictures at 512 px (two at 768 px ran out of memory) and do not run the headless game or Blender while it is sampling, or the kernel kills it. Best use found so far: the owner's own concept picture as the reference, with the wanted view asked for in words; then `cutout.py` and `blend/bake_sprite.py`. `closeup.mjs` poses enemies near the camera in a playable page for a still. `touch_test.mjs` loads a playable the way a phone does, taps Start, drags a finger and presses keys, and fails if the ship does not follow: run it after any change to input, because the seeded autopilot never touches the input code (on Peregrine a missing variable in the drag handler left the ship unsteerable and every autopilot check still passed). `gen/measure.py` reads lamp positions off a baked sprite so the game's glows sit on them. For an animation, generate the first frame, then give it back as the reference and ask for the one change ("open the jaw"); cut every frame with the same `BOX`. Terrain you can fly into: keep one height strip in the game code and give the same array to the renderer as a texture and to the rules as a lookup, so what you see is what you hit (Peregrine `game.js` `TRK`, `engine.js` `setTrack`). Bake the sun's cast shadow into it at load. Check that the middle of the floor is clear along the whole strip, and teach the autopilot to avoid rock before trusting its test runs. A single picture can bank convincingly in the shader (narrow the span, raise one wingtip, lower the other), which avoids frame sets altogether.
- Hero art (`toolkit/blend/`): Blender as the `bpy` pip module (5.3.x), Cycles on CPU, with numpy, scipy and scikit-image. Fur is hair curves with the Principled Hair shader, OIDN denoise. A 720 px test with 110,000 hairs takes about 90 s; a 1280 px still with 320,000 hairs takes over ten minutes.
  - `rig.py` (numpy only): the skeleton with real bone lengths, a trot gait as a function of stride phase, two-bone IK that keeps feet planted, the body as signed-distance shapes hung on the bones, paws modelled finger by finger, and the list of past footprints. Run it alone for a stick-figure check of the gait.
  - `lemming2.py`: meshes the body with marching cubes, grows and colours the fur, builds snow that carries the footprints, loose snow and grass stems, then renders. `VIEW=xray` gives the labelled anatomy view with the skeleton inside. `PHI` picks the moment in the stride.
  - `walk.sh`: renders the anatomy view through one stride and makes a looping clip.
  - `VIEW=sprite` renders the game sprite: pure side view, transparent background, lit like the snow level. `sprites.sh` bakes a whole stride. Fur is defined once on a rest pose and carried with the skin (`FURCACHE` stores it), so every hair keeps its place between frames and the coat does not flicker.
  - `compose_level.py` drops baked sprites into a level render for mock-ups; `floors.mjs` asks the level for floor heights. This is a mock-up tool, not the game engine.
  - `lemming.py` is the first, legless version. Keep it only as a record.
- Upright character (`toolkit/blend/lemkin.py`): the storybook lemming. A signed-distance body posed from a small pose table (arms by where the wrist goes, legs by where the ankle goes), marched to a mesh, with the same hair-curve fur as the lifelike animal and the Norway lemming's coat laid out for an upright body. `CUTE` runs from 0 (real proportions standing up) to 1 (very large head and eyes). `VIEW=lineup` renders the three versions side by side; `VIEW=sprite POSE=...` bakes a job pose (`kin_sprites.sh` bakes the set); `compose_kin.py` places them in a terrain render. James chose version C (`CUTE=1`). The mouth is built, not painted: whisker pads, a jaw that drops with the pose's `mouth` (0 to 1), a crease cut along the lip whose corners follow `smile` (-1 to 1), and when open a hollow with a tongue and two front teeth. Arm length, thickness and hand size grow with `CUTE`; above 0.6 the hand has three fingers and a thumb. `NHAIR=0` renders the bare body in about 25 seconds, for checking poses and faces. `LENS`, `TGTX`, `TGTY` frame a close-up.
  - Eyes, rebuilt 2026-12-28 on how feature animation builds them: the eyeball is a shell whose iris is pushed in as a shallow bowl, under a separate clear cornea dome. The bowl is why the top half of the iris sits in shade and light gathers in its lower half, opposite the highlight. Lids have thickness, an upper and a lower one, and they shade the eye; the iris rests a little under the upper lid (white showing above the iris reads as fright, which the falling pose uses on purpose). One highlight only, placed by hand through the reflection vector and tied to the key light (`HLSIZE`, `HLGAIN`), plus a faint glossy sheen; the fill lamp is hidden from glossy rays so the room does not mirror in the eye. Big pupil, brown iris with a dark rim and fine spokes, each eye turned a little outward. Pose table entries `lid`, `squint`, `brow` drive expression. Teeth are two small flat ivory plates tucked under the lip, not white blocks.
  - Movement comes from pose functions of phase, baked a frame at a time (about 19 seconds each at 384 px): `POSE=walk`, `digc` (digging down, paws scooping in turn, fresh crumbs each frame), `tunnel` (clawing ahead) and `buildc` (carry the twig, lower it, set it down, straighten up), each with `PHI=0..1`. Single in-between poses: `front` (facing us, shown for an instant when a walker turns round), `land` (a crouch after a drop), `exitA`, `exitB`, `exitC` (leaving, seen from behind: negative `yaw` turns the back to the camera), `fall2`, `wave`. Check new poses bare first (`NHAIR=0`, 8 seconds); props are only built when there is fur.
- Chase view for an into-the-screen game (`toolkit/blend/run_scene.py`): builds the lifelike four-legged lemming several times at different points of its stride, straight from `lemming2.py`, and sets the animals along a trodden trail on a snowfield that is meshed as a fan following the view, so detail is even from the nearest snow to the horizon.
- Level terrain, path-traced (`toolkit/blend/terrain.py`): the cutaway is built from the level's own mask, so sprites placed by the game's maths still line up. `export_level.mjs` saves the mask textures; marching cubes turns them into a slab with depth, with tunnels that round off at the back. Ground materials are free scanned textures at true scale (1 level unit is 4 mm, a lemming is 35 units), box-projected, with real displacement; one material blends snow, ice, litter, soil layers, boulders and bedrock by where each point is. Stones, roots, grass and crumbs are scattered as real geometry. Light is a photographed winter sky plus a sun lamp and a soft bounce on the earth. The camera is the game's camera; `VIEW="x,y,w,h"` renders any rectangle of the level and `H=0.5` builds a finer mesh for close-ups. A whole level at 1075 by 2330 and 22 samples takes about 25 minutes. `DOOR=ajar` or `DOOR=open` swings the door leaf toward the camera on its left edge and cuts a way in behind it, lined with warm lamplit earth and spilling a little light on the ground; rendering just the door (`VIEW="364,780,96,96" PXW=215`) takes 40 seconds and gives a tile that lies exactly over the closed door in the level picture.
  - `fetch_assets.py` downloads the textures and sky from Poly Haven (CC0) into `toolkit/assets/`, which is not committed.
  - `compose_game.py` places baked sprites in a terrain render for mock-ups and writes where the marked ones landed; `make_boards.py` refits the design-canvas game screens to new art.
  - The earlier WebGL look below is now the layout and mask source, and the fast preview.
- Level look (`toolkit/photoreal/`): WebGL2 cutaway. The level is a 2D mask turned into signed-distance textures, ray-marched as a slab with depth, soft shadows, procedural materials, HDR with bloom and tone mapping. Phone portrait first (9:19.5).
- Headless renders (`toolkit/shoot.mjs`, `toolkit/film.mjs`): Chrome for Testing driven by puppeteer-core with SwiftShader, tiled rendering, then ffmpeg for clips. `toolkit/examples/` has sample job files.
- Real-time fur shaders in WebGL top out at toy-like. Path-trace the animals and bake them to sprites.
- Hard-surface craft (`toolkit/blend/bl_common.py`, used by `peregrine/ship/`): the same signed-distance airframe and marching cubes, then paint maps projected from above, generated from the same geometry file so paint and structure agree. A 512 px sprite frame takes about 15 s. `bake_sprite.py` turns a linear render into a sprite with HDR headroom.
- Flight look (`toolkit/flight/`): a tilted, into-the-screen pass over ground tiles. `toolkit/blend/ground_tile.py` makes a tileable crater tile with a baked sun shadow; the page reuses it at five scales, lights it with a lunar photometric law, and draws path-traced sprites, tracers and craft shadows over it. It shares the cutaway renderer's post grade.
- `shoot.mjs` and `film.mjs` take `PAGE=<path to a harness index.html>`; the default is the cutaway renderer. Any harness page exposes `window.__ready` and `window.__render(job)`.
- A playable page can be tested headless if it exposes `window.__simInit()`, `window.__simFrame({w,h,dt})` and `window.__simSkip(seconds)`, driven by a seeded autopilot: `toolkit/play.mjs` saves stills at given game times and prints the game state, and `film.mjs` films it (`SIM_SKIP` fast-forwards, `SIM_ARGS` adds frame arguments).
- Playable level from baked plates (`burrow/demo/`): one HTML page, 2D canvas. The path-traced level render is the picture; a collision map at one cell per level unit (`assets/mask.png`: red solid, green cannot be dug, blue water) is what the rules read. Two plates of the same level, one before anything is dug or built and one with the solution's shaft and stair in place (`toolkit/pack_burrow.py`, `NOSTAIR=1` on `terrain.py`), let the page reveal path-traced pixels as the player digs and builds in those two places. Anywhere else, holes are shaded cell by cell from the shape of the opening, using colours measured inside the baked cavities times a softened copy of the picture, so a hole is always darker than the ground it cuts. Sprites are the baked poses and cycles on one sheet, eight frames across. The door opens by cross-fading two soft-edged tiles (ajar, open) over the closed door in the picture. It plays its own solution with a ghost finger until a job button is tapped.
- Chase-view demo (`lemming-run/demo/`): one HTML page, WebGL 1. The ground is a full-screen shader (ray against a plane) fed by a baked top-down snow tile and a trail strip; animals and props are path-traced sprites on upright quads (`toolkit/blend/chase_bake.py`, `chase_run.sh`, `toolkit/pack_chase.py`), with baked shadows multiplied onto the snow. Same self-play and take-over scheme.
- Demo test tools (`toolkit/demos/`): both pages have a film mode (`?film=1`, then `window.__film(dt)` steps and draws one frame) and expose `window.__demo`, `__step`, `__give`, `__reset`. `burrow_run.mjs` and `chase_run.mjs` play the self-playing solution and print the outcome; `burrow_jobs.mjs` plays every job by rule and presses the buttons; `burrow_touch.mjs` and `burrow_pinch.mjs` use real tap and two-finger touch events; `burrow_look2.mjs` screenshots what a player can dig and build; `*_film.mjs` save frames for ffmpeg. Block every request that is not localhost in these scripts, or a blocked web font stalls the page load.
- In-game plan: bake materials at load, update the distance field locally when the terrain changes, animals as baked sprite atlases, deterministic simulation, and a solver bot that proves every level can be beaten.

## Setting up the toolkit in a fresh workspace

```
pip install --break-system-packages bpy scikit-image scipy numpy pillow
cd toolkit && npm install            # puppeteer-core; needs Chrome at /usr/bin/google-chrome or CHROME=/path
mkdir -p out
python3 blend/rig.py                                             # stick-figure gait check, writes gait_check.png
VIEW=xray RES=1400 SPP=48 OUT=out/anatomy.png python3 blend/lemming2.py
RES=720 SPP=24 NHAIR=110000 OUT=out/test.png python3 blend/lemming2.py        # trail shot, about 90 s
CAM=low PHI=0.04 RES=1280 SPP=56 NHAIR=300000 OUT=out/low.png python3 blend/lemming2.py
node shoot.mjs "$(cat examples/lemming-solo-job.json)" out/level.png          # WebGL level renderer
mkdir -p out/terrain && node export_level.mjs out/terrain                     # the level's mask textures
python3 fetch_assets.py                                                       # free textures and sky, about 250 MB
RS=0.35 SPP=12 OUT=out/terrain/test.png python3 blend/terrain.py              # quick whole-level look, about 2 minutes
VIEW="60,129,218,472.5" H=0.5 SPP=22 OUT=out/terrain/close.png python3 blend/terrain.py
KEYDIR="0.35,0.50,-0.79" SUN=5.5 EXPO=-0.2 blend/sprites.sh 12 384 "$PWD/out/spr/walk"     # sprites lit by the terrain's sun
python3 compose_game.py out/terrain/test.png out/game.jpg out/spr/walk "0,0,480,1040" 36
```

`BORDER=x0,x1,y0,y1` renders only part of the frame at full detail, which is the quick way to check a face or a paw.

Checking the playable demos (from `toolkit/`, with a server running in the demo folder, for example `cd ../burrow/demo && python3 -m http.server 8766`):

```
node demos/burrow_run.mjs http://localhost:8766/index.html out/run 56 6      # plays itself: must end with 4 home and 0 lost
node demos/burrow_jobs.mjs http://localhost:8766/index.html                  # every job by rule, the losing path, the buttons
node demos/burrow_pinch.mjs http://localhost:8766/index.html                 # pinch, drag and the magnifier with real touch events
node demos/chase_run.mjs http://localhost:8765/index.html out/chase 46 5 1   # chase demo plays itself: 10 of 10 reach the wood
```

## Gotchas

- Model the body under the coat, not the silhouette. A furry animal's skin is far slimmer than its outline; get the skin and bones to real size, then add fur length. Building the outline as the body leaves no room for legs.
- Never model a coat pattern from memory. The first lemming had the wrong pattern until real photos were looked at.
- Keep the sun at least 40 degrees off the lens axis. Front light makes fur and snow look flat and hides the shadow.
- Heavy subsurface scattering on snow wipes out footprints and grain. Keep the scatter radius small.
- Fur regrown from scratch for each frame flickers. Define each hair once on a rest pose and carry it with the skin.
- The level renderer is quick without animals in it (a phone-size frame in about 12 s), because the old shader-drawn animals were most of the cost. Baked sprites are the cheap path.
- In a side-on cutaway, footprints are seen edge-on and barely show. Ground reaction in the game has to come from contact shadows, planted feet and puffs of snow.
- Check side-view proportions against photos before baking sprites: hind feet sit under the rump, not mid-body, and rear fur lies down, not straight back.
- When James asks for a mock of the game he means a still of the screen as it should look, menus included. Do not build anything playable until he has reacted to that.
- A long coat hides the legs from the side, as on the real animal. Use the anatomy view to check the limbs, and pick a mid-step pose so a paw shows.
- Ground drawn with procedural noise looks painted and flat however it is lit. Scanned textures at true scale, with real displacement and real stones, are what made the soil look photographed.
- Look at a scanned texture flat before using it. Snow scans carry boot prints and forest-floor scans carry leaves and seedlings, which are wrong inside a soil profile. Use only the fine speckle of a snow scan, clamped.
- Image textures are linear inside the shader. Normalise by the linear mean, not the sRGB mean, or the surface comes out a third darker.
- In a cutaway, aim the sun steeply from above and in front, so the back wall of every tunnel falls in shadow. With a lower sun the lit back wall matches the cut face and the tunnel stops reading as a hole.
- Sunlit snow floors and the sunlit snow face come out the same white, so animals look as if they stand on the face below the tunnel. Let trodden floors stand a little proud of the cut; the thin shadow under the lip marks every floor edge.
- Earth tunnels need a paler lining and a soft bounce light, or dark fur disappears against them.
- Keep tunnel floors level for the front 24 units of depth and start the cove behind that. Sprites walk in lanes 5 to 20 units deep, where the sun still reaches.
- Scattered objects must land in the same place in every view. Draw all the random numbers for a candidate before testing whether it is in view.
- Filmic tone curves squeeze whites together. Do not rely on brightness to separate snow surfaces; use shadow and shape.
- A big-headed character cannot reach above or in front of its own head. Poses that need raised arms read better with the arms flung out to the sides, and a carried prop has to be held low or to one side.
- A limb vanishes when the body's fur is as long as the limb is thick. Set the shoulder outside the chest surface, crop the body fur where a limb rests on it, give the limb a colour that differs from what is behind it, and put more hairs on it: short fur on a small area gets few hairs and shows skin.
- A mouth painted into the fur reads as a stitch. Build it: pads that overhang, a jaw that drops, a crease cut into the surface, a hollow with a tongue and teeth, and close-cropped fur around it.
- Check poses and faces bare first (`NHAIR=0`), then pay for fur.
- Sprites of an upright character look best turned about 25 degrees toward the camera, so both eyes show; a pure profile loses the face.
- Pale fur on sunlit snow has little contrast. Keep the pale cream for the face and throat and give the belly and sides more colour.
- Seen from directly behind and above, a running animal is a furry ball. Run the trail diagonally near the camera and put one animal side-on in the foreground so the species reads.
- Water seen at a grazing angle mirrors the pale horizon and reads as ice. Roughen it and darken its body colour if it has to read as open water.
- A ground mesh on a regular grid is either too coarse far away or too heavy near the camera. Mesh it as a fan from the camera with row spacing that grows with the square of the distance.
- Blender 5.3: `scene.cycles_curves.shape` must be `'THICK'`.
- Do not send the owner's name or handle to outside sites, for example in a User-Agent string.
- Scripted calls to Wikimedia get rate-limited. Use the browser.
- Long turns get interrupted. Send interim results early.
- Another session also pushes to `main`. Fetch before any push there.
- Other chats push to `studio` too. Run `git pull --rebase origin studio` before every push. If both sides changed a shared script, keep the version already on the branch and re-apply your change on top.
- This repository is public. Keep personal details and anything private out of this branch.
- A self-playing demo proves only its own path. Burrow's scripted solution passed every run while a hole dug anywhere else stopped one cell short of the gallery below and trapped the whole crowd: the digger saw open air ahead and stopped digging with a one-cell roof still under it, and only the uneven ceiling at the scripted spot hid that. Before sending a playable, play every job by rule in several places and let the losing paths run to their end (`toolkit/demos/burrow_jobs.mjs`).
- When a digger breaks through, clear whatever roof is left under the whole width of the hole, and when a tunnel opens into a space, clear its last few units at full height. Otherwise followers stand on slivers.
- Level edges are part of the rules. A tunnel dug sideways ran off the map for ever, and a crowd turned back on the surface walked out the way it came in. Refuse to dig within two units of the sides and turn walkers back at the entry.
- A crowd trapped in a pit never ends a level. Give every playable a start-again button from the first build, and a line that points to it when nothing has moved forward for a while.
- In a self-playing demo, only a job button takes over play. A stray touch on the scene must not, pinching and dragging move the camera without taking over, and taking over keeps the view. Do not hand play back to the demo on a timer: the player may just be waiting for a digger to finish.
- Holes filled with a flat colour look pasted on beside path-traced cavities. Measure the baked ones (in Burrow's snow the back wall is the snow colour times about 0.82, 0.86, 0.90 with a lighter left face; in soil about 0.68, 0.58, 0.43 with the right side lit; tunnels darken toward a bright floor lip) and shade from those.
- Canvas 2D `filter` (blur) is missing in iPhone browsers. For soft edges, draw the same small picture nine times, each a fraction of a cell off, with `globalCompositeOperation = 'lighter'` and one-ninth alpha.
- Job buttons with ten-pixel labels get misread: James read Glide as "guide". Buttons need a picture of the job, not a line icon and a word. Burrow's tray now shows the lemming doing each job, cropped from the sprites, with a small arrow on the three digging jobs.
- In a cutaway, a door on the back wall of a chamber sits well above the path on screen (18 units in Burrow), because the floor runs back and up to it. Leaving by it means walking up to the sill, getting smaller, and being drawn only through the doorway once past it. A lemming that fades out in front of a closed door reads as vanishing, which is what James picked out first.
- A text pill that may wrap to two lines must be a block. An inline span paints its background line by line and comes out as two ragged bars.
- All commands in a session share one memory limit. A full-size numpy paint map (4,000 px, many float layers) was killed without an error message; check that the output file really changed, and work at three-quarter size.
- scikit-image marching cubes returns normals that point inward for a signed-distance field. Negate them.
- Commons thumbnails now come from `thumb.wikimedia.org`. With the browser pane hidden, the media search page stays empty; use `Special:Search` with `profile=images` instead.

## Lessons from Peregrine (2026-12-28)

- Commons contact sheets with the browser pane hidden: MediaSearch thumbnails are lazy and never load on their own. Set `loading="eager"` on every `img` in the page, wait for them, then screenshot. Open one photo large with `Special:FilePath/<name>?width=1000`.
- "Too cartoony" on hard-surface models came from four things, in this order: soft rounded joins, flat saturated colour, long neon strips, and glowing balls for eyes. What fixed it: separate plates with dark gaps, gloss paint chipped to metal at plate edges, ambient-occlusion dirt, fasteners and hatches, small lamps only, crisp joins. At sprite size a height map through a bump node reads the same as real displacement.
- Glass needs something to look at. A crystal object rendered against a plain grey ground comes out flat; give the world a ground with light and dark patches and every facet picks up a different tone. Dispersion (`Transmission Dispersion Scale`) gives the coloured fire of cut crystal. Bevelling the facets with a modifier makes sliver faces; round the edges in the shader with a Bevel node instead.
- Sprites that turn in steps must be close together. Bank frames 12 degrees apart, cross-faded, show two outlines at once and read as shimmer. 3 degrees apart is clean.

- Not every game wants documentary realism. On Peregrine the owner asked for the craft to look like his concept art: shiny, neon, "beyond real life", while keeping real structure and motion. For that look use `studio_world` (soft boxes and rims described by direction; keep bright boxes out of the mirror direction of flat panels or they wash out), gloss paint with some metallic so colour rides in the reflection, and `bake_sprite.py in.npy out.png size hdr glow` to bake bloom into the sprite. Cut glass wants a dark room and bars of light, clear glass and a high index; ground-grey surroundings make it dull. Check which look a game wants in its STATUS.md before lighting anything.

- Concept-art finish comes from generated assets, not from more shader work. If the owner's reference pictures were made by an image generator, do not try to match them with hand-coded shapes and procedural textures: several passes on Peregrine did not get close and cost a day. Ask first which generator made the reference and for its full-size originals, and get the model from an image-to-3D tool; then use this toolkit for what it is good at (angles, lighting, motion, sprites). Blender here imports glTF.
- What can and cannot be reached for generation (checked 2026-12-28). Hugging Face file downloads work and are fast. Public Hugging Face Spaces answer, but their free GPU time is zero without a signed-in account. The AI Horde accepts anonymous jobs, but the queue for current models was longer than the 20 minutes a job is kept. Pollinations' anonymous model is too crude. So generate locally with `toolkit/gen/klein_cpu.py`. An SDXL model with a depth ControlNet also runs here (7 s a step) but its finish was toy-like; the newer model is far better.

## Games

- `burrow/`: photoreal lemming digging game. See `burrow/STATUS.md`.
- `peregrine/`: photoreal into-the-screen shooter over real places in the solar system. See `peregrine/STATUS.md`.
- `lemming-run/`: a second game idea with one running demo stretch. Lifelike lemmings running through their habitat, seen from behind, with lemming-style jobs. See `lemming-run/STATUS.md`.

## Keeping this current

When a decision, lesson or tool changes, edit this file or the game's `STATUS.md`, copy changed tools into `toolkit/`, and push to `studio`. Start a new game by adding a folder beside `burrow/` with its own `STATUS.md`.
