# Critter Escape: full test, list A
NOT READY: everything in the list has run and nothing in the page is at fault so far; still open are the second full run on the mended test and the independent check.

List A of `burrow/game/tests/FULL_RUN.md`: the scenarios at 390x844 with home, the real-time checks alone, the packed
check from disk and served. Queue row FA.

- Branch `work/critter-escape-fulltest-a`, cut from `studio` at 8649b10 (the queue line only; the build is 9e6e55c).
- The page: packed here from this clone as section 0 says; `index.html` sha256
  0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a, the one the queue's PACK row names.
- `W=--with26` (the sheet says so; its check for 2.6 was skipped, as it says).
- The machine: its own, two cores (Xeon, 2.1 GHz), 7 GB, nothing else running. `toolkit/setup.sh --no-blender --no-assets`:
  READY in 64 s (rules_fair 589 passed, 0 failed; its own packed check 62 ok).

## Done
| command | finished | time | result |
|---|---|---|---|
| 1. scenarios, 390x844, home, `--with26` | yes, 20:13 to 20:45 | 1887 s | 1193 checks, 1189 pass, 4 fail (one cause, a test's set-up: below) |
| 2. the real-time set, alone | yes, 20:45 to 20:48 | 180 s | 39 checks, 39 pass |
| 3. `check_packed` from disk | yes | 38 s | 62 ok, 0 FAIL |
| 4. `check_packed --http` | yes | 38 s | 62 ok, 0 FAIL |
| the four red tags again, set-up mended (`--only A7f,P1,S3`) | yes | 103 s | 23 checks, 23 pass |
| the same at 360x640 without home (`--only P1,S3`) | yes | 69 s | 16 checks, 16 pass |
| command 1 once more, whole, on the mended tests | RUNNING since 20:57 | | |

No console or page error in any scenario (no `ERR` line). Level 1 on the slow line: playable 5.10 s after a first visit,
0.36 s after a second (`LD6r`, alone; the aims are 6 and 1).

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
Lists B and the clips use the same set-up (`P1`, `P1b`, `S3` at 360x640; the sheets `c24_4` and `a7_1`): without this file
they stop in the same way. With it both sheets were made here and the two moments look right.

## Not done
- The second full run (running) and the independent check.

## Checked (what, how, by whom, the numbers)
- The four commands: run by me as the sheet writes them, one after another, nothing beside them.
- The cause of the reds, the mend and its runs: a Sonnet helper; the diff read by me.

## Not checked
- Everything that is not list A: 360x640 in full, random play, `phone_qa`, the clips (lists B, C, D); any real phone; sound
  by ear; a real slow network.
- What the suite itself says it did not judge (its NOTE lines): how flat the stand-in picture is (LD3); the count of dig,
  tunnel and slant sounds for each stroke (SN2); what `navigator.audioSession` says with `?qa=1` (SN6); a full-size lemming
  beside a little one in the poses dig, build and tunnel (C3b: none was seen in those poses).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- MERGE: `burrow/game/tests/lib/messy_play.mjs` (one function, `stuckPassed`) and this note. Nothing else was changed.
  Another list's chat may have met the same red and mended the same function its own way: take one.
- ONE SENTENCE OF TAPS IS OUT OF DATE, the page is right as it is: "E1. The home count ticks when the rules count a
  lemming home. Today the picture of going in ends at that same step." The count is so; the picture runs on 0.25 s after
  it (`TAIL` in `engine/view.js`; measured 0.20 to 0.25 s for all ten on Dig Down; the end card waits for the last one).
  Suggested: "The picture of going in runs on about a quarter of a second after it."
- Two fixed phrases in the notes that `scenarios.mjs` prints say the wrong thing since 2.7 (they are notes, no check hangs on
  them; not changed): "(the picture ends with the count, it does not run on after it)" beside E1's "0 of 10 left ...", and
  "(TAPS does not mention a longer stay)".

## For James
Nothing.

## Tools added
None.
