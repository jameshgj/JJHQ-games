# Critter Escape: full test, list D
NOT READY: random play is done and its two flags are being judged; the real-tap wins are running (31 Dec 20:36 Pacific).

Queue row FD. Brief: `burrow/game/tests/FULL_RUN.md`, list D. Branch `work/critter-escape-fulltest-d`, cut from `studio` at 2cbfb02
(the game files are those of 9e6e55c, the PACK commit). `W=--with26`, and `--http` on the two `phone_qa` lines, as "Known before you
start" says.

## Done
- The machine: `toolkit/setup.sh --no-blender --no-assets` ended READY (rules_fair 589 passed, check_packed 62 ok, 61 s).
- The page packed as section 0 says; `sha256sum index.html` is
  `0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a`, the one the queue names.

## Not done
- In hand, one after the other on this machine with nothing else beside them: `phone_qa fix 390`, then `phone_qa fix 360`.
- Then: the two C3 flags of the random play judged from their replays (first reading of the code: the test takes a lemming that is
  still drawn in the first coat, because its own sheet has not arrived yet, for a wearer of the first coat; TAPS C1 allows that
  drawing, so the test looks to be at fault), and an independent check.

## Checked (what, how, by whom, the numbers)
- Random play, 360x640, no `--home`, `--with26`, 10 a level, seed 43001: FINISHED, 100 games, 8113 actions, 1049 s, exit 1. 93 games
  clean, 7 flagged, 2 distinct failures, both C3 (`a coat is little in one place and not in another [coat 1]`, 7 games; `more than
  three coats are little [5,1,8,9]`, 4 games). First seen in seed 430014 (First Snow), step 2. Nothing else was flagged, none of the
  "known and open" things either.

## Not checked
Everything above that is not done.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Nothing yet.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
