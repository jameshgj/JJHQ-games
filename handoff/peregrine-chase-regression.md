# Peregrine: chase-regression
NOT READY
All six runs finished and the one difference is judged (a timing flicker); the lead writes the verdict.

Started by the hourly queue task. Job taken 2026-12-31 18:01 UTC.

- NEW: this branch, cut from the head of `peregrine-td` at commit `4afddca897c7606cff66353538f6eaba8b8412ca`.
- OLD: `studio` at commit `ac98463d6115ed12553b567d290fd4693f70e423`, in a second folder.

## Done
- Queue line marked taken; this branch made and pushed.
- Machine setup (READY: Node 22.24.0, Chrome for Testing 159.0.8154.112, puppeteer-core 26.3.0, two cores, software drawing).
- Start check: every way the three tests open the page starts the chase game on NEW (`__game.top` is false) and on OLD. See `probe_start.log`.
- Sizes test, messy suite and fuzz on NEW and on OLD.
- Line-by-line comparison (`compare.py.txt`, output `compare_messy.txt` and `compare_fuzz.txt`) and four reruns of section P1.

## Not done
- Nothing of the six runs or the comparison.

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

### Differences (NEW against OLD)
Sizes: none. Fuzz: none (12 seeds matched, no verdict differs). Messy: 173 check lines on each copy, all 173 matched in the same order, none in one log only; **one** verdict differs:

**P1 "taps made while it says LOADING start, pause and hit nothing": flickers (timing), not a change in the chase game.** The test says SKIP when none of its four taps reached the page while the button still said LOADING, so on that run nothing was tested.

| run | verdict | taps during LOADING | taps after | `fired` | `mode` at the check |
|---|---|---|---|---|---|
| new_messy (full) | PASS | 4 | 0 | 0 | title |
| old_messy (full) | SKIP | 0 | 4 | 0 | play |
| rerun_P1_new_1 | PASS | 2 | 2 | 0 | play |
| rerun_P1_new_2 | PASS | 2 | 2 | 0 | play |
| rerun_P1_old_1 | PASS | 2 | 2 | 0 | play |
| rerun_P1_old_2 | PASS | 2 | 2 | 0 | play |

The verdict changes between runs of the same copy (OLD: SKIP, PASS, PASS). `play` is allowed there because a tap landed on the live button. Reruns: `ONLY=P1 FULL=1 node messy_test.mjs`, each 4 passed, 0 failed, 2 skipped, exit 0 (60, 71, 63, 70 s in the order new 1, old 1, new 2, old 2). No probe was written: the difference is not steady.

### Fails on both (not differences)
- P7 "HIGH survives FLY AGAIN after losing the ship": both `{"lost":false,"card":false,"look":"HIGH","view":"chaseHIGH"}`: the ship was not lost, so there was nothing to fly again from. Only `cam.pitch` differs (NEW -12.4, OLD -13).
- E1 "dragging into the wall with a real finger loses the ship": both `{"alive":true,"why":"","mode":"play","s":4556}`.
- E1 "the card says what happened and has a FLY AGAIN button": both `{"card":false,"head":"CLEARED","button":"FLY AGAIN","score":"0"}`.
- Fuzz seed 1007: both "the session broke off: Input.dispatchTouchEvent timed out" at action 400 of 400, 1389 s on each (other seeds 174 to 240 s). The log stood still for about 15 minutes with the load near zero. It was not run again.
- Why these four fail on both was not looked into.

### For information
- Messy: of 162 lines that pass on both, 20 print different JSON. No section took over 1.5 times as long on one copy (and 20 s more). Sum of section times: NEW 10087 s, OLD 10132 s.
- Fuzz: the `did` tallies are equal for 7 seeds and differ for 5 (1001, 1005, 1006, 1007, 1009); every seed did 400 actions on both. Why the tallies differ was not looked into.
- No run was stopped by hand or run a second time for not finishing. Exit 1 on the four long runs means some checks failed; each printed its closing line.
- The commit id in each NEW run's `.meta.txt` is a later head than `4afddca`; the commits since add only files under `handoff/`.

## Not checked
- The causes of the four "fails on both" items.
- The other pictures from the sizes test (see above).
- This machine has no graphics chip (it draws in software), and there is no real phone or iPhone Safari: the messy suite skips those checks (7 lines skipped on both).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Nothing to merge but this note and the logs in `handoff/peregrine-chase-regression/`. This job changes no game code and no test.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
