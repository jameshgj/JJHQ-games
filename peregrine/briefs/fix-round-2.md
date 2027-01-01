# Peregrine: fix round 2 of the top-down battle level (brief for the battles' builder, a helper in the lead chat)

Written by the lead on 31 Dec 2026, 15:55. Model: Sonnet, high effort. Budget: about 200,000 tokens; if you pass 300,000, stop and report what is done.

## Where you are

- Your polish round 1 is committed on `peregrine-td` up to bd56d63, in `/home/claude/wt/td`, and pushed by the lead. The chat's server restarted at 15:43 and stopped you while `run_all.sh` was running; the script ran on by itself. Its results are in `/home/claude/work/out/td2/run/summary.txt`. Do NOT run it again before you have changed something. No report is owed for round 1: the lead has read `PROGRESS.md`, the logs and the stills.
- The lead has merged `studio` into `peregrine-td` for you, so `peregrine/game/TOPDOWN.md` in your worktree is the current spec. It was amended today: read TB9 (the `heavy` line and the new line after it), TB13 (its last sentence), TH3 and TK again before you start.
- Two checks by others are the source of this round: the Opus code check of 1d9b303 (its report is `/home/claude/work/out/td2/opus_partA.md`: read it whole first, it names functions and numbers) and the flight tester's note (the fault in item 6).
- Some of what Opus found on 1d9b303 your round 1 may already have changed (the scouts' flip and charge, the heavy's lane). For each item say what was left to do.

## The items, worst first. Commit after each.

