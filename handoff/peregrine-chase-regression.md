# Peregrine: chase-regression
NOT READY
The long runs are still going; see the table.

Started by the hourly queue task. Job taken 2026-12-31 18:01 UTC.

- NEW: this branch, cut from the head of `peregrine-td` at commit `4afddca897c7606cff66353538f6eaba8b8412ca`.
- OLD: `studio` at commit `ac98463d6115ed12553b567d290fd4693f70e423`, in a second folder.

## Done
- Queue line marked taken; this branch made and pushed.
- Machine setup (READY: Node 22.24.0, Chrome for Testing 159.0.8154.112, puppeteer-core 26.3.0, two cores, software drawing).
- Start check: every way the three tests open the page starts the chase game on NEW (`__game.top` is false) and on OLD. See `probe_start.log`.
- Sizes test on NEW and on OLD.
- Messy suite on NEW.
- Messy suite on OLD.
- Fuzz on NEW.
- Fuzz on OLD.

## Not done
- Their line-by-line comparison and the probes for any difference.

## Checked (what, how, by whom, the numbers)
Run by the Sonnet helper. NEW is `4afddca` (the run's commit `5000b68` adds only this note); OLD is `ac98463`. Each command is run from that copy's `peregrine/tests/`.

| run | copy | exact command | passed | failed | skipped | seconds | exit |
|---|---|---|---|---|---|---|---|
| new_sizes | NEW | `OUT=/home/claude/work/out/chase-regression/new_sizes_pictures node sizes_test.mjs` | 4 of 4 sizes | 0 | 0 | 197 | 0 |
| old_sizes | OLD | `OUT=/home/claude/work/out/chase-regression/old_sizes_pictures node sizes_test.mjs` | 4 of 4 sizes | 0 | 0 | 201 | 0 |
| new_messy | NEW | `FULL=1 node messy_test.mjs` | 163 | 3 | 7 | 10089 | 1 |
| old_messy | OLD | `FULL=1 node messy_test.mjs` | 162 | 3 | 8 | 10132 | 1 |
| new_fuzz | NEW | `SESSIONS=12 node messy_fuzz.mjs` | 11 of 12 sessions (4800 actions) | 1 | - | 3651 | 1 |
| old_fuzz | OLD | `SESSIONS=12 node messy_fuzz.mjs` | 11 of 12 sessions (4800 actions) | 1 | - | 3637 | 1 |

- `sizes_test.mjs` was run as written, with no `PAGE`: on NEW `gpucheck` in the address already selects the chase game (`startKind` in `game.js`), and the probe confirms it.
- Differences in results: none. The two logs differ only in the game time `t` printed on two lines (430x932: OLD 20.1, NEW 19.9; 844x390: OLD 20.1, NEW 20). These are clock readings, not pass or fail.
- Pictures (not in the repository): `size_393x852_LEVEL.png` on both copies shows the view from behind the ship along a canyon (the chase game); the two have identical pixels. Of 12 picture pairs, 3 have identical pixels and 9 do not. One side-by-side look at two of the 9 (375x667 and 844x390 LEVEL) showed the same scene a moment apart (gap warning 443 m against 437 m, and 449 m against 443 m). The other 7 were not looked at.
- Seen in the start probe: on NEW the messy suite's `#chase` address also sets `__game.view` to `chase` on the title screen (on OLD, with no hash, it is undefined there). The same line of `game.js` is in both copies, and the view is set afresh when a flight starts.

## Not checked
The messy suite and the fuzz. This machine has no graphics chip (it draws in software).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Nothing to merge but this note and the logs in `handoff/peregrine-chase-regression/`. This job changes no game code and no test.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
