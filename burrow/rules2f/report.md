# Step 2f: sweeps before and after (as found vs with A and B), --all --spare

## The five levels that give Build

### level1: rows 2531 before, 2531 after

| outcome | before | after |
|---|---|---|
| all | 289 | 289 |
| stuck | 130 | 130 |
| lost | 307 | 307 |
| demo could not go on | 287 | 287 |
| refused | 1518 | 1518 |

Changed rows: 0
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

### up-and-over: rows 51 before, 51 after

| outcome | before | after |
|---|---|---|
| all | 21 | 21 |
| stuck | 25 | 25 |
| refused | 5 | 5 |

Changed rows: 0
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

### hold-the-line: rows 174 before, 174 after

| outcome | before | after |
|---|---|---|
| all | 47 | 47 |
| pass | 4 | 4 |
| lost | 123 | 123 |

Changed rows: 0
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

### long-way-round: rows 453 before, 453 after

| outcome | before | after |
|---|---|---|
| all | 79 | 79 |
| stuck | 41 | 36 |
| lost | 79 | 79 |
| refused | 252 | 257 |
| not reached | 2 | 2 |

Changed rows: 6
- slant: refused "There is nothing there to dig." -> refused "Ice and stone cannot be dug.": 1 rows, x 220-220, y 351-351
- slant: stuck -> refused "Ice and stone cannot be dug.": 5 rows, x 200-219, y 351-357
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

### home-before-dark: rows 1302 before, 1302 after

| outcome | before | after |
|---|---|---|
| all | 179 | 179 |
| stuck | 213 | 213 |
| lost | 85 | 85 |
| refused | 696 | 696 |
| not reached | 129 | 129 |

Changed rows: 0
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

## The other five

### dig-down: rows 384 before, 384 after

| outcome | before | after |
|---|---|---|
| all | 64 | 64 |
| stuck | 63 | 63 |
| refused | 257 | 257 |

Changed rows: 0
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

### stand-guard: rows 128 before, 128 after

| outcome | before | after |
|---|---|---|
| all | 69 | 69 |
| refused | 46 | 46 |
| not reached | 13 | 13 |

Changed rows: 0
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

### soft-landing: rows 1651 before, 1651 after

| outcome | before | after |
|---|---|---|
| all | 132 | 132 |
| pass | 383 | 383 |
| refused | 1136 | 1136 |

Changed rows: 0
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

### turn-back: rows 206 before, 206 after

| outcome | before | after |
|---|---|---|
| all | 92 | 92 |
| pass | 1 | 1 |
| stuck | 69 | 69 |
| refused | 27 | 27 |
| not reached | 17 | 17 |

Changed rows: 0
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

### two-ways-down: rows 1076 before, 1076 after

| outcome | before | after |
|---|---|---|
| all | 211 | 211 |
| stuck | 421 | 421 |
| lost | 24 | 24 |
| refused | 420 | 420 |

Changed rows: 0
New lost/stuck/timed-out rows (not lost, stuck or timed out before): 0

## Rest of the proofs (final rules = after_B.js)
- rules_fair 589 passed, 0 failed (554 as found; E1 3 red before the fix, ice-under-stair 22 red before the fix).
- fuzz, 1000 games a level, seeds 23 and 67: counts in fuzzcount.py output; the five stair-piece seeds (logs/fuzz_other_seeds.txt) fail the same way on before.js.
- solver reports for all ten levels are from the final rules; every designer solution passes, 10 home.
- Browser step not run (the lead does it).
