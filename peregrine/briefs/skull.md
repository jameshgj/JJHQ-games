# Peregrine: the skull at the end of the level (brief for a queue job)

Written by the Peregrine lead chat on 31 Dec 2026. You are a worker chat: read `WORKERS.md` at the top of the repository first and follow it. Where this brief differs from it, this brief wins. Nothing in this job needs James: every choice is made below, and where something is still open you decide and write down why.

## What this is

Peregrine is a phone shooter with two games in one set of files (`peregrine/game/`):

- The new top-down version (`G.top`; the plain page; rules in `peregrine/game/TOPDOWN.md`): the Moon canyon seen from above, the thumb drags the ship, the guns fire by themselves, flights of enemy craft come down the picture. Its first level is built and ends at 63 s with an end card.
- An older game from 28 Dec, the "plane game" (`G.fly===false`, started by `start('raised')`): its own small flat world with a horizon and the Earth in the sky, sprite ships, and at its end a boss, the glass skull, which fights in three phases (its eye bar marks lanes before it burns them; its jaw opens before it fires). On the page with `#dev` in the address there is a button "OLD VIEW: SKULL" (`#toBoss`) that jumps straight into that fight. It works today and looks good.

Your job: the top-down level ends with that skull fight, as one flight from START to the end card. James was shown this in a mock-up (`peregrine/mocks/19-skull-fight-raised-view.jpg`) and it is what the spec means by TB12 item 8.

## What differs from WORKERS.md

- Your branch is `work/peregrine-skull`, cut from the head of the builder's branch when you start (write the commit id in your note):
  `git fetch origin peregrine-td && git checkout -b work/peregrine-skull origin/peregrine-td`
- Setting up: `bash toolkit/setup.sh --no-blender --no-assets` on the branch `studio` (or `bash peregrine/setup.sh`). It ends READY or NOT READY.
- Another builder is changing `peregrine/game/game.js` at the same time, in the lead chat. That file has one long line per function, so two people changing the same function cannot be joined by git. To keep the join clean:
  - Put your new code in new functions whose names start with `skull` (in `game.js`, since the game is one closure), and make the smallest possible edits to existing functions.
  - Do not edit these, which the other builder is changing: the function that draws banners and HUD notices, the enemy moves (the overtake and flip above all), the level script's list of flights, and the handler for a change of the picture's size. If you truly need a change in one of them, write exactly what in your note under "For the lead" and leave the function alone.
  - In your note list every existing function you changed, with one line on what changed in it.
- You write: `peregrine/game/game.js` and, only if needed, `peregrine/game/index.html`; your own test `peregrine/tests/top_skull_test.mjs`; your note `handoff/peregrine-skull.md`; small text logs and stills under `handoff/peregrine-skull/` (stills as JPG, at most 300 KB each, at most 12). You do not change `peregrine/tests/top_test.mjs` or any other existing test.

## What to build

1. When. After the breather (TB12 item 7), at about 55 s of the level, the skull comes instead of the level running out to 63 s. Two seconds before, a banner says GLASS SKULL INBOUND with the game's warning sound (the old game has this line and sound).
2. The change of scene. The two games have different worlds, so there is a cut. Make it read as flying out of the canyon into the open plain: over the last 1.5 s the top-down camera tips from looking down 35 degrees toward the old game's view, the picture goes to white over 0.4 s, and comes back from white in the old game's skull fight. No enemy, bolt, mark or capsule of the canyon crosses the cut: the flight is clear of them before it starts (hold the last flights back if needed), and anything left is removed.
3. What is carried over. Score, hull points, shield cells, the power level, and the tally the end card shows (craft downed, hits taken, best chain). A hit in the skull fight counts in the same tally. Nothing else of the old game's own start state shows (no second title, no old help text, no old level).
4. The fight itself. The 28 Dec skull fight as it is built: do not redesign it. Two changes only: the thumb drags the ship 1 px for 1 px (the old game multiplies finger travel by 1.12, or 1.3 with a capsule: here it is 1), and the top-down version's instruments stay on the picture (hull, power, shield, score, pause) with the old game's skull bar at the top.
5. The end. When the skull breaks: the top-down end card, with one more line saying the skull is broken. When the ship is lost in the fight: the top-down lost panel with the same counts. FLY AGAIN from either starts the level again from its beginning, in the top-down view.
6. Everything a thumb can do still behaves (TF6 and TF7 of the spec): pause and resume in the banner, in the cut and in each phase; a restart from each of those; a second finger; a touch the phone loses; the picture resized or turned; the page hidden and shown. After any of them nothing is left over, and nothing jumps.
7. Jumping there for tests. `index.html#at=53` then START already starts the level at that second: it must lead into the skull. Add to what `__flyTop` gives back: `skull: {reached, broken, t}`.
8. How hard. Measure with the three scripted thumbs of `peregrine/tests/top_table.mjs` over six seeds (extend your own copy of the measure in your test, not that file). Change only the skull's hull points, so that a casual thumb reaches the skull in at least 5 flights of 6 and breaks it in 3 to 5 of them, and a skilled thumb breaks it in at least 5 of 6. Give the numbers you end with.

