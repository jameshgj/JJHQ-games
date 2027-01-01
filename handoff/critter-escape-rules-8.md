# Critter Escape: rules 8 (the Tunnel on a stair, and two small things)
NOT READY
Not for merging, and it will not become so: this chat has ended. The job itself is finished and checked (all three
things; three independent Opus checks; 22 fuzz runs, 0 failed), but on this morning's files. You dropped the row at 12:52
and job R8b has done the same things since; measured side by side, R8b's rules are the better mend. Do not copy these
three files over `studio`'s. "Beside R8b" below is the part of this note you need; the rest is the record of the job.

Worker: the hourly queue chat that took row R8 on 31 Dec 2026 at 10:03 Pacific. Branch `work/critter-escape-rules-8`.

## Beside R8b (written 31 Dec, 18:05 to 19:20 Pacific)

### What happened
I pushed my first note at 10:05 and my first build at 13:26, and nothing in between. WORKERS.md says push often; I did
not, you took the chat for lost at 12:52, and R8b (taken 13:02) found only a note here. I did not fetch `studio` again
until 18:05, with the job finished, and saw it only then. That is my fault, not yours. So there are two mends of the same
three things: R8b's (changes 1 to 3 on `studio` since 17:05; two more on its branch, tip 0cf4507) and this one (built on
`studio` at 1080068).

Do not copy my three files over `studio`'s: they have no mend for the stair begun at the brink (Step 1c) and nothing of
what was changed after 17:05, and my `rules_fair.mjs` would pass on them all the same.

### What I did about it (my decision, beyond the brief)
I made four copies of the game as it is on `studio` at 724ef67 (today's levels), differing only in the rules: this
morning's, `studio` now (R8b's 1 to 3), R8b's tip (its five changes), mine. A Sonnet helper and I ran the probes my three
checkers had written on all four. Nothing of yours or R8b's was touched. Scripts, outputs and how to run them on any
other `rules.js`: `burrow/rules8/compare/` (its `README.md`). "`studio` now" is 724ef67 throughout.

R8b's branch moved twice while I measured (18:51: from a stair, no Tunnel into a wall with the level's side within 24
behind it; 18:56: the words of a refusal on a stair). I ran the probes again on the new tip, fc99fb9; it has a column of
its own. That chat is alive and may push again: I stop here.

| today's levels | this morning | `studio` now | R8b at 17:26 (0cf4507) | R8b at 18:56 (fc99fb9) | mine |
|---|---|---|---|---|---|
| The ten solutions | ten home | the same | the same | the same | the same (all times equal; Level 10 now 103.204) |
| Stair table, 970 places: full tunnel | 119 | 125 | 970 | 970 | 970 |
| the same: spent on a sliver | 6 | 0 | 0 | 0 | 0 |
| the same: followers through, of 120 | 15 | 25 | 120 | 120 | 120 |
| First finder's probe, 201 tries: right / refused / sliver | 26 / 161 / 14 | 40 / 161 / 0 | 201 / 0 / 0 | 201 / 0 / 0 | 201 / 0 / 0 |
| Real levels, 7,100 random tries: spent on a sliver | 33 | 4 | 0 | 0 | 0 |
| the same: bored 400 cells or more | 128 | 133 | 168 | 168 | 157 |
| the same: refused | 5,572 | 5,571 | 5,305 | 5,388 | 5,435 |
| Stairs of First Snow, 700 gives: bored through / refused with a wall in reach | 170 / 3 | 170 / 3 | 172 / 0 | 172 / 0 | 172 / 1 |
| Stairs of Level 9, 700 gives: the same | 83 / 11 | 84 / 11 | 94 / 2 | 89 / 7 | 84 / 11 |
| Stairs of Level 10, 700 gives: the same | 58 / 40 | 60 / 40 | 98 / 2 | 63 / 37 | 73 / 27 |
| 12,000 made rooms: wall opened | 5,867 | 6,683 | 9,865 | 9,865 | 8,201 |
| the same: spent on a sliver | 631 | 83 | 30 | 30 | 50 |
| the same: only a lump before the wall cut | 41 | 88 | 49 | 49 | 177 |
| the same: refused | 5,208 | 5,036 | 1,973 | 1,973 | 3,417 |
| Jobs spent for nothing, 3,000 fuzz games (Levels 8, 9, 10, seed 17), counted inside the engine | not run | 69 | 0 | not run | not run this way (see below) |
| `rules.js`, lines | 1,084 | 1,121 | 1,218 | 1,222 | 1,263 |

(The situations of the random probes are played with the rules under test, so "this morning" moves by a try or two from
column to column; the figures given are from the R8b runs. "Refused with a wall in reach" is the first checker's own
walk-ahead test. Followers on the real levels, 30 tunnels a level with five walkers each: nobody falls into a gap or
dies under any of the new rule sets; those who do not get through went home by the door first, but for 2 on `studio`
now, Level 10, that turned on the ground before the tunnel. On the tip of 18:56 the sweeps, the cross-runs of
`rules_fair` and the count of jobs spent for nothing were not run again; its own `rules_fair` gives 753 passed.)

