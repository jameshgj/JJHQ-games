# Critter Escape: the one-page brief

Read this after `../COMMAND-CENTRE.md`: at the start of a session, after a long chat is condensed, and before a helper starts. Detail is in `STATUS.md`; shared lessons and tools in `../README.md`. Keep it to one page; update it in the same commit as any decision. A helper on a cheap model audits it at each milestone (last: 2026-12-29, `audits/`).

Last updated: 2026-12-29.

## What it is

An original phone crowd-puzzle for James's family games site. A band of small animals walks through a cutaway of real ground; the player taps a job, then an animal, to get enough of them home. Path-traced ground, real fur. The aim is true wildlife (real hunters, tactics, plants, habitat), with no invented fact; hunters are not in the levels yet. Released in seasons; season 1 is lemmings under the snow.

## James's rules (on top of command centre section 2)

1. Mock-ups first for anything new; fixing what he asked to be fixed needs none.
2. Difficulty is his main concern.
3. Short replies, results early. One chat; never ask him to start another. Web reading stays in the main session.
4. Never idle (command centre rule 9): before a turn ends, something is running or the next job in the queue below has been started. Ask him when his help would speed things up.
5. Test before hand-over (command centre rule 11): real taps on every level and control, phone sizes, a slowed processor, the real viewer. He is never the tester.

## Decided

- Name: Critter Escape. Look: cutaway burrow; upright, cute lemming with real fur (version C). Other casts follow suit.
- Jobs: Guard, Dig, Tunnel, Slant, Climb, Glide, Build.
- A lost animal goes in a gentle poof matching the cause: snow, dust or water mist.
- Hunters are real animals in the cute style (least weasel, style B); eyes and markings read with the whole level on a phone.
- A season is one world, levels getting harder; about twenty levels (was ten), to settle later.
- Version 1: solver-checked levels, three medals, rewind, slow-time touch controls, a field-guide card per animal, original sound, offline. Co-op and level editor are version 2.
- Focus (James, 29 Dec 18:50): the core game first, level 1 above all. The educational side is parked until he asks for it; do not lead with it.
- Release: a small preview first (First Snow and the four teaching levels), then batches. Command centre section 7 applies; each release needs his go-ahead.
- Teaching levels approved as sketches (29 Dec): Dig Down, Stand Guard (`mocks/41`), Soft Landing, Turn Back (`mocks/42`).
- Rendering standard (rule 10), here only what is drawn live: contact shadows, light by place, pool reflection, soft glow, clean sprite edges, a short fall blur only if it reads well, no haze underground. Judged by him in a phone clip. He said this top-to-bottom game cannot be hyper-real; the standard matters most for the 3D version.

## Where it stands

- Five levels with final art are on James's private preview page (`mocks/43`), each playing its own solution; not yet tried on a real phone. Engine plus one folder per level, in `game/`.
- Phone test, 29 Dec evening (`game/tests/phone_qa.mjs`): played by real taps, all five levels are won at 360 x 640, 390 x 844 and 430 x 932 with no needed tap hidden under a menu. Before the fix, level 1's build lemming sat under the hint text, and at 360 x 640 could not be reached at all. Now the level scrolls up and down inside the space between the menus and follows the action; hints let taps through and fade over a lemming (`mocks/46`). The fixed build is on the preview page. Not tested: iPhone Safari itself.
- Not done: Climb has no rule; the weasel has a model but no behaviour or four-legged run.
- Art short of level 1: Dig Down's boulders, blunt drifts, plain snow faces, grass over Soft Landing's door, flat-looking dug holes.
- Level 1: the pool build can be only 0.5 s late; two digs alone win it.
- James's first own play of level 1 (29 Dec 20:11, `playtests/`): he asked "Is this solvable?!". His first dig was a few units left of the right spot and stopped on the small ice lens; he slanted and dug on into the lower gallery, then placed a guard that stood between the band and the long drop, with no digs left. The game said nothing. Faults shown: a guard can never be released (`give()` only takes walkers); a boxed-in band is not detected (the end check only counts lemmings that are not guards); the refusal line gives no reason; the dig spot is too fussy; level 1 comes before the lessons in the preview. He then said (20:16): "The guard doesn't let me unguard him / cancel", "odd issues when selecting menu and assigning jobs", "looks badly tested? Are you properly testing real game play". So: a tap releases a guard, an armed job can be cancelled, and no build goes to him until it has passed a messy-player test. At 20:18 he added: "I don't like not rescuing all the animals normally on lemmings it requires a high percentage saved". So, decided: every level is built so that all ten can get home (level 1 had gliders for four and a pass mark of 4, so six were always left behind); the pass mark is 8 of 10 on every level for now, his to tighten; a level does not end at the pass mark, it runs until everyone is home or lost or the player taps Finish; a level is lost at once, with the reason, when the pass mark can no longer be reached; a released guard follows the band it was holding; when only guards are left the game says to tap them home.
- `reference/` has the research (`unchecked/` is unverified); `site-gameplay.md` is for how the live games play, never look or levels.
- 3D version, "Lemming run" (`../lemming-run/`): rough demo, kept. Full rendering standard, on Peregrine's post-processing once measured on a phone.

