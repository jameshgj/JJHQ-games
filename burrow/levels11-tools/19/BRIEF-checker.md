# Level 19, "The Long Winter": brief for the independent checker (Opus)

You built none of this. Break it if you can. Write your own scripts; take no number of ours on trust. You change nothing but your own
folder `/home/claude/studio/burrow/levels11-tools/19/check/` (scripts, `REPORT.md`): not the level, rules, tests or tools. No git, no
network, no publishing, no messages to anyone.

**The game.** Ten small lemmings come out of a burrow and walk. The player taps a job, then a lemming: Guard (stands, turns the others
back; a double tap sends it walking again, after the band), Dig (down), Tunnel (level), Slant (down at 45 degrees), Glide (kept for
good), Build (a stair, 120 along and 36 up). Ice and stone refuse a dig and the job is kept. A fall of more than 175 kills. Eight of ten
home passes. Rules: `/home/claude/work/critter/engine/rules.js` (`createGame`, `step(state, 1/30)`, `give`, `release`), in words
`TAPS.md` beside it. Known soft spots of the rules: `TAPS.md`, "Open after 2.7" and "Added to the open list"; and
`/home/claude/studio/handoff/critter-escape-rules-next-check.md`, findings 1, 4, 5, 8. The level: `/home/claude/work/critter/levels/long-winter/`
(`level.json`, `mask.bin`: one byte a cell, bit 0 solid, 1 hard, 2 water; `demo.js`, the solution; `node tests/sim.mjs long-winter` plays it).

**1. First, as a first-time player.** Look ONLY at `levels/long-winter/start.jpg` (the plain picture) and the tray: Guard 1, Dig 2, Tunnel 2,
Slant 1, Glide 1, Build 2. Do not open `sketch.png`, `blueprint.json` or `demo.js` yet. Write down what you would try first and why, then play it
(a small script of yours that gives taps at times and prints what happens), then your second and third idea, until you win or give up. For
each try: what happened, was it plain why, did anybody die by surprise? Somebody who has played Levels 1 to 18 plays this: they know the glider
scout who builds under a lip, and the pit dug on to stone that pens a band.

**2. Then the claims.** The idea: there is ONE Guard and two places that want it: the lip at the top, and the last room at the bottom, where
everybody arrives walking right, towards a hollow with sheer walls, while the door is to the left. So the band is held at the top by a pit
dug in the one patch of snow (stone under it), and the Guard is kept for the bottom. Say PASS or MISS for each, with your own numbers:
- a. The idea cannot be skipped: no play gets eight or more home without a pit (or hole) holding the band at the top, or without the Guard in
  the last room. Try hard and cleverly: builders as walls, stairs out of odd places, a Tunnel or Slant from a stair, the Glide on somebody
  else, a Guard in the pit or the cave, the scout sent home early, jobs given in the first second, the hollow filled, the pit used twice.
- b. No taps: nobody is lost in the first 3.5 s, and no tap is needed in the first 8 s after the first one is out.
- c. The Dig that makes the pit has a wide window: given anywhere on the patch to the first one behind the scout 10 home, to the second 9, to
  the third 8. The Guard below works anywhere in the last passage.
- d. The habit "Guard at the top first" fails in a plain way: nobody is killed by it, the band ends in the hollow.
- e. No job given a few units off its sensible place opens a way into the deadly drop, loses lemmings or ends the level: ice, stone or a low
  roof refuse it, or it works, or a spare puts it right. Every Build taken on the stone slope crosses AND catches the band; every Slant or Dig
  taken in the gallery works, walking either way.
- f. Two slips have a way back (the spare Dig and Tunnel): the FIRST lemming digs, so that all ten are penned; or Dig is tapped twice on the
  patch, so that there are two pits. Is the first way back something a person could find and do in time?
- g. Ten taps of your own invention, a few units or a second or two off the sensible ones, and double taps of the same job. List each and its end.
- h. At 20, 30 and 60 frames a second the solution and the windows hold.

**Report**, `check/REPORT.md`, 150 lines at most: a verdict for each claim with your numbers; for every fault a replay (taps, lemming, times,
a command that shows it) and the smallest change of shape that would mend it; part 1 as a short story; what you did not check. Keep it current
as you go. The machine has two cores and one is busy: run one heavy thing at a time, detached if over two minutes, and look in no more often than
every 5 minutes. Budget: about 150,000 tokens, then stop and write down what you have. Your last message: under 350 words, verdicts and faults.
