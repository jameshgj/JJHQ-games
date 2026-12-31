# Critter Escape: Level 10 gets its deadly drop back
NOT READY (work in hand: the builder helper is shaping the level; nothing in `burrow/game/levels/home-before-dark/` on this branch is final yet)

## Done
- Machine set up with `bash toolkit/setup.sh --no-blender --no-assets`: READY (rules_fair 480 passed, check_packed 62 checks, 0 failed). Branch `work/critter-escape-level-10` cut from `studio` at 8d29ac9.
- The "before" table: the sweep of helper B's version on today's rules, `burrow/levels6-tools/L10/home-before-dark_before.txt` and `.json` (392 s). Rows by outcome: build all 13, lost 1; guard all 474, refused 4, stuck 4, lost 4; dig1 all 39, refused 97, stuck 2, not reached 1; tunnel all 25, refused 86, stuck 95, not reached 10; dig2 all 38, refused 207, stuck 47, not reached 55; dig3 all 43, refused 217, stuck 94, not reached 86.
- Baseline, measured by the worker chat with the Level 9 designer's `ae.mjs`: the OLD shape with the shaft, on today's rules, fails point b (first death 2.90 s after the first one is out) and the third-returner part of point c (7 home, not 8), and a Guard given right of the burrow leaves 1 or 2 home. So putting the old shape back as it was is not enough.
- The brief for the builder helper (Sonnet, high effort): `burrow/levels6-tools/L10/BRIEF-builder.md`.

## Not done
- The shape, its measurements (points a to e), the sweep after, solve, fuzz, the masks picture, the independent check. If this chat stopped here: start a builder from `burrow/levels6-tools/L10/BRIEF-builder.md` and its `PROGRESS.md` (if there is one).

## Checked (what, how, by whom, the numbers)
- Nothing about the new level yet.

## Not checked
- Everything about the new level.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Nothing to merge yet.
- Decided by the worker chat, with the reason: no pull request is opened for this branch. WORKERS.md says the lead fetches the branch and reads this note, and that a worker does its job and nothing else and never messages James; a pull request on the public repository would send him a notice.
- The add_repo tool named in WORKERS.md does not exist in a scheduled run (the run's sign-in is limited to the repositories the task was given; this one was given, and pushing the work branch works).
- `burrow/levels6-tools/L10/save.sh` is how helpers in this chat save: it copies only this level's folder and the L10 folder into the clone, commits and pushes this branch.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.
