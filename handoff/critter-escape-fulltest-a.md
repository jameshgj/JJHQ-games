# Critter Escape: full test, list A
READY: list A has run in full and the finished build passes it: 1210 of 1210 scenario checks, 39 of 39 on the real clock, 62 and 62 packed; one wording on a card differs from TAPS (LD4) and is the lead's to settle.

List A of `burrow/game/tests/FULL_RUN.md`: the scenarios at 390x844 with home, the real-time checks alone, the packed
check from disk and served. Queue row FA.

- Branch `work/critter-escape-fulltest-a`, cut from `studio` at 8649b10 (the queue line only; the build is 9e6e55c).
- The page: packed here from this clone as section 0 says; `index.html` sha256
  0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a, the one the queue's PACK row names.
- `W=--with26` (the sheet says so; its check for 2.6 was skipped, as it says). `V26_TRY` was not set.
- The machine: its own, two cores (Xeon, 2.1 GHz), 7 GB, nothing else running. `toolkit/setup.sh --no-blender --no-assets`:
  READY in 64 s (rules_fair 589 passed, 0 failed; its own packed check 62 ok).

## Done
| command | finished | time | result |
|---|---|---|---|
| 1. scenarios, 390x844, home, `--with26` | yes | 1887 s | 1193 checks, 1189 pass, 4 fail (one cause, a test's set-up: below) |
| 2. the real-time set, alone | yes | 180 s | 39 checks, 39 pass |
| 3. `check_packed` from disk | yes | 38 s | 62 ok, 0 FAIL |
| 4. `check_packed --http` | yes | 38 s | 62 ok, 0 FAIL |
| the four red tags again, set-up mended (`--only A7f,P1,S3`) | yes | 103 s | 23 checks, 23 pass |
| the same at 360x640 without home (`--only P1,S3`) | yes | 69 s | 16 checks, 16 pass |
| COMMAND 1 ONCE MORE, whole, on the mended tests | yes | 1926 s | **1210 checks, 1210 pass** |

No console or page error in any scenario. Level 1 on the slow line (`LD6r`, alone): playable 5.10 s after a first visit and
0.36 s after a second; the aims are 6 and 1. None of the things listed as "known and open" showed itself in this list.

### The four reds: the test's fault, mended
`A7f`, `P1`, `P1b` and `S3` stopped before their checks with the same words: "wanted two walkers left with eight home
(time 58.0, ..., home 8, lost 0, ..., 1 walking)". All four use one set-up, `stuckPassed()` in `tests/lib/messy_play.mjs`:
it played Stand Guard until eight were COUNTED home and then wanted two still walking, one to be made a guard, one penned
behind it. Since 31 Dec the lemming that makes the pass mark is the one that stays 0.85 s longer at the door (TAPS 2.7, "E1, E2":
"the one whose arrival makes the pass mark"), so the ninth walks into the doorway before the count says eight.
On the rules alone (Stand Guard's own solution, 1/30 s steps; the older rule put back in a copy for the comparison):

| rules | moment | time | home | in the doorway | walking |
|---|---|---|---|---|---|
| as they are | the eighth reaches the door | 55.93 | 7 | the eighth | two |
| as they are | home becomes 8 | 57.93 | 8 | the ninth | one |
| longer stay to the seventh (as before) | the eighth reaches the door | 55.93 | 6 | the seventh, the eighth | two |
| longer stay to the seventh (as before) | home becomes 8 | 57.07 | 8 | nobody | two |

The page does what TAPS says, and S1 and S3 do not ask for the old timing. THE MEND (the only change to a test): the
set-up stops when the eighth has REACHED the door, home or in the doorway; and it then waits for "stuck, with eight
home" where it waited for "stuck". No check was changed.
LIST B MEETS THE SAME RED without this file: `P1`, `P1b`, `S3` at 360x640, and the clip sheets `c24_4` and `a7_1`. With it
the tags are green at that size and both sheets were made here. Sheet `c24_4` is taken 0.3 s after the stuck card comes, so
the guard looks hidden behind the card at 360x640: 2 s later the view has moved and both lemmings stand clear of it, at
both sizes, and two touches send the guard walking (measured here). Not a fault.

## Not done
- Nothing of the list is left open.

## Checked (what, how, by whom, the numbers)
- The runs: started by me as the sheet writes them, one after another, nothing beside them but reading. The cause of the
  reds, the mend and its first runs: a Sonnet helper; the diff read by me.
- THE INDEPENDENT CHECK: an Opus helper that built and ran none of it, told to show the claim false. It could not.
  - Build: packed again, 44 files, all identical. Every count in the table above counted again by its own script: equal.
    All 165 scenarios these switches select (49 of them for 2.6) left at least one result; none was skipped silently.
  - The reds: its own probe of the rules gives the same table; the mended set-up reaches the moment S1 and S3 speak of.
  - The second full run against the first: no check that is in both changed; the 4 red lines are gone, 21 lines are new,
    all behind the mended set-up. The real-time set (39 of 39; 4.97 s and 0.30 s) and both packed checks (62, 62) run once more by it.
  - Is green really green? It broke copies of the page on purpose. Red as they should be: no "Finish here" (`S3`, 3 red); a
    second tap that does not release the guard (`G1`, 3); "Play" while the picture is still coming (`LD3a`, 5); a close-up
    too small (`Z2`, 7); no `home` sound (`SN2a`, 2). Green though broken: two holes in the tests, below.
  - The real page, without `?qa=1`, on the real clock, by real touches, with a script of its own: all ten levels stand on
    their path-traced pictures 2 s after opening, none on the flat one; Dig Down won by touches, ten home in 1:18; the
    close-up, the pull back, the guard's mark, the pause bar, the jump at the door, the end card, "All games", the sound
    button and the pause's quiet all as TAPS says; no error but Chrome's own request for `/favicon.ico`.
- I looked at its picture sheets, and took the LD4 card on the real page myself.

## Not checked
- Everything that is not list A: 360x640 in full, random play, `phone_qa`, the clips (lists B, C, D); any real phone; sound
  by ear; a real slow network. On the real page only Dig Down was played to its end (the scenarios win all ten by taps).
- What the suite itself says it did not judge (its NOTE lines): how flat the stand-in picture is (LD3); the count of dig,
  tunnel and slant sounds for each stroke (SN2); what `navigator.audioSession` says with `?qa=1` (SN6); a full-size lemming
  beside a little one in the poses dig, build and tunnel (C3b: none was seen in those poses).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
MERGE: `burrow/game/tests/lib/messy_play.mjs` (one function, `stuckPassed`), this note, and the results folder
`burrow/playtests/2026-12-31-fulltest-a/`. Nothing else was changed. Another list's chat may have met the same red and
mended the same function its own way: take one. No pull request was opened (`WORKERS.md`: branch and note).

To settle:
1. LD4, THE ONE PLACE WHERE THE PAGE AND TAPS DIFFER. TAPS: 'the card says "The picture did not load." with one button,
   "Try again".' The page says "The picture did not load. Check your connection." (`engine/view.js`, line 614). Steps: open any
   level with its `start.jpg` refused; after the second refusal the card comes. "Try again" then works. Either the three words
   go or TAPS takes them. The LD4 check passes because it looks for the first sentence only.
2. ONE SENTENCE OF TAPS IS WRONG, the page is right: "E1. The home count ticks when the rules count a lemming home. Today
   the picture of going in ends at that same step." The picture runs on 0.25 s after the count (`TAIL` in `engine/view.js`, in the page
   since 2.6; measured 0.20 to 0.25 s for all ten on Dig Down; the end card waits for the last one). E2's "about 1.4
   seconds" already says so. Suggested: "The picture of going in runs on about a quarter of a second after it."

Holes in the tests, for the next version (the page is right on both today, seen on the real page):
3. `S1` and `S5`, "the card does not block taps on the level", tap the middle of the screen, never the card. A copy whose stuck
   and too-many-lost cards swallow taps passes 25 of 25. A tap on the card's words would do it.
4. Nothing in list A notices a level that ships with its flat picture, which the sheet calls a fault. A copy with Level 1's
   `start.jpg` replaced by its flat drawing passes `LD3a` and `check_packed`. Comparing each packed `start.jpg` with the
   level's `start_flat.jpg` in `check_packed` would do it.

Small:
5. Two fixed phrases in the notes `scenarios.mjs` prints say the wrong thing (no check hangs on them; not changed): "(the
   picture ends with the count, it does not run on after it)" beside E1's "0 of 10 left ...", and "(TAPS does not mention a
   longer stay)".
6. `window.__demo`, `__step`, `__give` and `__reset` are there without `?qa=1` too (`engine/view.js`, line 1702); TAPS heads that section
   "only when the address has `?qa=1`". Nothing a player can reach by tapping.

To look at, in `burrow/playtests/2026-12-31-fulltest-a/`: `sheet_ten_levels.jpg`, `sheet_dig_down.jpg` (its two "pull back" shots still show
the close-up, because taking a picture slows the page; the real pull back is in the next), `sheet_opening_and_stuck.jpg`,
`sheet_guard_and_whole_levels.jpg`, `stuck-card-two-sizes-and-failed-picture-card.jpg`. Beside them `logs/` (every run), `check-notes.md` and
`check-tools/` (the checker's scripts; `breaks.mjs` makes the broken copies, `eyes.mjs` plays the real page).

## For James
Nothing.

## Tools added
None.