### What it says
- R8b's rules do on a stair all that mine do (stair table, finder's probe, followers), take no sliver on the real
  levels, and in made rooms open more walls, refuse less and leave fewer slivers than mine. Its `rules.js` grew by 138
  lines, the brink mend included; mine by 179 without one. And it is built on today's `studio`; mine is not.
- On the stairs of the real levels the two are close since R8b's change of 18:51. Before it R8b's bored 98 of 700 on
  Level 10 and refused 2 with a wall in reach; now 63 and 37, mine 73 and 27. Its 37: 35 are refused with the edge
  line, at Level 10's left wall (20) and right wall (15), where the level's side is within 24 behind the wall: R8b's
  own choice after its Opus check; the other 2 are refused for ice. Of my 27, 21 are at that left wall (x 10 to 25),
  refused as "No wall ahead to tunnel." because under my floor test a tunnel there ends as a sliver.
- Where mine is behind, as far as I looked: I kept this morning's floor test on plain ground (solid exactly 10 below the
  feet) and then had to refuse every wall at which a tunnel could not get going under that test. R8b's floor (anything
  solid within 10) makes those tunnels real: hence the made rooms. My reason for keeping the old test was the Level 8
  row (point 1 below); seen against these numbers it was the wrong trade.
- So: keep R8b's line. Take none of my rules.
- R8b's change f17f8c4 (a job that took nothing is given back) is worth having: on the rules on `studio` now, 69 jobs
  are spent for nothing in those 3,000 games (Level 8 49, Level 9 14, Level 10 6); with R8b's rules of 17:26 none (74
  are given back having taken nothing). Counted by a probe inside the engine (`compare/oracle_patch.py`), not by a
  fuzz check. For my own rules the like count is my fuzz check's: 0 failed games in the 22 final runs.

### What my probes show in R8b's rules that you may want to look at (none is a reason to hold them back)
Points 1 to 3 hold for both of R8b's tips (run on each; of point 1 the one try on each, the sweep on the first only);
4 to 6 were run on the tip of 17:26 only; 7 is new at 18:51.
1. Level 8, a tunnel that runs on. This is on `studio` now. With the new floor test a Tunnel goes on over a thin floor
   where it used to stop: `node burrow/rules8/l8try.mjs <game folder> 227 357` (today's Level 8): this morning the
   tunnel runs from x 226 to 266 (1,033 cells) and nobody is lost; now it runs to x 365 (4,025 cells), comes out over
   the deep cave and the lemming dies of a fall of 246 (at 376,664). In the sweep (`--level two-ways-down --all --spare`)
   that is one group of tries, "right x 225-230 y 356..358", "stuck 0 home" before and "stuck 0 home (1 fall)" now; rows
   by outcome are unchanged (tunnel section: stuck 134, refused 137, all 33), which is why a before-and-after by outcome
   does not show it, and Step 2f's "before" already had the new floor. `stand-guard`'s sweep is identical under all four.
2. In made rooms R8b's 30 slivers are: 22 that were slivers this morning too (16 at a slab hanging low where the floor
   ends under it: a bite of 128 to 180 cells, then a fall; 6 at a thick wall leaning away), and 8 new ones, refused
   this morning and now taken for 34 to 168 cells (7 at a thin slab leaning over the end of a stair, 1 behind lumps).
   Pictures in `compare/probes/third/runs/r8b/M_90x.json`. On the real levels: none in 7,100 tries.
3. A Tunnel given on a stair beside ground it could bite at once is now bored from the top of the stair, not where it
   was tapped. 3 of 7,100 real tries cut at least 200 cells fewer than this morning for that reason: Stand Guard, given
   at 169,631 and bored at y 555 (588 cells against 3,067); First Snow twice, given at y 855 and 853 and bored at y 826
   (1,162 against 1,413 and 1,377). The entries "LESS THAN THIS MORNING" in `compare/probes/third/runs/r8b/outputs/
   P_stand-guard_9.json` and `P_level1_9.json`. My rules have no such entry in the same 7,100 tries.
4. Two Tunnels given at once to two lemmings before one gap: in 60 of my 84 made pairs (`rules_fair`, my section W, run
   on R8b's rules) both are spent and the second took 21 or 63 cells beside the first one's 777 or so. You have two
   tunnels side by side on the "open" list already; mine spends the second in none of the 84, but does so at a wall a
   stair meets flush (doubt 2 below).
5. The piece laid across from the end of a stair to its wall reaches 14 in R8b's rules (its own checks: a crack of 0 to
   14 bridged, also over water or a pit; 15 and more refused). Mine reaches 10, the most a builder leaves. A Tunnel
   tapped on a stair is thus a bridge of up to 14 where a wall stands beyond: yours to judge.
