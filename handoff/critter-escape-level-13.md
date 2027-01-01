# Critter Escape: Level 13, "Step by Step" (`step-by-step`)
READY (ten home in 71 s; one stair is never enough, and no win skips the Guard or the stair on a stair; checked twice by helpers that built none
of it, both faults they found are mended and proved on the final files)

The tray is the table's: Guard 1, Build 3 (spare 1). The idea is the table's first choice, not the zig-zag.

## FOR THE CHATS OF LEVELS 18, 19 AND 20: a stair begun on a stair works. Its numbers, measured here
- A builder walks off its finished stair a quarter of a second later, and takes no job while it works. So the second Build goes to the NEXT
  walker that climbs the stair, anywhere on it. One is mostly there at once: walkers bunch up behind a working builder.
- A stair from a walker at x ends about 127 further on and 36 higher. Two in a row lie in one line: about 0.3 of height for each unit from the
  first foot, 72 at most at 254.
- A SHEER FACE DOES NOT WORK: a stair stops 0 to 5 units short of a face it cannot pass over, and all fall through that gap, at about half of
  all starts. The cure is a FOOTHOLD: a flat step in the face, 10 wide, its top 47 above the ground the stair begins on, the next step at most 9
  higher (here 56). One stair (36, and a walker steps up 9) never reaches it; two do from everywhere.
- Leave about 168 from the place where a player begins to the face, and let the floor slope down into a hollow there: its brink is where a stair is
  begun. Here every start from 60 before the brink to 9 after it works.
- Paint the face "crisp", AND the air beside it: else the smoothing pass leaves a slanted column and one stair is enough.
- A low roof over the Guard keeps stairs given the wrong way from leading over his head: a stair's top step leaves 18 under a roof, and he stops
  walkers up to 15 above his feet. So 33 high, NOT 34 or 35, as soon as a stair can begin on a slope.
- A stair over a deadly shaft can end flush with the far wall and replace the Guard: a lump under the roof on the far side ends that.

## Done
- The level: `burrow/game/levels/step-by-step/` (blueprint, demo, level.json, mask, sketch, `start_flat.jpg`, and `start.jpg` as its copy). Scripts and
  tables: `burrow/levels11-tools/13/` (its `README.md` says which is which; `gen13.py` writes the blueprint, every number with its reason).
- THE SHAPE. The burrow is at the mouth of a low passage. The band walks right along it to a deadly shaft (40 wide, 290 deep). Left of the mouth
  the floor slopes down into a hollow before a rock, and the red door stands on the rock: foothold 47 above the passage's floor (69 above the
  hollow's), door 68 (90).
- THE IDEA, as a player could be told AFTER winning: One stair is not high enough for this rock. But a stair can be begun on top of another stair, and
  then it goes on from there. Begin the first one before the floor goes down, and two reach the door.
- THE SOLUTION (`demo.js`), with the clock of `sim.mjs`: Guard to the first one out, in the passage (x 379, 6.4 s); Build to the first one that comes
  back, before the hollow (x 252, 11.7 s); Build to the next one near the top of that stair (x 146, 22.0 s); when only the guard is left, two taps send
  him after the others (54.7 s). Ten home in 71.0 s. One Build is left.

## Checked (what, how, by whom, the numbers), on the final files (`tables/files.md5`)
By this chat, with its own scripts:
- SWEEP (`--all --spare`): Guard: all 36. First Build: all 17, refused 3, stuck 115, not reached 14. Second Build: all 15, refused 3, stuck 140,
  not reached 14. No lost row; every stuck row has a way back (`tables/sweep.txt`). Stuck rows are a stair begun in the hollow, the wrong way, or in
  the air: a Build is spent, nobody is hurt, and the spare wins.
- ONE STAIR, begun at any x from 84 to 312 in halves: nobody home. TWO: every pair with the first at x 229 to 298 and the second anywhere on it
  up to x 195: ten home (4,797 pairs from x 222 on: 286 fail, all with the first at 228 or less).
- a. The shaft is at the end of the passage, its lip in full view. b. No taps: the first is lost 9.97 s after it came out.
- c. A Guard on the first one saves ten, the second nine, the third eight, the fourth seven (lost): each at all 90 places from burrow to lip. The last
  moment for ten is 8.0 s after the first is out.
- d. There is ONE Guard, so a wrong one cannot be answered by a second. No PLACE is wrong for it; only too late, or let go before the stairs stand.
- e. No Build holds the band at the shaft: 580 starts, the gap is always 10 or more. One Build too many, to any walker at any moment (3,068 games):
  2,647 ten home, 382 nine, 39 out of Builds with nobody or one home. A third stair when the way home stands (2,831 games): ten, or nine.
  What is left: **a builder is not stopped by a Guard.** A Build to one walking right, 8 to 50 before the guard, takes that builder past him into the
  shaft. One is lost, nine can still pass. It is in `build()`, for every level with a Guard before a drop.
