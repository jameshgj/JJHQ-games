# burrow/rules8/compare: rule sets side by side, on today's levels (31 Dec 2026, 18:05 to 19:20)

Why this is here: row R8 was dropped at 12:52 and given to R8b while this chat worked on. When the chat saw that
(18:05) it measured its own finished rules against R8b's with the probes its three checkers had written. The handoff
note (`handoff/critter-escape-rules-8.md`, "Beside R8b") has the table and what it means. Nothing of the lead's or of
R8b's was changed: everything ran in scratch copies on the worker's machine.

## The rule sets
Each is a full copy of the game as it is on `studio` at 724ef67 (today's levels, the same in all of them), with only
`engine/rules.js` (and for `r8b` and `mine` the two test files) swapped:

| name | rules |
|---|---|
| `morning` | `studio` at 1080068 (before any of today's rules changes) |
| `now` | `studio` at 724ef67 (R8b's changes 1 to 3) |
| `r8b` | `work/critter-escape-rules-8b` at 0cf4507, 17:26 (R8b's five changes) |
| `r8b2` | the same branch at fc99fb9, 18:56 (two more: from a stair no Tunnel into a wall with the level's side within 24 behind it; the words of a refusal on a stair). Its whole game folder was taken from that branch. Run on it: the ten solutions, the stair table, the first finder's probe, the Level 8 try, `B.mjs`, `fol.mjs`, `P.mjs`, `M.mjs`, its own `rules_fair` (753 passed). Not run on it: the sweeps, the cross-runs of `rules_fair`, the fuzz and the count inside the engine. |
| `mine` | this branch (`burrow/game/`) |

They stood in `/home/claude/work/out/rules8/cmp/<name>/critter`. To make them again:

    mkdir -p cmp/NAME && git archive origin/studio burrow/game | tar -x -C cmp/NAME --strip-components=1 && mv cmp/NAME/game cmp/NAME/critter
    git show <commit>:burrow/game/engine/rules.js > cmp/NAME/critter/engine/rules.js

To test any other `rules.js` (the final ones, say): make one more copy under a new name and put that name where the
commands below say `SET=`. `probes/lib.mjs` and `probes/third/rc/lib.mjs` hold the path of `cmp/` in their first lines.

## What was run (outputs in `results/`, the helper's own account in `REPORT-helper.md`)
- The ten levels' own solutions: `results/sims_<name>.txt`.
- The sweep of Level 8 and Level 2 (`node tests/sweep.mjs --level two-ways-down --all --spare`, and `stand-guard`):
  `results/sweeps_<name>/`. One try of it with a trace: `node ../l8try.mjs <game folder> 227 357`.
- The stair table and the first finder's probe: `node ../stairtable.mjs <rules.js>`,
  `node ../tunstair2_first_half.mjs <rules.js> <label>`: `results/stairtable_*.txt`, `results/tunstair2_*.txt`.
- Random Tunnel gives on the stairs of First Snow, Level 9 and Level 10 (the first checker's probe; "refused though a
  wall is in reach" is its own walk-ahead test): `cd probes && SET=<name> node B.mjs <level> 700 1000`:
  `results/B_<name>_<level>.txt`, examples in `results/B_examples.txt`.
- Followers through a tunnel bored from a stair (the third checker's): `cd probes/third && SET=<name> node fol.mjs 30`:
  `results/fol_<name>.txt`.
- Slivers on the real levels, 7,100 tries (the third checker's): `cd probes/third/runs/<name> && SET=<name> node
  ../../rc/P.mjs <level> <tries> 9` (1200 tries for level1, long-way-round, home-before-dark; 500 for the other seven;
  it writes examples into a folder `out/` beside it, kept here as `outputs/`); summed by `python3 probes/sumP.py
  <folder> <name>`: `probes/third/runs/<name>/P_<name>_<level>.txt`.
- 12,000 made rooms (the third checker's own probe): `cd probes/third/runs/<name> && SET=<name> node ../../M.mjs 4000
  901` (and 902, 903): `probes/third/runs/<name>/M_<name>_90x.txt`. In its output the line named `snap6` is the set
  under test, `morning` and `snap2` are this morning's rules, `snap3` is this chat's third build (it reads that from
  `/home/claude/work/out/rules8/snap3`, which is not in git: take the name out of the list in `M.mjs` to run without).
  `M_90x.json` beside them holds the examples with pictures (those of `now` are left out: 6 MB).
- One job's checks on the other's rules: `results/fair_mine_on_now.txt`, `fair_mine_on_r8b.txt`, `fair_r8b_on_mine.txt`,
  `fair_now_on_mine.txt` (only failures are printed), grouped in `results/fair_groups_*.txt`. Many of this chat's
  checks look at things only its own rules have (`b.aim.sill`, the exact words of a line): a failure there is a
  difference, not a fault. `probe_P.py` makes a copy of this chat's test file with one line added that prints the
  OUTCOME of its section P (a guard or builder in the way of a lemming walking up a stair to tunnel, 20 made cases):
  `results/probe_P_<name>.txt`. R8b's rules (17:26): 8 given back, 12 bored 400 cells or more, no sliver; mine: 20
  given back; this morning's and `studio`'s: 20 refused.
- This chat's fuzz check on R8b's rules, seed 17, 1000 games a level: `results/fuzz_mycheck_on_r8b/`. It fails 0, 2, 3
  and 29 games (stand-guard, long-way-round, home-before-dark, two-ways-down), all "a spent Dig, Tunnel or Slant removed
  no ground", and every one is the CHECK's fault on those rules: it knows a job given back by the words "given back",
  and R8b's rules give a job back with the ice or edge line where ice, stone or the level's edge stopped it. Shown by
  `oracle_patch.py` (below): `results/oracle_r8b/` (0 jobs spent for nothing in those 3,000 games), and by one game
  followed by hand: `results/fuzz_mycheck_on_r8b/trace_lwr_1700287_lem8.txt` (lemming 8: the tunnel count goes from 0
  to 1 at 23.27 s). The same count on the rules on `studio` now: `results/oracle_now/`.
- `oracle_patch.py <rules.js> <out.js>`: makes a copy of the rules that counts inside the engine what every Dig, Tunnel
  or Slant took and whether its count came back. Its first lines say how to use it.
