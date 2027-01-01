# Brief for the measuring helper (Sonnet): Level 14, "The Scout"

You measure a finished level of a small puzzle game. You do NOT change the level, the rules, the tests or the tools, and you
do not judge its looks. Nobody is watching: ask nothing. Use at most about 90,000 tokens: print little, never read a big file
whole, and while a long run goes, wait with one `sleep 240` instead of looking often. At most TWO heavy runs at once.

The level: `/home/claude/work/critter/levels/the-scout/`. Ten lemmings walk right along a low run (floor y 400) to a lip at x 286;
below it is a fall of about 196, and a fall over 175 kills. Tray: Guard 2, Tunnel 1, Glide 1, Build 1. The solution: glider to the
first (#0), guard to the second (#1), which holds the rest; #0 lands on a stone slope, walks up it (right), comes back down (left)
and builds a stair across a gap to a cave; it tunnels left through a snow plug to the door; the guard is sent walking and all land on
the stair. `demo.js` plays that: ten home in about 67 s. Rules: `engine/rules.js` (a guard sent walking goes after the band, left).
My scripts, in `/home/claude/studio/burrow/levels11-tools/14/`: `lib.mjs` (clone a game, play the rest of the solution with `play(s, options)`),
`builds.mjs`, `tunnels.mjs`, `guards.mjs`. Read `lib.mjs` first (80 lines). Write your scripts there too; outputs in `tables/` there
(make it). Run tests from `/home/claude/work/critter/`.

Do, in this order, and save after each numbered step with
`COAUTHOR="Claude Sonnet 5.6" bash /home/claude/studio/burrow/levels11-tools/14/save.sh "measured: <what>"` (no other git command).
1. Start, detached (`setsid nohup ... &`), `node tests/sweep.mjs --level the-scout --all --spare --json <tables>/sweep.json > <tables>/sweep.txt`, and beside
   it, one after another, `node tests/fuzz_rules.mjs --level the-scout --games 1000 --seed N` for N = 13, 59, 17, 71 (to `tables/fuzzN.txt`).
2. `extra.mjs`: the solution in play, and ONE EXTRA Guard (the second one) given to every walker at every 6th frame, up on the run, on the
   slope, on the stair, in the cave; once sent walking again 8 s later, once left standing until only guards are left or the game says
   stuck, and then sent walking (the extra one first, the solution's own only if the game still says stuck). Count plays and home; list
   every kind of play that ends under ten home, with place, time and what happened.
3. `late.mjs`: each tap of the solution held back, one at a time, by 1, 2, 5, 10, 20, 40 and 60 s (the next lemming or the same one at the
   same kind of place then gets it; for the glider and the guard give what each delay costs). And the guard sent walking too early: at every
   second from its tap until the stair is finished: how many are lost.
4. `hunt.mjs`: is there a win (8 or more home) that leaves out a part of the idea? Random plays with releases of guards among the moves
   (about half of the taps at places the solution uses, half anywhere), played to the end at 1/30 s: 20,000 with the full tray, then
   20,000 each with one job taken out of the tray (no Glide, no Build, no Tunnel, no Guard). Give the best home count of each and the number of
   plays with 8 or more; for the full tray also the sets of jobs used by the winning plays.
5. `node tests/solve.mjs the-scout report --sims 20000 --seed 1` to `tables/solve.txt`. (Its plans never send a guard walking.)
6. When the sweep is done: count rows by outcome for each tap; for every row that is stuck, lost or timed out give the place (x range, direction,
   early or turn), the home count and the spare text, merged into as few lines as you can: `tables/sweep_summary.txt`. The fuzz: failed
   games per seed.
Report in under 350 words: the numbers of 1 to 6, every surprise with a way to replay it, and what you did not do. Never claim a
run you did not make.
