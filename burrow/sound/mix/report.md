# Step 5s: the sound of a level in play, measured (31 Dec)

Offline renders, 44.1 kHz stereo, through critter/engine/sound.js (style 3, tune B, page volume 0.8), events and layers as the page lists them under ?qa=1
while it plays each level's own solution (the demo, 1.7x pace). Scripts: collect.mjs, render.mjs, measure.py, draw.py, warm.mjs. Picture: mix_sheet.jpg.

## Per level (40 s)
| | L1 dig-down | L5 level1 | L7 hold-the-line | L1 paused 10-15 s |
|---|---|---|---|---|
| sounds listed | 68 | 74 | 36 | 58 |
| integrated LUFS | -21.0 | -21.2 | -20.5 | -21.7 |
| loudness range LU | 4.2 | 3.9 | 19.4 (the ending) | 4.2 |
| true peak dBFS | -6.4 | -6.5 | -6.2 | -5.0 |
| short-term LUFS, min..max (from 3 s) | -25.8..-18.0 | -25.9..-19.0 | -40.8 (after the end)..-18.2 | paused |
| samples >= 0.69 / > 0.5 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 42 |
| DC offset | 5e-7 | 4e-7 | 5e-7 | 1e-6 |
| largest sample-to-sample jump | 0.074 | 0.067 | 0.069 | 0.089 |
| most energy over 4 kHz in any second | 0.3 % | 0.4 % | 0.1 % | 0.5 % |
| effects minus tune+wind, median (range) dB | -1.1 (-8..+8) | -2.4 (-7..+5) | +0.2 (-5..+15) | |
| energy under 300 Hz: tune / effects / wind | 15 / 0.1 / 10 % | 14 / 0.1 / 10 % | 14 / 1.6 / 10 % | |

Compressor: constant +5.4 dB make-up gain, no gain reduction in play (input peaks about -12 dBFS, at the threshold). No pumping.

## Second by second (mix peak dBFS / RMS dBFS / effects minus tune+wind dB)
| s | L1 | L5 | L7 |
|---|---|---|---|
| 0 | -11 / -23 / -3.0 | -10 / -23 / -3.0 | -12 / -23 / -2.7 |
| 1 | -9 / -24 / -4.1 | -8 / -24 / -4.1 | -10 / -21 / -1.2 |
| 2 | -12 / -24 / -2.9 | -11 / -24 / -2.9 | -11 / -22 / -0.1 |
| 3 | -13 / -24 / -1.7 | -12 / -24 / -0.8 | -14 / -26 / -12.3 |
| 4 | -12 / -27 / -0.1 | -8 / -23 / 5.4 | -7 / -20 / 7.8 |
| 5 | -9 / -22 / -0.5 | -12 / -24 / -4.5 | -7 / -20 / 1.7 |
| 6 | -10 / -22 / -1.1 | -10 / -23 / -1.2 | -9 / -22 / 0.3 |
| 7 | -8 / -23 / 0.7 | -12 / -24 / -0.1 | -9 / -25 / -3.9 |
| 8 | -7 / -22 / 0.7 | -13 / -24 / -4.2 | -8 / -22 / -0.7 |
| 9 | -10 / -23 / 3.6 | -9 / -24 / 2.2 | -11 / -26 / -4.6 |
| 10 | -13 / -24 / -6.5 | -10 / -24 / -3.9 | -8 / -23 / -2.5 |
| 11 | -13 / -25 / -5.1 | -9 / -24 / -0.8 | -6 / -19 / 5.3 |
| 12 | -8 / -22 / 1.3 | -10 / -23 / -0.1 | -9 / -22 / 2.5 |
| 13 | -10 / -23 / -3.1 | -13 / -24 / -4.8 | -8 / -21 / 0.4 |
| 14 | -12 / -24 / -6.6 | -12 / -25 / -5.8 | -15 / -26 / - |
| 15 | -11 / -23 / -0.8 | -10 / -24 / -1.4 | -15 / -26 / - |
| 16 | -8 / -21 / -0.8 | -12 / -24 / -5.1 | -15 / -25 / - |
| 17 | -13 / -29 / -21.0 | -12 / -27 / -2.4 | -16 / -29 / - |
| 18 | -22 / -34 / - | -15 / -29 / 4.4 | -7 / -19 / 14.7 |
| 19 | -15 / -25 / - | -13 / -25 / -13.6 | -9 / -22 / 0.2 |
| 20 | -11 / -23 / -1.7 | -12 / -23 / -3.1 | -16 / -25 / - |
| 21 | -14 / -25 / - | -12 / -23 / -6.9 | -9 / -22 / 0.2 |
| 22 | -15 / -25 / - | -8 / -22 / -1.0 | -15 / -25 / - |
| 23 | -8 / -23 / -1.8 | -9 / -22 / -1.5 | -15 / -25 / - |
| 24 | -12 / -23 / -8.0 | -8 / -22 / -3.3 | -14 / -24 / - |
| 25 | -16 / -27 / - | -10 / -24 / -2.1 | -16 / -27 / - |
| 26 | -14 / -26 / - | -10 / -24 / -2.4 | -14 / -26 / - |
| 27 | -13 / -26 / - | -10 / -23 / -2.8 | -13 / -26 / - |
| 28 | -14 / -30 / - | -7 / -22 / 4.7 | -11 / -24 / 2.4 |
| 29 | -16 / -26 / - | -7 / -22 / 1.0 | -15 / -25 / - |
| 30 | -14 / -25 / - | -14 / -25 / - | -22 / -35 / - |
| 31 | -12 / -25 / -5.4 | -14 / -26 / - | -28 / -40 / - |
| 32 | -11 / -23 / -3.8 | -11 / -24 / -5.5 | -28 / -41 / - |
| 33 | -10 / -25 / -5.9 | -14 / -26 / - | -31 / -43 / - |
| 34 | -9 / -23 / -0.6 | -13 / -25 / - | -33 / -45 / - |
| 35 | -9 / -23 / -0.2 | -10 / -23 / 0.9 | -30 / -44 / - |
| 36 | -10 / -21 / 4.3 | -14 / -27 / -10.6 | -27 / -40 / - |
| 37 | -11 / -25 / 8.0 | -21 / -33 / - | -27 / -38 / - |
| 38 | -8 / -22 / 3.5 | -14 / -27 / - | -25 / -38 / - |
| 39 | -6 / -18 / 5.8 | -13 / -25 / - | -28 / -40 / - |

