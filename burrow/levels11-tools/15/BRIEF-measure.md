# Level 15, "The Waiting Pit": the proofs (Sonnet helper)
You run and write down the proofs of a level that is already built. You do NOT change the level, the rules, the page, the tests or the tools.
Critter Escape is a phone game (lemmings that are walked home by giving them jobs). Read, in this order, and no more than this:
1. `/home/claude/studio/burrow/PLAN-LEVELS-11-20-briefs.md`, only the section "## Step L" (what the lead wants to see).
2. `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`, only the paragraph that begins "The judge is" (in "## Step 2") and points a to e (in "## Step 2b").
3. `/home/claude/studio/handoff/critter-escape-level-15.md` (the idea) and the picture `/home/claude/work/critter/levels/waiting-pit/sketch.png`.
4. `/home/claude/work/out/L15/tools/`: `lib15.mjs` (an able player who goes by the idea, `zone()` names places), `every.mjs` (one tap anywhere), `whodigs.mjs`
   (point c), `ends.mjs`, `gaps.mjs`, `wrongidea.mjs`, `nopit.mjs`, `bed.py`, `watch.mjs`. Read their headers; use them; write new ones beside them only where something is missing.
Places (level units, y down): hill floor 330 (shaft x 14 to 54, bare stone to 96, SNOW PATCH 96 to 136, ice to the chute, burrow and spawn 198), first
chute down to the shore (floor 400, x 318 to 378), water 378 to 423, hole 445 to 462, second chute from the right wall (502) down to the cellar floor 575 (x 330 to
270), gap 270 to 232, door 122.
The idea: lemming 0 builds over the water; the three behind it turn back towards the deadly shaft; the first of them digs in the snow patch, its pit holds the others;
lemming 0 builds over the gap; a Tunnel out of the pit frees them. Tray: Dig 1, Tunnel 1, Build 2.

## Rules of work
Your folder: `/home/claude/work/out/L15/tools/official/` (the level's folder may be read, not written). The machine has two cores and another helper works at the same
time: run ONE heavy thing at a time, detached (`setsid nohup nice -n 5 ... > log 2>&1 &`), and look in no more often than every 5 minutes (sleep in between). Keep
`official/PROGRESS.md` (done, in hand, next). After every finished step: `cd /home/claude/work/out/L15/tools && COAUTHOR="Claude Sonnet 5.6" ./save.sh "what was finished"`
(it commits and pushes this job's own files only; never use git push yourself, never another branch). Nothing personal, no link to a chat, in any file: the repository is
public. Publish nothing, message nobody, install nothing. Never claim a check you did not run. Write plain short sentences; numbers in tables.

## The steps, in this order
1. THE SWEEP. From `/home/claude/work/critter`: `node tests/sweep.mjs --level waiting-pit --all --spare --json <your folder>/sweep.json > <your folder>/sweep.txt` (some minutes). Then: a table job by job with the rows by outcome (all, pass, refused, not reached, stuck, lost, timed out, demo could not
   go on), and then EVERY stuck or lost row, grouped where neighbours are alike: job, where (words and x), direction, early or turn, what happened (homes, deaths),
   and why in one line. Say which of these a player could take for a sensible place. Do not judge them fair or unfair; describe.
2. POINTS a TO e, numbers from scripts:
   a. from `mask.bin`: the shaft is open from the hill floor down to its bottom, how deep, its lip in view; nothing solid in it.
   b. no taps: the seconds from the first lemming coming out to the first death; where and how; the next deaths.
   c. `node whodigs.mjs 3 3 1/30,1/60,1/24`: homes when the 1st, 2nd, 3rd, 4th one to come back digs. Also the SECONDS each of them is on the patch, and how long
      after the first lemming came out; and the seconds lemming 0 is on the shore (Build 1) and on the last stretch before the gap (Build 2, from the first place
      where it is taken).
   d. the wrong firsts: count, with `every.mjs`, what is refused and kept (Build on the hill and in both chutes, Dig anywhere but the patch, a Tunnel towards the
      shaft), and what the two tempting wrong ideas do (`wrongidea.mjs`: the second stair over the shaft; and no pit at all).
   e. `every.mjs` for build, dig and tunnel at n=1, dt 1/30 and 1/60; the Tunnel also with pits dug at 135, 125, 115, 105, 97 (env O='{"xd":125}'); dig and tunnel
      also with Build 1 at 320, 345, 375 (env O='{"xb1":320}'). Save the tables. List every taken tap with under 8 home that is NOT a Build, each with its replay numbers.
      For Builds give the table by place.
3. THE SOLVER. From `/home/claude/work/critter`: `node tests/solve.mjs waiting-pit report --sims 20000 > <your folder>/solve.txt 2>&1` (time it first with --sims 500; if 20000
   would take over 90 minutes, take what fits). Copy `tests/reports/waiting-pit.json` to your folder and delete it from `tests/reports/` (that folder is not ours). How many
   plays passed, every job set that won, whether any win lacks the Dig. Then the same search with NO Dig in the tray: make a scratch copy of the game
   (`/home/claude/work/out/L15/nodig/`, a copy of `/home/claude/work/critter`), set `"dig": 0` in ITS `levels/waiting-pit/level.json`, and run `solve.mjs` there with as many sims;
   it must find no win. Do the same with `"dig": 1, "tunnel": 0`, and with `"build": 1`.
4. THE FUZZ. From `/home/claude/work/critter`: `node tests/fuzz_rules.mjs --level waiting-pit --games 1000 --seed 13`, then 59, 17, 71. 0 failed is wanted; for any failure give the
   game's seed and replay it (`--replay SEED`) and say what it is.
5. `node tests/sim.mjs waiting-pit`, `--idle`, `--to-end`; the demo at four frame times with `lib15.mjs` or `watch.mjs`: ten home each time?
6. Write `official/RESULTS.md`: all of the above in tables, at most 150 lines, first line: what is clean and what is not.
Be thrifty: run things, save the output, read only the lines you need; your whole job should fit in about 80,000 tokens.
Report back to me in under 250 words: the table of the sweep, b, c, the solver's answer on "no win without the Dig", the fuzz, and anything that surprised you.
