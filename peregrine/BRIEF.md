# Peregrine: the one-page brief

Read this straight after `../COMMAND-CENTRE.md`, every time: at the start of a session, after a long chat has been condensed, and before any helper starts work. `STATUS.md` in this folder has the detail and the history; `../README.md` has the shared rules, lessons and tools. Keep this to one page and update it in the same commit as any decision.

Last updated: 2026-12-29.

## What it is

An original shooter for James's family games site, played on a phone held upright. You fly a small neon-blue craft low and fast through real places in our solar system, seen from just behind the ship. The first level is the Moon: Mare Smythii, a canyon modelled on Hadley Rille, and a giant glass skull as the boss. The places and the physics are real (gravity, vacuum, light), with more going on in them than in reality, and short field notes teach true facts as you play. The craft are "beyond real life": glowing art in the style of James's own mock-ups, over worlds that look photographed. It is the successor in spirit to the top-down shooter already on the site (`silpheed/` on `main`), which is studied for how it plays and not copied. Working title Peregrine; the name is not settled.

## James's rules (on top of the command centre's)

1. One level first, to settle look, feel and controls. Then the rest.
2. Later levels are truly hard through level design and scarce tools, never through pixel-perfect taps.
3. Everything that moves must move for real: "actual real attack maneuvers and moving like a real ship", craft and boss as real 3D so a flip shows the underside, a boss that behaves "as if it's a real being".
4. Judge every render next to a real photo and say what still differs.
5. Big extras (co-op, a level editor) wait for version 2.
6. The manager checks. His words: "Opus, you go run this job and then check it."

## Decided

- Scale (29 Dec): the ship is a real fighter's size, 13.2 m across, and the world is built to it: a canyon about 8 wingspans wide with walls 6 or more high, never a ditch. In the chase view the ship takes about a third of the screen's width and never overlaps rock.
- Feel (29 Dec): how it feels in the hand is tested by the game chat, not by James: a human-like thumb at real touch and frame rates, real frame times at phone resolution, and a flight recorder that reports each of his flights.
- Real hardware (29 Dec): nothing is called ready until it has drawn correctly on a real Apple graphics chip (the `#gpucheck` run on the Mac, STATUS). Headless tests alone are not enough. James is asked first for a ten-second look, not a full test.
- Rounds (29 Dec): the private page is the "current production" demo. James is told once when a round is merged, tested and ready there, not piece by piece. This round: the rendering upgrade plus the first enemy flight.
- Narrow gates (29 Dec): on edge, over or round all pass; wings level into a gate narrower than the span loses the ship. Flagged to James as harsh; his to soften.
- View: close chase, behind and just above the ship (picked 29 Dec from mock A). The raised view goes once the chase view plays.
- One ship; a head-on crash restarts the level. Damage lands on the part that was actually hit: a clipped wing damages that wing, the ship never overlaps rock, and a damage picture on the HUD says what broke and why. Per-wing weapons stay.
- Power-ups are both visible add-ons on the ship and new weapons.
- Enemies come down the canyon at you in flights and attack with real manoeuvres.
- The skull fires from its eye bar and its mouth, in a fixed order over three phases, and must feel alive.
- Rock can be shot apart, and its pieces fall in the local gravity.
- HUD, pick-up and upgrade mock-ups of 29 Dec: agreed as the direction.
- Music: four sketches approved. They are the Moon's sections (open ground, canyon, heavy fight, boss) with layers that rise with danger; every later world gets its own set.
- Worlds: real places with invented activity, "astronomically relevant". Earth appears at different times (prehistoric, today, the year 3000 as our own neon city, after a collapse). Later: a channel through orbital wreckage, and a black hole.
- Rendering standard (29 Dec, from a video James sent): light from the surroundings, physically based materials, contact shadows, reflections, film-style tone mapping, soft glow, anti-aliasing, motion blur from speed, haze only on worlds that have air; the same treatment on everything, real time on a phone. The list against our engine: `reference/render-checklist.md`.
- No names, characters or designs from the 1986 game behind the live shooter, or from any film.

## Where it stands

- The black square James saw on his iPhone (29 Dec, 15:10) is fixed and proved on his MacBook's Apple M2 chip (16:10): an undefined `pow` in the exhaust ribbons gave NaN on Apple chips and the bloom spread it. Every shader has been made safe and guarded. The iPhone itself is still unconfirmed: James has been asked for a ten-second look.
- Round 1 is on the private page (29 Dec, 14:55), which James tests as the "current production" demo. The main button starts the chase view: a 13.2 m ship flown with height and roll down a canyon built to its size (floor about 105 m, walls about 75 m), with rock damaging the part it touches and a damage picture on the HUD.
- Rock: house-sized angular blocks as 3D meshes (a kit of eight, about 5,200 placed), V-shaped walls with rubble and ledges, two gates that are one giant block split in two. What is drawn is what is hit, within about 1 m.
- Enemies in the chase view: one kind so far, the scout, a 3D mesh with generated art. Two flights of three: a head-on pass, an Immelmann behind the player, gun runs from behind that a hard break beats, an overshoot and a weave; then a split-S entry from above the rim. Both come after the second gate; the first 37 s have no enemies.
- Rendering: models lit by their surroundings, smoothed edges, motion blur, true shadows, creases darkened by the sky they see, three detail levels with an automatic drop. Not measured on a phone; the pause screen shows frames a second and the detail level.
- Music is hooked in as looping stems that change with the section of the level; checked by measurement only, nobody has heard it in the game.
- The old raised view (waves, the flip move, the three-phase skull) is behind a small button and keeps its own small canyon.
- Tests, all passing on the merged build: `chase_test` (26), `rock_test` (9), `enemy_test` (14), `nan_test` (13), the old view's `touch_test` (6), plus the `#gpucheck` run on the Apple M2.
- Research with sources: the Moon and spacecraft, Hadley Rille, air-combat moves, six later worlds. Helper notes nobody has verified are in `reference/unchecked/`.

## In hand

- Round 2, the feel round (from 29 Dec, 18:35), after James flew it on his iPhone: "shaky and wobbling", hard to judge the ground, still "way too top down". Two helpers: steady controls and camera, ground cues and a lower, closer camera, with a thumb test; and real speed at phone resolution on the M2, steady frame pacing and a flight recorder.

## Next, in this order unless James says otherwise

- A rear view for the Immelmann (a small mirror or inset, which needs an engine pass) and a shorter wait before the first gun run.
- Enemies from the start of the level, with the flights spaced out; aim help against weaving scouts if he finds them too hard to hit.
- Rock polish: ledges that read as massive beds, not masonry; no black patches where the Sun grazes; sharper faces close up; more boulders along the sides, toward the painted target.
- The other enemy kinds and the skull as 3D with real manoeuvres; power-ups and the rest of the HUD; sound for the new damage and the enemy calls.
- The post-processing lifted into `toolkit/` for the other games, once a phone has measured it (board, 29 Dec).

## Waiting on James

- His pick among three camera options (the recommended one goes in the build).
- Whether wings level into a gate should lose the ship (as built) or only wreck both wings.
- The name. Working title Peregrine; Starskull was suggested for the game, with Peregrine as the ship.
- Which world follows the Moon, and a yes on the world names offered on 29 Dec.
- Whether Peregrine sits beside the live shooter on the site or takes its place.
- A yes on what Peregrine's first preview holds (command centre, section 7). The studio plan itself, a small preview first and then levels in batches, he agreed on 29 Dec.
