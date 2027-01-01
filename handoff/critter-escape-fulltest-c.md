# Critter Escape: full test, list C (random taps at 390x844 with home, 20 games a level)
NOT READY: the 200 games are played, all 200 clean, no flag; the independent check of that is still to come.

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
- THE RUN, alone on the machine, finished: `node tests/messy_taps.mjs --build $B --size 390x844 --home --with26 --games 20 --seed 41001
  --log $F/m390.log --out $F`, started 20:15:57, took 4057 s (68 minutes; about 20 s a game, where the sheet estimates 50 minutes).
  200 games, 200 clean, 15,867 actions, 0 distinct failures; the test started the demo by the hook 106 times. Its log, whole:

      390x844  /home/claude/work/out/messy/full26/pack  seeds from 41001  --home  --with26
      dig-down     20 games, 20 clean, 1670 actions; ended: won all 4, stuck card 15, lost 1
      stand-guard  20 games, 20 clean, 1496 actions; ended: lost 16, won all 1, stuck card 2, guards only 1
      soft-landing 20 games, 20 clean, 1663 actions; ended: lost 18, won 1, stuck card 1
      turn-back    20 games, 20 clean, 1466 actions; ended: stuck card 6, guards only 1, lost 9, won all 3, won 1
      level1       20 games, 20 clean, 1833 actions; ended: stuck card 17, won all 1, lost 2
      up-and-over  20 games, 20 clean, 1569 actions; ended: stuck card 10, won all 8, lost 2
      hold-the-line20 games, 20 clean, 1621 actions; ended: lost 11, stuck card 6, guards only 2, won all 1
      two-ways-down20 games, 20 clean, 1672 actions; ended: stuck card 16, won all 2, lost 2
      long-way-round20 games, 20 clean, 1447 actions; ended: lost 13, stuck card 6, won all 1
      home-before-dark20 games, 20 clean, 1430 actions; ended: lost 12, stuck card 7, won all 1
      0 distinct failure(s); the demo started by the hook 106 time(s)
## Not done
- The independent check.
## Checked (what, how, by whom, the numbers)
## Not checked
## For the lead (what to merge: the files; anything to look at by eye, with paths)
## For James (only what truly needs his decision; the lead asks him once)
- Nothing so far.
## Tools added
- None.
