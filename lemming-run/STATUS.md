# Lemming run: status

Last updated: 2026-12-28 (late)

## What it is

A second game idea with one running demo stretch. James asked for it on 2026-12-28 when the lifelike four-legged lemming turned out to look silly in the digging game. The name is a working title.

His words, in short: the lifelike lemmings running along in their natural habitat, not top-to-bottom digging; more 3D; you go along with them and the land comes toward you, instead of the side view; still lemming-style in the actions you take. After the first still he asked: "What about the chase style one? What will that gameplay look like, can you demo".

## The reading taken

- The player travels behind and above a band of lifelike lemmings crossing open country. The band keeps moving on its own.
- The player taps a job, then an animal, to get the band past what is ahead. In the demo: Lead (one finds the stepping stones and the rest follow, one stone at a time), Hide (the band flattens into the snow while an owl passes over), Tunnel (one digs through a snowdrift and the rest follow). Also drawn on the first still: Guard, Bridge, Swim. None of this is agreed.
- Real things to build on: Norway lemmings do travel in numbers in peak years, cross water, tunnel under snow, and stand their ground against predators. Hazards could be streams, owls, foxes, stoats and weather.
- Setting: spring snow on the fell, a trodden trail, snow-capped stepping stones across a dark meltwater stream, boulders, a forest ridge beyond.
- Tried and dropped: a fallen birch as the crossing. Seen end-on from the chase camera a log is a spotted post with an animal on top; anything the band crosses has to read from behind.

## Where the work stands

- Concept still with menus: `mocks/01-run-concept.jpg` (bare) and `mocks/02-run-concept-game-screen.jpg`. Built by `toolkit/blend/run_scene.py`.
- Running demo: `demo/` (`index.html` and `assets/`). James has it as a private page in his Claude artifacts ("Lemming run demo") and as a 46-second clip sent in chat. Ten lemmings run a 3,600-unit stretch with three things in the way: a stream at 950 (Lead), an owl at 1,900 (Hide), a snowdrift at 2,750 (Tunnel). It plays itself with a ghost finger until a job is tapped. Left alone in player mode the band loses three in the stream, one to the owl and two at the drift. Stills: `mocks/03-demo-stream.jpg`, `04-demo-owl.jpg`, `05-demo-drift.jpg`.
- How it is drawn: see the README (chase-view demo). The run cycle is eight frames of the four-legged lemming seen from behind and above (`toolkit/blend/chase_run.sh`); ground tile, trail strip, rocks, stepping stone, drift, sedge and backdrop come from `toolkit/blend/chase_bake.py`; `toolkit/pack_chase.py` packs them and writes `assets/manifest.json`.
- Weak spots: every animal uses one view, so the band looks slightly crab-wise on bends; the stream and the drift are rough; the owl is a shadow only; no sound. Checked in a headless browser (self-play ends with ten of ten at the wood); not tested on a real phone.
- James has not yet reacted to the demo.

## Open items (James's call)

- Is this the right reading of the idea: the band runs on its own and you hand out jobs?
- Season and place: spring snow as drawn, or summer tundra, or both?
- Is it its own game, or a second mode of Burrow?

## Rendering standard (2026-12-29)

James's rendering standard is rule 10 of `COMMAND-CENTRE.md`. This game is drawn live in WebGL, so every item applies if it is kept: light from the sky picture, physically based ground and fur shading, contact shadows under the runners, film-style tone mapping, glow, anti-aliasing and motion blur from speed. Haze is true here: it is open tundra air. Use Peregrine's post-processing from `toolkit/` once it has been measured on a phone. James, 2026-12-29 12:08: carry the standard forward "especially for the 3D version that we're building", while the top-to-bottom game "is obviously a little bit different". So this version is kept. Next: a look test at the standard, as a clip for his phone, built on Peregrine's post-processing once it is in `toolkit/`. Still his call: a short run between seasons, or a game of its own.

- 2026-12-30: James wants coat variations in the 3D version too ("we might need that later on for the hyper-realistic 3D version anyway"). Nine coats now exist as a `COAT=` option in the upright generator (`toolkit/blend/lemkin.py`, see `burrow/mocks/47_coat_variants.jpg`). To do with the look test: the same coats on the lifelike four-legged animal (`toolkit/blend/lemming2.py`).
