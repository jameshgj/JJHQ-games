# Opus mend, late 30 Dec 2026: a builder moved into the ground, and a fault in the fuzz's own check

Found by `tests/fuzz_rules.mjs` after rule G6 changed which random games get played (First Snow, seed 100543: "stays inside
solid ground", a walker at 31.7, 290 from 14.71 s).

## Fault A, real, older than that day's work (shown on three versions of the rules)
- Lemming 5 was building to the left up a steep slope; lemming 0 had dug a shaft just behind the crest.
- At 13.69 s `build()` laid the first piece and moved the builder from 42.7, 293 to 31.7, 290 in one go, into the thin
  sliver of slope left beside the shaft. `build()` looked for ground in one column only, 9 units past the start of the piece;
  that column was the open shaft. Once it walked again, ground stood on both sides and it only turned round and round.
- Mend at the root, `engine/rules.js`: `wayBlocked()`, used by `build()`, looks at every column between the builder and its
  new place (a bump low enough to step over still does not stop it). `hasRoom()`, used by `stride()`: a walker stepping up on
  to a stair piece had one row checked for a roof and could pass through a thin roof; all 17 rows are now checked.
- Probes before and after: about 115,000 builds on ten levels, both ways, with and without a shaft ahead: 4 ended in ground
  and 26 went through a wall before; 0 and 0 after. The same stair on untouched ground, about 21,000 builds: 4 stairs are one
  piece shorter, none lost. Every entry into ground in 400 random games on each of six levels: 0.

## Fault B, in the fuzz's check, not the rules (Hold the Line, seed 700744: "released guard walks the wrong way")
- The game was right: guard 4 turned lemming 5 to the right at 8.30 s and walked right when released at 12.05 s. In that same
  step builder 2 jumped 10 units sideways, and the check, looking only at where the builder ended up, credited the turn to it.
- Mend in `tests/fuzz_rules.mjs`: guards and builders are noted as each step begins; a turn with a blocker in reach at only
  one end of the step counts as unknown. Shown to be as strong: with the release rule broken three ways the old and new checks
  catch the same numbers (143 and 138, 143 and 146, 13 and 11 in 250 games on two levels).

## Checks and runs
- 9 new checks in `tests/rules_fair.mjs` (374 in all; 5 of the 9 fail on the rules before).
- The ten levels' own solutions: ten home, times unchanged.
- Fuzz, 1000 games each, 0 failed games in all 27 runs: level1 on seeds 1, 31, 7, 101, 2027; dig-down, stand-guard,
  soft-landing, turn-back on 1, 31, 7; the five designed levels on 1 and 7.

## Left for the next rules pass
- A Build blocked at its very first piece is still taken and spent (Tunnel gives its job back in that case). R1 should cover it.
- On made-up ground only (1 of 6,000 games, never on a real level, never for a second): a walker stepping up a full 9-unit
  ledge under a thin roof one row above is in the roof for a moment and then turns back.
