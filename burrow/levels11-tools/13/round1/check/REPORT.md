# Level 13 "Step by Step": the independent check (1 Jan 2027)

Checked: `level.json` md5 c9b16abf…, `mask.bin` f8e9d25a…, `rules.js` 23017fda… (`level.md5`). Own scripts only, all in this folder, 60 steps a second.
The builder's notes were read after items 1 and 2; where we measured the same thing our numbers agree. `#3` = third lemming out.
Every replay R1 to R10 is played again by `node replays.mjs` (ten of ten come out as written here).

| item | verdict |
|---|---|
| 1 first tries | PASS with advice |
| 2a without a stair begun on a stair | PASS (impossible) |
| 2b without the Guard | **MISS**, narrow: two places, each one unit wide, bring all ten home |
| 3 fair | PASS with advice; **point e is a MISS** (one lemming, never the level) |
| 4 ten taps and two slips | PASS with advice |
| 5 the ground | PASS; the picture is still the flat stand-in |
| 6 the right step up | PASS with advice |

## 1. First tries (written down in `item1-guesses.md` before any other file was opened)
1. Guard on #1 at x 300, Build on the first that walks left at x 190 (one stair's length from the rock). Nobody hurt. The stair ends 14 under
   the lip; they turn there or drop through a small gap and walk round again. What is wrong can be SEEN (the lip is above them); no words.
2. A second Build at the top of that stair, by the rock (x 79): refused and kept, "No room to build here." That does tell why.
3. First stair from x 250, second at its top (x 132): nine home, then the Guard: ten (R10). It also works in the same game as try 1, with the
   two Builds left: ten home at 73 s. So the idea came at my second try and worked at the third, in one game.
Other tries a child may make: Build at the rock's foot (x 95): a stub, harmless. Guard on #1 as soon as it is out: fine, ten home.
No Guard and a Build at once: all ten die, plainly their own doing. **Build over the hole** ("stairs cross holes"): all ten die, by surprise:
the bridge stops 1 to 9 units short of the far wall, less than one stair piece, and each one drops through that gap (R3).

## 2. Can the idea be skipped?
a. NO, by arithmetic and by play. Floor 520, one full stair ends at 484, the lip is at 473 and a walker steps up 9: it needs 482, 2 more than one
   stair gives. 32,000 random games with Builds only to lemmings on the floor (20,000 anyhow, 12,000 with the Guard in time): nobody home, ever.
   Near miss, no fault: a second Build 3 to 18 units along the FOOT of the first also does it when the first begins at x 196 to 214 (24 of 126
   tries). It is a stair on a stair, found by luck rather than thought.
b. YES. A bridge begun between x 412 and 413 or between 422 and 423 ends flush with the far wall; the band turns there and the other two Builds make
   the climb: **ten home, no Guard (R1, R2)**. 30,000 random games with no Guard: 0 wins. 30,000 more with the first Build near the hole: 5 wins,
   all from those two places. The climb still needs the idea; only the Guard is skipped. By luck: about 1 bridge in 14, and one tap 0.04 s long.
Tried and harmless: builders as walls (three in a row at the lip: all die later), a builder as a wall at the burrow, two builders side by side,
stairs the wrong way, the Guard let go, a Build on the rock itself, three stairs in one line (700 games: never over the door).

## 3. Fair?
The judge (each solution tap moved everywhere, `f1`, `f6`, `f7`): no unfair row.
- First Build, walking left, at x 73 to 85: refused, kept. At x 88 to 289: if it fails, the two Builds left still bring ten home. Walking right:
  the same, but nine where point e bites.
- Second Build (first at x 250): wins anywhere on the stair from x 124 to 196; anywhere else, floor or stair, either way, the spare still wins.
Points a to e:
- a. The hole's lip is in full view. PASS, but see item 5: it does not look deadly yet.
- b. No taps: first death at 10.58 s, 10.0 s after the first is out. PASS. Last useful Guard on #1 at 8.62 s: the plan's "8 seconds" is just met.
- c. Guard at every place from the burrow to the lip (x 251 to 429): on #1 ten home, #2 nine, #3 eight, #4 seven (lost). PASS.
- d. One Guard: there is no wrong PLACE for it, only too late (after 10.8 s) or let go too soon. In my good game, let go before 28 s it loses the
  level (at 12 s: R7, one home; 26 s: five; 28 s: eight; from 34 s: ten). Of 15,000 random ways to go on after that (`f8`), 13 still got eight, the
  best by a bridge at a lucky place of 2b. Fair, because it takes two taps on the Guard; but Levels 7, 9 and 10 give two Guards.
- e. **MISS.** A Build to one walking RIGHT, 8 to 50 units before the Guard: the builder goes THROUGH the Guard and walks into the hole. Every place,
  every Guard tried (R6); 4,000 random games: 1,310 builders lost so, nobody else. It costs one lemming and a Build; nine can still pass.
  It will happen: between burrow and Guard, one walking right is within a fingertip (15 units) of the one meant 50 to 64 % of the first 14 s.
  With the Guard at x 355 or more, no Build in the sensible zone (x 214 to 304) can do it. The cause is in `build()`, not in this level.
