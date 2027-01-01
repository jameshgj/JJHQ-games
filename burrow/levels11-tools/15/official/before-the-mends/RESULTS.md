# Level 15 official proofs
NOT CLEAN: a play WITHOUT the Dig wins (two Builds, 8 home, window about 0.05 s), and a few taken taps that are not Builds lose. Fuzz, sims and the demo are clean.

## 1. Sweep (`tests/sweep.mjs --all --spare`; sweep.txt, sweep.json; 731 s)
| job | rows | all | pass | refused | not reached | stuck | lost | timed out | demo could not go on |
|---|---|---|---|---|---|---|---|---|---|
| build1 | 43 | 14 | 0 | 29 | 0 | 0 | 0 | 0 | 0 |
| dig | 231 | 8 | 0 | 223 | 0 | 0 | 0 | 0 | 0 |
| build2 | 242 | 15 | 0 | 118 | 0 | 92 | 17 | 0 | 0 |
| tunnel | 288 | 4 | 0 | 284 | 0 | 0 | 0 | 0 | 0 |

Every stuck or lost row is a build2 row (the second Build given elsewhere). All bring 0 home. 109 rows, grouped:

| where | dir | early/turn | rows (stuck, lost) | what happened | why | could a player take it for sensible? |
|---|---|---|---|---|---|---|
| shore and first stair, x 321-436, y 370-400 | right | 12 early, 26 turn | 38, 0 | nobody home | last Build used on the first water; none left for the gap | yes, for a follower heading at the water or on the stair |
| shore x 320-340 (spare demo) | right | early | 4, 0 | nobody home in the row | the sweep put this tap in place of build2; it is really a first stair | not a real loss: the demo's own taps still win |
| hill by the snow patch, x 120-140, y 330 | left | 4 early, 3 turn | 7, 0 | nobody home; 1 fall in some | stair towards the shaft | yes: "bridge the shaft" |
| hill, x 144-215, y 330 | left | 15 early, 15 turn | 15, 15 | turn: 1 fall, stuck; early: 3 falls, lost | stair towards the shaft, no Build left | yes: the same wrong idea |
| top of the first chute, x 224-230, y 332-334 | left | 2 early, 2 turn | 2, 2 | 1 or 3 falls at x 54 | as above | less likely |
| shore and stair foot, x 334-403, y 382-400 | left | early | 16, 0 | nobody home; 1 fall in some | Build used on a turned lemming by the water | possibly |
| floor of the gap, x 232-270, y 603 | both | turn | 10, 0 | nobody home | a lemming that fell in builds; no Build left | yes: "build out of the hole". The row says "spare demo", but that only means the untouched demo wins; after this tap no Build is left |

Spare column otherwise: "spare 0" or none left (95 rows).

## 2. Points a to e
**a. The shaft** (mask.bin): open from the hill floor (y 330) to y 650-652 over x 14 to 53 (about 320 deep; rounded left wall at x 12-13). No solid and no water inside. Lip at x 54, y 330; clear above it up to y 224.

**b. No taps** (notaps.mjs): first death 8.3 s after the first lemming comes out (same at dt 1/30, 1/60, 1/24): water at x 383. Then 9.1, 11.0, 11.7, 13.6, 15.5, 16.3, 18.1, 18.9, 20.7 s; all ten drown. (sim.mjs --idle stops at 3 lost, 12.0 s.)

**c. Who digs** (`whodigs.mjs 3 3`; 280 plays per cell; homes)
| returner who digs | dt 1/30 | dt 1/60 | dt 1/24 |
|---|---|---|---|
| 1st | 10 (260), 7 (20) | 10 (280) | 10 (280) |
| 2nd | 9 (260), 8 (20) | 9 (272), 8 (8) | 9 (269), 8 (5), 7 (3), 6 (3) |
| 3rd | 8 (260), 7 (20) | 8 (280) | 8 (273), 7 (4), 6 (3) |
| 4th | 7 (280) | 7 (280) | 7 (277), 6 (3) |
| nobody (20 plays) | 7 | 7 | 6 (8), 7 (12) |

All levels lost by the 1st to 3rd digging (under 8) are at the far end of the snow, dig place xd 96.7. Replay: `play({dt:1/30,o:{xb1:318.3,k:1,xd:96.7}})` in lib15: 7 home. With xb1 345 none fails (farend.mjs).

| seconds (times.mjs) | value |
|---|---|
| 1st returner on the patch; steps on after first lemming out | 1.6 s; 14.2 to 19.2 s |
| 2nd | 1.7 s; 19.9 to 25.0 s |
| 3rd | 1.6 s; 21.5 to 26.3 s |
| 4th (only at dt 1/24) | 1.7 s; 27.3 to 28.2 s |
| lemming 0 on the shore, Build 1 taken (x 318 to 383) | 2.9 s |
| lemming 0 before the gap, Build 2 taken (x 334 to 270) | 2.8 to 2.9 s |

**d. Wrong firsts** (every.mjs, dt 1/30; taps refused / taken)
| tap | refused | taken, and what happens |
|---|---|---|
| first Build on the hill | 151 / 0 | |
| first Build in the chutes | 357 / 0 | |
| second Build on the hill, walking left | 24 / 371 | all taken: stuck, 0 home (wrong idea) |
| second Build in the first chute | 1145 / 29 | taken ones (walking left, x 224-232): stuck, 0 home |
| Dig off the patch | 2926 / 0 | none (but see xb1 375 below) |
| Tunnel on the hill towards the shaft | all / 0 | |
| Tunnel in the pit towards the shaft | 56 / 0 | none at dt 1/30, xd 112; see below for the ones taken |

