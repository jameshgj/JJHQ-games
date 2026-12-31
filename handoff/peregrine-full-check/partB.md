# Part B: the careless thumb (in progress)

Commit under test: 1d9b303. Machine: 2 cores, software drawing.

## Step 1: what exists
- `node peregrine/tests/top_test.mjs`: 120 PASS, 0 FAIL, exit 0, 782 s (log b_top_test.log).
- `node peregrine/tests/top_table.mjs`: exit 0, 55 s (b_top_table.log).
  - SUMMARY casual: downed 85% (81% to 89%), hit 4.0 times (2 to 7), finished 6 of 6
  - SUMMARY still: downed 37% (36% to 39%), hit 7.0 times (7 to 7), finished 0 of 6, lost at 23.3, 23.3, 21.7, 23.3, 21.7, 21.7 s
  - SUMMARY skilled: downed 88% (84% to 91%), hit 0.7 times (0 to 2), finished 6 of 6
  - Against TB13: skilled 88% is under the 90% asked (4 seeds of 6 under 90); casual is at the top of 60 to 85% (4 seeds of 6 over), seeds 3 and 4 hit 7 and 6 times.
- `node peregrine/tests/top_messy_test.mjs`: running.

## Steps 2 to 4
- Written, not yet run: `top_messy_battle.mjs` (steps 2 and 3), `top_messy_fuzz.mjs` (step 4). Same switches: PAGE CHROME ONLY SIZES SEED IMPOSSIBLE=1.
