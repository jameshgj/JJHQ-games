# Peregrine: the one-page brief

Read straight after `../COMMAND-CENTRE.md`, every time. Detail and history: `STATUS.md`. Keep this to one page, and update it in the same commit as any decision.

Last updated: 2026-12-29, 23:55.

## What it is

An original shooter for James's family games site, on a phone held upright. You fly a neon-blue craft low and fast through real places in our solar system, seen from close behind. Level one is the Moon: Mare Smythii, a canyon modelled on Hadley Rille, a giant glass skull as the boss. Places and physics are real, the activity is invented, and field notes teach true facts. Craft are "beyond real life": glowing art like James's own mock-ups, over worlds that look photographed. Working title Peregrine. The top-down shooter on the site (`silpheed/` on `main`) is studied for how it plays, never copied; nothing comes from the 1986 game behind it or from any film.

## What James is after

"Grand Theft Auto style ... really bring me into the action", "I want to feel like I'm in that world". After round 1: "still feels way too top down". After round 3 (29 Dec, 23:26): "Good, better ... heading in the right direction", but "pretty hard to target ... needs a lot of refinement" (scouts too small and quick, the ship too slow to line up, shots not landing: "all of the above"), and "could we improve the controls further and should we keep auto fire?" The target is the picture he picked on 29 Dec (`mocks/10-closer-look.jpg`, left): a camera about 21 m behind a ship that fills the screen's width, a few metres off the ground, walls towering close on both sides.

## His rules (on top of the command centre's)

1. One level first, to settle look, feel and controls.
2. Later levels are hard through level design and scarce tools, never pixel-perfect taps.
3. Everything moves for real: real attack manoeuvres, craft and boss in 3D so a flip shows the underside, a boss that behaves "as if it's a real being". A move he asks about is shown as a clip of the real thing with its steps written on it.
4. Judge every render next to a real photo, or the mock-up he picked, and say what differs.
5. Big extras (co-op, a level editor) wait for version 2.
6. The game chat tests, not James: a human-like thumb, every test script, phone screen sizes, and a real Apple chip with pictures looked at. Say plainly what was not tested.
7. The private page is the "current production" demo. He is told once per round, when it is merged, tested and on that page.

## Decided

- Close chase view. The old raised view and its SKULL shortcut go before anything reaches `main`.
- The ship is 13.2 m across and the world is built to it. It never overlaps rock.
- Damage lands on the part that was hit; a HUD picture says what broke and why. A head-on crash, or flying into the boss, loses the ship. Narrow gates: on edge, over or round pass; wings level loses the ship (flagged to him as harsh).
- Enemies come down the canyon at you in flights, with real manoeuvres.
- The canyon's narrowness and steep walls are invented (Hadley Rille, which lends the rock, is wide and gentle): nothing in the game may call its shape real.
- The skull fires from its eye bar and mouth, in a fixed order over three phases.
- Rock can be shot apart; pieces fall in the local gravity.
- Power-ups are visible add-ons and new weapons; per-wing weapons stay. The HUD and pick-up mock-ups of 29 Dec are the direction.
- Music: four approved sketches are the Moon's sections, with layers that rise with danger. Each later world gets its own set.
- Worlds: real places, "astronomically relevant". Earth at different times (prehistoric, today, year 3000, after a collapse); later orbital wreckage and a black hole.
- Rendering: command centre rule 10; `reference/render-checklist.md`.

## Where it stands

- Round 3 is on the private page (29 Dec, 22:43). James flew it at 23:26: better, but hard to target.
- Low chase view (34 m behind, 7 m above) that turns into bends and closes in before it rises; steady with a resting thumb; ground shown by dust, a ring, a height bar and PULL UP; a mirror at the top shows scouts behind.
- Canyon floor about 105 m (8 wingspans), walls about 75 m; the level is 5,480 m, 77 s. Rock as 3D meshes, two gates; what is drawn is what is hit.
- Enemies: the 3D scout in five encounters from 2.8 s on, one flight at a time; light aim help; shield cells come back after six seconds without a hit.
- 3.6 to 5.3 ms a frame on an Apple M2 at phone size (a guess of 9 to 13 on a phone); safe on Apple chips.
- Sound: music stems and placeholder effects; nobody has heard them in the game.
- Flight recorder in the page, switched off.
- The shared post-processing is in `toolkit/post/`; Peregrine still draws with its own copy.
- Tests passing at `3d159c6`: `feel_test`, `chase_test`, `rock_test`, `enemy_test`, `nan_test`, `recorder_test`, `aim_test`, `level_test` (three thumb flights, all finish), `touch_test`; on an Apple M2 ten moments clean, and six pictures of the true page at phone size (`tests/phone_frame.html`).
- Tested by nobody: the real page inside the Claude app, iPhone Safari.

## Queue ("James" marks what needs him)

1. Running: targeting (branch `peregrine-aim`): a wide aiming zone with a lock that is seen, scouts seen sooner and in front for longer, hits that are felt, and a GUNS switch on the pause screen (ALWAYS or ON LOCK) for him to try. Target: a casual thumb brings down 8 of 12 scouts.
2. Running: the closer look, camera half (branch `peregrine-closer`): camera nearer and lower, flying low as the normal case, the whole ship on the screen by construction; and steering that answers the thumb about twice as fast. Taken as approved (STATUS, 23:26); he was told one word stops it.
3. Rock polish (branch `peregrine-rock2`): handed back and looked at; merged when the game chat's own tests pass. Its big wall pieces are not solid yet, which breaks his rule: mended in 4.
4. Running: the deep canyon, terrain half (branch `peregrine-deep`, behind `#canyon=deep`): walls about 150 m, floor about 80 m in wide stretches and 50 m in squeezes, every reachable piece solid, a Sun that lays a wall's shadow on the floor, and a map of where enemy paths meet the new rock.
5. Next: join the three (deep canyon as the default, enemies fitted to its wide stretches and cleared, camera tuned to its walls), then round 4 to the page when checked (tests, thumbs, four sizes, the M2 as a phone-sized page).
6. Power-ups in the chase view, after the agreed mock-ups; lock-on missiles offered as the first.
7. Peregrine loads `toolkit/post/post.js` in place of its own copy.
8. Flight recorder on: James (one sign-in), then declare `db`.
9. The skull in 3D in the chase view and the other enemy kinds; weapon choice, damage that disables parts, missile and carrier; the rest of the HUD; real sound effects.
10. Remove the old raised view and the SKULL shortcut (once the skull flies in the chase view).
11. Preview 1 on the live site: James.

## Waiting on James

- Which way the guns should fire, once round 4 lets him try both: ALWAYS or ON LOCK.
- Optional: one sign-in to Claude in the desktop app's browser on his Mac, so the game chat can fly the real page and switch on the recorder.
- Wings level into a narrow gate: lose the ship, or only wreck both wings?
- The name (Peregrine is the working title; Starskull suggested for the game).
- Which world follows the Moon; a yes on the world names offered on 29 Dec.
- His pick from the play ideas of 29 Dec, 10:47 (STATUS).
- Beside the live shooter or in its place; what preview 1 holds.
