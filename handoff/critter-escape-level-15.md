# Critter Escape: Level 15, "The Waiting Pit" (`waiting-pit`)
READY (ten home from every sensible start, no play passes without the pit, checked twice by an Opus helper who built nothing of it)

**The tray is the table's: Dig 1, Tunnel 1, Build 2, no Guard.** Three things differ from the table's words, each the smallest change that made the level fair:
1. The two stairs stand at two places (over the water, and over a wall 16 high one floor down), not one begun on the other. A builder that ends its own stair over open
   water has a quarter of a second before it walks off the end: a second stair begun there would be a matter of pausing at the right frame.
2. The band is penned on its way BACK. The first lemming builds; those behind it are turned back towards the shaft; the first of them digs. So nobody has to dig before he
   has seen why, and the first tap is the Build, up to 8 seconds after the first lemming is out.
3. The second obstacle kills nobody. Whoever has no stair left paces there, alive, until the game says "No way on from here."

## Done
**The idea, as a player could be told it after winning.** There was no Guard, but a hole does a guard's work: whoever falls in stays in. It has to be dug where stone lies under
the snow, so that it stops too deep to step out of and not deep enough to hurt. When the way was ready, a tunnel from the bottom of the hole let everybody out under the ice.

**The ground** (units, y down). On the hill (floor 330): the deadly shaft x 30 to 70, bare stone, the SNOW PATCH x 96 to 136 on a shoulder of stone that falls away to the right, ice,
the burrow at 198. To the right an ice chute goes down to the shore (floor 400, x 318 to 378) and the water (to 423). Under the chute's ice lies a hollow, open at the chute's foot. Past the
water a hole (x 445 to 462) drops 107 to a second chute, which ends at an ice wall 16 high (x 302); on top of it, floor 575, the door at 150.

**The solution** (`demo.js`): ten home in 80.4 s (`node tests/sim.mjs waiting-pit`); all four jobs are used.
1. Build to the first lemming on the shore, before the water (5.4 to 8.1 s after it came out; the demo at x 322).
2. Dig to the first one that comes back, anywhere on the snow. The next two or three fall in after it.
3. Build to anybody walking down the last of the second chute (x 343 to 314). No hurry: they turn at the wall and come round again.
4. Tunnel to one in the pit that faces right, at any time. The band comes out under the ice, over both stairs and home.
Longest fall survived: 146.

**What a first-time player tries** (a blind look by an Opus helper that saw only the unmarked picture and the tray, on an earlier shape of the same idea: `burrow/levels11-tools/15/check/first-look.md`; what
happens then is told for the ground as it is): first the stair over the water, as
on Levels 7, 9 and 10; the three behind walk back past the burrow and off the edge of the shaft, in full view, from about 20 s on: 7 left, 8 needed. Then either the second stair over
the shaft (it holds everybody, and then there is none for the wall below: all ten alive and stuck), or the pit (all alive; then how do they get out?). It had the whole idea at the
third try, "more from the tray than the picture".

**Why the ground is as it is** (the same numbers help Levels 18 to 20, which reuse the pit; all proved in play here)
- A pit pens from 10 deep on. Here it is 28 to 57 deep: harmless, and a Tunnel out of it (21 high) passes under the ice on top.
- A Tunnel goes the way the lemming faces, and in a pit 13 wide it turns every half second. The WRONG way is refused and kept only if the ground right beside the pit on that side is
  stone or ice at the height of the pit's floor, wherever the pit is dug: so the stone falls by one row or more in EVERY column away from that side, drawn as steps, `crisp`, with `crisp`
  snow on it. (As a plain slope of 1.06 two columns came out level, and the Tunnel was spent on a sliver.)