6. My fuzz check cannot be used on R8b's rules as it is: it knows a job given back by the words "given back", and R8b's
   rules give a job back under the ice or edge line where ice, stone or the level's edge stopped it. It fails 34 of
   4,000 games there (Level 8 29, Level 10 3, Level 9 2, Stand Guard 0), every one for that reason: the engine count
   above finds 0 spent for nothing, and one game was followed by hand (`long-way-round` 1700287, lemming 8: the tunnel
   count goes from 0 to 1 at 23.27 s).
7. Since 18:51 a Tunnel from a stair into a wall with the level's side within 24 behind it is refused with the edge
   line. On Level 10 that is the left wall and the right wall: 35 of 700 random gives on its stairs (20 at the left
   wall, 15 at the right), where the rules of 17:26 bored 98 through in all and those of 18:56 bore 63. In the 7,100
   real tries it turns 3 tunnels that this morning bored 249 to 323 cells to the level's edge into refusals (Level 10
   at 21,558 and 21,551 heading left; Level 9 at 418,467 heading right). The ten solutions still give ten home at the
   same times. Whether a player at Level 10's side walls should get the edge line or a tunnel is R8b's call and yours;
   I only give the count.

### One job's checks on the other's rules (for what it is worth; R8b at 17:26)
My 2,087 on R8b's rules: 1,500 pass. The 587 that fail are in my sections O (walls that lean, 249), U (thin walls,
160), W (60), P (32), L (24), Q (20), H (16), B (12), C and D (6), M (6), X (2); most of them test what only my rules
do (the narrow floor, `b.aim.sill`, the words of a line, stair pieces held back): differences, not faults. Section P by
outcome (a guard or builder in the way, 20 cases): R8b's rules give 8 back and bore 12 through, no sliver. No check of
my sections A, E, F, G, I, J, K, R, S, T, V fails on R8b's rules. R8b's 733 on my rules: 607 pass; the 126: the brink 32
(mine has no such mend), "the wall a stair leads to" 74, "comes back, and the reason stays" 12, "a thin floor is a
floor" 8.

### What is still of use here
- `burrow/rules8/compare/`: the probes, ready to point at the final rules (a minute or two each).
- "Not in my brief, seen on the way" and "Doubts left", further down: they are about the game, whichever rules win.
- Everything else below describes my rules and is kept as the record: what was asked, what was done, how it was checked.

## Done

### Thing 1: a Tunnel given on a stair that ends against a wall
The first finder's own probe (`check3/tunstair2.mjs`, first half, 201 tries): this morning refused 161, spent on a sliver
14, right 26. Now: 201 of 201 bore a full tunnel. Five walkers sent after 165 tunnels bored that way: 825 of 825 get
through (this morning 30 of 115).

The behaviour at each place (the paragraph asked for). A stair is a floor, so a Tunnel treats it as ground. Given to a
walker anywhere on a stair, or on the ground before it, whose way leads along the stair to a wall it can tunnel, with no
turn and no real drop before it: taken; the lemming walks to the wall and bores a full tunnel at the height it stands at
there; twigs under its feet are floor enough. On the top piece close to the wall it starts at once, as on flat ground. A
builder leaves 0 to 10 units of open air between its last piece and a tall wall (it lays no piece without headroom;
measured on 24 stairs: every gap from 0 to 10), and a walker falls into that gap. Where clear air up to 10 wide is all
that lies between the end of the stair and the wall, the Tunnel is taken just the same: at the end of the stair the
lemming lays one more piece, level with the last, across to the wall, walks on and tunnels, and the band follows it up
the stair and through. Where the stair ends in the open, the gap is wider than 10, or a ledge or lump stands in the gap:
refused and kept. Where the wall at the end of its way is ice or stone: refused and kept, with the ice line; ice in the
bite where it stands on the stair does not refuse it if its way leads to snow. Where the tunnel could not get going (the
wall leans out over open space, hangs in the air, or stands on a ledge too thin to carry a tunnel): refused and kept. It
is not spent on a sliver: 0 of 10,500 random tries on the ten real levels (this morning: 65).

