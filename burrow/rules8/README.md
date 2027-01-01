# burrow/rules8: the working files of queue job R8 (31 Dec 2026)

"Rules: the Tunnel on a stair, and two small things." The handoff note is `handoff/critter-escape-rules-8.md`; read that
first. What was changed is three files in `burrow/game/`: `engine/rules.js`, `tests/rules_fair.mjs`,
`tests/fuzz_rules.mjs`.

Everything here was run on the worker's own machine under `/home/claude/work/out/rules8/` (not in git: about 2 GB,
mostly copies of the game, one per build). Paths inside the scripts point there. To run a probe again, make the copies
it names (this morning's game, the game as merged) and put their paths into its `lib.mjs` or on its command line.

## results/
- `before/`: this morning's rules (`studio` at 1080068): `rules_fair.txt`, `sims.txt`, `sweep_level1.txt`,
  `sweeps/` (the four other levels that have a Tunnel), `stair_before.txt`.
- `final/`: the code handed over: the same files; `fuzz/` (seeds 23 and 67 on every level, 311 and 733 on level1, 1000
  games each); `check_packed.log` (the packed page in headless Chrome); `tunstair2_first_half.txt` (the first finder's
  own probe, before and after); `probes/` (the second checker's endless-round and ice-on-a-stair probes on the final
  code); `rules.diff`, `rules_fair.diff`, `fuzz_rules.diff` (against this morning's files);
  `rules_since_third_check.diff` (one comment); `rules_fair_new_checks_on_this_mornings_rules.txt` (which of today's
  checks fail on this morning's rules: 930).

## compare/ (added last, 31 Dec 18:05 to 19:20)
The row was dropped at 12:52 and given to job R8b while this chat worked on. `compare/` holds the side-by-side of the
rule sets on today's levels (this morning's, `studio` at 724ef67, R8b's branch at 0cf4507 and again at fc99fb9, this
branch), run with the checkers' probes: its own `README.md` says what was run and how to run it on any other
`rules.js`. The outcome is in the handoff note, "Beside R8b": R8b's rules are the better mend; nothing of this branch's
game files is for merging.

## Scripts at the top of this folder
The lead's:
- `baseline.sh <label> [game]`: `rules_fair`, the ten sims, the First Snow sweep.
- `sweeps.sh <game> <out> [levels]`: the sweep of the other levels that have a Tunnel.
- `fuzzfinal.sh <game> <out>`: the fuzz asked for at the end.
- `stairlook.mjs [rules.js]`: the first look at the fault: per stair, the gap the builder leaves and what a Tunnel does.
- `tunstair2_first_half.mjs <rules.js> <label>`: the first finder's probe, first half.
- `l8try.mjs <game> <x> <y>` and `sweeptry.mjs <game> <level> <which tunnel> <dir> <x> <y>`: one try of a sweep, replayed
  with a trace (why a row changed).
- `thin_compare.mjs <rules.js>`: a Tunnel on plain ground thinner than 11 over open space.
The builders':
- `stairtable.mjs <rules.js>`: the stair table (24 stairs, 970 places, five followers per stair).
- `slant_compare.mjs`, `held_compare.mjs <rules.js>`: a Slant is as it was; end states with held stair pieces.
- `batches.sh`, `fuzz13.sh`, `count_checks.py`, `count_sections.py`, `probeU.mjs`, `probeU2.mjs`, `edge.mjs`,
  `flush_two.mjs`, `Rd3.mjs`, `thinP.mjs`, `wide_P.mjs`: one-off probes of the later rounds (the last three run from a
  copy of the second checker's folder).

## helpers/ (each helper's own folder: its `PROGRESS.md` ends with its report)
- `game-5900532/`: thing 2, the diagnosis (traces, the smallest made case, trial mends).
- `fuzz-check/`: thing 3, the check's bookkeeping (before and after, the rules broken on purpose, the runs on seeds 13
  and 17 that showed what the old check had hidden).
- `stair-pieces/`: the six fuzz games in which stair pieces went without ground, one by one, and the trial mends.
- `build1/` to `build4/`: the four builders (diffs of each step, outputs, which checks fail on the build before).

## checks/ (the three independent checks, each by a helper that wrote none of the change)
- `first/`: on the second build. `A.mjs` (the stair table of its own), `B.mjs` (random Tunnel gives on the stairs of First
  Snow, Level 9 and Level 10), `C*.mjs` (made cases), `F.sh` (the rules broken on purpose).
- `second/`: on the third build. `P.mjs`, `R.mjs` (the dry run against the real tunnel, in made rooms and on the real
  levels), `E*.mjs`, `F3.mjs`, `D.mjs`, `C.mjs`.
- `third/`: on the sixth build, which is the code handed over. `M.mjs` (12,000 made rooms of its own), `fol.mjs`
  (followers on the real levels), `offreal.mjs`, `offroom.mjs` (what changed off stairs), `report.md`.

The builds, for reading the reports: first (floor, last piece, nothing for nothing), second (held stair pieces; the
narrow floor test), third (the dry run `getsIn`; ice in the bite on a stair), fourth and fifth (the dry run's judgement
of a lost floor; `begin()` made simple again), sixth (the wall's face; room for a body). "snap2" to "snap6" in the
checkers' files are snapshots of the second to sixth build; "pristine" is this morning's game.

Git ignores folders named `out/` in this repository, so the probes' own `out/` folders are kept here as `outputs/`
(`checks/second/outputs`, `checks/third/outputs`, `checks/third/rc/outputs`, `helpers/build4/recheck2/outputs`).
