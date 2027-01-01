# Peregrine: the skull at the end of the level (queue job `skull`)
READY: the level runs from START through the skull to the end card or the lost panel, and every check the brief asks for was run on the final code: the job's own test 141 of 141, `top_test.mjs` 120 of 120 as before, every guard of the chase game as before, the stills looked at, and an Opus reader's findings mended or listed. Three things differ from the brief and are the lead's to accept: the skull comes at about 61 s in a whole flight (55 s only with `#at=53`), the guns fire by themselves in the fight, and the strength the measure gives makes a long fight (all under "For the lead" and "For James").

## Done
What a player now sees from 53 s to the end card:
- From 53 s on, as soon as nothing of the canyon is left in the picture (craft, their bolts, marks, the breather's capsule), a red banner at the very top says GLASS SKULL INBOUND and the warning sound plays.
- Half a second later the camera comes down behind the ship for 1.5 s, from looking down 35 degrees to the old game's view. The ship stays under the thumb and still answers it. Over the last 0.4 s the picture goes to white.
- Out of the white the ship is over the open plain under the Earth, on the same place of the picture. The skull rises 0.7 s later, arrives and roars, and the 28 Dec fight runs as built, in its three phases. The thumb moves the ship 1 px for 1 px, the guns fire by themselves, the instruments are those of the view from above, and the skull's bar is at the top.
- The skull broken: it breaks for 2.6 s, then the end card of the view from above with one more line, GLASS SKULL BROKEN. The ship lost: the SHIP LOST panel with the same counts and the reason.
- FLY AGAIN from either, or START AGAIN from the pause panel at any moment, starts the level from its beginning, seen from above.

Also done: `#at=53` then START leads into the skull; `__flyTop` and `__tally` give `skull: {reached, broken, t}` (t: seconds since the cut; also `at`, `ph`, `hp`, `max`); `window.__skull` gives a test thumb what it may see and a way to move (`see`, `drag`, `K` the numbers, `info`).

## Not done
- The skull does not come "at about 55 s" in a whole flight. It comes when the breather's REPAIR has been taken or has gone: the cut was at 60.8 s in all twelve measured flights (decision 1 below).
- `peregrine/tests/top_table.mjs` was not mine to change, and it no longer tells how a flight ended (see "For the lead").
- Nothing else in the brief is left out.

## Checked (what, how, by whom, the numbers)
The game code under test is commit `9cb39cf`; nothing in `peregrine/game/` changed after it. All runs were on this machine: two cores, software drawing, one browser at a time.

1. `node --check` on `peregrine/game/game.js` and on the test: both parse.
2. The job's own test, `peregrine/tests/top_skull_test.mjs`, written by the lead (who did not build the first version of the game code): 141 PASS, 0 FAIL, exit 0, 21 minutes (the last whole run, on commit `4b60ae3`; the whole run before it, on `9cb39cf`, passed the same lines but the one added since). The log is `handoff/peregrine-skull/test.log`. Real taps and touches at 393x852 and at 375x667 wherever a thumb is the point; the page's own step for the long stretches. By section:
   - A, the cut (24 lines): with `#at=53` the banner at 53.02 s, the tip at 53.52, the cut at 55.02; the camera from 35.0 to 19.2 degrees down and the field of view from 48 to 55, never back; the white rising only over the last 0.4 s and gone 0.5 s into the fight; the ship 0 px off its place; nothing of the canyon during the tip or after the cut; the skull there 6.9 s after the cut with its 2000 points; the instruments of the view from above and no old row; no old help text from the cut's own frame on; and a real START running by itself into the fight. A ship parked at the left side is eased 50 px inward during the tip, 1.2 px a frame at most (decision 13).
   - B, carried values (8): a casual thumb's whole flight: score 50,460, hull 4, shield 5, power 4, rapid fire, 63 downed, best chain 9 and hits taken, each the same on both sides of the cut; the ship on the same pixel; each hit in the fight counted once; the lost panel with the same counts.
   - C, the thumb in the fight (10): four drags moved the target by exactly what was asked (for example 60, -40 gave 60.0, -40.0; the old 1.12 would give 67.2, -44.8); a finger put down moves nothing; a lift leaves the ship; the guns fire with no finger down; a finger held down from the banner through the white finds the ship on the same place and then moves it 1 px for 1 px.
   - D, pause (48): in the wait for the call, the banner, the tip, the white as it rises and as it falls, and each of the three phases, at both sizes: nothing moves while paused though a thumb is dragged over the glass (every number that could move is compared), and after RESUME nothing jumps (0.07 s of game time later, the dragged thumb has moved nothing).
   - E, restarts (6): five restarts from each of those eight moments at both sizes by real taps on the pause button and START AGAIN (80 at each size, counting the ones that set the moment up): each time the level's first second, seen from above, with no skull, beam, bolt, banner, white or timer left, and a frame costing no more than before (2.4 ms before, 1.9 after; 2.3 and 1.8 at the smaller size). Also `__flyTop` while the ship breaks up and from each card, and the chase game and the old game started from the middle of the fight.
   - F, the ship lost (8): lost in the fight, then FLY AGAIN by a real tap; and lost while the camera tips.
   - G, the skull broken (8): 2,500 points, the card after the break has been seen, GLASS SKULL BROKEN, FLY AGAIN, and no such line on a later card.
   - H, sizes and touches (11): a new size in the fight (twice) and in the tip, a touch the phone loses, a second finger, the picture lost and given back, the page hidden and shown in the banner, the white and the fight.
   - I, the other games (8): no skull in peace or when a flight is sent by hand; `#chase` unchanged; the old game on its own keeps its 1.12, its guns that wait for a finger, its 810 points and its own rows; `#at=57`, `#at=60`, and the call's last moment at 59.5 s.
   - W, the ground under the fight (4): decision 11.
   - M, the measure (5): below.
3. Everything that passed before still passes, on the final code:
   - `peregrine/tests/top_test.mjs`: 120 PASS, 0 FAIL, exit 0 (13.5 min; `handoff/peregrine-skull/top_test.log`). The same 120 lines passed on the untouched starting commit (run here first, in a second checkout), name for name.
   - The chase game's guards, each exit 0 with no FAIL line: chase 26 PASS, guns 14, recorder 16, level 10, enemy 17, aim 11, rock 11, nan 15, deep_fly 8, rock_same 3 (against the starting commit's game as OLD), feel "PASS all marks", sizes "all four sizes ok", `toolkit/touch_test.mjs` on `#raised` 6. The summary is `handoff/peregrine-skull/older-tests.txt`. These were not also run on the starting commit: all pass, so nothing that passed before can have stopped passing.