### Thing 2: fuzz game 5900532 (the Tunnel that was spent and removed nothing)
Real, and reproduced at once on the kept shape (`--level long-way-round --replay 5900532`: "a spent Dig, Tunnel or Slant
removed no ground", tunnel given at 313,354, lemming 6, at 94.16 s). Two lemmings on a stair top were given a Tunnel in
the same instant, both aimed at the wall at x 356. Lemming 3 got there first, took one bite (150 cells) and stopped:
`tunnel()` looked for solid ground exactly 10 below its feet, and on top of a stair there is air there (thing 1's fault).
Lemming 6 then came to the same place; the dry run (steps of 0.02 s) said its first bite would reach the wall, the game's
own shorter step (0.0127 s) fell one column short, it took nothing, stopped for the same reason, and no rule gave it
back. Same family as thing 1, as you thought. Mended at the root in two ways: a stair piece is a floor to a tunnel, and no
cut is ever spent for nothing (below). On the final rules the same game: no failure; lemming 3 and lemming 6 both tunnel
from 93.4 and 94.1 s to 96.6 s and the wall is bored through (801 cells between them; both took ground, both spent).

### Thing 3: the fuzz check's own fault
`tests/fuzz_rules.mjs` charged a dug box to every cutter standing near it. Now a dug box, and a job given back, is
charged to the lemming whose turn it is and to nobody else (`turn`, `watchClock`: every turn in `stepLem()` begins by
moving on that lemming's own clock, `b.t`, and `carve()` reports inside that turn). Game 1700358 on `long-way-round`:
fails before ("stair pieces went and no ground with them or after", lemming 8), passes after, on this morning's rules
too: lemming 4 cut the 3 stair cells at 32.584 s (box i 342..349; lemming 4 at x 342.4, lemming 8 at 337.2) and took
ground 0.76 s later. The check still catches real cases: with the rules broken on purpose in scratch copies
(`endsAtStair()` does nothing, on this morning's rules: 3 failed games of 1000 with the old check, 17 with the new, 13 of
them jobs spent for nothing that the old check hid; `jobOver` never gives back, on the second build: 6 failed games of
600; more in "Checked").
Also in the fuzz check: a job counts as begun when the rules report that lemming digging or tunnelling (a job begun and
ended inside one step was not looked at); two new kinds: "a job count above what the level gives", "a job that removed
ground was given back".

### What grew, and why
The exact bookkeeping of thing 3 did not bring the failures from 1 to 0. It showed what the old charging by nearness had
hidden: on seed 17, 115 failed games of 10,000 (dig-down 3, stand-guard 33, level1 10, two-ways-down 41, long-way-round
13, home-before-dark 15), on seed 13, 124. A helper counted on a copy of the engine that every one of the 114 jobs flagged
on seed 17 had itself removed 0 ground cells. Your rule for this job was that every failure is replayed, and a real
fault mended at the root. So:

- No cut is spent for nothing. A Dig, Tunnel or Slant that ends, by any way out, having taken no ground at all is given
  back, with the line the rules already used. It happens when two lemmings are given the same cut at one place, when the
  ground a tunnel was taken for is gone before it gets there, and in game 5900532.
- Stair pieces go only with ground. A cut took stair pieces a moment before the ground it counted on, and another
  lemming's cut could take that ground first (six fuzz games studied one by one: in all six, two or more cutters at one
  place). Now a cut leaves the pieces it meets standing and takes them in the same carve as its next ground. TAPS R1
  ("where a bite holds ground, the ground is dug and any stair pieces inside the bite go with it") is now true whatever
  another lemming does. End states with one cutter are unchanged (9 made cases); only the moment the pieces go differs
  (about half a second later).
- The band could not follow. A walker falls into the builder's gap, whatever its width, so a tunnel bored from the top
  of a stair served the band only where the stair happened to meet the wall flush (this morning 15 of 120 followers got
  through on the 24 stairs of the stair table). Hence the last piece laid across.
- A Tunnel is taken only where it gets going. The first independent check found that my first build had turned refusals
  into slivers at walls that lean out over open space (Level 10's left wall, x about 20, y 249 to 278; Level 9, x 150 to
  160, y 306 to 313: 24 of 1,400 random tries). A dry run of the tunnel's own walk (`getsIn`) now decides before the
  Tunnel is taken. This also ends the old sliver on plain ground thinner than 11 over open space (this morning: taken,
  one bite of 105 to 168 cells, spent; now refused and kept).

## Not done
- My rules are not brought on to today's `studio` (the brink mend, what was changed after 17:05, today's Levels 8, 9
  and 10): with R8b's rules ahead on every count there is no reason to, and I did not try.
- TAPS.md is not changed (not my file). The sentences I propose are below.
- In a browser only the packed-page check was run (below): no `scenarios.mjs`, no `messy_taps.mjs`, no look at the page.
- Slant and Dig on top of a stair at a wall still spend themselves on a sliver (Dig 4 to 24 ground cells, Slant 22 to
  154), exactly as this morning: not in my brief. `rules_fair` section K records the Slant numbers "as before", not as
  right.
- A Tunnel on plain ground thinner than 11 over open space is refused, not bored (see "What I chose", 5).

## Checked (what, how, by whom, the numbers)
All on the final rules unless said, and all on this morning's levels: "this morning" is `studio` at 1080068. (Levels 8,
9 and 10 have changed on `studio` since. What was run on today's levels is in "Beside R8b" and nowhere else.)

- `node tests/rules_fair.mjs`: 2087 passed, 0 failed (480 this morning, all still pass; none of the old 480 was changed).
  Checks added: 1607. Of them 930 fail on this morning's rules; 677 pass on both (preconditions such as "taken";
  refusals that were already right; end states meant to be unchanged; the Slant cases recorded as before).