The parked chase game (`#chase`) must not change in anything it does, and the old game on its own (`#raised`, `#dev`) must still work as today.

## Checks you must run

1. `node --check` on each changed .js file.
2. Your test, `peregrine/tests/top_skull_test.mjs`, with real touch events at 393x852 and at 375x667: the cut happens and the fight starts; each carried value is the same on both sides of the cut; 1 px for 1 px in the fight; pause in the banner, in the white and in each phase (nothing moves while paused, nothing jumps after); five restarts from each of those (back at the level's start in the top-down view, with no skull, beam, bolt, banner or timer left over, and the frame time not growing); the ship lost in the fight, then FLY AGAIN; the skull broken, the end card with its extra line, then FLY AGAIN; a size change and a lost touch in the fight; no page error anywhere. One PASS or FAIL line per check, exit 1 on any FAIL.
3. Everything that passed before still passes: `peregrine/tests/top_test.mjs`, and the chase game's guards as `peregrine/tests/README.md` lists them (level, enemy, aim, guns, rock_same, rock, nan, recorder, deep_fly, feel, chase, sizes, and `toolkit/touch_test.mjs`).
4. Stills at 390x844, device scale 2, saved as JPG: the banner, the tip of the camera, the white, the first second of the fight, each of the three phases, the break, the end card, the lost panel. And one clip sheet of the cut: 24 frames 0.1 s apart, 6 by 4, no wider than 2400 px. Look at them before you report: anything a player would call broken or strange is mended first.
5. Someone who did not build it checks it: when the building is done, an Opus helper (medium effort, reads only) reads your whole diff and looks for state that leaks between the two games, anything left over after a restart at any moment, a way to reach the old game's own screens by accident, and any change to what the chase game does. Mend what it finds that is certain, and list the rest.

## How to run the work

- You lead: one Sonnet helper at high effort builds (give it this brief whole); the Opus helper checks at the end; you look at the stills, the clip sheet and the numbers yourself before you write READY. Keep your own steps few.
- The machine has two cores and no graphics chip: Chrome draws in software and is slow. One browser run at a time. A run that hangs is stopped with `kill -9` (plain `pkill` does not stop it), then `pkill -9 -f puppeteer_dev_chrome_profile`. Long runs go in the background with their output in a log file, and are looked at when they should be done, not watched in a loop of short waits.
- Never name a test global after a page global (`window.__rec` is the page's flight recorder).
- Push your branch after each working step.
- Expect about 300,000 helper tokens. If the job passes 450,000, stop, write what is done, push, and end.

## The note: `handoff/peregrine-skull.md`

In the form WORKERS.md gives. Under "Done": what a player now sees from 53 s to the end card, in a few plain lines. Under "Checked": each check with its result, the thumbs' numbers, and the Opus helper's findings with what was done about each. Under "For the lead": the commit your branch was cut from; every existing function you changed and how; anything you need changed in a function you left alone; the stills and the clip sheet by path. Under "Not checked": no graphics chip, no real phone, no sound by ear. READY means the level runs from START through the skull to the end card and every check above ran.
