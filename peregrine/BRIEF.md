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
- Test before hand-over (command centre rule 11): thumb test, every test script, phone screen sizes, the Apple M2 run with pictures looked at; say plainly what could not be tested.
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

- Round 2 is on the private page (29 Dec, 20:05), which James tests as the "current production" demo. The main button starts a low chase view (camera B: 34 m behind, 7 m above): a 13.2 m ship flown with height and roll down a canyon built to its size (floor about 105 m, walls about 75 m), steady with a resting thumb, with rock damaging the part it touches and a damage picture on the HUD.
- The ground is shown: engine dust when low, a ring under the ship, a height bar, PULL UP, a soft cushion.
- Rock: house-sized angular blocks as 3D meshes, V-shaped walls with rubble and ledges, two gates that are one giant block split in two. What is drawn is what is hit, within about 1 m.
- Enemies: the scout as a 3D mesh. Two flights of three, both after the second gate: head-on pass, Immelmann behind, gun runs a hard break beats, overshoot and weave; then a split-S from above the rim. The first 37 s have no enemies.
- Rendering to the studio standard, safe on Apple chips, about 4 ms a frame on an Apple M2 at phone size (a guess of 10 ms on a phone), one pacer, context loss handled.
- Music hooked in as looping stems; checked by measurement only, nobody has heard it in the game.
- A flight recorder is in the page but switched off (the page does not declare `db` yet).
- The old raised view is behind a small button and keeps its own small canyon.
- Tests, all passing: `feel_test`, `chase_test` (26), `rock_test` (9), `enemy_test` (14), `nan_test` (15), `recorder_test` (16), the old view's `touch_test` (6), and the `#gpucheck` run on James's Apple M2 (numbers, frame times, pictures).
- Not tested by anyone but James: the real page inside the Claude app, iPhone Safari.

## Queue (next jobs in order; "James" marks what needs him)

1. Running: the camera turns into bends, closes in instead of rising over rock, and a rear view shows the Immelmann (engine yaw, `flyCam`). Per-craft glow colour, hidden mesh parts.
2. Running: enemies from the first seconds with the flights spaced out, the `patchBox` stutter, aim help against weaving scouts; and a mock-up board of a canyon that fills the view (taller, closer walls). Building that canyon: James, after the board.
3. Running: a cheap helper audits this brief and our command-centre lines against the repository.
4. Switch on the flight recorder: James (one sign-in to Claude in the desktop app's browser on his Mac, so the game chat can open the real page), then declare `db`.
5. Rock polish: ledges as massive beds, no black patches where the Sun grazes, sharper faces, more blocks along the sides.
6. The other enemy kinds and the skull as 3D with real manoeuvres; power-ups and the rest of the HUD; sound for damage, dust, warnings and enemy calls.
7. The post-processing lifted into `toolkit/` for the other games (board, 29 Dec).
8. Preview 1 to the live site: James (his go-ahead for the release, and what it holds).

## Waiting on James

- His look at round 2, and camera B or C.
- A yes or no on a taller, closer canyon, once he has the board.
- One sign-in to Claude in the desktop app's browser on his Mac (optional, it lets the game chat fly the real page itself and switch on the recorder).
- Whether wings level into a gate should lose the ship (as built) or only wreck both wings.
- The name. Working title Peregrine; Starskull was suggested for the game, with Peregrine as the ship.
- Which world follows the Moon, and a yes on the world names offered on 29 Dec.
- Whether Peregrine sits beside the live shooter on the site or takes its place.
- A yes on what Peregrine's first preview holds (command centre, section 7).
