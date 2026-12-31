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
- Write to memory at least every 4 hours while work runs, and at every hand-over (James, 30 Dec, 09:16): these notes, and his account memory (`/preferences.md` for his rules, `/areas/jjhq-games.md` for his decisions and one status line for the game, replaced each time). Memory last written: 30 Dec, 18:05.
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
- 30 Dec, after flying round 5: "Looking good". The VIEW and GUNS switches both stay as options on the pause screen ("Why not leave them as options?"); defaults LEVEL and ALWAYS.

## Where it stands

- Round 5 is on the private page (30 Dec, 17:21, version `1798680080-f48c`), tested, and James has been told. He flew it at 18:06: "Looking good"; both switches stay as options; the notices for hits and the rear camera "obscure the gameplay". It answers his verdict on round 4 from the study in `reference/flight-shooter-study.md`. Nothing runs until he answers: his rule asks for an estimate and his yes before a big job.
- Two views, chosen on the pause panel: LEVEL (default: the ship a third as wide as in round 4, low on the picture, the horizon half way up) and HIGH (the ship seen more from above). 125 m/s, 7,800 m, 63 s. `#view=R4` is round 4's camera.
- The thumb moves an aim ring, 1 px for 1 px, and the ship follows it; the ring turns green on a scout and the guns lock. GUNS switch: ALWAYS (default) or ON LOCK.
- Scouts come from behind in 14 flights of 3 or 4 and hold formation 68 to 146 m ahead; two announced head-on pairs; about 53 scouts. Their bolts are slow, seen and heard.
- The deep canyon of round 4 (walls about 155 m, squeezes about 53 m), now longer; every reachable rock solid; narrow gaps are flown on edge with a second finger.
- Measured: a casual thumb brings down 42 to 49 scouts and is hit 0 to 3 times; 36 of 36 thumb flights finish. A frame costs what round 4's cost on an Apple M2 (about 3 to 4 ms at phone size).
- Known: the feeling of speed is 1.6 times round 4's (2.5 was the aim; 145 m/s is flyable, behind `#speed=145`); the rock is clean and flat beside his picture; sound is music stems and placeholder effects nobody has heard in the game; the flight recorder is in the page, switched off.
- Tests: the flight guards, the messy-player suite against `game/TOUCH.md` (now with the aim mark and the VIEW switch), random play, and `tests/sizes_test.mjs`; the last three also on James's Mac on the real chip (`tests/README.md`). Who checked what for round 5: STATUS.
- Tested by nobody: the page inside the Claude app, iPhone Safari, a real thumb, sound.

## Queue ("James" marks what needs him)

1. Running since 30 Dec, 18:15, on James's yes ("Get this polished"): clear the play area. The mirror a quarter of the width in a top corner; a small number at a kill and chain bonuses beside the score; banners in one band below the top row; rule A5 in `game/TOUCH.md`. A Sonnet builder (branch peregrine-r6, output in the cloud machine's `work/out/r6/`), then an Opus check, the game chat's look at four sizes, the suite on the Mac, the page. Asked of James at 18:15, with an estimate of 500,000 helper tokens and two to three hours: danger and punch next (STATUS, 18:08)?
2. Small, on his yes with the next job: the tester's F2 and P7 limits looked at by a second pair of eyes; a guard for the old canyon or its removal.
3. The programme James asked for on 30 Dec, 18:22 ("All please, now general game looks ok we need to make it enjoyable"), stage by stage with who builds and checks: `MODEL-PLAN.md`. A: danger, punch, sound effects. B: lock-on missiles and power-ups, after a mock-up board. C: two more enemy kinds, things to thread, the skull in 3D, after a beat sheet and mock-ups. D: colour, after three looks. Its total (about 4 million helper tokens, two to three days) was put to him at 18:30 for his yes.
4. Still waiting behind that: the rock's third pass; Peregrine on `toolkit/post/post.js`; the flight recorder (James: one sign-in); remove the old raised view; preview 1 (James).

Noted for James, not built: a small picture of the locked scout in the HUD (a target camera), so its rolls are seen close up; a SPEED choice (125 or 145 m/s) if 125 still feels slow.

## Waiting on James

- His yes to the whole programme's budget (about 4 million helper tokens; asked 30 Dec, 18:30). Stage A is under way on his earlier yes.
- His yes or changes to four mock-ups shown on 30 Dec ("Mock it first"): 14 missiles and canisters, 15 danger and punch, 16 the level beat by beat, 17 colour (A, B or C). Nothing of them is built until he says yes; only the clean-up of the play area is being built.
- Optional: one sign-in to Claude in the desktop app's browser on his Mac, so the game chat can fly the real page and switch on the recorder.
- Wings level into a narrow gate: lose the ship, or only wreck both wings?
- The name (Peregrine is the working title; Starskull suggested for the game).
- Which world follows the Moon; a yes on the world names offered on 29 Dec.
- His pick from the play ideas of 29 Dec, 10:47 (STATUS).
- Beside the live shooter or in its place; what preview 1 holds.
