# Peregrine: the skull at the end of the level (queue job `skull`)
NOT READY: built, checked by an Opus reader and mended, its own test passes (140 of 140 on commit 9cb39cf), the stills are looked at; the older tests (`top_test.mjs` and the chase game's guards) are running on the final code as this is written. (Interim, 2027-01-01 00:50 UTC. The final note replaces this line.)

## Done
What a player now sees from 53 s to the end card:
- From 53 s on, as soon as nothing of the canyon is left in the picture (craft, their bolts, marks, the breather's capsule), a red banner at the very top says GLASS SKULL INBOUND and the warning sound plays.
- Half a second later the camera comes down behind the ship for 1.5 s, from looking down 35 degrees to the old game's view. The ship stays under the thumb and still answers it. Over the last 0.4 s the picture goes to white.
- Out of the white the ship is over the open plain under the Earth, on the same place of the picture. The skull rises 0.7 s later, arrives and roars, and the 28 Dec fight runs as built, in its three phases. The thumb moves the ship 1 px for 1 px, the guns fire by themselves, the instruments are those of the view from above, and the skull's bar is at the top.
- The skull broken: it breaks for 2.6 s, then the end card of the view from above, with one more line: GLASS SKULL BROKEN. The ship lost: the SHIP LOST panel with the same counts and the reason.
- FLY AGAIN from either, or START AGAIN from the pause panel at any moment, starts the level from its beginning, seen from above.

Built on `work/peregrine-skull`, cut from `peregrine-td` at `1d9b30304761db1cc192fe0e583df313b6067fb6`. Only two files of the game's tree changed: `peregrine/game/game.js` and the new test `peregrine/tests/top_skull_test.mjs`.

## Not done
- (interim) The older tests on the final code: running.

## Checked (what, how, by whom, the numbers)
- (interim) The job's own test, whole, on 9cb39cf: 140 PASS, 0 FAIL in 21 minutes. The full list comes with the final note.

## Not checked
- No graphics chip (software drawing), no real phone, no sound by ear.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- (interim) The final note lists every changed function, the decisions taken, and the stills.

## For James (only what truly needs his decision; the lead asks him once)
- (interim) One question is coming: how long the fight should be.

## Tools added
- None.