Tempting wrong ideas: second stair from a returner at x 190 to 56 (wrongidea.mjs): always stuck, 0 home (0 or 3 lost). No pit at all (nopit.mjs: first stair by #0 to #3, x up to 377.5): at most 7 home in 7150 two-stair plays and in the per-frame first stair runs. Its first-stair places stop at x 377.5, which is why it missed the win below.

**e. One tap anywhere** (`every.mjs` n=1; official/every/*.txt). Non-Build taps: taken with under 8 home. Full list with replay numbers: official/bad_taps.txt.
| run | dt 1/30: refused / ten / under 8 | dt 1/60: refused / ten / under 8 |
|---|---|---|
| dig | 2926 / 31 / 0 | 5850 / 60 / 0 |
| tunnel | 4603 / 45 / 0 | 9199 / 85 / 1 |
| tunnel, pit at 135 | 4501 / 34 / 0 | 8999 / 68 / 1 |
| tunnel, pit at 125 | 4522 / 39 / 1 | 9033 / 73 / 1 |
| tunnel, pit at 115 | 4624 / 45 / 0 | 9236 / 87 / 1 |
| tunnel, pit at 105 | 4571 / 49 / 0 | 9139 / 96 / 1 |
| tunnel, pit at 97 | 4670 / 43 / 0 | 9336 / 85 / 0 |
| dig, Build 1 at 320 | 2335 / 31 / 0 | 4669 / 60 / 0 |
| tunnel, Build 1 at 320 | 3979 / 45 / 0 | 7950 / 85 / 1 |
| dig, Build 1 at 345 | 2926 / 31 / 0 | 5850 / 60 / 0 |
| tunnel, Build 1 at 345 | 4603 / 45 / 0 | 9199 / 85 / 1 |
| dig, Build 1 at 375 | 3669 / 31 / **17** | 7335 / 60 / **34** |
| tunnel, Build 1 at 375 | 6701 / 320 / 0 | 13395 / 633 / 1 |

No run had an 8 or 9.
- **Dig on the first stair's far end** (Build 1 at 375): x 383.1 to 384.5, y 397, lemming 2, t 11.5 to 14.7 s, either direction: taken, 7 home, 3 fall down the shaft. Replay: `O='{"xb1":375}' node every.mjs dig 1 1/30`.
- **Tunnel towards the shaft, by the digger** (1 frame each): walking left in the pit, lemming 1, x = where it is just as the pit is made (111.8 at xd 112, t 21.32 at dt 1/60; 124.4, t 21.97 at dt 1/30, xd 125): taken, stuck, 7 home.

A dig here covers only x 111 to 136 (the able player digs at 112); nearer the shaft is covered by the sweep (x 99-135 all home) and by point c.

Builds, by place (dt 1/30; taken taps: ten / 8-9 / under 8; refused not counted)
| place | which Build | ten / pass / lost or stuck |
|---|---|---|
| shore, walking right | first | 37 / 7 / 0 |
| cellar floor, walking left | second | 16 / 13 / 0 |
| second chute, walking left | second | 18 / 16 / 0 |
| tunnel or hollow (x 314-318) | second | 6 / 0 / 0 |
| shore right; shore left (x 330-348) | second | 0 / 0 / 330; 68 |
| first stair, right; left | second | 0 / 0 / 813; 136 |
| hill left of burrow; snow patch; burrow to chute (all left) | second | 0 / 0 / 230; 68; 73 |
| first chute, left (x 224-232) | second | 0 / 0 / 29 |

## 3. Solver (`solve.mjs`, 20000 sims, seed 1; solve*.txt and .json)
| tray | job sets that win | cheapest | winning runs |
|---|---|---|---|
| as built | build x2; dig + build x2; dig + tunnel + build x2 | build x2, home 8 | 1634 |
| no Dig | build x2 | build #0 @8.83, #3 @21.4, home 8 | 304 |
| no Tunnel | build x2; dig + build x2 | build x2, home 8 | 490 |
| one Build | none | | 0 |

**A win lacks the Dig.** Designer: 10 home, 85.7 s, tightest tap Dig (safe 0.5 s late).
Replay: `node official/replay_nodig.mjs 0` (also dt 1/60): Build on lemming 0 at t 8.83 as it steps off the shore (x 382.5, y 402), then Build on lemming 3 at t 21.53 in the second chute walking left (x 337, y 570). 8 home, 2 fall down the shaft. At dt 1/24 that plan's second tap is refused.
Width (nodig_quick.mjs; #3 building at 22.8 s): first Build passes only at x 382.1 to 382.9: dt 1/20 1 frame, 1/24 0, 1/30 1, 1/47 2, 1/60 3, 1/120 5 (about 0.05 s).
The second Build is wide (nodig_window_30.txt): lemming 3, second chute to hollow, x 342 to 270, t 21.3 to 24.2 s. nodig_window.mjs was stopped part way at dt 1/60 (frames up to x 382.14) and not run at 1/24.

## 4. Fuzz (`fuzz_rules.mjs --games 1000`)
| seed | won | lost | stuck at 400 s | failed games |
|---|---|---|---|---|
| 13 | 137 | 563 | 300 | 0 |
| 59 | 140 | 538 | 322 | 0 |
| 17 | 147 | 544 | 309 | 0 |
| 71 | 140 | 519 | 341 | 0 |

## 5. Sims and demo
| run | result |
|---|---|
| sim.mjs | 10 home, 85.4 s, passed |
| sim.mjs --to-end | 10 home |
| sim.mjs --idle | 0 home, 3 lost at 12 s, not passed |
| demo.js and able player, dt 1/20, 1/30, 1/47, 1/60 (demo4.mjs) | 10 home each time, 4 of 4 taps |
