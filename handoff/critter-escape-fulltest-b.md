# Critter Escape: full test, list B
NOT READY: all runs are done and green; the independent check is going on (31 Dec, 21:20 Pacific).

List B of `burrow/game/tests/FULL_RUN.md`: the scenarios at 360x640 without home, and the clips.
Branch `work/critter-escape-fulltest-b`, cut from `studio` at 1ff8490 (the game is that of 9e6e55c, the lead's PACK).
The page tested: `sha256sum $B/index.html` = 0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a, the one the
queue names. `W=--with26`. Machine: a fresh two-core cloud machine; each run alone on it.

**In one line: no fault of the page found. 1004 of 1004 scenario checks pass at 360x640 after one mend to a test's set-up;
16 clip sheets made and looked at; two small things to look at by eye.**

## Done
| command | finished | time | result |
|---|---|---|---|
| 1. scenarios, 360x640, as the tests came | yes | 1391 s | 993 checks: 990 pass, 3 fail (P1, P1b, S3), no console or page error |
| 1 again, whole, after the mend below | yes | 1466 s | **1004 checks: 1004 pass, 0 fail** |
| 2. clips, the default sheets | yes | 119 s | 14 sheets; one broke (`c24_4_cards`); whole after the mend |
| 3. clips, `--only a7` | yes | 17 s | 2 sheets; one broke (`a7_1_all_games_three_places`); whole after the mend |

- 150 scenarios ran (49 of them the ones for 2.6). The 15 that did not are the "All games" ones, which need `--home` (list A).
- The two full runs agree check by check: the only differences are the three lines of the broken set-up and the 14 checks
  behind it that the second run reached.

### The one flag, five times: the tests' fault
- What failed: P1, P1b, S3, and the clips `c24_4_cards` and `a7_1_all_games_three_places`, all with "wanted two walkers left with
  eight home ... 1 walking", and again each time they were run alone.
- Where: `stuckPassed()` in `tests/lib/messy_play.mjs`, the set-up that brings Stand Guard to "passed and stuck". It waited until
  eight were COUNTED home and then wanted two lemmings still walking.
- Why now: since the last rules change (cde3d19; TAPS E1, 2.7) the longer wave goes to the eighth at the door, not the
  seventh. The same solution played on the rules alone, before and after that change: the eighth reaches the door at
  55.93 s both times; it is counted at 57.07 s before and at 57.93 s now, and the ninth reaches the door at 57.53 s. So the
  page does what TAPS says, and the set-up asked too late.
- The mend: the set-up now stops when the eighth REACHES the door. No check was changed or loosened. List A's chat found the
  same cause by itself and made the same mend (its commit c51f9b2); I took its wording, so the two branches have the same
  file and merge without a conflict. P1, P1b and S3 with that wording: 16 of 16; both clips whole. (The full second run
  was made with my own wording, which has the same stop.)

### The sheets
Every frame of all 16 sheets looked at, at full size. All ten start cards and the demos of Levels 6 to 10 show the
path-traced pictures; no flat picture anywhere; nothing cut off, nothing unreadable, no button on another.
- `03_pause_bar` did not show what its title says: the frame "And given while paused" was missing, and always has been (the
  sheet of 31 Dec 17:22 lacks it too). The script's fault: it looked for a walker after the pause, when nobody moves. Mended
  (`tests/lib/messy_clips.mjs`, it picks the walker first); the sheet now has its five frames and the Dig goes from 3 to 2.
- `c24_4_cards`, frame 2, looked wrong and is not: the guard stands half behind the stuck card. That is its first instant.
  Followed on: within a second the view lifts the guard clear of the card, a finger on it lands on the level, two taps
  release it and all ten get home.
- `c24_5_close_ups`, frames 7 to 9, looked wrong and is not: lemmings in a fresh Slant seem to stand in solid earth. They fill
  the passage; six seconds later, with nobody in it, it is there, dark brown, down to the stone.
- Seen and known, not reported again: the ice-blue chips over stone on First Snow.

## Not done
- The independent check.

## Checked (what, how, by whom, the numbers)
- The runs: by a Sonnet helper and by me; counted from the logs and the json files, which agree.
- The set-up's fault: by me, on the rules alone (above), and by list A's chat on its own.
- The sheets: by me.
- Loading, as the suite measured it (LD6r, both runs): Level 1 can be played 5.1 s after a first visit on the slow line (aim 6)
  and 0.3 s after a second one (aim 1).

## Not checked
- Anything with `--home` beyond the two a7 sheets (list A); random play (lists C and D); a real phone; sound by ear.
- The clips at `--size 360x640`: the sheet's command makes the first six at 390x844, and so did I (an earlier chat looked at
  them at 360x640 on 31 Dec).
- No sheet shows the opening look, the jump at the door close up, or the nine coats side by side: only the scenarios judge them.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Merge: `burrow/game/tests/lib/messy_play.mjs` (the same file as on list A's branch), `burrow/game/tests/lib/messy_clips.mjs`,
`burrow/playtests/2026-12-31-fulltest-b/` (three pictures), this note. Nothing of the page, the rules or the levels was touched.

Two small things, neither against TAPS, for you to take or leave:
1. Stripes under the level. On a 360x640 phone, when the view goes past the level's foot to lift somebody clear of the stuck
   card, a strip of vertical stripes shows beside and under the card and faintly through it: the picture's last row of
   pixels pulled downwards (`draw()` in `engine/view.js`, "its edge row is carried on"). To see it: Stand Guard, eight home, the
   last two held by a guard at the door, one second after the card comes. Pictures: `stuck_card_360.jpg` and
   `stripes_round_stuck_card_4x.jpg` in the folder above. A plain dark colour or a fade there would hide it.
2. The waiting hint outstays its use: after the player taps the speed button as it asks, "Tap 1× at the top to speed up." stays
   up to 4 seconds more (3.5 measured) while the button already says 2×. W1 gives every line its 4 seconds, so it is right by TAPS.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.

## Where things are
The logs, the json files and all sheets are on this chat's machine only, in `/home/claude/work/out/messy/full26/B/`; the commands in
`FULL_RUN.md` make them again.
