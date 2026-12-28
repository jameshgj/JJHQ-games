# Peregrine: status

Last updated: 2026-12-28

## What it is

A phone-first shooter for the family site, flown into the screen over a tilted landscape, in the tradition of the classic 3D-perspective shoot-'em-ups. It is an original game: its own name, ship, enemies, places, levels and music. Nothing is taken from any earlier game's names, story, roster or level table, including the older shooter page on `main`. "Peregrine" is the working title and James has not confirmed it yet.

## The idea

- You fly the Peregrine very low and very fast across real places in the solar system. Level one is Mare Smythii on the Moon in the lunar morning, with the Earth low ahead. That is true to the place: from Smythii the Earth sits on the horizon and never sets.
- "Photoreal" for a ship game means real hardware in real light. Thermal blankets and ceramic tiles, one hard sun, black sky with no stars at daylight exposure, and no air: no smoke, no fireballs, dust that flies in arcs and drops straight back.
- The kids learn real places from it. Field notes are pinned to real things in the scene (first one: Earth, 384,400 km away).
- The ship is named for the peregrine falcon, the fastest animal. Its wing planform follows the falcon's (wrist forward, pointed hand swept back) and the livery nods to the bird: dark hood, yellow band behind it, slate outer wing panels.
- Enemies: three robot fighters in the three colours of the craft in James's earlier shooter (red Dart, orange Scout, purple Diver) and a faceted glass skull as the boss. They are our own designs built as real hardware. The foil "Tinker" drones are retired (`ship/drone.py` keeps the model).
- The ground reacts: every craft throws a shadow that softens with height, wreckage leaves a fresh scar with a bright apron, dust fans out.

## Decisions so far

- Nothing is confirmed yet. Two looks for level one were shown on 2026-12-28 (see `mocks/`): A, a higher tilted view that shows more of the field, and B, a lower chase view with a bigger ship and more sky.
- James's reaction to the stills: he could not see how it looked like a game. A photoreal still with a few small craft reads as a photograph. So a playable test level was built the same day on look A and sent as a private page with a filmed clip. Judge this game in motion, not in stills.
- After playing it James said he likes it, but not the shuttle. He wants the design to follow the game he already built (the earlier shooter page on `main`) and have that made realistic. Its ship is a glowing blue delta with three engines in a row and a twin-prong nose, seen from behind and above. The hero was rebuilt that day as a delta fighter of the same kind in real materials (`ship_delta/`): blue-grey paint in panels, dark leading edges, thin cyan edge lights standing in for the old glowing outline, heat-stained metal round three blue engines. It is our own airframe, not a trace of the old picture. The shuttle (`ship/`) is retired.
- Still to carry across from that earlier page, if James wants it: its enemy craft (red, orange and purple fighters, a dark carrier) and the faceted glass skull with the red eye-bar. The names and level table it took from the 1986 game are not carried across.
- 2026-12-28, later the same day. James on the first fighters and skull: "a little bit too cartoony", "the red line is not lasers on the skull", "I like the direction", "it needs to be 10x'd". What read as toy-like: soft rounded joins, flat candy colour, long neon strips, a glowing ball for an eye, and a flat red bar on the skull. The second pass answers each: separate armour plates with dark gaps, gloss paint that chips to metal at plate edges, dirt in recesses, fasteners, hatches, vents, stencils, small lamps only, missiles and aerials, crisper joins; the skull has a dark visor channel with one thin white-hot line of laser light. James has not yet seen the second pass in the level.
- He asked why the ship shimmered when moving. Cause: seven bank frames 12 degrees apart were cross-faded, so two wing outlines showed at once. Fix: 25 frames, 3 degrees apart, blended only in the middle of each step.
- After playing the level with the new cast he called it "incredible" and asked for the fun of the earlier game to be brought in: fly beyond the locked part of the screen, a visible shield, clear feedback on what you collect, power-ups. All of that is in `game/game.js` now under our own names (see below). The earlier game's weapon and capsule names came from the 1986 game and are not used.
- 2026-12-28, evening: the look rule for this game changed. Shown the second pass beside his own art and real photos, James said his art is "more shiny and visually delicious" and "neon-y", the path-traced versions had gone "too realistic", with "dull glass", and "we're going beyond real life now": keep the real structure, behaviour and motion, but design the picture to be beautiful, closer to his art. So Peregrine's craft are now lit like a product shot (`studio_world` in `toolkit/blend/bl_common.py`: soft key, rim lights, boxes that only curved faces see), painted in mirror-gloss candy colour, given thin neon lines and glowing intakes, and baked with their own bloom (`bake_sprite.py ... <glow>`). The skull is clear high-index crystal under dark-field bars of light, so facets go white or black, with a neon visor. This overrides "lifelike, judged against a real photo" for this game's craft; the Moon itself stays real. Burrow is not affected.
- Still his call: the name, look A or B, and anything going to `main`. Nothing has been committed to `main`.

