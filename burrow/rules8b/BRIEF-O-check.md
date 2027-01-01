# Brief O (Opus): independent check of the rules pass 8b

You did not see any of this being made. Run things yourself; trust no report, no commit message and no comment in the code. Your job is to find
what is wrong with these changes before the children who play the game do. Edit nothing of the game: scratch, scripts and notes only in
`/home/claude/work/out/rules8/opus/` (make it; keep `PROGRESS.md` there). No git, no network, no publishing, no connectors, no memory, no messages to
anyone, no other helpers, nothing deleted outside your folder. Aim to report within about an hour of clock time (`date`); if something is
still open then, say so.

The machine has two cores, and a set of long runs (five sweeps, 22 fuzz runs) is using both until `/home/claude/work/out/rules8/run/after/proofs.done`
appears (about an hour). Until then run one light thing at a time, with `nice`; what takes more than a few minutes waits. Do not start the sweeps or
the fuzz again: they are being run.

## What you have
- The game with the changes: `/home/claude/work/out/rules8/game_after/` (never edit it; copy it if you need to change something).
- The same levels with the rules and checks as they were this morning: `/home/claude/work/out/rules8/game_before2/`.
- `engine/rules.js` is the whole of the rules (`diff` the two). The spec is `TAPS.md` beside it: R1 to R6. A lemming's (x, y) is the point under its feet, y grows
  downward, it is about 32 tall and takes 17 rows of room; `step(state, dt)` moves the game.
- The brief the work was done from: `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`, "## Step 1b", "## Step 1c", "## Step 1d". What they ask of YOU is in their
  last paragraphs ("An Opus helper ...").
- A harness you may copy from or write your own: `/home/claude/work/out/check4/lib.mjs` (it imports the rules from a fixed path: copy and change ROOT).

