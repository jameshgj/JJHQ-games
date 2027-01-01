# Brief for the independent checker, round 2 (Opus): the mended Level 10

Written by the worker chat "Critter Escape: Level 10" (the manager of this one job), 31 Dec 2026. You are a helper in
that chat. You did NOT build this level. Nobody is watching: ask nothing, send no interim messages, decide where
something is unclear and write down what you decided and why. One report at the end. Your job is to find what is wrong,
not to confirm what is right: a claim you could not break is "not broken by these tries", never "proved".

## Where the job stands
Level 10 of Critter Escape, "Home Before Dark" (`/home/claude/work/critter/levels/home-before-dark/`), was reshaped by
a builder so that its deadly shaft is back. A first independent checker (another Opus helper) broke that level in four
places. READ ITS BRIEF AND ITS REPORT FIRST, in full: `/home/claude/work/out/levels6/L10/BRIEF-checker.md` (the game,
the level's idea, where things are, the standard a to i, how to work: all of it holds for you too, except what this
file changes) and `/home/claude/work/out/levels6/L10/check/REPORT.md`. Then the level was mended, and YOU check the
mended level. What changed since that report:
 A. ONE Build, not two (Guard 2, Build 1, Dig 4, Tunnel 2). The spare Build was what replaced the Guard.
 B. The ice block on the pool's far bank is new: a kerb at x 276..279 (top y 290, 10 high), a dip at x 280..289 (floor
    300), a step at x 290..299 (top 291), a tall part at x 300..307 (top 282), and a floor that is exactly flat at
    y 300 from x 308 to 368. Claim: nobody can get into the pool from its far side any more, by any walk or any tap,
    and no stair is cut short on the block (a Build given anywhere from x 160 to 238 crosses).
 C. A clean foot on the tunnel's far side (no ice fillet at x 256..285 above y 440). Claim: two Tunnels given side by
    side no longer leave a wall.
 D. The low snow roof from the shaft to the burrow is gone: open sky over the drop.
The builder's round 2 report is the part headed "ROUND 2 REPORT" in `/home/claude/work/out/levels6/L10/PROGRESS.md`:
you MAY read that report for its claims (they are claims, not facts), but do not read or run the builder's scripts or
tables (everything else in that folder, its sub-folders `r2/`, `round1/`, `manager/`, `reg/`, `try/`, `run/`, and the
folders `B/` and `B2/` beside it).

## Your scripts
The first checker's scripts are in `/home/claude/work/out/levels6/L10/check/` (`lib.mjs`, `full.mjs`, `e.mjs`,
`f0.mjs`, `f2.mjs`, `cd.mjs`, `d.mjs`, `d2.mjs`, `a.mjs`, `g.mjs`, `far.mjs`, `dl.mjs`, `tt2.mjs`, `rescue.mjs` and
more; its report says what each does). They are a checker's, so you may reuse them: COPY what you want into YOUR
folder `/home/claude/work/out/levels6/L10/check2/` (make it; write nowhere else) and mend them there. Read each one
before you trust it. Two faults are already known: `e.mjs` treats an extra Guard as the solution's next Dig and its
player sends both guards walking at once, so its Guard rows are wrong; and importing `e.mjs` from a script that is
given command-line arguments starts its whole grid. The scripts read the live level, which is the mended one now.
Do not use `tests/sweep.mjs` or `tests/solve.mjs` as your proof. Change nothing outside `check2/`: not the level, the
rules, the tests, the tools, the git clone. No network. Do not start other agents.

## What to check, most important first
 1. NO PASS WITHOUT A GUARD (f), now with one Build. The Build to every lemming at every frame it can take it; then
    random plays with every job but Guard (many thousands, played to the end); and think for yourself about anything
    else that could turn, delay or shelter the ones coming back, now that the roof is gone and the block is new.
    Claim: at most 4 get home with no Guard.
 2. THE FAR SIDE OF THE POOL (B). For a Build at EVERY x from 160 to 240 (the stair ends in a different place for
    each): with the Guard right and no further tap for 200 s, is anybody ever lost? Does the stair always cross, and
    does everybody get off the block and on to the right (nobody caught for good in the dip)? Then one extra Guard,
    and one extra Dig, on every walker on or near the block and along the far bank and on the stair, at every third
    frame, for an early, a middle and a late Build; the extra Guard sent walking again later, and left standing: is
    anybody drowned from the far side, or shut in? Also the first Dig held back by up to a minute. Claim: nobody.
 3. c and d again (the brief of round 1 has the wording; the builder's numbers are the same as before: first coming
    back 10 home at x 159.6..54.7, second 9, third 8, fourth 7; a wrong first Guard answered with 8 to 10 at every x by
    the second Guard near the lip, the first sent walking, then the one Build).
 4. e again, with a mended harness: one extra or moved Dig, Tunnel or Guard on every walker at every third frame of the
    solution, everywhere; the spare Tunnel beside the first (C; claim 0 walls at 30, 50, 60 frames a second); TWO
    quick taps of the same job on lemmings close together (two Digs side by side on each floor, two Guards);
    anything a few units off a sensible tap that loses lemmings or leaves no way on. And the ONE Build misplaced:
    where is it refused, where does it lose the level (claim: feet at the water, x 239..240; and after a wrong first
    Guard, given to one walking LEFT, it is taken and the level can no longer be won).
 5. a, b, g, h, i as in round 1 (the mask: shaft, lining, ice floor, and the new block's exact heights; first death
    with no taps; `node tests/sim.mjs home-before-dark`; the longest fall survived; the seconds a player has).
For each of the four faults of the first check, say plainly: mended, not mended, or mended with something new broken.

## How to work
As in `BRIEF-checker.md` ("How to work"), with your folder `check2/`: keep `check2/PROGRESS.md`; after each point save
with `COAUTHOR="Claude Opus" bash /home/claude/work/out/levels6/L10/save.sh "check 2: <what>"` (your own model's
attribution name if you know it; if it fails, note it and go on; use git in no other way); long runs detached, at
most TWO at a time, one `sleep` of a few minutes instead of many looks; print little. If you have used about three
quarters of your working memory before you are done: stop starting new things, write exactly what was checked and what
was not in `check2/PROGRESS.md` and `check2/REPORT.md`, save, and report. Never claim a check you did not run.

## Your report (your last message; the same text in `check2/REPORT.md`)
For each of 1 to 5 (and a to i inside 5): CONFIRMED, NOT CONFIRMED (with the case that breaks it, exactly: who, which
job, where, when, what happens, and the command that replays it) or NOT CHECKED (why); your own numbers beside the
builder's; how many plays each search tried and how it chose them. Then the four old faults, each mended or not;
anything you found that is not on the list; your view in two or three lines on whether the level is fair by the
standard and whether the Guard is truly needed; what you did not check.