## Where the work stands

- Ship (`ship/`): structure first. `geom.py` holds the hard points (keel line, wing planform, fin roots, engine mounts); `build_mesh.py` turns them into a signed-distance airframe meshed with marching cubes; `paint.py` paints top-projected colour, roughness, height, metal and glass maps from the same geometry; `parts.py` adds bells, guns and fittings; `render_ship.py` path-traces it. Seven bank frames are baked at 512 px (about 15 s each).
- Hero, current (`ship_delta/`): the delta fighter, same pipeline as the shuttle (`geom.py` hard points, `build_mesh.py`, `paint.py`, `parts.py`, `render.py`). Seven bank frames at 512 px, about 20 s each. Wing-root cannons sit 2.62 m off the centreline; engines at 0 and 1.68 m.
- Drone (`ship/drone.py`): six approach frames at 288 px (about 5 s each).
- Ground: `toolkit/blend/ground_tile.py` makes tileable crater tiles with a baked sun shadow; `toolkit/flight/` draws them at five scales with a lunar photometric law, distant highland massifs and the Earth.
- Mock-up scene: `mock/scene.py` builds the job, `mock/hud.js` draws the HUD. Render with `PAGE=toolkit/flight/index.html node toolkit/shoot.mjs "$(cat jobs.json)"`.
- Playable test level (`game/`): `engine.js` is the real-time version of the flight renderer (instanced tracers, sparks and flashes; HDR with an 8-bit fallback), `game.js` holds the level, input, HUD and synthesised sound, `index.html` is the page. About 70 seconds: six waves and a heavy drone. Drag to fly, guns fire while the finger is down, hull of six, repair cells, score multiplier, pause, best score kept on the device.
- Enemy fighters (`enemies/fighters.py`): one kit builds all three. `KIT` holds each craft's hard points (fuselage stations, wing planform, engine trunks and intakes, canted fins, canopy, nozzles, missiles, lamps). `mesh` makes the signed-distance airframe; `paint` makes a top-projected map of separate armour plates (gaps, hatches, louvres, fasteners, stencils, chipped edges, soot); `tile` makes the same plating as a tile that is box-projected onto flanks and fins; `render` path-traces with gloss paint, ambient-occlusion dirt and a textured ground to reflect. Twelve sprites (three craft, four approach angles) at 448 px, about 20 s each. Build files go to `enemies/build/` (ignored). The Dart's airframe has had its second design pass; the Scout and Diver have the new surface but still the first-pass shapes.
- Glass skull (`enemies/skull.py`): anatomy first (braincase, frontal bone, brow, sockets, nasal bones and pear-shaped opening, cheekbones and arches, mastoids, upper jaw, hinged lower jaw, 14 teeth in each jaw), checked in clay against front and side anatomical views, then collapsed to about 700 flat facets and rendered as rock crystal (index 1.62, slight dispersion, a faint milky interior, shader-rounded edges). Black enamel fills the nasal opening and the throat so they read as hollows. The visor is a channel across both sockets with a thin emissive line. Three jaw frames at 512 px, about two minutes each.
- Game systems (`game/game.js`): free flight to the screen edges and far forward (`toTarget`), shield cells that take hits before the hull with a hex dome that flares when struck (glow kind 5 in `engine.js`), capsules (`CAPS`, `applyCap`) dropped by marked enemies and every seventh kill, each wearing its letter and showing a name-and-effect label when caught: Power Up (four gun levels), Rapid Fire, Thrusters, Repair, Full Repair, Shield Cells, Barrier (12 s), Escort (three orbiting guards, 30 s), Overdrive (8 s, ram them), Pulse, Bonus. A hull hit costs one gun level. The skull fires from its visor and opens its jaw, glowing, before a wide volley.
- What made it read as a game: the fight happens within 130 m of the ship (rounds burn out there, drones are only vulnerable there), drones are 15 m across and hold or sweep in the near field, rounds are a dense bright stream, hits flash, kills throw a shell and sparks, and wave banners and score pops sit on top.
- Testing without a phone: `PAGE=peregrine/game/index.html OUT=<dir> node toolkit/play.mjs 5,12,18` runs the seeded autopilot and saves stills; `SIM_SKIP=14 SIM_ARGS='{"scale":1.5}' FILM_DIR=<dir> PAGE=peregrine/game/index.html node toolkit/film.mjs 336` films a clip.
- Not done: weapon choice (several gun types to unlock and pick), hull damage that disables parts, capsule and escort models (they are lights and letters for now), second design pass on the Scout and Diver, the earlier game's missile and carrier, sound and loop are placeholders, look B has only one hero frame, no later worlds.

