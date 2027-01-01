# Independent check of list A: my working notes
20:58 started. Second full run is going on (sc390_home_2.out): no browser until times2.txt says "all done".
## Done
- 1a: packed again into check/pack: 44 files, identical to $B; index.html 0720bc7a...; working copy = branch copy; against 9e6e55c only tests/lib/messy_play.mjs differs (+7 -5).
- 1b: own counts (first word of each line): sc390_home 1189 PASS 4 FAIL 0 ERR 42 NOTE; rt 39 PASS 3 NOTE; packed 62 ok; packed_http 62 ok; mend 390 23 PASS; mend 360 16 PASS. All = summing lines = note.
- 1c: 165 scenarios registered (one tag, Z1c, used twice), all 165 selected by the switches (49 v26); every one left at least one PASS/FAIL line (tools/tags.mjs, tools/align.mjs; A7e-k, LD4a/b, REPLAY-e/f matched by hand).
## Next
2 (rules probe of the reds, the mend), 3a (code of six checks), then with the browser 3b, 4, 5.
- 2: my own rules probe (tools/reds.mjs): as they are, 8th reaches the door 55.93 (home 7, two walking), home becomes 8 at 57.93 (9th in the doorway, one walking; 58.00 in 0.1 s steps = the trace); older stay: 57.07, two walking. = the note's table. Mended recipe: stuck 22.1 s later, home 8, passed, guard 9, walker 0, lost 0; works for taps up to 1.5 s late. The diff touches stuckPassed only; the wait is stricter (stuck AND home 8). Test's fault: confirmed. Two sheets looked at: right (at 360x640 the penned walker is behind the stuck card, the guard half).
- 2 (checks behind the mend): scenarios.mjs untouched; S3, P1, P1b, A7f ask what they asked.
- 3a read: cardChecks/S1, S3, S5, S5b, G1, P4/barOnly, LD3c + cardLook, Z2. Holes seen: S1/S5 "does not block taps" taps only the middle of the screen, never through the card; no check in list A looks whether a level's picture is the path-traced one (LD3c: only that two files are asked for, Levels 1 and 5).
- Ten packed start.jpg = the sources and none is its start_flat.jpg.
- tools/breaks.mjs made broken/b1..b7 (tags S3, G1, LD3a, Z2, SN2a; b6 and b7 are for the two holes). NOT RUN YET (waits for the second full run).
- Page remark: failed card says "The picture did not load. Check your connection." (TAPS LD4 has the first sentence only).
## Next: run breaks, part 4 script (tools/eyes.mjs), part 5 compare.
- Note checked: machine, times (1887/180/38/38/103/69 s), LD6r 5.10/0.36, e1 table: all as the files say. TAIL 0.25 s is in the page since 12:19 on 31 Dec (a6f1da3, 2.6); the TAPS sentence "ends at that same step" and both printed phrases were written at 14:07 (f23fe8d): so wrong from the day they were written, not "since 2.7".
- tools/eyes.mjs (part 4: ten | dig | guard) and tools/compare.mjs (part 5) written, not run yet.
- 21:29 second full run ended: 1210 checks, 1210 PASS, 0 FAIL, 0 ERR (own count); against the first: 4 red lines gone, 17 names new (all behind stuckPassed), 4 S1 names once more, no other check differs (tools/compare.mjs).
- 3b: b1_finish red S3 (3), b2_guard red G2 (3), b3_loading red LD3 (5), b4_close red Z2 (7), b5_sound red SN2 (2). b6_cardblocks: S1,S5 25/25 GREEN = hole; b7_flat: LD3a 17/17 and check_packed 62 ok GREEN = hole.
- 4: ten levels opened on the real page (sheet_ten_levels.jpg): all path-traced, no fault, window.__demo exists without ?qa=1.
- 4: Dig Down won by real touches on the real page (10 home, 1:18), no fault but Chrome's own /favicon.ico; sound: no audio context before the first tap, running after, loudness 0.069 in play, 0 in pause, 0 with the button off, 0.09 on again; "All games" on the end card led to /games/. Guard given, tapped once, twice: right. Opening on the real clock: close 1.27/1.31 s, out 1.19 s, clock starts as it ends. Stuck card: a touch on its words went through to the level (let go), "Start again" did not ask.
  Sheets: sheet_ten_levels, sheet_dig_down, sheet_guard_and_whole_levels, sheet_opening_and_stuck (.jpg)
- Own runs after the second run: rules_fair 589/0; check_packed on my pack 62 ok from disk, 62 ok --http; real-time set 39/39 (LD6r 4.97 s / 0.30 s).
- Extra looks: G6 on First Snow (x -11.3) refused, "That is the edge of the level.", 2 guards still; LD4 card after 2 requests: "The picture did not load. Check your connection.", sound, Try again, All games.
## ALL DONE. Report handed to the caller.