- SOLVER, 8,000 games each on seeds 1 and 2: 991 and 847 wins; sets: Guard + Build x2, Guard + Build x3. None without the Guard, none with fewer
  than two Builds; each win played again: at least one Build begun on a stair in every one.
- FUZZ, 1,000 games each on seeds 13, 59, 17, 71: 0 failed.
- THE PAGE, in a scratch copy with this level in the tenth place: `check_packed`: ten home at 1x, at 4x and in film mode, no console errors (its two
  FAIL lines are the scratch list: it expects "Level 10" there). Looked at, phone size: `page_look.jpg`.
- THE PLAYER'S TIME: a walker is in the good place for the first Build 53 % of the time (2.8 s each, never more than 12 s without one), for the
  second 67 % (3.3 s, never more than 6 s without).
By two Opus helpers that built none of it, with their own scripts:
- FIRST CHECK, first shape (`round1/check/REPORT.md`): idea cannot be skipped PASS; the Guard could be: **MISS** (a stair over the shaft from two places
  one unit wide); fairness PASS with advice, point e MISS (the builder, above); slips PASS with advice; ground PASS; difficulty PASS with advice. It also
  found that the likeliest first try ends without a way. Mended: the lump, the hollow with its brink, the mouth.
- SECOND CHECK, mended shape (`round2/check/REPORT.md`): all PASS but one **MISS**: a stair begun on the new slope led over the Guard (up to nine lost).
  Its cure, tried by it in memory, is in: the passage's roof from 35 to 33.
- NO THIRD CHECKER LOOKED AT THE FINAL SHAPE. Instead this chat ran the second checker's scripts on the final files (`tables/ind_*`): over the Guard, every
  place, 18 guards: 0 (was up to 18 of 46); 135 slips at the brink: 0 lose three (was 20); 5,000 random games with the Guard: 339 wins, nobody past a
  standing guard but builders, nobody caught; 30,000 without the Guard: nobody home; 5,000 with no stair on a stair: nobody home.
WHAT A FIRST-TIME PLAYER TRIES: two fresh helpers (Sonnet, Opus) saw only a picture (`blind_picture.jpg`) and the rules in six lines.
- Both: Guard first, before the hole (x 415, x 380). Right.
- Both: first stair at x 190, in the hollow, "120 across just touches the rock". It ends too low. One then builds on top of it (x 100), one zig-zag.
  Played (`blind.mjs`): stuck after 53 and 56 s, nobody hurt.
- Both, starting again: first stair at x 240 beside the burrow, second at x 120 on top of it. Played: ten home, both.

## Not checked
- No real taps, no iPhone, no child. Sound. The other page tests (scenarios, messy taps, phone_qa) on this level: the lead's full test.
- The first checker's own scripts were run on the final files only where they are part of the second's (replays, random play).

## For the lead
To merge: `burrow/game/levels/step-by-step/` and `burrow/levels11-tools/13/`. By eye: `sketch.png`, `page_look.jpg`.
1. YOUR CHOICE: 3 Builds or 4. With 3, a first stair in the hollow AND a second on top of it leave no way: a fresh start, nobody hurt, and it is what a
   player does first. With 4 the first checker found no dead end on the first shape (132 tries), and nothing skipped the Guard or the idea. I kept 3: it is
   the table's number, no single wrong tap is without a way back, and both blind players had it at the second go. In `gen13.py`: `build=4`, then
   the sweep, fuzz and solver again.
2. The next rules pass: a builder should stop at a guard as a walker does (Levels 7, 9 and 10 have the same).
3. FOR THE PICTURE (X13): the shaft dark with depth (`--deep`); the foothold must be seen (x 60 to 70, 47 above the passage's floor), and so must the
   slope down from x 238; the passage is 33 high. The flat picture is not for the pack.
4. How this chat worked. The shape and its first measurements were made by this chat itself, not by a helper: each try was one short command. The budget of
   about 300,000 tokens was passed by far: the helpers alone used about 730,000 (107 measuring, 358 and 160 the two checks, 105 the two blind looks).
   The first check ran to three times its own budget, found a real fault, and so a second was needed. No pull request was opened: `WORKERS.md` has the
   lead fetch the branch, and it would send James a notice. The add_repo tool is not there in a scheduled run; the repository was already attached.

## For James
Nothing.

## Tools added
None.
