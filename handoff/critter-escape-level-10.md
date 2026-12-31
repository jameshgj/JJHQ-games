# Critter Escape: Level 10 gets its deadly drop back
NOT READY (the independent check broke the first build in four places; a second round is in hand. The level files on this branch are the FIRST round's and must not be merged)

## Where it stands (31 Dec, about 13:30)
- Round 1: a Sonnet helper put the shaft back and measured the level (brief `burrow/levels6-tools/L10/BRIEF-builder.md`, notes and report `PROGRESS.md`, generator `gen10.py`, all in `burrow/levels6-tools/L10/`). Its a to d held.
- The independent check (Opus, its own scripts on `engine/rules.js`; report `burrow/levels6-tools/L10/check/REPORT.md`) confirmed a, b, c, d, g, h and broke f and e. The worker chat replayed each fault before believing it:
  1. The Guard is not needed. With two Builds, the spare one given to lemming 8 or 9 as it leaves the burrow is a wall for ten seconds: 8 or 9 home with no Guard (`cd burrow/levels6-tools/L10/reg && node noguard_full.mjs 0 2.6 9 9.033`; 1,105 such plays among 616,255 tried; windows up to 0.37 s).
  2. The pool kills from its far side. The first builder lowered the ice block on the far bank; walkers who turn at the far wall then climb it from the right and walk under the stair into the pool. With Build and Guard both right, a first Dig later than about 22 s loses the level; a spare Build or Guard on the far bank drowns the band the same way.
  3. Two Tunnels side by side leave a wall one cell thick with both Tunnels spent (6 of 1,504 second taps at 30 frames a second). Traced by the worker chat (`manager/tt_trace.mjs`): a fault in the RULES (see "For the lead") that the level's shape can keep away from.
  4. A spare Build wasted downstairs or past the pool strands or drowns the band.
- Round 2, decided by the worker chat and tried on a trial blueprint (`manager/trial_blueprint.json`) before briefing the second builder (`BRIEF-builder-round2.md`):
  A. One Build, not two. The spare Build is what replaces the Guard and what strands and drowns the band; its only honest use is a retry of a Build given at the very last step before the water. With one Build and no Guard at most 4 get home.
  B. The far-bank ice block as two clean steps (10 high at the pool, 18 high behind it, x 276..300 and 300..308) with an exactly flat floor beside it: walkers coming back turn at it, and even the latest stair passes over it. Tried: every Build place with no dig for 200 s, nobody lost; first Dig held back to 40 s, 10 home.
  C. A clean foot on the tunnel's far side (a crisp air rect): 0 walls left in 7,648 second-Tunnel taps at 30, 50 and 60 frames a second.
  D. No low snow roof from the shaft to the burrow: with one Build it has no job, and the mock-up has open sky over the drop.

## Done
- Machine set up with `bash toolkit/setup.sh --no-blender --no-assets`: READY. Branch `work/critter-escape-level-10` cut from `studio` at 8d29ac9.
- The "before" table (helper B's version on today's rules): `burrow/levels6-tools/L10/home-before-dark_before.txt`.
- Round 1 and the independent check, as above.

## Not done
- Round 2: the level with A to D installed, measured again, swept, solved, fuzzed; then a second independent check. If this chat stopped here: start a Sonnet helper from `burrow/levels6-tools/L10/BRIEF-builder-round2.md`, then an Opus checker from `BRIEF-checker.md` (its scripts are in `check/`, and in `reg/` made to take the level folder from LEVEL_DIR).
- No path-traced picture (another chat's job; it must be rendered from the FINAL ground, which is not on this branch yet).

## Checked (what, how, by whom, the numbers)
- Round 1's level: see `PROGRESS.md` (builder) and `check/REPORT.md` (checker). It is superseded.
- The trial of A to D, by the worker chat only (quick runs, not the full measurement): `manager/far_y.mjs`, `manager/f_one.mjs`, `reg/far.mjs`, `reg/dl.mjs`, `reg/tt2.mjs`, `ae.mjs`.

## Not checked
- Everything about the round 2 level until it is built, measured and checked independently.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Nothing to merge yet.
- A RULES FAULT, found by the checker and traced by the worker chat; the rules were not touched. Two lemmings tunnelling a few units apart: the one behind sees open air ahead through the other's cut (the look-ahead in `tunnel()` samples 8, 12 and 16 units ahead and steps over a remnant 2 cells thick) and stops; and the tidying `carve` after a break-through takes nothing from a box that holds any ice, so where ice lies at the foot of the far side (here a fillet the organic pass leaves at the wall's foot) one column of the wall stays, with both Tunnels spent. Replay on the round 1 level: `node burrow/levels6-tools/L10/manager/tt_trace.mjs`. Any level with two Tunnels and ice near a tunnel's far end can meet it; Level 9 has two Tunnels.
- LEVEL 9 (and Level 7) very likely have fault 1 too: they have two Builds and the same burrow, shaft and timing. The checker's `noguard_full.mjs` and `f1.mjs` can be pointed at them (`reg/lib.mjs` takes the level folder from LEVEL_DIR). Not run: not this job.
- Decided by the worker chat, with the reason: no pull request is opened for this branch. WORKERS.md says the lead fetches the branch and reads this note, and that a worker does its job and nothing else and never messages James; a pull request on the public repository would send him a notice.
- The add_repo tool named in WORKERS.md does not exist in a scheduled run (the run's sign-in is limited to the repositories the task was given; this one was given, and pushing the work branch works).
- `burrow/levels6-tools/L10/save.sh` is how helpers in this chat save: it copies only this level's folder and the L10 folder into the clone, commits and pushes this branch.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing yet. (Round 2 changes the job list of the mock-up he approved from Build 2 to Build 1; the reason is above. The lead may want to tell him.)

## Tools added
- None.
