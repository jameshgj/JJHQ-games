# Peregrine: the one-page brief

Read straight after `../COMMAND-CENTRE.md`, every time. Detail and history: `STATUS.md`. Keep this to one page, and update it in the same commit as any decision.

Last updated: 2026-12-31, 23:00.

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
- Write to memory at least every 4 hours while work runs, and at every hand-over (James, 30 Dec, 09:16): these notes, and his account memory (`/preferences.md` for his rules, `/areas/jjhq-games.md` for his decisions and one status line for the game, replaced each time). Memory last written: 31 Dec, 12:20.
- Which model does what: James's rule of 30 Dec ("HOW MODELS SHOULD WORK"), his words and this game's table in `MODEL-PLAN.md`. Sonnet builds, Opus checks, Haiku writes notes, the main chat stays as he set it; an estimate and his yes before a big job; helpers side by side when their jobs are independent, final tests alone on an unloaded machine (his update of 16:51); re-plan past about 300,000 tokens. He has since said to stop asking him for a build's token cost (his account memory, from the Critter Escape chat, 30 Dec): the estimate is still written down and is the budget to re-plan against, and he is not asked for a yes to it.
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
- 30 Dec, 19:37: the top-down version uses view T1 of mock-up 18 (looking down 35 degrees). The ship flies at one height; the thumb moves the ship itself, 1 px for 1 px; the guns fire by themselves. The plain page starts this version and `#chase` starts the parked chase game. Spec: `game/TOPDOWN.md`.
- 31 Dec, 09:30, on the first real stills of that view and flight: "Looks perfect".
- 31 Dec, 09:30: his sheet HOW TO RUN BIG JOBS applies to this chat (word for word in `COMMAND-CENTRE.md`, version 16; the studio's way of doing it is in `WORKERS.md`). This chat is the lead for Peregrine. Heavy or independent jobs run in their own chats, started by this chat as one-time scheduled tasks named "Peregrine: <job>", each on a branch `work/peregrine-<job>` with a note `handoff/peregrine-<job>.md`; their briefs are kept in `briefs/`. Small jobs stay as helpers here. Only this chat merges Peregrine work into `studio` and updates his page. Everything that matters is pushed the same day. `TOOLS.md` and `setup.sh` in this folder list the tools and make a new machine ready. His MacBook is used only for what truly needs it (a real graphics chip), checked awake first, with nothing left running; a copy of the project is kept there in `~/claude-tools`.
- 31 Dec, 09:56: his sheet FEWER APPROVAL CLICKS (word for word in `MODEL-PLAN.md`). One standing hourly task, "Peregrine: queue", starts a new chat each hour that takes the first ready job from `QUEUE.md` on the branch `peregrine-queue`, does only that job and hands it back on its own branch. New jobs go into the queue, with a complete brief in `briefs/`; no more chats are scheduled one by one. The lead writes CLOSED on the queue's first line when the work is finished. The task never publishes, deletes, spends or messages; the lead checks its work and asks James before any of those.

## Where it stands

- **On the private page since 31 Dec, 22:55 (version `1798786338-0cf8`): the top-down level with the skull.** START starts it: about 55 s of battles down the canyon in the T1 view (70 craft in six moves, a heavy with two passes, green bolts, shield then hull, a chain, four capsules), the call GLASS SKULL INBOUND, the camera tip, a cut through white, the skull fight (strength 1500, about a minute), the end card. Spec `game/TOPDOWN.md`. Tested before he was told, by chats that did not build it (an Opus code check, two testers' messy and random-play suites, the skull's own test, a Safari-engine pass) and on the Mac's real chip; who ran what, and what failed on the way: STATUS, 31 Dec, 22:55. Waiting for his review on his phone. The lines below describe the chase-view game, parked at round 5 and still in the files behind `#chase`.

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

1. 30 Dec, 19:01: James branched the work. The chase-view game is parked at round 5, to come back to ("too much effort for now"). First comes a more traditional approach: seen from above, no flying up and down, the battles first. He asked for a mock-up of that. Shown at 19:25: `mocks/18-top-down-real-renders.jpg` (the same game seen from above, ship and scouts held at one height, three cameras: T1 looks down 35 degrees, T2 55, T3 75; staged stills from a scratch copy, nothing built) and `mocks/19-skull-fight-raised-view.jpg` (the skull fight in the 28 Dec raised view, as it still runs behind `#dev`). The chat's pick: T2, with the camera dropping to the 28 Dec view for the skull, whose art faces the player. James picked T1 at 19:37. The view, the flight and the first battle level are built (branch `peregrine-td`, commit 1d9b303 of 31 Dec, 12:00: its own test and every chase guard pass; first stills of each went to James, who called the flight's "Looks perfect"). James, 31 Dec, 13:36: "do the best you can and interrupt me less. Make sure you're working at full capacity, running as much as you can through the backlog of changes and checking everything's good, because I don't want to have to check in until I do a proper review, and I certainly don't want to check half-baked stuff." So: no more early looks and no questions; the next thing he is sent is the finished level on his private page, with the skull at the end, checked by chats that did not build it. State at 15:45: polish round 1 is built (branch `peregrine-td`, commit bd56d63: one see-through banner at the very top, the overtaking scout flips close by and then charges, flights spaced, a change of the picture's size always seen, the level retuned, a lasting thumb for the real-chip checks); its own test passes and the chase guards are running. In separate chats through the hourly queue: `chase-regression`, `full-check` (an Opus code check and a careless thumb), `skull` (the skull at the end of the level by a hand-over to the old plane game, brief `briefs/skull.md`; a trial join with bd56d63 goes through without a clash) and, from 15:59, `webkit-pass` (the level in Playwright's WebKit, the Safari engine, and a reading of the code for what an iPhone lacks, brief `briefs/webkit-pass.md`); in its own chat the flight's messy tests (one page fault found: the ship's side 3% inside the picture for two frames after a fast drag, where TF3 says 4%). Then: fix round 2, the skull joined (by copying files, taking no worker's commits), final tests run alone, the Mac's real chip, his private page. Spec: `game/TOPDOWN.md`; why: `reference/top-down-shooter-study.md`; table and estimates: `MODEL-PLAN.md`. He hears next when the tested page is up.
2. Parked with the chase game, each to be picked up on his word: his answers on mock-ups 14 to 17 (missiles and canisters, danger and punch, the level in six beats, colour); the clean-up of the play area (branch `peregrine-r6` on the remote, commit 219889f, built by a Sonnet helper, stopped at his change of direction; checked by nobody, and run only against its own HUD test); wiring in `game/sfx.js`; the programme table in `MODEL-PLAN.md`.
3. Older, still waiting: the rock's third pass; Peregrine on `toolkit/post/post.js`; the flight recorder (James: one sign-in); preview 1 (James).

Noted for James, not built: a small picture of the locked scout in the HUD (a target camera); a SPEED choice (125 or 145 m/s).

## Waiting on James

- His review of the top-down level on his phone (on his page since 31 Dec, 22:55). Told at delivery, his to change: the skull fight's length (about a minute at strength 1500), the heavy's two passes, sound with the ring switch on silent.
- Parked with the chase game: his answers on mock-ups 14 to 17.
- Optional: one sign-in to Claude in the desktop app's browser on his Mac, so the game chat can fly the real page and switch on the recorder.
- The name (Peregrine is the working title; Starskull suggested for the game).
- Which world follows the Moon; a yes on the world names offered on 29 Dec.
- Beside the live shooter or in its place; what preview 1 holds.