- Curiosity: Guard at x 250.4 to 252.2 (its first 0.1 s), then a wrong-way Build at one of a few one-unit places: the stair leads over the Guard, 4
  to 9 die (R8). None in the 4,000 random games. (`gen13.py` says no stair can lead over its head: true from x 252.5 on.)
**Two sensible taps can end the game.** The level's own hint is "begin the next one near the top of the first". That always works if the first
stair begins at x 214 to 284 (180 of 180; from 286 to 304 if the second is given at x 196 or less), never from x 194 or less, by luck in between. First at x 90 to 212, second near its top (91
tries, `m5`): 8 win, 27 are refused and kept, 8 can be mended by a third at 8 to 45 % of the places, and **48 have no third Build anywhere
that wins** (R4). The second is TAKEN from about x 84 on, and adds nothing. In the lucky zone the stair stops 1 to 6 short of the rock and the
band drops through that gap 8 under the lip (R5). Nobody dies; it is a fresh start after about 45 s.

## 4. Slips (`t4-slips.mjs`, `t5-twoslips.mjs`, `t6-wrongway.mjs`; Guard x 300 unless said)
| slip | what happens | way back |
|---|---|---|
| Guard lands on the neighbour (#2, x 280) | #1 lost | nine home |
| Guard at the very lip (x 428) | nothing | ten, 84 s |
| first stair a little near the rock (x 206), second at x 150 | gap at the rock, nobody up (R5) | third Build at x 95 or 85 wins, at 90 and 100 to 140 not |
| second Build while the first is still at work (x 195) | fine | ten |
| second Build too late: it dropped off the end, walks at x 116 | Build spent | the spare: ten |
| second Build too low on the stair (x 212) | ends in the air | the spare at its top: ten |
| second Build to one walking right under the stair (x 127 to 217) | Build spent | the spare: ten |
| first Build to one walking right (x 250) | builder dies behind the Guard (R6) | nine |
| first Build deep in the passage (Guard 400, x 370) | roof stops it after five steps | ten |
| a pair both get the first Build | one Build wasted | ten |
| leftover wrong-way stair anywhere (84 places) | never in the way | nine or ten |
Two slips: neighbour gets the Guard AND a wrong-way Build: still eight (R9). Two wrong-way Builds: two lost, one Build left, stuck. Wrong-way Build
AND a second Build on the floor: stuck. Guard let go at 12 s or at 20 s: lost (one home; three home).
Frame rate does not matter: the good game gives ten at 20, 30, 50, 60, 120 and 240 steps a second.

## 5. The ground
One solid piece, no specks, no water, floor dead level from x 70 to 429. 4,000 random games with three Builds: nobody caught for good, no builder
stuck. The pockets in the hole's sides (x 424 to 429, 470 to 473) cannot be reached. One crumb: a spur 2 to 5 thick at x 250 to 251, y 455 to 459, at the
mouth of the passage; on a wrong-way stair a head pokes into it for a moment (8 of 4,000 games). Harmless; better shaved off.
The picture: `start.jpg` is the same file as `start_flat.jpg`. It has no door, and the hole has a light strip for a floor, so it does not look like a
290 drop. Levels 9 and 10 paint theirs black: this one needs the same.

## 6. One step harder?
Yes in kind: one new idea, three taps and a double tap, against six jobs on Level 10. I expect two to four games from a ten-year-old; one who gives
the first Build as soon as they turn (x 214 to 290) may have it in one. Not too easy: with the Guard put right, random Builds win 5.4 % of 6,000
games. Not fiddly where it counts: the first stair may begin anywhere in 70 units, the second in 73. Fiddly only when the first stair begins near the rock (item 3).
What I would change, smallest first (1, 2 tried in memory, nothing outside this folder touched):
1. A lump of snow under the roof over the far side of the hole, x 456 to 469, y 485 to 494. No bridge holds any more (1,343 tried, and 15,000 random games
   with no Guard and even four Builds, 0 wins), every gap is 13 or more and plain to see, and the good game and the 10.58 s stay as they are. Not deeper or narrower: at
   x 458, y 497 a new flush place appears. Moving the lip left also works but breaks the "8 seconds".
2. Build 3 to 4: then no game that follows the hint is a dead end (132 tries). Random Builds then win 9.7 % instead of 5.4 %, none without the Guard or
   without a stair on a stair. The tray is the plan's table, so this is the coordinator's to decide.
3. The hint: "Begin further back, and begin the next stair near the top of the first." (The page does not show it today.)
4. In the final picture: the hole black, the red door, the spur gone.
5. For the next rules pass, not here: a builder should stop at a Guard, as a walker does.
6. Only if testers lose the Guard by double taps: Guard 1 to 2. By the arithmetic of 2a it opens no way round the idea.

## Not checked
The page itself (fingers, the Guard's badge under the low roof, sound), the final picture, and `sweep.mjs`, `solve.mjs` and the fuzz (I only read the
builder's outputs). The ten-year-old's view is my guess, not a test with a child. The lump's look in the picture.