## In hand

- Stopped at 18:48 on 29 Dec by James or by the app, and not restarted (he has been told): the live-drawing pass and four more levels as sketches. Their partial work is in the workspace (`out/renderpass/view.partial.js`, `out/levels5/`, `levels/up-and-over/`).
- Running: a fix for giving a job lemming-first (the hint offers it, but a job tapped after choosing a lemming did nothing), then the rest of the phone test on that build (every control, speed, lasting, iPhone risks by reading the code). Known and left: on a 360 x 640 screen, level 1's waiting crowd sits partly under the top bar while the view follows the builder; dragging shows them.
- Done the same evening: this brief's audit; one sourced fact per level (`reference/facts-per-level.md`) and a fact-card mock-up (`mocks/44`), sent to James; the manager's reading on how the weasel really hunts (`reference/weasel-in-play.md`) and a storyboard of it in a level (`mocks/45`), sent to James.

## Queue

Start the next free job whenever a helper reports.

0-now. State at 00:45 on 30 Dec. THE PREVIEW ARTIFACT HOLDS THE NEW BUILD: version `1798620229-97d6`, = `/home/claude/work/out/preview_next4` (only `index.html` changed; sha256 starts e38cde706d94c323). James has been told. What is in it: rules (release a guard, reasons for a refusal, stuck, guards only, pass mark 8 with the level running on, kinder dig and build); five levels each with a proven all-ten solution, lessons first; the page rebuilt to `burrow/game/TAPS.md` 2.1 (start card, job stays in hand, nearest lemming that can take the job, choose a guard then tap again to release, stuck card, Finish, end cards, leave card, loading sign, demo finger by the same rules). Evidence: `tests/rules_fair.mjs` 165 of 165; `tests/fuzz_rules.mjs` 15,000 messy games clean on seed 1; every level 10 home in `tests/sim.mjs`, and a player 1 s late on every tap still gets all ten home in `tests/solve.mjs`; `tests/check_packed.mjs` 25 of 25 and the viewer check, both run by the manager; `tests/scenarios.mjs` 179 of 179 at 390x844 and 360x640; `tests/messy_taps.mjs` 150 games at 390, 75 at 360 and the manager's own 15 at 430x932 with no open failure (two flags were faults in the test, fixed, replays clean); clips in `burrow/playtests/2026-12-30-clips/`, watched by the manager. The overnight run stopped after 20 clean games: the machine was paused once the chat went quiet at 00:47. Run again from 03:00 to 04:00 with a helper that stayed with it (`/home/claude/work/out/messy/long/`): 450 games (300 at 390x844 from seed 1001, 150 at 360x640 from seed 2001), 448 clean. Two flags, both "[P1] nothing visible changed after a button press" and neither a fault of play: seed 5282 (Soft Landing run, 390) is Start again pressed on a level at time zero with no job given, so the restart looks the same (reproduces); seed 5013 (Turn Back, 390) is a Pause press that showed no change and did not reproduce. No error, no lost progress, no dead end in any game. LEVEL DESIGN RULE from tonight: no obstacle smaller than a thumb may decide a level. A thing that makes a job fail must be clearly visible and at least about 60 units wide, or the game steers the job to the clear place. Next batch, in this order: (1) a Dig given on ice is taken and spent: refuse it without spending the job. (1b) Every top-bar button shows a pressed flash, so that a press always has a visible answer (Start again at time zero, Pause: the two flags of the long run). (2) One messy game in 300 on fuzz seed 31 says a released guard walked the other way from what the fuzz expected (seed 3100171 on level1): find out whether the rules or the fuzz's tracking is wrong. (3) The page is 8.8 MB and takes about 36 s to become playable on fast 3G (the loading sign is up from 0.7 s): load each level's data when it is opened. (4) The level arrows are 24 px wide: make them 44. (5) phone_qa `controls` on the final page, and its landscape, speed and lasting parts. (6) The small-phone case where the waiting crowd sits under the top bar. (7) A general kinder dig for deep obstacles, with every level re-proved. (8) The open points at the end of TAPS.md. Still stopped since 18:48 on 29 Dec and not to be restarted unless James asks: the live-drawing pass, four more levels as sketches, the first phone QA job.
0a. Next, as soon as the rules helper reports (needs `release` in `engine/rules.js`): "Everyone home". For each of the five levels the solver proves a way to get all ten home, job counts and `demo.js` change to match (the demo shows the all-home play, guard release included, so `engine/replay.js` needs a release step), `need` becomes 8, and `tests/sim.mjs <level> --to-end` reports 10 home. Level 1 keeps its picture: job counts change, no new render. In the page: a job stays armed until it is tapped again or runs out; a tap in a crowd takes the nearest lemming that can take the job; a Finish button after the pass mark; the result screen counts who came home.
0. In hand since 20:20 on 29 Dec, two helpers: rules (release a guard, reasons for a refusal, a boxed-in check, a kinder dig, a messy-player fuzz in the simulator: `tests/fuzz_rules.mjs`, `tests/rules_fair.mjs`) and page (job given lemming-first, then the phone test). Then one job to join them in the page (tap a guard to release it, tap an armed job to cancel it, show the reason, the stuck prompt, lessons first), a messy-player test by real taps, his own game replayed, and clips for the manager to watch. Only then a new build for James. Original list: Level 1 fairness, from his play (first, as soon as `view.js` is free): lessons before First Snow in the preview; a plain "no way home from here" prompt with Start again and Show me; a kinder dig spot (a dig that would clip the small ice lens shuffles to the clear spot); refusal lines that say why; guard release if he says yes. Prove each with the phone test and the solver.
1. Check the running jobs as they report; show James the clip, the sketches and the storyboard.
2. Climb: the rule, a climbing cycle, a Climb lesson. After the live-drawing pass, which is using `view.js`.
3. The weasel's four-legged run, as a clip for his yes. Needs the four-legged rig.
4. Polish for preview 1: drifts, Dig Down's boulders, grass over Soft Landing's door, level 1's 99-second self-play and its tight pool build.
5. Fact cards in the game, after his yes on the mock-up.
6. Tidy `STATUS.md` from the audit's findings (a helper).
7. Arctic fox and snowy owl mock-ups.
8. Needs James: preview 1 on the live site (the live-drawing pass, his phone test, his go-ahead).

