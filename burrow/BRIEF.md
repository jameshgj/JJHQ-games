# Critter Escape: the one-page brief

Read this straight after `../COMMAND-CENTRE.md`, every time: at the start of a session, after a long chat has been condensed, and before any helper starts work. It is the short version. `STATUS.md` in this folder has the detail, and `../README.md` has the working rules, lessons and tools shared by all the games. Open those only for the part you are working on.

Keep it to one page. Update it in the same commit as any decision.

Last updated: 2026-12-29.

## What it is

An original crowd-puzzle game for James's family games site, played on a phone. A band of small animals walks on its own through a cutaway of real ground. The player taps a job, then an animal, and has to get enough of them home. The ground is path-traced and the animals have real fur. The wildlife is true: real hunters with their real tactics, real plants and habitat, so children learn about prey and predator. It comes out in seasons. Season 1 is lemmings under the snow.

## James's rules

1. Mock-ups first. Nothing is built until he has seen a mock-up and said yes.
2. Real research first, with sources. Look at real photographs before modelling an animal.
3. Nothing goes on `main`, the live site, without his go-ahead. Notes and tools live on this `studio` branch, pushed with git from the command line. The repository is public: no personal details in it.
4. He is usually on his phone. Short replies, results sent early.
5. The top model is the project manager. Helpers on cheaper models do the work; the manager checks it, and does a job itself only when the job needs its judgement. Give helpers jobs that need only local files: their web reading raises permission prompts on his phone, which he does not want, and nobody may answer those for him. Web reading stays in the main session.
6. One chat. Do not ask him to start new chats: he finds it unwieldy and worries about losing context. The app condenses a long chat by itself. This brief and the notes are the memory, so every decision is written here in the same step it is made. Suggest a new chat only if there is no other way.
7. An original game: our own name, characters, art, levels and music. Other games are studied for how they play, never copied.
8. His name or handle is never sent to outside sites.
9. Never idle. Before a turn ends, something is running or the next job in the queue below has been started. Stop only when everything left needs him, and say what is needed. Ask him when his help would speed things up.

## Decided

- Name: Critter Escape. The folder stays `burrow`.
- Look: a cutaway burrow; an upright, cute lemming with real fur.
- Jobs: Guard, Dig, Tunnel, Slant, Climb, Glide, Build.
- A lost animal goes in a gentle poof that matches the cause: snow, dust or water mist.
- Hunters are real animals drawn in the cute style (the least weasel, style B). Eyes and markings must read with the whole level on a phone screen.
- A season is one world whose levels get harder. Season 1 is lemmings and snow. Levels a season: about twenty is his latest steer (it was ten), to be settled later.
- Co-op and a level editor wait for version 2.
- Release plan (James, 2026-12-29): a small preview on the live site first, then more levels in batches. Each release still needs his go-ahead when it is ready.
- All four teaching levels are approved by James (2026-12-29): Dig Down and Stand Guard as sketched in `mocks/41`, Soft Landing and Turn Back as in `mocks/42`. They teach how to play, one or two jobs each, before First Snow mixes several.
- Rendering standard (James, 2026-12-29, rule 10 of the command centre). The level pictures and sprites are path-traced, so materials, light and tone are physically based before they reach the page. What the standard asks of this game is everything drawn live on top: a contact shadow under every lemming and built step; lemmings lit by where they stand (dim in a gallery, bright on the snow); the pool reflecting what stands at its edge; a soft glow on sunlit snow and the open door; clean edges on scaled sprites; a short blur on a long fall only if it reads well. No haze underground. Judged by James in a clip on his phone. James, later the same day: this top-to-bottom game cannot be made hyper-real in the way the list describes, so it keeps to these live touches; the standard is carried forward above all in the 3D version.

## Where it stands