- At the near end of the snow the stone has an upright face 28 high. Where a bed tapers out, a Dig leaves a dent that holds nobody, and the job is gone.
- Everything else one can walk on is ice or stone, so a Dig anywhere else is refused and kept.
- `spawn.every` 1.45: exactly three are turned back; the second comes 5.7 to 6.6 s after the first, when the dig (2.5 to 5.2 s) is over. One who follows a digger by less than about 0.65 s
  walks through the dent; at other spacings that happened often, because lemmings 2 and 3 walk at different speeds and come back as a pair.
- Roofs 27 high over the chutes and a lip 20 high by the burrow: a Build on the way to the water is refused ("No room to build here.") and kept until the shore.
- The chute's foot is an ice lip 8 above the shore, the hollow's floor 9 below it: whoever walks left steps up on to the ice, whoever comes out of the hollow steps up on to the shore.
- The bulge of ice over the hole keeps every first stair 5 to 14 units off the wall, so that people can drop past its end. The ice bank on the shaft's far side does the opposite: a stair laid
  over the shaft from the snow or the stone always comes to land on it, without a deadly slot.

## Not done
- No picture: `start.jpg` is the flat one. The path-traced picture is job X15.

## Checked (what, how, by whom, the numbers)
"Proofs": run by this chat with `final.sh` and `again.sh` on the ground as handed back; every table is in `burrow/levels11-tools/15/official/RESULTS.md` (with the sums of the files proved).
"Checker": an Opus helper with its own scripts; `check/REPORT.md` (first look, ground before the mends) and `check/REPORT2.md` (the ground as handed back).
- **The sweep** (`node tests/sweep.mjs --level waiting-pit --all --spare`; Proofs), rows by outcome:

  | job | rows | all ten | refused and kept | stuck | lost |
  |---|---|---|---|---|---|
  | build1 | 41 | 12 | 29 | 0 | 0 |
  | dig | 201 | 8 | 193 | 0 | 0 |
  | build2 | 246 | 8 | 161 | 63 | 14 |
  | tunnel | 279 | 5 | 273 | 1 | 0 |

  Every row still stuck or lost, and why it is left:
  - build2, 43 rows on the first stair and the shore: the last stair laid beside or on top of the first, over water that is bridged already. All alive, stuck. Not a sensible place: the wall below
    is in view and the tray says 1. (One of them still wins with the demo's own tap.)
  - build2, 2 rows at x 135 and 140, facing the shaft: the tempting wrong idea, a stair over the shaft. It holds everybody; all ten alive, stuck for want of a stair at the wall. So it is
    from x 70 to 140: the wrong idea fails plainly and kills nobody.
  - build2, 32 rows on the hill at x 144 to 230, facing the shaft: the same idea begun too far off; the stair ends in the air over the shaft and one to three walk off it, in plain view.
  - tunnel, 1 row: the single step in which the dig stops ("For the lead", 3).
  A spare Build would answer these rows and would also give the level away: a stair over the shaft would then hold the band for good, with no pit.
- **a.** The shaft is open from the hill down 321 units, nothing solid in it, both its sides and its lip in view (Proofs; Checker).
- **b.** No taps: the first one dies 8.1 s after it came out, by water, then one after another (Proofs; Checker).
- **c.** The Dig given to the first one back: ten home in all 820 plays, 20 places of the first stair by 14 of the Dig, at 1/30, 1/60 and 1/24 of a second a step. To the second: nine in 801,
  eight in 33 (at the snow's far end, when the third walks close behind). To the third: eight in all 813. To nobody: 7 (6 in 8 of 20 at 1/24). Checker, 9,720 plays: ten; nine with 57 eights in 3,240; eight.
  Each crosses the snow in 1.6 to 1.7 s: the first between 14 and 20 s after the first lemming came out (by where the first stair was begun), the second 21 to 26 s, the third 22 to 27 s.
- **d.** Before the first stair every wrong tap is refused and kept: a Build on the hill and in the chutes, a Dig off the snow, a Tunnel anywhere but to the right out of the pit. There is no second
  Dig because there is nowhere to waste the first. A SECOND Build spent anywhere but at the wall cannot be answered: see the sweep.
- **e.** One tap at every frame to everybody (Proofs; 1/30 and 1/60, pits at five places, first stairs at four): every Dig and every Tunnel taken brings ten home but for the one step named under "For the
  lead", 3. (A Dig tapped on the first stair beside the water, when that stair was begun in the shore's last units, is taken, walks a few units and is given back: nothing is lost by it.) Checker: 14,558 Builds taken in the cellar, by anybody, with one or many about: every one brings home all who are alive.
- **No pass without the pit.** Solver (20,000 plays): 1 set of jobs wins, Dig, Tunnel and both Builds. Without the Dig, without the Tunnel, or with one Build: no win in 20,000, 8,000 and 8,000. Every Build by
  lemmings 0 to 3 at every step to the water at four frame times, and the second anywhere: 7 home at most (Proofs, about 7,000 plays; Checker, 9,600 and 36,000 random ones).
- **Fuzz**, 1000 games each on seeds 13, 59, 17 and 71: 0 failed.
- The page: a scratch pack with this level in its list played the demo to ten home at 1x and 4x (`check_packed`); looked at by eye (`burrow/levels11-tools/15/page_stills.jpg`).
- The first check found two ways the level was wrong, and both are mended: a Build on the last ice step in the water let 8 home without the pit (the step is gone), and a gap in the cellar floor trapped
  people through no clear mistake (the wall is there instead).

## Not checked
- Real fingers on a phone; an iPhone; `scenarios`, `messy_taps`, `phone_qa`, `webkit_pass` with this level; the stuck card on it; steps longer than 1/15 s.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Merge `burrow/game/levels/waiting-pit/` (eight files) and `burrow/levels11-tools/15/`. Nothing else is changed on the branch. By eye: `sketch.png` in the level's folder and `burrow/levels11-tools/15/page_stills.jpg`.
1. **Keep the edge of the water where it is.** With a first stair begun in the last 8 units of the shore the third lemming is turned back only 0.37 s before the builder is done; a Build begun 4 units
   further right would let 8 home without the pit. After any change of the shore, the water, the hole, the bulge or `spawn.every` run `node nopit.mjs`.
2. Left as it is: a stair laid towards the shaft from the ice right of the snow (x 141 to 158) ends above the bank; the three behind it drop on to the bank, turn and die. That try is lost anyway.
3. Left as it is, two odd moments of the Tunnel (7 home). In the one step in which the dig stops (1/60 s in the page) the digger still takes a Tunnel towards the shaft and spends it on a
   sliver, because `stopDigging()` leaves it 2 units above the floor it has made (`node onestep.mjs`); set down on that floor at once it would be refused like all the others: a small
   thing for the next rules pass, for every pit on stone. And if the first one back was missed and the second digs, a Tunnel given to the third while the dig is going on runs too high.
4. When everybody in the pit happens to face the shaft, a Tunnel is refused with "Ice and stone cannot be dug." It is kept, but the words may talk a player out of the right idea. A line of its
   own ("It faces the stone.") would be better; that is the page's or the rules' business.
5. For the picture (X15): ice must not wear a white cap that reads as snow, or the one white floor that can be dug is not seen; the way out under the chute's foot should catch some light (at first
   sight it was taken for closed); the snow patch, the stone under it and the hollow should be easy to see, as they are the idea.
6. `blueprint.json` has one entry the tools do not read, `"geometry"`: the numbers of the places, for the scripts beside `gen15.py`.
7. How this chat worked: no pull request was opened (you fetch the branch, and a pull request would send James a notice). The work went well past the brief's 300,000 tokens: the first check
   found the two faults above, and "mend what it finds and run 2 to 5 again" took a second round. Most of the ground was shaped by the chat itself, not by a Sonnet helper, because each
   try needed the rules in mind; a Sonnet helper ran the first round of proofs.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
