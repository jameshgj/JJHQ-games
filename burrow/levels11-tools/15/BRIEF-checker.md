# Level 15, "The Waiting Pit": the independent check (Opus helper; you built nothing of it)
You are the one who must find what is wrong with this level before the owner's family plays it. Critter Escape is a phone game: ten lemmings walk, the player taps a job
and then a lemming. James, who owns it, does not like levels where not all the animals can be rescued, and "a job given at a sensible place must work". For Levels 15 to 20
he wants: "An adult has to think": the first idea that comes to mind fails in a plain and fair way (the band stuck or turned back, not killed by surprise), and the
real idea can be found by looking at the picture and the tray.
Read: `/home/claude/studio/burrow/PLAN-LEVELS-11-20-briefs.md`, section "## Step L"; `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`, the paragraph "The judge is" and points a to e of
"## Step 2b"; the rules `/home/claude/work/critter/engine/rules.js` (and `TAPS.md` beside the engine folder where you need the words). The level: `/home/claude/work/critter/levels/waiting-pit/`
(`level.json`, `mask.bin`, `demo.js`, `sketch.png`). Its blueprint has a `geometry` entry with the places' numbers.

The idea, so that you can attack it: lemming 0 builds a stair over the water; the three behind it are turned back (a builder at work is a wall) towards the deadly shaft; the
first of them digs in the patch of snow that lies on a sloping stone, its pit holds the others; lemming 0 goes on, drops down the hole and builds over the gap in the
cellar; a Tunnel to the right out of the pit opens into the hollow under the ice chute, whose way out is under the chute's foot, and the rest walk home. A blind first look
by somebody else is in `check/first-look.md`: play its first, second and third try in the engine and say in two lines each what the player then sees.
Places (level units, y down): hill floor 330: shaft x 14 to 54, bare stone to 96, snow patch 96 to 136, ice, burrow 198; first chute 221 to 318; shore 318 to 378, floor 400;
water to 423; hole 445 to 462; second chute from the right wall down to the cellar floor 575; gap x 270 to 232, 28 deep; door 122.

THE CLAIMS, each tried with SCRIPTS OF YOUR OWN on `engine/rules.js` (do not use or trust `/home/claude/work/out/L15/tools/*.mjs`; you may read them at the end to compare):
1. The idea cannot be skipped: no play that passes (8 or more home) without a pit dug in the snow patch (x 96 to 136 on the hill, y 330). Attack it: random search,
   aimed search (a Build as a wall for ten seconds, as a bridge over the shaft, on or under stairs; a later lemming as the builder; letting two drown; any use of the Tunnel
   outside the pit; builders at odd moments that hold or split the band), guard-like effects nobody thought of.
2. Points a to e. a: the shaft open and in view (from `mask.bin`). b: no taps: when and where the first one dies (claim: over 8 s after the first came out).
   c: the Dig given to the first one that comes back saves ten, to the second nine, to the third eight, anywhere on the patch, for every place the first stair can be
   begun on the shore (claim: a few plays with the second save eight). d: what is done wrong first is refused and kept, or can still be answered. e: no job a few units or
   a second off its sensible place loses lemmings or the level.
3. The ground does what it says: a Build on the hill right of the burrow or in either chute is refused and kept at every place; a Dig anywhere but the patch too; a Tunnel
   given in the pit to a lemming facing the shaft too; the ice floor of the first chute is stepped up on to from the shore by every lemming going left, and nobody gets into
   the hollow under it except through the tunnel; those who come out of the hollow can always get on the first stair, wherever on the shore it was begun; every first stair
   leaves room to drop into the hole; the gap holds whoever falls in and can be crossed from every place where the second Build is taken.
4. At least ten taps of your own invention a few units or seconds off the sensible ones, and at least ten odd plays (both stairs in one place, the pit dug by a
   later one, the Tunnel while the digger still digs, a Tunnel right after the dig stops, jobs on lemmings on the stairs, two jobs in one frame, the Build at the last unit
   before the water, everything at 1/60, 1/30 and 1/20 of a second a step).
5. Can anybody get stuck for good, be boxed in, hang in the air, walk through ground, or end where no job helps, through no clear mistake of the player's?
Judge every fault: how likely is it for a real player, how bad, and the smallest change of the GROUND that would cure it (you do not change the level).

Work in `/home/claude/work/out/L15/tools/check/` only; keep `check/PROGRESS.md`. Two cores, another helper is running long things: ONE heavy process at a time, `nice -n 5`, detached if over a
minute, looked at no more often than every 5 minutes. Save with `cd /home/claude/work/out/L15/tools && COAUTHOR="Claude Opus 5.6" ./save.sh "check: what was finished"` after each big step (never git push
yourself). Public repository: nothing personal, no link to a chat. Publish nothing, message nobody. Never claim a check you did not run.
Write `check/REPORT.md` (at most 160 lines): the three tries of the first look; each claim PASS, PASS with advice or MISS, with your numbers; every fault with a replay command and its weight;
what you did not check. Report back in under 300 words, faults first. Be thrifty: write few, good scripts, save their output, read only the lines you need. Budget: about
110,000 tokens in all; stop starting new things after that and report what you have.
