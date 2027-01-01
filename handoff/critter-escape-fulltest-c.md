# Critter Escape: full test, list C (random taps at 390x844 with home, 20 games a level)
NOT READY: the 200 games are running (started 20:15:57 Pacific on 31 Dec); after 40 games no flag.

Job FC of `burrow/QUEUE.md`, brief `burrow/game/tests/FULL_RUN.md`, list C. Taken 31 Dec 2026, 20:13 Pacific, by the
hourly queue chat. Branch `work/critter-escape-fulltest-c`, cut from `studio` at fcd645e (the build under test is the one
of 9e6e55c; the three commits after it only change `burrow/QUEUE.md`).

## Done
- Read: `WORKERS.md`, `FULL_RUN.md`, `TAPS.md` 2.7, `tests/messy_taps.mjs`, `tests/lib/messy_common.mjs`, the tests chat's note.
- Machine ready at 20:15: `toolkit/setup.sh --no-blender --no-assets` ended READY in 87 s (rules_fair 589 passed, check_packed 62
  ok from disk). Node 22.24.0, Chrome for Testing 159.0.8154.112, two cores.
- Packed as section 0 says: `index.html` sha256 0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a, the lead's own
  fingerprint. The work copy of the game is the branch's, file for file.
- `W=--with26` (the sheet says the build has 2.6 and 2.7; its check for 2.6 skipped as told). `V26_TRY` is not set.
- Running, alone on the machine: `node tests/messy_taps.mjs --build $B --size 390x844 --home --with26 --games 20 --seed 41001 --log
  $F/m390.log --out $F`. If this chat stops: start it again with the same line (it cannot go on from the middle); about
  22 to 25 s a game here, so 75 to 85 minutes, not the sheet's 50.
## Not done
- The run's end, the judging of its flags, the independent check.
## Checked (what, how, by whom, the numbers)
## Not checked
## For the lead (what to merge: the files; anything to look at by eye, with paths)
## For James (only what truly needs his decision; the lead asks him once)
- Nothing so far.
## Tools added
- None.