## The five changes, as claims to test
1. Fuzz bookkeeping (`tests/fuzz_rules.mjs`): each cut is charged to the one lemming whose cut it was; a job that took nothing and did not come back, a job that came
   back though it took ground, stair pieces cut with no ground close behind, a Tunnel that stops with its wall still in front of it, a follower who falls before
   a stair's first piece, a Tunnel refused with its wall just across a crack: all are reported. Test the test: break the rules in a scratch copy in at least five
   ways of your own (not only the builders': see the head of the file for what it says it checks) and see which breaks it misses in 300 games a level. Look for
   excuses in the check that are too generous.
2. A stair, or a thin floor, is a floor to a tunneller. Claim: no Tunnel ends after a step for want of a floor it has; nothing else changed for tunnels (say on which
   made and real places you compared old and new).
3. "A stair's foot always joins the ground its builder stands on." Your probe: 2,000 Builds at random places within 6 units of every edge over water or a drop on
   First Snow (`level1`), Levels 7, 9 and 10 (`hold-the-line`, `long-way-round`, `home-before-dark`): no gap at any stair's foot, nobody lost through one, no stair that
   starts inside the ground; and Builds elsewhere lay exactly the cells they laid before. Known and accepted unless you show harm: at 30 of some
   47,000 places (the builder's count, all levels) a follower who used to drop harmlessly through the gap now climbs the joined stair and dies off its far end. Take as many of them as
   you find and ask: does a Build begun 3 to 6 units further back at the same place, with the OLD rules, end the same way for the follower? (Then the stair
   leads nowhere, and the change only makes the last step like the others.) Say what you find.
4. "On a stair a Tunnel is for the wall the stair leads to": wherever on the stair it is given, or on the way to it, the lemming walks on as any walker would to where the
   wall stands in its way and starts there, at that height, the stair whole. A crack between the stair's end and the wall, up to 14 units, is closed with one more
   twig. Ice or stone there: refused and kept. No wall within reach of the stair's end (24), or no floor to go on to: refused and kept. Your probes: the
   checker's stair table again (`/home/claude/work/out/check3/tunstair2.mjs` shows how: write your own), and at least 2,000 random Tunnels given on the stairs of First Snow, Level 9 and
   Level 10. What counts as right: none spent on a sliver, none refused where a wall the stair leads to is within reach and can be cut, none taken
   where there is none. Decide from the grid by your own reckoning, not with the rules' helpers. Follow the band afterwards: does anyone fall through the
   twig, get stuck on it, or end up inside ground? Can a player misuse the twig (a bridge where no wall is, a second twig, a twig over a drop that then strands or kills
   the band in a way the picture gives no warning of)? Is there a place where the Tunnel used to be right and is now refused, or goes somewhere a player would not
   expect (the lemming is tapped on the stair: watch where it goes)?
5. "A Dig, Tunnel or Slant that ends without having taken any ground is given back; a Build that lays nothing too." Two and three lemmings on the same ground, in every
   order and distance; does a job ever come back that did take ground, or come back twice, or a count go above the level's own number? Can a player gain from it?
Then go beyond the claims: lemmings with a glider, guards and builders in the way, jobs given while another is under way, pausing mid-crack (`dt` from 1/120 to 1/10: the page
steps in up to 0.1 s), the level's sides, First Snow's open left edge and its own baked shaft and stair, a stair across a stair, a Dig or a Slant given on
the new twig, a Tunnel given to a lemming right behind a builder still at work. Does any call take long (a phone must do it in a frame: time `give()` on a stair)?

## Once on the real page
`cd /home/claude/work && node /home/claude/work/out/rules8/game_after/tools/pack.mjs /home/claude/work/out/rules8/opus/pack` packs it (see `tests/check_packed.mjs` and
`tests/lib/messy_common.mjs` there for how a test opens it in headless Chrome with `?qa=1`: `window.__demo` is the state, `window.__give`, `window.__qaStep(seconds)`). At
390 by 844 take a few pictures, saved as JPEG in `opus/look/`, each side by side old and new where that says something: (a) Level 6 `up-and-over` with `counts.tunnel`
set to 2: a stair built left against the wall, the Tunnel given at its top, mid-way and when the band walks through, zoomed in on the stair's end so that the twig and the
tunnel's floor can be judged by eye; (b) Level 7 `hold-the-line`: a Build given at the brink (x about 357.5), the stair's foot, and the band crossing. Say what you see: does
the twig look like part of the stair, does anything flicker, is anything drawn wrong? Any page error?

## The report (your final message)
For each of the five: PASS or FAULT, with numbered faults, each with the script and the numbers (level, place, seed) that show it, which sentence it breaks, how bad it is for
a player, and the smallest cure you can see. What you ran, with counts. Matters of taste apart. What you did not run. Never claim a check you did not make.

# Second look (after your report)
What was done with it: 4.2 (Level 9 with no Guard) is cured in the rules: from a stair, and on the way to one, a Tunnel into a wall with the level's side
within 24 behind it is refused with "That is the edge of the level.", kept, no twig (`tunnelBite()` 'side'). 4.3 (the words): on a stair always R3's line, as TAPS 2.7
settles. 4.1 is not built in (your cure turns 37 refused rows of the sweeps of Levels 8 and 10 into "stuck, the spare wins"): it is offered to the lead
as a patch. 1.1 to 1.5, 4.4, 4.5 go into the note as they are. The rules to look at now: `/home/claude/work/out/rules8/words/` (your harness: `NEW=/home/claude/work/out/rules8/words`).
Twenty minutes of clock time, no more; light runs only (two long ones are on both cores). Test these claims, trying to break them:
(a) Level 9 cannot be won without a Guard by a Tunnel on a stair: your `skip9` family, and two or three other ways you can think of (the shaft's other side, two
stairs, the Tunnel given to a follower, the Tunnel given on the ground before the stair). Level 10 and First Snow: does the twig open anything of the kind there?
(b) The border rule refuses nothing that led somewhere: on First Snow, Level 9 and Level 10 (and 6, 8 with jobs added), every place where the rules you checked before took a Tunnel on a stair and these
refuse it: how many, and did any of those tunnels lead anyone anywhere? Is 24 the right measure, or does it refuse a wall a player would expect to go through?
(c) Nothing else changed: `p4` (random Tunnels on stairs) again at a size that fits the time; play by the same seeds differs from the rules you checked only where (a), (b) or the words say so.
Report in a few lines: PASS or FAULT for each, with the numbers, and anything you did not get to.
