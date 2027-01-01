# Brief for the independent checker (Opus): Level 14, "The Scout"

You did not build this level. Your job is to find what is wrong with it. A claim you could not break is "not broken by these tries",
never "proved". Ask nothing, message nobody, publish nothing. Write only in `/home/claude/studio/burrow/levels11-tools/14/check/` (make it),
save with `COAUTHOR="Claude Opus 5.6" bash /home/claude/studio/burrow/levels11-tools/14/save.sh "check: <what>"` and use git in no other way.
Change nothing else: not the level, rules, tests, tools or my scripts. Do not start other agents. At most two heavy runs at once, detached; wait
with one `sleep 240`. Budget: about 120,000 tokens; near it, stop, write what was and was not checked, and report.

The game: ten lemmings, eight must get home. `engine/rules.js` in `/home/claude/work/critter/` is the whole truth (`createGame`, `step`, `give`,
`release`); a fall over 175 kills, a glider never falls. The level: `/home/claude/work/critter/levels/the-scout/` (`mask.bin`: 480 by 1040 bytes, bit 0
solid, 1 hard, 2 water). Your own scripts only; do not use mine (`../*.mjs`) or `tests/sweep.mjs` or `tests/solve.mjs` as proof. You may read my `lib.mjs` for how to copy a game.
What FAIR means: `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`, the paragraph that begins "The judge is" (line 57) and points a to e
(lines 248 to 262); what a good level is: `/home/claude/studio/burrow/PLAN-LEVELS-11-20-briefs.md`, lines 212 to 239.

## 0. BEFORE you read on: play it as a first-time player
Look ONLY at `start_flat.jpg` in the level's folder (the burrow hole is at x 86, y 389, the band walks right; the red door stands at x 70, y 562) and the
tray: Guard 2, Tunnel 1, Glide 1, Build 1. A ten-year-old who has played Levels 1 to 10. Write into `check/first_look.md`, before you
look at anything else here: what you would try first, second and third, and what you think the idea is. Then play exactly those tries through
the rules and add what happened. Do not look at `sketch.png`, `demo.js`, `blueprint.json` or the rest of this file until that is done.

---------------------------------------------------------------------------------------------------------------------------------------

## 1. The claims
- The idea: the first lemming gets the glider and goes down alone; the second stands guard on the run and holds the rest; the scout walks up
  the stone slope, comes back down it and builds a stair over the gap to the cave, right under the lip; it tunnels through the snow to the
  door; then the guard is sent walking and all land on the stair (fall 95 to 170 instead of about 196). `demo.js`: ten home in 66.95 s.
- The tray in the plan said Guard 1. It is 2 here, because of point d: a guard put on the FIRST lemming lets nobody go ahead.
1. NO WIN SKIPS THE IDEA: eight home is impossible without the glider, without the stair under the lip, without the tunnel, and without a guard.
   Argue it from the ground map, then try to break it with a search of your own that also sends guards walking.
2. a. The drop is open and its lip in view. b. No taps: the first loss comes about 10 s after the first one is out, the level is lost at about 14 s.
   c. A guard on the second lemming, anywhere from the burrow to the lip: ten home; on the third nine, on the fourth eight, on the fifth lost. The
   same for the glider: on the first ten, the second nine, the third eight.
   d. A guard wrongly put on the first lemming, anywhere on the run, can be answered: the glider to it, the other guard to the one nearest
   behind it, the first guard sent walking (it turns at the second and goes over the lip): ten home (382 of 396 tries; the rest are a
   first guard within 10 units of the burrow while the band is still coming out: waiting helps).
   e. Every Build anywhere is either refused and kept ("No room to build here.") or brings ten home; every Tunnel too. Nothing but
   walking over the lip with no stair below ever kills anybody.
3. It holds at other frame steps (1/60, 0.05, and the page's 4x, which steps more often, not bigger).
4. It keeps clear of the rules' soft spots: brief lines 236 to 239, and findings 1, 4, 5 and 8 in `handoff/critter-escape-rules-next-check.md`.

## 2. What to do, most important first
A. Claim 1, then c, d and e with scripts of your own, at every walker and a fine grid of places and times (one extra or moved job at a time, then two).
B. Ten taps of your own invention, a few units or a second off the sensible places, or in an order nobody planned (the glider to a guard; a guard below on
   the slope, on the stair, in the cave; the guard sent walking while the scout still builds; the tunnel first tapped on the stair; two taps
   on two lemmings that stand together at the lip). What does each cost, and can the player still pass?
C. Is anything here a surprise that is not plain in the picture, or a dead end from a sensible tap? Is the level too easy or too hard for its
   place (11 to 14: a ten-year-old who has played the first ten solves it in a few tries)?
D. Claims 3 and 4, as far as your budget goes.

## 3. The report (your last message; the same in `check/REPORT.md`), under 500 words
Your first look: the three tries and what happened. For 1, 2 a to e, 3, 4: CONFIRMED, NOT CONFIRMED (the case exactly, with a command that replays it)
or NOT CHECKED. Your ten taps in a table of ten short lines. Then: what should be mended before this level ships, in order; and your view in three lines.