- The ten sims, before and after: the same homes and times, all ten home: 78.809, 70.366, 50.292, 58.182, 87.947, 34.609,
  44.753, 83.909, 79.829, 97.552. (Step 1's older list has 36.309, 77.846, 97.438 for Levels 7, 9, 10: those levels were
  reshaped on `studio` before I began; my "before" run is the list above.)
- `node tests/sweep.mjs --level level1 --all --spare`, before and after: the two outputs are identical byte for byte
  (367 lines; rows by outcome: refused 109, lost 308, stuck 14, all 12).
- The same sweep for the four other levels that have a Tunnel (not asked for; I ran it because the changes touch every
  tunnel), before and after. `stand-guard`: identical (19 lines). `long-way-round`: the same outcome in every row; at 8
  places on the demo's stair a refused Tunnel now says "There is nothing there to dig." where it said "No wall ahead to
  tunnel." (the dry run now walks on along the stair and meets only twigs). `home-before-dark`: the same change of words
  at 2 places, and in the tunnel section 4 tries go from "stuck 0 home [spare demo]" to "refused: No wall ahead to
  tunnel." (refused 86 to 90, stuck 95 to 91). `two-ways-down`: in the tunnel section 5 tries likewise (stuck 158 to
  153, refused 115 to 120). All 9 are a Tunnel given to a walker inside a shaft that is still being dug (Level 10 x 395
  to 406, y 355 to 366; Level 8 x 219 to 232, y 355 to 368): this morning it was taken and took one bite, or a stub of
  13 columns that stopped over the cave's roof with the wall still ahead, and the band ended stuck; now it is refused
  and kept. I replayed 3 of the 9 with `burrow/rules8/sweeptry.mjs` (Level 8 right x 228 y 367 and left x 221 y 356;
  Level 10 right x 403 y 360); the other 6 are their neighbours in the same two shafts. No row changes for the worse.
