# Peregrine: the one-page brief

Read this straight after `../COMMAND-CENTRE.md`, every time: at the start of a session, after a long chat has been condensed, and before any helper starts work. `STATUS.md` has the detail and the history; `../README.md` the shared rules, lessons and tools. Keep this to one page and update it in the same commit as any decision.

Last updated: 2026-12-29, 20:40.

## What it is

An original shooter for James's family games site, played on a phone held upright. You fly a small neon-blue craft low and fast through real places in our solar system, seen from close behind the ship. Level one is the Moon: Mare Smythii, a canyon modelled on Hadley Rille, and a giant glass skull as the boss. Places and physics are real (gravity, vacuum, light) with invented activity, and short field notes teach true facts. The craft are "beyond real life": glowing art in the style of James's own mock-ups, over worlds that look photographed. Working title Peregrine. It follows in spirit the top-down shooter on the site (`silpheed/` on `main`), which is studied for how it plays and never copied; no names, characters or designs from the 1986 game behind it, or from any film.

## What James is after

"A little bit like Grand Theft Auto style ... really bring me into the action", "I want to feel like I'm in that world". After flying round 1: "not as immersive as it should be ... still feels way too top down". The target is the picture he picked on 29 Dec (`mocks/10-closer-look.jpg`, left panel): a camera about 21 m behind a ship that fills the screen's width, the ship a few metres off the ground with its shadow under it, walls towering close on both sides.

## His rules (on top of the command centre's)

1. One level first, to settle look, feel and controls. Then the rest.
2. Later levels are hard through level design and scarce tools, never pixel-perfect taps.
3. Everything that moves moves for real: "actual real attack maneuvers and moving like a real ship", craft and boss in real 3D so a flip shows the underside, a boss that behaves "as if it's a real being". A move he asks about is shown as a clip of the real thing with its steps written on it.
4. Judge every render next to a real photo, or the mock-up he picked, and say what still differs.
5. Big extras (co-op, a level editor) wait for version 2.
6. The game chat tests, not James (command centre rule 11): a human-like thumb at real touch and frame rates, every test script, phone screen sizes, and a run on a real Apple chip with pictures looked at. Headless tests alone are never enough. Say plainly what was not tested.
7. Rounds: the private page is the "current production" demo. He is told once, when a round is merged, tested and on that page.

## Decided

- View: close chase, behind and just above the ship (29 Dec). The old raised view and its SKULL shortcut are test leftovers; both go before anything reaches `main`.
- Scale: the ship is a real fighter's size, 13.2 m across, and the world is built to it. The ship never overlaps rock.
- Damage lands on the part that was hit, and a picture on the HUD says what broke and why. A head-on crash, or flying into the boss, loses the ship and restarts the level. Narrow gates: on edge, over or round all pass; wings level into a gate narrower than the span loses the ship (flagged to him as harsh).
- Enemies come down the canyon at you in flights and attack with real manoeuvres.
- The skull fires from its eye bar and its mouth, in a fixed order over three phases.
- Rock can be shot apart, and its pieces fall in the local gravity.
- Power-ups are visible add-ons on the ship and new weapons; per-wing weapons stay. The HUD, pick-up and upgrade mock-ups of 29 Dec are the direction.
- Music: four sketches approved as the Moon's sections (open ground, canyon, heavy fight, boss), with layers that rise with danger. Every later world gets its own set.
- Worlds: real places with invented activity, "astronomically relevant". Earth at different times (prehistoric, today, the year 3000 as our own neon city, after a collapse). Later: orbital wreckage, a black hole.
- Rendering: the command centre's rule 10; our list against the engine is `reference/render-checklist.md`.

## Where it stands (29 Dec, 20:40)

- Round 2 is on the private page (20:05). James was told at 20:15 and has not answered yet. A low chase view (34 m behind, 7 m above), steady with a resting thumb; the ground is shown by dust, a ring, a height bar, PULL UP and a soft cushion.
- The canyon: floor about 105 m (8 wingspans), walls about 75 m (nearly 6). Rock is house-sized blocks as 3D meshes, and two gates; what is drawn is what is hit, within about 1 m.
- Enemies: the scout in 3D, two flights of three, both late in the level.
- Rendering to the standard and safe on Apple chips: about 4 ms a frame on an Apple M2 at phone size (a guess of 10 ms on a phone).
- Sound: music as looping stems, and placeholder effects (hurt, warning, lock). Nobody has heard any of it in the game.
- A flight recorder is in the page, switched off (the page does not declare `db`).
- Tests, all passing at `f667409`: `feel_test`, `chase_test` (26), `rock_test` (9), `enemy_test` (14), `nan_test` (15), `recorder_test` (16), the old view's `touch_test` (6), and the `#gpucheck` run on an Apple M2.
- Tested by nobody yet: round 2 on the real page inside the Claude app, and iPhone Safari.

## Queue (in order; "James" marks what needs him)

1. Running: the camera turns into bends, closes in before it rises, and a rear view shows what is behind (branch `peregrine-cam`).
2. Running: enemies from the first seconds, the `patchBox` stutter, aim help (branch `peregrine-level`).
3. The closer look (camera nearer, flight lower, canyon taller and closer, Sun higher): James, board sent 20:40. On his yes: build it, open the floor to about 6 wingspans where the fights are, re-clear the enemies' paths and the gates, scale the camera's sidestep to its distance, retune the ground ring for a cruise at about 5 m.
4. The post-processing as a module in `toolkit/` (the coordinator asked; Lemming run waits on it), then a note on the board.
5. Source links for `reference/spacecraft-and-moon.md` and for the place claims in `render-checklist.md` (rule 2; web reading, so the game chat does it).
6. Flight recorder on: James (one sign-in), then declare `db`.
7. Rock polish: ledges as massive beds, no black patches where the Sun grazes, sharper faces.
8. The other enemy kinds and the skull in 3D; power-ups, weapon choice, damage that disables parts, the missile and the carrier; the rest of the HUD; real sound effects.
9. Take out the old raised view and the SKULL shortcut.
10. Preview 1 on the live site: James.

## Waiting on James

- The closer look: yes or no (board of 20:40).
- His look at round 2.
- Optional: one sign-in to Claude in the desktop app's browser on his Mac, so the game chat can fly the real page and switch on the recorder.
- Should wings level into a narrow gate lose the ship, or only wreck both wings?
- The name: Peregrine is the working title; Starskull was suggested for the game, Peregrine for the ship.
- Which world follows the Moon, and a yes on the world names offered on 29 Dec.
- His pick from the ideas offered on 29 Dec at 10:47 (each world's gravity and air changing play, leader and wingman, a dodge roll, terrain as a weapon, a different skull per world).
- Beside the live shooter on the site, or in its place; and what preview 1 holds (command centre, section 7).