1. **From behind, never a strike** (Opus 1; TB9's new line). On the first leg of an `overtake` (a craft coming up from the bottom edge, before its flip: scout, leader or heavy) the craft must never cost the player anything. It cannot strike the ship and cannot be rammed until it has flipped. Where its lane would bring it within striking distance of the ship (the canyon squeezes the lane), it flies over the ship, high enough to read as passing over, with its shadow under it. Test (new section in `top_test.mjs`): 12 casual flights of the whole level with the ship kept whole, and a still ship at 45%, 60% and 77% of the way down: no strike by a craft that has not flipped, in any of them.
2. **The heavy makes two passes** (Opus 2; the spec now says two). Take out the third-pass code that can never run, so the code says what happens: after the second pass it leaves and its flight is not downed. Add to `top_table.mjs`, for each flight, whether the heavy was downed and on which pass, and a summary of it for each thumb. Then tune ONLY the heavy's hull points to TB13's new last sentence (downed in at least 4 skilled flights of 6 and at least 2 casual flights of 6).
3. **The heavy's volley after its flip** (Opus 3). Place its loop from the ship's own row, as far ahead as the picture allows (the top of the loop stays at least 10 px inside the top edge), so that the volley can be fired within TB6 wherever the ship sits. Where TB6 still cannot be met it holds fire: say from how high in the box that is. Its bolts leave from its nose, the way it is flying (today the muzzle is worked out with `e.yaw` still pointing up the canyon). Do not touch `EB.least`. Test: a still ship at 40%, 50%, 65%, 77% and 86% of the way down: the return volley is fired wherever TB6 allows it, no bolt reaches the ship's row sooner than 1.5 s, and each bolt starts within 3 m of the craft's nose.
4. **A ship high in its box is fired at as much as one at home** (Opus 4). In `topBattle`, `e.fires` is shifted even when `shoot` refuses the volley. Time the later volleys from the ship's row. Test: guns off, ship kept whole, standing rock away, a still ship: the bolts fired in one flight at 86%, 77%, 65%, 50% and 40% down differ by no more than a fifth. If the thumb table then leaves TB13 and small number changes do not bring it back, take this item out again and say so: it is balance, not a break.
5. **No craft through standing rock** (Opus 5). Write the test first: every craft's middle against standing rock and the walls, through three whole flights with nothing dying: no frame inside. Then move only the flights that fail (the leader of `passes(17.2,'line',3,8,'H')` at the giant block at 2,640 m; breaking craft at a wall boulder at 23.8 s), with another lane.
6. **The ship's side margin** (flight tester; TF3). After a fast drag from high against a side down past the bottom corner, the ship's side is 3.1% of the width inside the picture for 2 frames at 393x852, and 1.6 to 2.6% in wild scrubbing; the rule is 4%. The ship grows on the picture as it comes down and the side limit is worked out for the row it left. Work the limit out for the row it ends the step on. The tester's probes are on the branch `work/peregrine-messy-tests`: copy `peregrine/tests/top_messy_lib.mjs` and `top_messy_probe.mjs` from it into your `peregrine/tests/` (`git show origin/work/peregrine-messy-tests:peregrine/tests/top_messy_lib.mjs > peregrine/tests/top_messy_lib.mjs`, the same for the probe) but do NOT commit them: the lead joins that branch. Done when `PROBE=dive` and `PROBE=side` (each `SIZES=393x852`) show 4.0% or more in every frame.
7. **Cheap speed** (Opus 6). In `topStrike`, work out `shadowed(e)` and `drawnSc(e)` once for each craft in a step, not for every bolt every 1.5 m. Give the time of a whole step with 11 craft and 8 bolts before and after.
8. **The flick** (Opus 7), only if it takes under about 30 lines and does not weaken "walls never take the ship": `topMove` walks up to 400 short steps, each calling `topWall` over 41 cells, 32 to 37 ms at worst. If it does not fit, leave it and say so.
9. **The test's own jumps** (flight tester). `top_test.mjs` jumps `__game.scroll` over several hundred metres in places, which can lose the ship without the card showing for some frames. Make sure none of its lines runs with a lost ship: assert that the ship is alive after each such jump, and mend the test where it is not.

## Added at 16:58 (sent to the builder as a message; from the Safari-engine check and the flight tester's random play)

10. **Turned phone, the picture** (Safari-engine check, finding 1). In Playwright's WebKit, turning the phone in flight leaves a black picture behind the pause panel until RESUME. After the draw that follows a size change in `loop()`, draw once more two frames later. A `top_test` line counts that draw; the lead runs the WebKit script.
11. **Turned phone, the ship** (flight tester's second fault). While paused after a size change the ship is drawn where it was in the canyon, up to 47 px off the new picture, and jumps up to 60 px in the frame of RESUME; `__top().box` is stretched to it. Put the ship inside the new picture's box at once. Done when the tester's probes `turnside` and `turn` pass.
12. **Sound on an iPhone** (Safari-engine check, part C). If the pause panel has a sound switch: `navigator.audioSession.type='playback'` where the audio is unlocked, guarded, so the game is heard with the ring switch on silent, as Critter Escape does; and resume the audio context on a touch in flight if it is found not running. At most 10 lines each.
13. **A measure, no code**: the page's own thumb, `__flyTop(63,'casual',seed)`, seeds 1 to 12 at 393x659 and 390x844 (lost to the heavy from behind in 11 of 12 and 12 of 12 on 6a7092c).

## Checks at the end, one heavy process at a time (`flock /home/claude/work/out/heavy.lock`)

1. `node --check` on each changed .js file.
2. `peregrine/tests/top_test.mjs` whole, with the new sections.
3. `peregrine/tests/top_table.mjs`: the three summary lines and the heavy's.
4. `bash /home/claude/work/out/td2/run_all.sh` (it runs top_test and every chase guard; one run of it covers checks 2 and 4 if you start it once everything else is done).
5. Stills at 390x844, device scale 2, into `/home/claude/work/out/td2/`: `E_from_behind.png` (a craft coming up past or over the ship), `E_heavy_volley.png` (the heavy's return volley in the air), and a clip sheet of 24 frames `E_clip_heavy.jpg` of the heavy's two passes. Look at them yourself before you report.

## Rules, as before

- Write only in `/home/claude/wt/td` (branch `peregrine-td`) and `/home/claude/work/out/td2/`. Commit as `Claude <noreply@anthropic.com>`. Never push. Never touch `studio` or `main`.
- Do these items and nothing else. Anything else worth doing goes under "Noted, not built".
- Keep `PROGRESS.md` current after each item. No interim messages. If the server restarts and stops you, the lead resumes you from your files.
- The chase game must not change: `G.top` and `G.topWorld` guard everything you add.

## Report (25 lines at most)

1. The commit id on `peregrine-td`.
2. Each item: done, partly (what is missing) or not done; for 1 to 4, what your round 1 had already changed.
3. Each check with its exit code, and its failing lines if any. The table's summary lines.
4. What you did not run or could not prove.
5. Noted, not built.
