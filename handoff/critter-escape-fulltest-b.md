# Critter Escape: full test, list B
READY: list B is run, judged and independently checked; no fault of the page against TAPS was found.

List B of `burrow/game/tests/FULL_RUN.md`: the scenarios at 360x640 without home, and the clips.
Branch `work/critter-escape-fulltest-b`, cut from `studio` at 1ff8490 (the game is that of 9e6e55c, the lead's PACK).
The page tested: `sha256sum $B/index.html` = 0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a, the one the
queue names. `W=--with26`. Machine: a fresh two-core cloud machine; each run alone on it.

**In one line: 1004 of 1004 scenario checks pass at 360x640 after one mend to a test's set-up; 16 clip sheets, all whole;
three small things to look at by eye (below).**

## Done
| command | finished | time | result |
|---|---|---|---|
| 1. scenarios, 360x640, as the tests came | yes | 1391 s | 993 checks: 990 pass, 3 fail (P1, P1b, S3), no console or page error |
| 1 again, whole, after the mend below | yes | 1466 s | **1004 checks: 1004 pass, 0 fail** |
| 2. clips, the default sheets | yes | 119 s | 14 sheets; one broke (`c24_4_cards`), whole after the mend |
| 3. clips, `--only a7` | yes | 17 s | 2 sheets; one broke (`a7_1_all_games_three_places`), whole after the mend |

- 150 of the 165 scenarios ran (49 of them the ones for 2.6). The other 15 are the "All games" ones, which need `--home` (list A).
- The two full runs agree check by check. The only differences are the three lines of the broken set-up and the 14 checks
  behind it, which the second run reached.

### The one flag, five times: the tests' fault
- What failed: P1, P1b, S3, and the clips `c24_4_cards` and `a7_1_all_games_three_places`, all with "wanted two walkers left with
  eight home ... 1 walking". The three scenarios failed the same way in all six runs alone that followed.
- Where: `stuckPassed()` in `tests/lib/messy_play.mjs`, the set-up that brings Stand Guard to "passed and stuck". It waited until
  eight were COUNTED home and then wanted two lemmings still walking.
- Why now: since the last rules change (cde3d19; TAPS E1, 2.7) the longer wave goes to the eighth at the door, not the
  seventh. The same solution played on the rules alone, before and after that change: the eighth reaches the door at
  55.93 s both times; it is counted at 57.07 s before and at 57.93 s now, and the ninth reaches the door at 57.53 s. So the
  page does what TAPS says, and the set-up asked too late.
- The mend: the set-up now stops when the eighth REACHES the door. `scenarios.mjs` is untouched; no check was changed or loosened.
  List A's chat found the same cause by itself and made the same mend (its commit c51f9b2); I took its file, so the two
  branches hold the same `messy_play.mjs` and merge without a conflict.
- What ran with which file: the full second run used my own wording, which has the same stop. List A's file also waits for
  exactly eight home, which is stricter; with it ran P1, P1b and S3 (16 of 16), the two clips, and the checker's 79 checks.

### The sheets
All 110 frames looked at twice, by me and by the checker, each without the other's list. All ten start cards show the
path-traced pictures, and so do the demos of Levels 6 to 10; no flat picture anywhere; nothing cut off, nothing unreadable.
Two things in the sheets were wrong, both the script's fault, mended in `tests/lib/messy_clips.mjs`:
- `03_pause_bar` never had the frame "And given while paused" (the sheet of the afternoon of 31 Dec lacks it too): the script looked
  for a walker after the pause, when nobody moves. It now picks the walker first; five frames, and the Dig goes from 3 to 2.
- Labels: `c25_1` showed Level 6's demo already over under "part way through" (now taken 12 s on, the others 25 s); `c24_3` and
  `c24_5` said "ice" and "a dig" where a Slant stops on stone. (Made after the check, on its advice: I ran these three sheets
  again and looked at them; the checker has not seen them.)

Looked wrong and is right (followed on in the page):
- `c24_4`, frame 2: the guard is half behind the stuck card. That is 0.3 s after the card came; at the very first instant
  only its mark may show. Within a second the view lifts the guard clear, a finger on it lands on the level at any moment,
  two taps release it, and all ten get home.
- `a7_2` and others: the band is under the pause bar. That is the instant of the tap; one second later nobody is (P4).
- `c24_5`, frames 7 to 9: lemmings in a fresh Slant seem to stand in solid earth. They fill the passage; with nobody in it, it
  is there, dark brown, down to the stone.
- Seen and known, not reported again: the ice-blue chips over stone on First Snow.

## Not done
- Nothing of list B is left open.

## Checked (what, how, by whom, the numbers)
- The first run, the clips as they came, and the six runs alone: a Sonnet helper, counted from the logs and the json files. The
  second full run, the clips made again and the probes above: me.
- THE INDEPENDENT CHECK, by an Opus helper that had no part in it: the sheets before reading this note; the cause of the
  flag worked out anew on the rules alone (the same answer); its own run of P1, S3, S1, E1, E2, H1, G4 at 360x640 with the
  files as handed back: 79 checks, 79 pass; Stand Guard to "passed and stuck" three times by real taps at the guard's own
  place, twice on the stopped clock and once on the real one, each ending "All ten home!"; the opening look on all ten levels at
  360x640 (critter whole, clear of the bars, clock at 0:00 until the picture rests); a recount of both full runs. Verdict:
  READY. Its ten corrections to this note are in it.
- Loading, as the suite measured it: Level 1 can be played 5.1 s after a first visit on the slow line with html, js and json
  gzipped (aim 6), 0.3 s after a second one (aim 1) (LD6r, both runs). LD1's own figure, 9.7 s, is with nothing compressed and is
  not held to that aim.

## Not checked
- "All games" beyond the two a7 sheets (list A); random play (lists C and D); a real phone; sound by ear.
- Sizes: eleven sheets are at 360x640 and five (01, 02, 03, 05, 07) at 390x844, as the sheet's command makes them.
- No sheet shows the opening look (only its last hop, in `07`), the jump at the door close up, or the nine coats side by side.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Merge: `burrow/game/tests/lib/messy_play.mjs` (the same file as on list A's branch), `burrow/game/tests/lib/messy_clips.mjs`,
`burrow/playtests/2026-12-31-fulltest-b/` (four pictures), this note. Nothing of the page, the rules or the levels was touched.

Three small things a player can see. TAPS says nothing about the first two; the third is right by TAPS. Yours to take or leave:
1. The picture jumps when the stuck card goes. Stand Guard, eight home, the last two held by a guard at the door: tap the guard
   twice, and as the card goes the whole level drops in a single frame (35 px at 360x640 and 28 px at 390x844 on the stopped
   clock; the checker saw 53 and 45 on the real clock). While the card is up the view may go past the level's foot by the
   card's height; when it goes, `inside()` in `engine/view.js` takes that back at once instead of easing. Picture:
   `jump_when_card_goes_360.jpg` in the folder above.
2. Stripes under the level, in the same moment, at 360x640 and at 390x844: beside and under the stuck card, and faintly through
   it, the picture's last row of pixels is pulled downwards (`draw()` in `engine/view.js`, "its edge row is carried on"). A plain
   dark colour or a fade there would hide it. Pictures: `stuck_card_360.jpg`, `stripes_round_stuck_card_4x.jpg`.
3. The waiting hint outstays its use: after the player taps the speed button as it asks, "Tap 1× at the top to speed up." stays
   up to 4 seconds more (3.5 measured) while the button already says 2×. W1 gives every line its 4 seconds.

For the next pass of the tests (not done: outside this list):
- With the mend the second Guard is given at seven home, so by the checker's reading no scenario gives a job after the pass mark
  any more. It tried that by hand: Guard and Dig are both taken. One line in scenario S2 would keep it covered.
- The tests' tap helper drags the view clear of a card before it taps, so no scenario would notice a guard that stays hidden
  under the stuck card. One check, tapping at the guard's own place a second after the card, would.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.

## Where things are
The logs, the json files and all sheets are on this chat's machine only, in `/home/claude/work/out/messy/full26/B/`; the commands in
`FULL_RUN.md` make them again.
