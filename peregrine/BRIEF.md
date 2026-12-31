# Peregrine: the one-page brief

Read straight after `../COMMAND-CENTRE.md`, every time. Detail and history: `STATUS.md`. Keep this to one page, and update it in the same commit as any decision.

Last updated: 2026-12-30, 01:55.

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
- Write to memory at least every 4 hours while work runs, and at every hand-over (James, 30 Dec, 09:16): these notes, and his account memory (`/preferences.md` for his rules, `/areas/jjhq-games.md` for his decisions and one status line for the game, replaced each time). Memory last written: 30 Dec, 13:25.
- Which model does what: James's rule of 30 Dec ("HOW MODELS SHOULD WORK"), his words and this game's table in `MODEL-PLAN.md`. Sonnet builds, Opus checks, Haiku writes notes, the main chat stays as he set it; an estimate and his yes before a big job; helpers side by side when their jobs are independent, final tests alone on an unloaded machine (his update of 16:51); re-plan past about 300,000 tokens.
- No message to James unless there is an action for him (James, 30 Dec, 13:40: "Ok don't update so much if no action"; 15:05, after two more one-liners: "Don't message me unless there's an action"). Every turn of the chat ends in a line that lands on his phone, and an empty last line is not accepted, so: the turn stays open (short waits, then a look at the helpers' files) until there is a result for him to act on; a wake-up is kept only as a net against a silent stop and is turned off before the hand-over.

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

- Round 4 with the touch fixes is on the private page (30 Dec, 09:31, version `1798651870-0367`). James flew it at 10:00: "Very hard to play and aim naturally and gameplay is way too slow and aircraft got way too big." Round 5 answers that.
- Close chase view (24 m behind, 10 m above, looking down 11 degrees): the ship fills most of the width, stays whole on the screen, and the camera swings behind it in bends. Cruise at 5 m; steering about twice as fast as in round 3; ground shown by dust, a ring, a height bar and PULL UP; a mirror shows scouts behind.
- The deep canyon: walls about 155 m, wide stretches about 82 m, squeezes about 53 m (4 wingspans), every reachable rock solid; 5,480 m, 77 s. `#canyon=today` flies round 3's.
- Enemies: the 3D scout in five encounters. Green brackets lock the guns on a scout inside an oval ahead; GUNS switch on the pause screen, ALWAYS (the default) or ON LOCK. Shield cells come back after six seconds without a hit.
- Touches follow a written spec, `game/TOUCH.md`: the finger down longest steers, two or more roll, any finger arms the guns, also through pause and restarts; on its side the ship rises to keep its wing off the ground; every button needs a tap that starts and ends on it.
- Measured: a casual thumb brings down 10 of 12 scouts, a skilled one 11, one that never aims 7 or 8; 18 of 18 thumb flights finish. 3.6 to 5.2 ms a frame on an Apple M2 at phone size.
- Known faults: the casual thumb is hit 4 to 5 times a flight; about 15 s with scouts only behind; the rock is clean and flat beside his picture and smooth past the level's end; field notes come up over the fight; the ship slides low in a fast dive.
- Sound: music stems and placeholder effects; nobody has heard them in the game. Flight recorder in the page, switched off. Peregrine still draws with its own copy of the post-processing (`toolkit/post/`).
- Tests: the twelve flight tests, and the messy-player tests (`tests/messy_test.mjs` against the spec, `tests/messy_fuzz.mjs` for random play). Both kinds also run on James's Mac, on the real chip, in a fifth of the time (how: `tests/README.md`). Who checked what for round 4: STATUS.
- Tested by nobody: the real page inside the Claude app, iPhone Safari, a real thumb, sound.

## Queue ("James" marks what needs him)

1. Running: round 5, from the study of other flight shooters (`reference/flight-shooter-study.md`), after James flew round 4 on 30 Dec at 10:00 and found it hard to aim, too slow and the ship too big. Ship about 28% of the width and low on the screen; the thumb moves an aim mark and the ship follows; two aim marks, lock and bent shots; formations ahead that stay in reach, about four times the targets; a wider, faster picture. Two builder jobs: framing, speed and aim; then formations and tests.
2. The game chat's own checks (flight tests, the messy tests and the scan on the Mac, phone-sized pictures, a clip looked at), the page, and James told once.
3. Then, as before: the rock's third pass; power-ups after a mock-up (lock-on missiles first); Peregrine on `toolkit/post/post.js`; the flight recorder (James: one sign-in); the skull in 3D and other enemy kinds; real sound effects; remove the old raised view; preview 1 (James).

## Waiting on James

- Which way the guns should fire, ALWAYS or ON LOCK: round 4 lets him try both.
- Optional: one sign-in to Claude in the desktop app's browser on his Mac, so the game chat can fly the real page and switch on the recorder.
- Wings level into a narrow gate: lose the ship, or only wreck both wings?
- The name (Peregrine is the working title; Starskull suggested for the game).
- Which world follows the Moon; a yes on the world names offered on 29 Dec.
- His pick from the play ideas of 29 Dec, 10:47 (STATUS).
- Beside the live shooter or in its place; what preview 1 holds.
