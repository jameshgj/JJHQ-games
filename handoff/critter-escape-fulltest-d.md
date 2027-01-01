# Critter Escape: full test, list D
NOT READY: the three runs are done, every level is won by real touches at both sizes and the page shows no fault; still to come are the two `phone_qa` runs once more in full with the final test, and the independent check (note of 31 Dec 23:00 Pacific).

Queue row FD. Brief: `burrow/game/tests/FULL_RUN.md`, list D. Branch `work/critter-escape-fulltest-d`, cut from `studio` at 2cbfb02; the
game files are those of 9e6e55c, the PACK commit. Packed as section 0 says: `index.html` sha256
`0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a`, the one the queue names. `W=--with26`, `--http` on the `phone_qa` lines.

## Done
| run | time | result |
|---|---|---|
| setup (`--no-blender --no-assets`) | 61 s | READY; rules_fair 589 passed, check_packed 62 ok |
| random play, 360x640, no home, 10 a level, seed 43001 | 1049 s | 100 games, 8113 actions: 93 clean, 7 flagged, 2 distinct failures, both C3: the TEST's fault, mended |
| the same 100 games with the mended test | 1000 s | 100 clean, 0 flags |
| `phone_qa fix 390` | 1061 s | 20 ok, 1 FAIL: the win of Level 10: the TEST's fault, mended |
| `phone_qa fix 360` | 1056 s | 20 ok, 1 FAIL: the same one |
| Level 10 alone, the test as it was | 3 runs a size | 0 of 6 won |
| Level 10 alone, the test mended | 3 runs a size | 6 of 6 won, ten home |

So all ten levels are won by real touches at 390x844 and at 360x640, ten home each, nobody lost; no tap the solution needs lies under a menu
or a hint at either size; no console error or warning. Random play met none of the "known and open" things of `FULL_RUN.md`.

### The flags, one by one
1. C3, "a coat is little in one place and not in another [coat 1]" (7 games) and "more than three coats are little [5,1,8,9]" (4 games).
   THE TEST'S FAULT. TAPS C1: "until a coat's pictures have arrived its lemmings are drawn in the first coat, never blank"; C3: a little one is
   little "all their lives". So for a wearer of coat 9 whose sheet is not ready the page rightly lists `{coat: 1, little: true}`, and the test
   learnt from that entry that coat 1 is a little coat. It hangs on real time: each game opens a fresh page, the stopped clock jumps 7 seconds in a
   moment, and the sheets have come but are not yet decoded (caught in the act in seed 430014, First Snow, step 2: lemming 1 drawn in coat 1,
   little, 1.06 s after the page opened; one step later in coat 9, little). With the decoding held back 4 s the old test flags 10 games of 10.
   Mend, `tests/messy_taps.mjs`, one line in `glance()`: an entry drawn in the first coat teaches nothing about that coat.
   It still bites: a page with a fourth little coat is flagged in 10 games of 10, a page where coat 5 is little on nine levels only in 2 of 10.
   The price: random play no longer judges the first coat; the C3 scenarios do (on a page with coat 1 made little two of them go red).
2. `phone_qa`, Level 10 (Home Before Dark) not won: 0 home, 0 lost at the test's limit of 420 s, at both sizes, 8 times out of 8 on this machine.
   THE TEST'S FAULT. The step is a Tunnel for lemming 0 or 5 walking LEFT at x 339 to 340. The test needs about 0.27 s from "it is due" to the
   touch; by then lemming 8, walking RIGHT, stands at the finger and is the nearest that can take a Tunnel, so it gets it (TAPS L1). It tunnels
   into the right-hand wall as far as the level's edge. The test counted the step as done because a Tunnel had gone, and never used the second
   one. Mend, `tests/phone_qa.mjs`, part `fix`: when a job goes to a neighbour who is not as good as the one wanted, and there is one to spare, the
   step stays due and is tapped again; the note of taps now says who got it (`got`). A neighbour who is as good (the step's own condition holds for
   it, or it walks beside the one wanted the same way) still counts as done. On a faster machine the old test wins the level, which is why the
   runs of the afternoon of 31 Dec were green.

## Not done
- The two `phone_qa` runs once more in full with the final test (running), and the independent check.

## Checked (what, how, by whom, the numbers)
- The three runs: started by this chat as one detached chain, nothing beside them. The flags: judged by a Sonnet helper and by this chat, from
  replays and controlled trials, as told above.

## Not checked
- A real phone; 430x932; `phone_qa` parts other than `fix`; `--order lemming` and `--order every` with the changed part `fix`.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
To merge: `burrow/game/tests/messy_taps.mjs`, `burrow/game/tests/phone_qa.mjs`, this note.
- If the ten wins by real touches are run again on another build, use this `phone_qa.mjs`: the old one can lose Level 10 on a slow machine.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
