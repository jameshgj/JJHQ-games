# Peregrine: join the skull to the level (brief for the battles' builder; the last items of fix round 2)

Written by the lead on 31 Dec 2026, 18:10. Do this after items 1 to 13 of `fix-round-2.md` and BEFORE the end checks, so that the end checks run once, on the joined code.

## What is joined

The skull at the end of the level was built in its own chat on the branch `work/peregrine-skull` (cut from 1d9b303, READY at 17:48). Its note is `handoff/peregrine-skull.md` on that branch: read "Done", "For the lead" and the list of decisions before you start (`git show origin/work/peregrine-skull:handoff/peregrine-skull.md`). A trial join with your 43ca94e went through without a clash and the joined `game.js` parses; nobody has run it.

## The items. Commit after each.

14. **The join.** In `/home/claude/wt/td`: `git fetch origin work/peregrine-skull` then `git merge --squash FETCH_HEAD` and commit the result as one commit of yours (the studio takes no worker's commits: squash, never a merge commit). It brings `peregrine/game/game.js` (a block of functions named `skull...` above `function show`, and one or two lines in `update`, `updateTop`, `topAim`, `draw`, `start`, the `pointermove` listener, `__flyTop` and `__tally`), `peregrine/tests/top_skull_test.mjs` and `handoff/peregrine-skull*`. If git reports a clash, settle it so that both sides' behaviour is kept and say where.
15. **The fight's instruments follow your banner.** The skull's `skullFightHud` is a copy of what `hudTop` and `drawHud` drew at 1d9b303. Since then your round 1 made the banner one see-through box at the very top (`topNote`). Bring the fight's copy in line, so that notices look and sit the same in the fight as before it (best: call the same drawing, not a second copy, if that is a small change).
16. **The skull comes at about 55 s.** Today the call waits until the breather's REPAIR has left the picture, so the banner comes at 58.8 s and the cut at 60.8 s: eight seconds of empty canyon. Send the REPAIR about four seconds sooner (the skull's note, decision 1), so that in a whole flight the banner comes between 54.5 and 56 s and the cut two seconds after it. Nothing else about the breather changes; the REPAIR must still take at least 2.5 s to cross the ship's box (TB11).
17. **The skull's strength is 1500** (`SKULL.hp`; it is 2000 on the branch). The lead's decision from the skull job's own measure: at 1500 the casual thumb breaks it in 5 flights of 6 in about 54 s, at 2000 in 4 of 6 in about 72 s, longer than the level before it.
18. **The thumb table stops at the cut.** `top_table.mjs` now flies on into the fight with the old autopilot. Stop each flight when `__tally().skull.reached` is true (or at the level's end), so that the table's numbers are the canyon's as before, and add one column: reached the skull, yes or no.
19. **The skull's test fits the joined game.** `peregrine/tests/top_skull_test.mjs` was written against 1d9b303 with the skull at 2000 and the cut at 60.8 s. Change only what items 15 to 17 and your rounds 1 and 2 make untrue (times, the strength, the banner's place, two passes), and say each line you changed and why. Its section M with `HP` unset must print, for 1500: casual reaches the skull in at least 5 flights of 6 and breaks it in 3 to 5; skilled breaks it in at least 5 of 6.

## End checks (these replace the end checks of `fix-round-2.md`), one heavy process at a time under the lock

1. `node --check` on each changed .js file.
2. `peregrine/tests/top_test.mjs` whole.
3. `peregrine/tests/top_table.mjs`.
4. `peregrine/tests/top_skull_test.mjs` whole (about 21 minutes), and `ONLY=S OUT=/home/claude/work/out/td2/skull` for its pictures: look at them.
5. `bash /home/claude/work/out/td2/run_all.sh` (top_test and every chase guard; it covers check 2 if you start it last).
6. The stills of `fix-round-2.md` (`E_from_behind.png`, `E_heavy_volley.png`, `E_clip_heavy.jpg`) and one more clip sheet, `E_clip_cut.jpg`: 24 frames from 53 s to 58 s of a whole casual flight (the last craft gone, the REPAIR, the banner, the tip, the white, the plain).

Tell the lead the commit id as soon as item 19 is committed and before the end checks start (one line, by a message: this is the one interim message allowed), so that the real-chip checks on the Mac can run beside your end checks.

## Report

One report for the whole round (items 1 to 19), 35 lines at most, in the shape `fix-round-2.md` gives.