## Waiting on James

- Facts: James, 29 Dec 18:48: directionally yes, but the educational writing "looks very plain and boring" (the writing and how it is shown, not the graphics). So it is being redone to be fun for a child: the lemming telling it in its own voice, a picture that shows the fact, something to collect. Parked at his word (18:50: "a sidetrack"); the helper was stopped. The kid-voiced wording is in `reference/facts-per-level.md`.
- Three helpers (live-drawing pass, four more levels, phone test) were stopped at 18:48 by James or by the app. Not restarted: he has been asked. What they saved is in the workspace (`out/renderpass/`, `out/levels5/`, `out/qa/`, `levels/up-and-over/`).
- The weasel's behaviour (`mocks/45`): quick and clever only (A), or also a guard that screams and holds it back (B: a real display, but recorded against birds and people)? The white weasel is hard to see on snow, true to life; it needs a shadow or rim to read.
- His try of the preview. Call the teaching levels lessons (LESSON for now)?
- Later seasons (placeholders, unresearched): Pond (ducklings), Desert (night burrower, snakes), Meadow (rabbits), Savanna (meerkats). Levels a season. World shape (teach, mix, hunters, no spares), proposed for ten levels.
- Lemming run: a short run between seasons, or its own game?
- Second solutions allowed? The rebuilt eyes? A timed-blast job?
- Fix the Critter Rescue faults on `main`? (Lemmingfall has some too: `reference/site-gameplay-check.md`.)
- The go-ahead for anything on `main`.
