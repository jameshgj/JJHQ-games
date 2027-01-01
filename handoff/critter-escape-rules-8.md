# Critter Escape: rules 8 (the Tunnel on a stair, and two small things)
NOT READY
Only because the last five of the 22 fuzz runs are still going as this is written (17 done, 0 failed). Everything else
below is finished. All three things are done; three independent Opus checks were run and the last found no fault in the
rules. The job grew well beyond "two small things": read "What grew, and why" before merging.

Worker: the hourly queue chat that took row R8 on 31 Dec 2026 at 10:03 Pacific. Branch `work/critter-escape-rules-8`.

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
- TAPS.md is not changed (not my file). The sentences I propose are below.
- In a browser only the packed-page check was run (below): no `scenarios.mjs`, no `messy_taps.mjs`, no look at the page.
- Slant and Dig on top of a stair at a wall still spend themselves on a sliver (Dig 4 to 24 ground cells, Slant 22 to
  154), exactly as this morning: not in my brief. `rules_fair` section K records the Slant numbers "as before", not as
  right.
- A Tunnel on plain ground thinner than 11 over open space is refused, not bored (see "What I chose", 5).

## Checked (what, how, by whom, the numbers)
All on the final rules unless said. "This morning" is `studio` at 1080068.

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
- Fuzz, 1000 games each, on the final code: seeds 23 and 67 on every level, 311 and 733 on level1: 17 of the 22 runs done, 0 failed games in each; the last five still running.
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
Three files, in `burrow/game/` on this branch: `engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs`.
And `burrow/rules8/` (scripts, the helpers' and checkers' folders, results) and this note. Nothing else is touched.
`burrow/rules8/README.md` says what is where.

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
Nothing needs his decision before the merge. Two things change what a player sees, and he may want to try them on the
next preview: a Tunnel given on a stair now works, and lays a last twig across to the wall; and a Dig, Tunnel or Slant
that did nothing now comes back ("... is given back.").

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