- The packed page: `node tools/pack.mjs` and `node tests/check_packed.mjs` on the final rules: 62 ok, 0 failed (every
  level's own solution plays to ten home in headless Chrome; no console errors). The build went to a scratch folder on
  this machine only.
- Fuzz, 1000 games each, on the final code and this morning's levels: seeds 23 and 67 on every level, 311 and 733 on
  `level1`: 22 runs, 22,000 games, failed games 0 in every run (logs: `burrow/rules8/results/final/fuzz/`; the last
  ended at 18:19). The logs also count "stuck flag withdrawn without help": 1 game each in `home-before-dark` seed 23
  and `level1` seed 733, 0 in the other 20; the check counts that and does not fail on it, and I did not look into it.
- The stair table (builders' `burrow/rules8/stairtable.mjs`, `up-and-over` with extra jobs, 24 stairs, gaps 0 to 10, 970
  places on and before the stairs): this morning full tunnel 119, refused "nothing" 526, refused "noWall" 319, sliver 6;
  followers through 15 of 120. Now: full tunnel 970; followers 120 of 120.
- Replays on the final rules, none fails: 1700358; 5900532 (earlier Level 9 shape); and the six games of the stair-piece
  study (level1 1700319, 1300299, 1300467; long-way-round 1300815; home-before-dark 1300720, 1300369).
- Three independent checks, each by an Opus helper that wrote none of the change, each with probes of its own
  (`burrow/rules8/checks/first`, `second`, `third`: scripts, outputs, reports):
  1. On my second build. Found: a Tunnel spent on a sliver at walls that lean out (24 real tries); a guard set in the way
     of a lemming walking to lay the last piece made it start where it stood (42 cells). Both mended (`getsIn`).
  2. On the third build. Found: a thin wall before a shaft or pit was now refused (First Snow and Turn Back, 2 of 3,400
     real tries; this morning it was opened); a lemming whose wall was gone walked on to a second wall; a second tunneller
     at a gap was spent on leftovers. All three mended (the dry run asks whether the wall is cut through; `begin()` no
     longer looks for another place).
  3. On the sixth build (the final code). Verdict: "I found no fault in the rules that must hold this back." It found
     that no check guarded one part of the dry run (section X added: fails on its broken copy, passes on the rules) and
     that one comment was false (corrected; the only difference between the code it checked and the code handed over is
     that comment: `diff` shows 4 comment lines).
  Its numbers, this morning / final:
  - First finder's probe on `up-and-over`, 1,796 tries: bored 339 / 1,231; sliver 108 / 0; refused with a wall in reach
    784 / 0; rightly refused 565 / 565. Followers 30 of 115 / 825 of 825.
  - 700 random Tunnel gives on stairs per level (2,100 in all, the same situations on both rules):
    First Snow: bored 167 / 169; sliver 0 / 0; refused with a wall in reach 2 / 0.
    Level 9: bored 62 / 90; sliver 0 / 0; refused with a wall in reach 37 / 9.
    Level 10: bored 102 / 113; sliver 5 / 0; refused with a wall in reach 36 / 30.
    What the 39 left are: 28 where a forced tunnel would take under 190 cells and leave the wall (rightly refused: Level
    10's left wall 20, Level 9 8); 8 "Ice and stone cannot be dug." to a lemming standing OFF the stair on an icy slope
    whose way leads down to snow (as this morning; see doubts); 3 at a face leaning gently back (as this morning).
  - Slivers taken (spent, under 190 cells, the wall still ahead), 10,500 tries at random places and in random play on all
    ten levels: 65 / 0. In 9,000 jagged made rooms: 270 / 6; in the third checker's own 12,000 rooms: 631 / 50.
  - Refused by the dry run alone where a forced tunnel would bore 400 cells or more: 0 on real levels, 0 in 21,000 rooms.
    Where it would take 190 to 399 and leave the wall: 4 real (3 on Level 9 that only nibble a ceiling; 1 on Dig Down,
    see doubts), 290 in rooms.
  - Followers on the real levels (30 tunnels bored from a stair or a laid piece per level, five walkers each): First Snow
    125 of 150 reach the tunnel's end (the other 25 went home: the door stands before the tunnel), Level 9 143 of 150 (7
    went home), Level 10 150 of 150. None turned back, fell or died.
  - Two tunnellers given at once (2,000 real pairs): both spent 312 / 110; the lesser on under 190 cells 37 / 29.
  - 900 messy games with extra jobs (the second checker's probe; run by me on the final code): no job given back twice,
    no count above the level's, no lemming left with a job it never reaches; `begin()` ran at most twice for one job.
  - Rules broken on purpose, one at a time, and what `rules_fair` says. Third check, final code: the dry run always yes
    521 fails; always no 969; "cut through" always true 521, always false 132; `begin()` without the dry run 24; the
    wall's face taken as the first ground of any kind 0 (2 since section X). Second check, third build: `jobOver` never
    gives back 23; stair pieces counted as ground taken 15; ice in the bite on a stair undone 18.
  - Its own fuzz (seed 8087, 300 games on each of five levels): 0 failed. The second checker's (6421) and the first's
    (4471): 0 failed.

## Not checked
- My rules on today's levels: only what "Beside R8b" lists (the ten solutions, the probes, the sweeps of Levels 8 and 2).
  No fuzz there, no other sweep, no packed page.
- The comparison in "Beside R8b" was run by a Sonnet helper and by me with the checkers' scripts; no Opus helper checked
  it. Its numbers are copied from the output files in `burrow/rules8/compare/`; the reading of them is mine.
- R8b's rules were measured at two tips, 0cf4507 (17:26) and fc99fb9 (18:56); the table says which. If that branch has
  moved again, the figures are for those two.
- The page. The last piece is drawn by the page from the rules' `step` event like any twig; nobody has looked at it.
- `scenarios.mjs`, `messy_taps.mjs`, `phone_qa.mjs`: not run (the tests chat is changing them).
- Sweeps of the six levels without a Tunnel (their jobs go through `cut()` and `jobOver()` too; the sims and the fuzz
  cover them, a sweep does not).
- 80 of the 84 "unclear" refusals of the random gives, and most of the made-room refusals of 190 to 399 cells, were
  sorted by machine and not looked at one by one.
- The two lines I changed after the third check (section X in `rules_fair.mjs`, one comment in `rules.js`) were checked
  by me only: `rules_fair` 2087 passed; X fails on the checker's broken copy.

## For the lead

### What to merge
Nothing of the game (see the top). The three files of the job are in `burrow/game/` on this branch, built on `studio` at
1080068: `engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs`. They are the record of the job, not for
copying. If you want anything from the branch it is `burrow/rules8/` (scripts, the helpers' and checkers' folders,
results; `compare/` for the side-by-side) and this note. Nothing else is touched. `burrow/rules8/README.md` says what is
where.

### What each change does (functions in `engine/rules.js`)
1. `floored(state, x, y)`: the floor under a tunnel: solid 10 below the feet, as always, or a stair piece right under
   them. Used for the job "tunnel" only, in `tunnel()`'s end test and in the dry run `bite()`. Slant is untouched.
2. `walled(state, nx, y)`: the test `stride()` makes first, on its own. `wallAhead()`: on a stair, ground in the way at
   the lemming's own height is the wall, also where a walker would drop through the stair there; and at the end of a stair
   it asks `sillTo()`.
3. `sillTo()`, `laySill()`, `wallColumn()`, `SILL = STAIR.run` (10), and a last argument `bare` for `addStep()`: the last
   piece across. `sillTo` finds the wall across clear air (it allows the wall's own foot below the feet or brow above the
   chest, as on `up-and-over`'s left wall, which is not upright). The piece is laid in `begin()` when the lemming stands
   at the stair's end, never earlier: a refused or given-back Tunnel changes nothing. It lies over air only and leaves
   ground under it as it was.
4. `cut()`: every carve a job makes goes through it. It notes on the lemming whether the job has taken ground (`b.bit`;
   before, ice in the box could set it with nothing removed), and holds stair pieces (`b.held`) until the job's next
   ground. `carve()` has one more optional argument, `held`; without it it is as it was (tests call it).
5. `jobOver()`: gives back a job that took no ground. Called at every way out of dig, tunnel and slant: `stopDigging()`,
   `breakThrough()`, the end of `tunnel()`, `endsAtStair()`. It gives back once (`b.bit` is set after).
6. `getsIn()` with `hardIn()`: the dry run that decides whether a Tunnel is taken. Asked in `giveTunnel()` (for the start
   at once and for the wall it would walk to) and in `begin()` (when it comes to its wall, to the end of a stair, or is
   stopped short). It says yes if, after its first ground, the tunnel is stopped by ice, stone or the level's edge, or
   ends at stair pieces, or comes out into the open, or keeps a floor until it stands 9 columns inside the wall; if it
   would lose its floor sooner, only if the wall is cut through by then.
7. `giveTunnel()`: on a stair, ice or stone in the bite where the lemming stands no longer refuses at once; the wall its
   way leads to is asked first.
8. `begin()`, job tunnel: lays the last piece; otherwise as before plus the dry run. A lemming that finds nothing to be
   had gives the tunnel back where it stands.
No new line of words, no new refusal, no new event. `woodCleared` and `dug` are used as before (a `dug` box can be wider:
it covers the held pieces that went).

### The sentences I propose for TAPS
- R1, after "...go with it, as before.": "A cut never takes stair pieces on a promise of ground: where its bite holds
  pieces and no ground they stay, and they go with the first ground that job takes after them, in the same bite. (rules 8)
  No Dig, Tunnel or Slant is spent for nothing: one that ends having taken no ground at all is given back, with the line
  'It never reached the spot (the wall), so the dig (tunnel, slant) is given back.'"
- R2, at the end: "(rules 8) A stair is a floor to a tunnel too: a tunnel begun on top of a stair, or coming out on to
  one, goes on."
- R3, at the end: "(rules 8) On a stair, or before one, the wall is the one its way along the stair leads to, and the
  tunnel is bored at the height it stands at there. A builder stops up to 10 units short of a tall wall: where clear air
  no wider than that is all that lies between the end of the stair and the wall, the lemming lays one more piece, level
  with the last, across to the wall, and tunnels, so the band can follow. Ice or stone in its bite where it stands on the
  stair does not refuse it if its way leads to a wall it can tunnel. A Tunnel is taken only where it gets going: if it
  would lose its floor within 9 units of the wall's face with the wall still standing ahead (the wall leans out over open
  space, hangs in the air, or stands on ground thinner than 11 over open space), it is refused and not spent: 'No wall
  ahead to tunnel.' A lemming on its way to tunnel that finds its wall gone, or cannot lay the piece, gives the tunnel
  back there; it does not look for another wall."

### What I chose where TAPS was silent, and why
1. The last piece across. Without it the play you named ("builds a stair up to a wall and gives the Tunnel at the top")
   lets only the tunneller through. I did not change Build (a shorter last piece would change every Build on every
   level); the piece is laid only by a taken Tunnel at that spot, which this morning was refused or wasted, so no
   existing line of play can depend on it. Reach 10 (`SILL`), not `TUNNEL_REACH` (24): 10 is the most a builder leaves;
   a wider gap is a gap the player can see, and 24 would be a free bridge. One line to change if you want otherwise.
2. "Given back" for every cut that took nothing, with the existing words (no new line for the page).
3. Held stair pieces, rather than excusing two cutters in the fuzz check.
4. The dry run `getsIn`, rather than letting slivers stand.
5. The floor test for plain ground stays as it was (solid exactly 10 below). Counting any ground within 10 as a floor is
   one line (it is written in the comment above `floored`) and would bore thin floors through, but it also carries a
   tunnel on over a thin floor mid-way: on Level 8, sweep row "tunnel, right, x 225-230, y 356..358", a misplaced tunnel
   then runs 140 units into the deep cave and one lemming dies of the fall (246 units), where today it stops after 40
   (`burrow/rules8/l8try.mjs` replays it). Levels 7, 8 and 10 are being reshaped with the rule as it is, so I left it:
   yours and the level makers' to decide.
6. On a stair only, ice in the bite does not refuse at once. Off a stair it still does (8 of 2,100 tries, Level 10's icy
   slope at x 93 to 158 and Level 9 x 275): changing that touches every level.
7. A lemming whose wall is gone gives the tunnel back; it does not walk on to the next wall (my third build did, and
   the second checker showed it tunnelling a wall 80 units from where the player tapped).
8. Words. Where a wall stands but a tunnel could not get going, the refusal is "No wall ahead to tunnel."; low on a stair
   it can be "There is nothing there to dig." (its first bite holds only twigs). Both are the rules' existing words. A
   line of its own ("The tunnel would have nothing to stand on.") would be better and needs TAPS and the page.

### To look at by eye
- The last piece on the page. Level 10 seeds 4025, 4114 or Level 9 in `burrow/rules8/checks/first/B_*.txt` give places;
  or `up-and-over` with a Tunnel added. Where the piece lies over the wall's foot, the page paints the twig over that
  ground; the rules leave the ground unmarked (so ice under it stays ice). If that ground is dug later, that bit of
  painted twig (5 high, as wide as the foot, mostly one column) stays on the picture. Harmless to play.
- Level 10's left wall (x about 20, y 249 to 278) and Level 9's wall at x 150 to 160, y 306 to 313 lean out over open
  space: a Tunnel from a stair there is refused ("No wall ahead to tunnel.") with the wall in plain view. Whoever
  reshapes Level 10 may want that wall upright for 10 rows below where a tunnel would stand.

### Doubts left (met by the checkers; none held the third back)
1. The 9-column edge: a tunnel whose floor gives out exactly 9 columns inside the wall is refused though it would take
   up to 357 cells (1 of 10,500 real tries: Dig Down, which has no Tunnel). Putting the 9-column test before the floor
   test in `getsIn` would take it; not tried.
2. Two Tunnels given at one wall at the same time: the second can be spent on leftovers (45 to 63 cells). 3 of 2,100
   real tries on First Snow, 5 of 7 made pairs at a flush wall; as this morning. A rule "no Tunnel to a lemming right
   behind one that is tunnelling" would end it; it needs words.
3. From a ledge too thin to be a floor, the game's step length decides by one column: the dry run can say yes and the
   tunnel leave a skin one column thick (210 of 6,144 made tries of that kind; 0 of 10,500 real).
4. In jagged made rooms: a lump before a gap is cut and the wall not reached (156 of 12,000); a roof slab nibbled from a
   stair (40); a leaning slab that could be opened refused (1). None met on a real level.
5. A face leaning gently back (a foot low enough to step on to) across a gap: refused and kept (3 of 700 on Level 10).
6. 1 to 63 cells spent before ice or the level's edge: 40 of 7,100 real tries, as this morning.

### Not in my brief, seen on the way
- Dig and Slant slivers on a stair at a wall (above).
- A fault of the look-ahead that R3's words hide: `tunnel()` calls it "open" by one row, 8 above the feet, so a low
  lintel stops a tunnel after a second with the lintel still ahead. As this morning.

## For James
Nothing needs his decision. This job ran from 10:03 to about 19:20 and nothing of it goes into the game: it was given to
another chat at 12:52 because I had pushed nothing for nearly three hours, and that chat's mend is the better one. What
is left of use is a set of measurements that say so, and a short list of things to look at in the rules that will ship.

## Tools added
None.

## What I decided about this chat, and why
- The repository was attached already (a scheduled run cannot add one; the add_repo tool is not offered in it). The clone
  and the push of the one queue line worked, so I went on.
- My commits carry "Co-Authored-By: Claude Fable 5.2" but no link to this chat: the repository is public and the task
  says no private link ever goes into it. No pull request was opened: the repository has none, the lead fetches the
  branch, and a pull request would have sent a message.
- Helpers: Sonnet for building and measuring (8 helpers), Opus for the three checks. Three small edits to `rules.js` are
  my own, made between checks and checked by the helpers after: the narrow floor test (with section H), ice in the bite
  on a stair (section T), and the last form of `getsIn` and `begin()` (a helper wrote sections U to W for it, and the
  third checker ran on the result). Section X and the corrected comment are mine, after the third check.
- The long runs were made on a snapshot whose code is the code handed over (the difference is one comment).
- When I saw at 18:05 that the row had been dropped and given to R8b, I did three things and no more. I finished the
  proofs that were still running (the last fuzz runs), because the record should be whole. I measured my rules against
  R8b's and the rules on `studio` with the probes I already had, because the only use this branch can still have is to
  tell you which mend is better and what to look at in the one you keep; that is beyond the brief, it touched nothing
  outside scratch copies on this machine, and it took about an hour. And I wrote the first word of this note as NOT
  READY although the job as briefed is finished and checked: on `studio` as it is now these files are not fit to merge,
  and a reader in a hurry must not take them for it.
- I did not port my rules on to today's `studio`, did not touch R8b's branch, pushed nothing to `studio` but the one
  queue line of 10:03, and did not change my row (it says "done (dropped ...)", written by the lead).
- The lesson for the next worker is in WORKERS.md already: push after every step, however small, and fetch `studio`
  now and then. From 10:05 to 13:26 (setup, the before-runs, the first helpers' diagnosis and the first build) I did
  real work and put none of it on the branch.