## Findings (cures not made)
1. The sound board measured every effect in the first instant of a new audio context, where Chrome's compressor has not settled (out/sound/render.mjs plays
   at time 0). In play several are louder: button +8 dB (loudest 100 ms -25.5 -> -17.4, peak -15.3 -> -5.0), build +3.7, slant +2.5, dig +2.6, tunnel +2.0 (warm.txt).
   The TRIM table (engine/sound.js:238) was set from the cold figures, so button (+7.0) is far too high. Seen: Resume click at 15.02 s of the paused render,
   peak -5.0 dBFS, the highest in any render. Cure: button trim 7.0 -> about -1; re-measure the trims with each sound played at t = 1 s.
2. Near-masked effects (none wholly buried; none under 30 % clear): L7 0.97 s out #1 (40 % of its energy 3 dB over tune+wind, D5 within 0.2 dB of the tune);
   L1 5.0 s job_dig (44 %, E5, +0.8 dB); L1 3.9 s out #4 (83 %, D5, +2.7 dB). Cause: these use the tune's own kalimba and scale (sound.js:146, 208, 210, 317).
   Cure: move 'out' and 'job_dig' up an octave (+5 scale steps).
3. No second in play over -10 or under -40 LUFS short-term; no hiss, clicks, pumping; no listed sound silent or dropped by the module. L7 from about 33 s is -38..-41
   (wind only) but the level is over. 0.4 s dips near 4.4, 18-19 and 28.6 s are the tune's own rests (sound.js TUNES.B).
4. Pause (L1): tune and wind are at -49 dB by 10.3 s and -84 by 10.4; digital silence to 15 s; back by 15.1. As SN5 says.
5. Observation, not in the brief's list: quiet overall (-21 LUFS, 3 dB spare under the -3.2 dBFS ceiling). Cure if wanted: master gain vol*0.8 -> vol*1.0 (sound.js:33, +1.9 dB).

## What this cannot tell
Whether it is pleasant, or too busy. A phone speaker cuts under about 300 Hz: about 15 % of the tune's energy (its low marimba) and under 2 % of the effects' lies there.
Demo pace (1.7x, slowing while it taps) is denser than a player at 1x, and the demo ends on the "watched" card: win10/win8 and the Play tap were not in these renders.
In a real visit the tune is already mid-phrase from the start card; here it starts at 0. Headless Chrome only, not Safari (its compressor may differ).
L1's 'pass' at 39.3 s runs past the 40 s window, so its masking was not measured.

## Step 5s-2: style 3 trims re-fitted warm (finding 1 cured; finding 2 and master volume left as they are)
Changed: critter/engine/sound.js line 238 only (style 3 TRIM numbers); original in before/sound.js. Table and fit: trim.mjs, trim.json.
Warm at t = 1, 5, 20 s agree within 0.03 dB (button, dig, out). All 29 effects within 0.08 dB of the board as a mean of 5 random seeds.
L1 mix before -> after: integrated -21.0 -> -21.4 LUFS; range 4.2 -> 3.5 LU; true peak -6.4 -> -7.3 dBFS; effects minus tune median -1.1 -> -2.6 dB; jump 0.074 -> 0.067.
Resume click peak, paused render: -5.0 -> -12.9 dBFS. Pack in pack/; check_packed 62 ok; proofs (proofs/, copy of p25/e/proofs.mjs) 63 of 63.