4. The stills and the clip sheet (390x844, scale 2, JPG, none over 300 KB), made by section S of the test from one casual flight of the whole level, each one looked at by the lead: `handoff/peregrine-skull/01-banner.jpg` to `10-lost-panel.jpg` and `11-clip-of-the-cut.jpg` (24 frames 0.1 s apart, 6 by 4, 1620 px wide). What I saw: the banner reads between the score and the pause button; the tip shows the canyon's walls rising and the Earth coming into the sky, with no hole and no undrawn ground; the cut frame is white with the instruments still there; the plain comes back out of the white; the three phases show their attacks and the fight's own lines; the break pays +2500; both cards read right. Nothing I would call broken. Two things a lead may want to see: the red of the banner on pale ground (01), and the capsule's own label under the banner when the capsule was taken just before (01, and the first frames of 11). I also looked 70 s into a long fight, far past the end of the strip of ground: the plain still looks right (not kept as a still).
5. An Opus reader (medium effort, read only) read the whole change at commit `f2de1ce`. It found no start path that leaves the fight's state behind or leaves the player in the wrong game, and it listed these:
   - A ship parked at a side is moved without the thumb during the tip. True, and left: decision 13. Now measured by the test.
   - A new size while the picture is lost left the thumb's place stale in the fight. Mended: the place is taken again at the fight's next step. By reading only: see "Not checked".
   - `#at=54` and later never met the skull. Mended: decision 8.
   - `top_table.mjs` no longer measures what it says. True: "For the lead".
   - Gaps in the test (old help text not watched from the cut on; the measure passing on fewer than six seeds; no restart from the wait; the picture lost; a ship at a side; the call's last moment; a finger through the cut; the page hidden in the banner). All added, but for what is listed under "Not checked" (a new size in the banner and in the rising white, the loss in the tip reached by play, the music's own state).
   - Likely: a long hold at the cut and at every start after a fight, because a whole strip of ground was made each time. True: 1.8 s and 2.9 s here. Mended: decision 11.
   - Likely: the ground runs out in a long fight. Looked at 70 s in: it does not show.
   - Its questions (the fight's length, the old banner's height, the keyboard's old speeds in the fight, `#speed=` addresses) are under "For the lead" and "For James".
6. The measure (brief item 8): the three scripted thumbs of `top_table.mjs` over six seeds, each flight the whole level from its first second. The canyon is flown by `top_thumbs.js` as it is; the fight by a thumb of the same two characters in the test (it sees only `__skull.see()`, as late as its character says, and steps out of marked lanes, off the ring of a mouth shot and away from bolts; the casual one only for the 7 in 10 it notices). With the strength at 2000:
   - casual: downed 85% (81 to 89), hit 4.0 times before the skull (2 to 7), reached the skull in 6 of 6, broke it in 4 of 6 (fights of 72 to 74 s; lost twice, with 4% and 21% of the skull left);
   - skilled: downed 88%, hit 0.7 times before the skull, reached it in 6 of 6, broke it in 6 of 6 (72 s, 2 to 4 hits in the fight);
   - still: lost at 21.7 to 23.3 s, before the heavy, as before.
   By strength, casual flights of 6 that broke it and the length of the fight: 810: 6, 35 s. 1200: 6, 46 s. 1500: 5, 54 s. 1750: 5, 63 s. 2000: 4, 72 s. 2250: 4, 79 s. 2500: 2, 88 s. The skilled thumb broke it in 6 of 6 at every strength tried. All the rows: `handoff/peregrine-skull/measure-by-strength.txt`. Every whole flight that met the skull ended on the right card.

## Not checked
- No graphics chip (software drawing), no real phone, no sound by ear. What the music does across the cut and a restart was read in `music.js` (each section sets its own level again), not heard.
- No flight of the whole level was flown in real time by real touches: whole flights were stepped by the page's own hook with the scripted thumbs, and real touches start at second 52 or 53.
- The three mends made after the Opus reader (the ground under the fight, a start address after the call, a new size while the picture is lost) were made and tested by the lead alone. No second reader has seen them: the helpers had used 417,854 tokens by then (see "For the lead"), and the job stops at 450,000.
- A finger held down while the picture is lost and the phone is turned: mended by reading, not played.
- The ship lost while the camera tips is set up by hand in the test (the state a last hull point and a wall leave), not reached by play.
- A new size in the banner or in the white as it rises (the same code as in the tip, which is tested), and the page hidden in the tip.
- The fight under `#canyon=today` or with `#speed=` in the address.
- The chase game's long messy tests (`messy_test.mjs`, `messy_fuzz.mjs`): they belong to the job `chase-regression`.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Cut from `peregrine-td` at `1d9b30304761db1cc192fe0e583df313b6067fb6`. To merge: `peregrine/game/game.js` (all new code is one block of functions named `skull...` above `function show`), `peregrine/tests/top_skull_test.mjs`, this note and `handoff/peregrine-skull/`. `index.html` is not changed. By eye: the eleven pictures in `handoff/peregrine-skull/`.

Existing functions changed. Each does nothing while `G.sk` is null, but for one look at the first step of a flight (did the address start the level after the call?):
- `update`: a new first line hands the step to `skullFight` while the fight is on.
- `updateTop`: one new line after `topBattle(dt);` calls `skullStep` (from the call to the cut, and for that one look).
- `topAim`: `if(G.sk)skullTip();` at its end (the camera tip).
- `draw`: its last call is `skullHud()`, which calls `drawHud()` itself except in the fight.
- `start`: `skullOut();` first (what the cut changed is put back before any game starts).
- the `pointermove` listener: the old game's gain is 1 while `G.sk` is set.
- `__flyTop` and `__tally`: each also gives `skull`.
Not touched: `drawHud`, `hudTop`, `topOver`, the enemy moves, the `LEVEL_ONE` list, `sized`, `layout`, the resize listener. Outside functions, the block adds one entry to `LEVEL_ONE` at run time (`[53, skullCall, 0]`: it counts no craft), a white layer made by script under the instruments, a second resize listener, and `window.__skull`.

Decisions taken, and why:
1. When the skull comes. The call is at 53 s, but the banner waits until nothing of the canyon is in the picture, because the brief lets nothing of the canyon cross the cut. Today the breather's REPAIR is sent at 50.4 s from 600 m ahead: it is at the top of the ship's box at about 55.5 s and at the home row at 58.8 s. A cut at 55.0 would take it away before any thumb could reach it. So in every measured flight the banner came at 58.8 s and the cut at 60.8 s. At 59.5 s the call waits no longer (the cut must be over before the level's own end at 62.4 s) and what is left is removed as the tip begins. If the skull should come at 55 s, send the REPAIR about four seconds sooner or let it fall faster: nothing in the skull's code needs to change.
2. The guns fire by themselves in the fight. The old game fires only while a finger is down; spec TF9 and the pause panel's own words say the guns fire by themselves, and a lifted thumb would have silenced them. This is a third change beside the brief's two: one line, `G.firing=true` in `skullFight`.
3. Carried over beside the brief's list: rapid fire, and the marks on the picture of the hull. The old game's multiplier stays at 1, so the skull pays 2,500.
4. Old text. The old game's notes never show. The fight's own lines stay, as in the mock-up James saw: the tip about the eye bar and the jaw, "The skull cracks...", "It is breaking up...", and SHIELD DOWN.
5. The old banner GLASS SKULL, when it arrives, is drawn where the old game draws it, 36% down the picture. TH3 wants banners above 20%: left as built, yours to move.
6. A hit in the fight counts in HITS TAKEN, and a hull point lost there marks the hull on the ship's picture.
7. No skull in peace (`__peace`) or when a flight is sent by hand (`__send`): the level runs out to its card as before, which `top_test.mjs` relies on.
8. Start addresses: `#at=53` as asked; `#at=54` to `#at=59` call the skull at once; from `#at=60` on there is no skull, because the cut could not be over before the level's end.
9. A flight without a finger (`__flyTop`) is flown through the fight by the old game's own autopilot, unless a test thumb takes the fight by calling `__skull.drag`.
10. The strength: 2000, the middle of the band (about 1350 to 2400) in which the casual thumb breaks the skull in 3 to 5 flights of 6. One number, `SKULL.hp`. The old game on its own keeps its 810.
11. The ground under the fight. A whole strip made at the cut held the page 1.8 s at white here, and the next start 2.9 s with the card still up. Now only the stretch the fight can see is made, in place, and the canyon's own rows are put back at the next start, as `UNDO` does for a shot rock: about 0.4 s at the cut (0.35 to 0.53 over three runs) and 0.03 s at the start, against 2.0 s for a whole build in the same run. The test shows that stretch to be, cell for cell, what a whole build makes there, the canyon to come back exactly as it was made, and the level's first nine seconds after a fight to go exactly as on a new page. `skullLand` copies what `buildTrack` does for the old world: if `buildTrack` changes what it makes, `skullLand` must follow.
12. The ship lost while the camera tips: the camera stays where it has got to, the white and the banner go, and the ordinary lost panel comes.
13. A ship parked at a side when the tip begins is eased inward as it grows on the picture (50 px over the 1.5 s, 1.2 px a frame at most), because TF3 keeps the whole ship inside the picture. Left so: the other way its wing would leave the picture.
14. No pull request was opened, and no commit carries a link to this chat: the repository is public, and the lead picks the branch up from the queue.

What I need from functions I left alone, or that you should know:
- `top_table.mjs`: its flights now run on into the fight, where the old autopilot flies until the table's 75 s are used up. Its last column reads "still flying" and its hits include the fight's. Read TB13's numbers from section M of the new test instead (`ONLY=M node peregrine/tests/top_skull_test.mjs` prints downed, hits before the skull and whether it was reached), or stop the table at the cut (`__tally().skull.reached`).
- The fight's instruments are a copy of what `hudTop` and `drawHud` draw (`skullFightHud`). When the banner and notice drawing changes, the fight's copy does not follow by itself.
- In the fight the keyboard flies at the old game's speeds, and the old game places the thumb through the picture as it is drawn, shake and all: one drag under fire in phase 3 was 2.7 px off. As built.
- `#speed=` in the address above about 126 m/s brings the level's own end before the cut can be over. Test addresses only; nothing was done for them.
- The new test: `node peregrine/tests/top_skull_test.mjs` runs everything but the stills in 21 minutes here; `ONLY=A,C` runs some sections, `OUT=<dir>` with `ONLY=S` makes the pictures again, `HP=<n>` with `ONLY=M` tries another strength without editing the game.
- `peregrine/setup.sh` on `studio` ends NOT READY on a new machine: it runs `npm ci`, and there is no `toolkit/package-lock.json`. `npm install --no-save --no-package-lock puppeteer-core@26.3.0` in `toolkit/`, which is what `toolkit/setup.sh` does, mended it here in seconds.
- Helpers: one Sonnet builder at high effort (213,010 tokens) built the first version of the game code from the lead's plan; one Opus reader at medium effort (204,844) checked it. Together 417,854: over the 300,000 expected, under the 450,000 at which the job stops. So the lead wrote the test and the measure, made the mends and looked at the pictures itself.

## For James (only what truly needs his decision; the lead asks him once)
- How long should the skull fight be? The strength that meets the brief's numbers (2000) gives a fight of about 72 s for a ship that hits the skull all the time (measured), and about two minutes for a ship still at power 1 (by the code's numbers, not flown), because the skull lets through only so much damage a second. The level before it is 61 s. At 1500 the fight is about 54 s and the casual thumb still breaks it in 5 flights of 6; the 28 Dec fight at 810 lasted about 35 s and the casual thumb won all 6.

## Tools added
- None.