## Lifelike check: what still differs from the photos

- Ship against a real orbiter on orbit: the real one carries far more small hardware (hinges, handrails, vents, exposed bay equipment), sharper and more varied tile patterns, and bright metal glints. Mine is still too clean and too evenly lit on top. The foil-free hull has no specular wobble yet.
- Ground against Apollo photos from orbit: the real surface has bigger, deeper bowls with fully black shadow and bright sunlit walls, crater chains and hummocky throw-out. Mine is a flat mare plain seen from 60 m, so relief is small by design, but it still lacks sharp boulders up close and the mid-distance is too even.
- Fighters against a real painted jet (an F-16 in aggressor colours photographed from above): the real paint is flatter and more even, its panel lines are almost invisible at that distance, and what you read is the scheme, stencils and the canopy. Ours is deliberately glossier and more heavily plated, toward the armoured look of James's art. Still missing: a believable cockpit interior, landing gear doors, real intake ducts, and the Scout is still a smooth pod.
- Skull against the British Museum's rock crystal skull: the real one is carved smooth, not faceted, and is cloudier, with veils and healed fractures inside and deep polished sockets that act as lenses. Ours is cut into facets like lead crystal because that is James's design; its teeth are too small to read and the facets come from automatic collapse, so they are less regular than a cutter would make them.
- Drone: the foil crinkle is too regular. Real blanket has larger, softer folds and taped seams.
- Earth: procedural, only holds up at its real small size.

## Controls plan (phone, to be settled on the playable level)

- Drag anywhere to fly; the ship rides above the thumb so the finger never hides it. Guns fire while the finger is down.
- The ship banks into every move using the baked bank frames. A small steering-thruster puff fires on the opposite side.
- One scarce tool on a second touch (shield cell or heavy round). To be decided with level design.

## Difficulty notes

James wants later levels to be truly hard through level design and scarce tools, not pixel-perfect taps. From research on how the classic shooters build difficulty:

- Each stage has one clear theme. Waves are small puzzles with a pattern to recognise. Open gently, then build by adding more and varied uses of the same idea instead of many new enemy types. Put a mid-boss at the midpoint, combine ideas in the second half, leave a quiet stretch before the boss, and let the boss sum up the stage in phases.
- Fairness: never fill the screen with no way through, keep enemy fire bright and high-contrast, and keep the background from looking like a hazard. Our ground is busy, so tracers are HDR-bright and colour-coded (ours warm white, theirs green).
- The classic levers besides sheer bullet count: tight terrain to thread, aimed shots that punish standing still, awkward enemy placement, and losing power on a hit.
- Many classics also raise the difficulty quietly as the player powers up or scores well ("rank"). For a family game we want a gentle, visible version: the game eases off after a hit and pushes when you are flying clean.
- What this means for us: a hit box much smaller than the ship, scarce shield cells and heavy rounds, later worlds with terrain to fly through, and waves that have one clean answer.

Sources: [Designing smart, meaningful SHMUPs](https://gamedeveloper.com/design/designing-smart-meaningful-shmups), [The anatomy of a shmup](https://gamedeveloper.com/design/the-anatomy-of-a-shmup), [Past meets present: Battle Garegga](https://retroxp.substack.com/p/past-meets-present-battle-garegga), [Dynamic difficulty](https://giantbomb.com/wiki/Concepts/Dynamic_Difficulty), [Nintendo Hard: shoot-'em-ups](https://tvtropes.org/pmwiki/pmwiki.php/NintendoHard/ShootEmUps).

## Open items (James's call)

- Does the second-pass look (plated Dart, laser-visor skull) clear the "too cartoony" bar? If yes, the Scout and Diver get the same design pass.
- How do the new systems feel: flight range, shield, capsule mix, how fast power builds?
- Is "Peregrine" the name?
- Look A or look B for the camera? (The playable level uses A.)
- Go-ahead for anything on `main`.
