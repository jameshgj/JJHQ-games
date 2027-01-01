# Brief: the independent check of Level 17, "Under the Pond"

You built none of this level. Your job is to break it, with scripts of your own. Write what you find; change nothing.

Folders. The game: `/home/claude/work/critter/` (`engine/rules.js`, `tests/`, `TAPS.md`). The level:
`/home/claude/work/critter/levels/under-the-pond/`. Your folder: `/home/claude/work/out/levels11/17/check/` (scripts, notes; nowhere
else). Read only, everything but your own folder. No git, no network, no message to anyone. One heavy process at a time, at `nice -n 5`;
anything over two minutes detached (`setsid nohup`), looked at no more often than every 5 minutes.

The game in short: ten lemmings come out of a burrow and walk. The player taps a job, then a lemming: Guard (turns the others back; a
double tap sends it walking), Tunnel (level), Slant (down at a slope, the way it faces), Build (a stair of twelve, up and ahead). Snow
and soil can be dug; ice (pale blue) and stone (grey) cannot. Water kills. Eight of ten home passes.

## 1. First, as a first-time player (before you read anything else about the level)
Look ONLY at `start_flat.jpg` in the level's folder and at the tray: Guard 1, Tunnel 2, Slant 2, Build 2. The band comes out of a burrow at
(146, 440), walking right; the red door is not in that picture: it stands at (442, 514), on the ledge at the right. Do not open
`sketch.png`, `blueprint.json`, `demo.js` or `/home/claude/studio/burrow/levels11-tools/17/` yet. Write down, in order, what you would
try first, second and third, and why. Then play exactly those tries with a script on `engine/rules.js` and write down what happens: what
the player sees (refused with which words, stuck, lost, how many home). Go on until you win, as a person would: how many games did it
take, what gave the idea away, what was unclear in the picture, did anything feel unfair?

## 2. Then the claims, each with a script of your own (do not reuse the builder's)
Now read `demo.js`, `sketch.png`, and the standards: in `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md` the paragraph that begins
"The judge is" (section "## Step 2") and the points a to e (section "## Step 2b"); and in
`/home/claude/studio/burrow/PLAN-LEVELS-11-20-briefs.md` the section "## Step L" (what a good level is; the known soft spots).
Say PASS or MISS for each, with your numbers:
 1. The solution brings ten home, also when every tap comes 0.3, 0.6 and 1 s late, and at 1/60 and 1/120 s frames.
 2. The idea cannot be skipped: nobody gets eight home without a way dug round the left end of the stone under the burrow. Try to: every
    job at every place, two Builds, stairs on stairs, a Tunnel from a stair, the Guard used as a step, digs from odd places, a long random or
    greedy search of your own.
 3. Nothing but a Guard can stop the band from walking into the pond, and a Guard on the first lemming works anywhere from the burrow to the
    brink (ten home), on the second nine, on the third eight.
 4. With no taps nobody is lost in the first 8 seconds after the first one is out.
 5. Every Slant is either refused and kept, or can still be won from; the same for every Tunnel; the same for every Build, except a Build
    tapped within a few units of a slope's mouth (twigs across the mouth). Are there other traps? Two wrong jobs in a row?
 6. Nobody is lost anywhere but by walking into the pond or off the balcony into the lower lake. No dig, slant, tunnel or stair ever opens a
    way into water but the one tunnel that is meant to.
 7. On the balcony: how long has the player from the moment the tunnel opens, and how late may the Build come for ten, and for eight home?
    What if the wrong one of a bunch gets the Build?
 8. Ten taps of your own invention, each a few units or half a second off the sensible one, at each of the five steps.
 9. The known soft spots of the rules (see "Step L"): can this level reach any of them?

## 3. Report
`check/REPORT.md`: first part 1 as you lived it, then a table claim by claim (PASS, PASS with advice, MISS), your numbers, a replay command for
every fault, and last: what you did NOT check. Then answer in your final message, in under 350 words: the verdict, each fault in one line
with its replay, and the first-time player's story in three sentences. Stop at about 120,000 tokens and report what you have.