- Level 1, "First Snow", is a playable demo in `demo/`: ten lemmings, four must get home. Every job has been played by rule with test scripts, and the level plays its own solution. It has not been tried on a real phone.
- The game now runs from an engine plus one folder of data per level, in `game/`. The rules run without a browser: `node tests/sim.mjs level1` plays the level's own solution and must print 4 home, 0 lost. `demo/` is the older single-file page. Not done yet: the Climb job has no rule. `tools/pack.mjs` packs the game and any list of levels into one page that needs no server, with a plain level switcher: that is the build for James's private preview page, which holds First Snow and the four teaching levels since 2026-12-29 (checked from disk and in the real viewer; not yet on a real phone).
- The least weasel is modelled and shown alone and in the level (`mocks/38` and `39`, `sprites/weasel/`). It has no behaviour and no four-legged run yet.
- Research with sources is in `reference/`: hunters and habitat, the least weasel, the Norway lemming. Anything under `reference/unchecked/` is a helper's notes that nobody has verified. `reference/site-gameplay.md` is how the two crowd-puzzle games on the live site play: every job, rule and level, checked against the code by a second helper (`site-gameplay-check.md`). Use it for how such games play, never for their look or levels.
- The 3D chase-view version, "Lemming run" (`../lemming-run/`), has a rough demo. James calls it "the 3D version that we're building" (2026-12-29), so it is kept, and the rendering standard applies to it in full. Its live rendering will be built on Peregrine's post-processing once that is measured on a phone, not on a second stack.

## In hand

- A blueprint tool (`game/tools/blueprint.py`) turns a short level description into a collision map, a plain-colour playable level and a sketch for James. Four teaching levels exist, all approved by James: Dig Down, Stand Guard, Soft Landing (Glide only) and Turn Back (Guard and Slant); sketches in `mocks/42`. All four pass the solver: no cheaper win found, and every tap can be at least half a second late. The solver is built (`game/tests/solve.mjs`). Level 1's own solution now works for instant taps (its triggers were a few units early). Its tightest tap is the build at the pool, under a second, and it can be won with fewer jobs than intended.
- Also in hand: `game/tools/render_level.py` path-traces any blueprint level with level 1's materials and light, lined up with the collision map to within 2.5 units. `blueprint.py` has an organic pass (edges wander, corners round) and natural shapes (boulders, ice lenses, snow mounds). All four teaching levels now have full-size path-traced pictures and their own door tiles (about 20 minutes a level, rendered in tiles; worst misalignment 2.0 to 3.2 units). Since 2026-12-29 the five-level preview on James's private page shows final art on every level (`mocks/43`). Known shortfalls against level 1: the boulder band in Dig Down, blunt snow drifts, plainer snow faces, grass over the foot of Soft Landing's door, and holes dug in play (a slant most of all) looking flat against the path-traced snow.
- Started the evening of 2026-12-29, with three helpers: the rendering pass on what the page draws live (holes dug in play, contact shadows, light by place), as before-and-after pictures and a clip; four more levels as blueprint sketches (a Build lesson and three mixed levels); and an audit of this brief, with one sourced fact per level and a fact-card mock-up. Their work is in the workspace until reviewed.
- Next: James tries the preview; preview 1 on the live site with his go-ahead; then mock-ups of the weasel's behaviour and run, the Arctic fox, the snowy owl and a fact card.

## Queue

The next jobs, in order. Start the next one that is free whenever a helper reports.

1. Running: the live rendering pass; four more levels as sketches; the brief audit, facts and fact-card mock-up.
2. Hunters: research on how the least weasel really hunts and what lemmings really do about it (the manager, on the web), then a storyboard of the weasel in a level for James's yes.
3. Climb: the rule, a climbing cycle for the lemming, and a Climb lesson. After the rendering pass, which is using `view.js`.
4. The weasel's four-legged run, as a clip for James's yes. Needs the four-legged rig.
5. Polish for preview 1: snow drifts, the boulder band, grass over Soft Landing's door, level 1's 99-second self-play and its tight build at the pool.
6. Fact cards in the game, after his yes on the mock-up.
7. Arctic fox and snowy owl mock-ups.
8. Needs James: preview 1 on the live site (his phone test and go-ahead).

## Waiting on James

- His try of the five-level preview on his phone. Whether the teaching levels are called lessons (the top bar says LESSON for now).
- Later seasons. Sketch put to him: Pond (ducklings), Desert (a small night burrower, with snakes), Meadow (rabbits), Savanna (meerkats). Placeholders only; no research done.
- The 3D chase version is kept. Is it a short run between seasons, or a game of its own?
- May levels have a second solution? (Level 1 can be won with two digs alone.) A verdict on the lemming's rebuilt eyes. A timed-blast job, yes or no.
- The live games on `main` have confirmed faults (listed in `reference/site-gameplay-check.md`). Fix them there, yes or no?
- The go-ahead to put anything on `main`.
