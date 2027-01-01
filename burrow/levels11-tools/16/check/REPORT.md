# Level 16, "Over the Ice": independent check

## 1. First look (written BEFORE any run, any script, any other file; only start_flat.jpg and the tray)

What I read off the picture (1075 px = 480 units):
- The band comes out in a closed room, x about 217 to 356, floor y 400. Right wall: ice from roof to below the floor. Left wall: an ICE block
  at the bottom (top about y 375, so about 25 above the floor), and only SNOW above it (a pillar x 183 to 217).
- Left of the pillar: a thin ice ledge (x 153 to 183, y 373), under it a snow shelf (top y 403, x 66 to 155), left of that a pit (floor y 465,
  x 12 to 66) whose right wall has a small ice block exactly at floor level. Between the shelf and the room's slab a shaft (x 155 to 183) down to
  the corridor (y 520) where the red door stands at x 372.

What I would try, in order:
1. BUILD to the LEFT from as far right as I can: tap one that has just turned round at the right ice wall. The ice is about 25 high, a stair gains
   36 over 120, and the room is only about 128 long, so it has to start near the right wall.
2. TUNNEL to the left, on the first one that is at the top of that stair, through the snow pillar above the ice.
3. GUARD on the first one that lands on the shelf, so that the others turn right, walk off the shelf's right edge into the shaft and land in the
   corridor with the door. Double tap the Guard at the end.

Where I think the way home goes: up over the ice, left through the pillar, over the ledge, down on the shelf, BACK to the right, down the shaft, right to the door.
What looks like a trap: (a) tunnelling at floor level, both sides are ice; (b) a stair begun too near the ice: it would run into it below its top;
(c) the pit on the left: everybody who walks on over the shelf falls in, and its wall is ice just where a tunnel would start; the spare Build and
Tunnel look as if they are meant for that; (d) the high empty hall on the far right, which is only scenery.
What a child would do first, I think: Tunnel against the nearest wall (ice, refused), or Build where the band happens to be.

### What happened when I played exactly that (first-play.mjs)
- Try 0 was my script's own slip, not a play error: I had read the shelf's height as y 403 (it is 407), so the Guard tap never fired. It showed what happens without a Guard:
  all ten go over the shelf into the pit and pace there, nobody lost, the game's "stuck" prompt came at 46.6 s with Build 1, Tunnel 1 and Guard 1 still in the tray.
- Try 1 = the plan as written: Build on #0 at x 355.7 walking left (3.8 s), Tunnel on #0 at the top of the stair x 234.7 y 364 (13.5 s), Guard on #0 on the shelf at
  x 135 (20.7 s), released at 47 s: TEN of ten home at 59.7 s, longest drop 106, nothing refused.

### Likely first mistakes, played before I read anything about the solution (naive.mjs)
- Tunnel at either wall on the room's floor: refused at once, "Ice and stone cannot be dug."; nothing used up. Good.
- Build close to a wall (x 350 walking right, x 240 walking left): refused, "No room to build here."; nothing used up. Good.
- Build walking right at x 300: taken, a stair up against the blue wall, leads nowhere; one Build gone, one left.
- Build walking left at x 300: gets over the ice (stair ends y 379, ice top 377). At x 275 and x 260: runs into the ice 11 and 17 below its top; one Build gone, one left.
- Guard tapped in the room at once: the band is merely kept in one half; it can be sent on again.
In all of them nobody is hurt and the "stuck" prompt has come by 45 s.

### First-time answers (still before reading the builder's brief)
- Tries needed: ONE, with no wrong tap. I have to be careful with that: I measured the picture in units and was told "120 long and 36 up"; a family player sees neither number.
- Plain: the room is closed, both walls are blue at the floor, the white snow is above the blue on the left only. So: up, then left. That reads well.
- Confusing: what the Guard is for. It only shows when you follow the whole way with a finger to the door (or when the band has gone over the shelf into the pit).
- Unfair: nothing so far. Refusals cost nothing and say why.

(After this point I had read the builder's brief. All numbers below are from my own scripts in this folder, on the built level, at 1/60 s. "My player" is player.mjs: it
looks five times a second, does one tap at a time, and knows four things: stair, tunnel over the ice, Guard on the ridge, rescue from the pit.)

## 2. The checks

### a. The idea cannot be skipped: PASS
- Cells (cells.mjs): the room's air is closed (x 218 to 355, y 274 to 399). Going left, a tunnel's box meets ice at x 227 for every height of the feet from 378 to 401
  and is through for every height 302 to 377. Going right it meets ice at x 356 at every height from 300 to 401 (ice from y 272 to 434, the roof starts at 274).
  Nothing in the tray digs down. The step is 23 high and a lemming climbs 9, so 377 is only reached from a stair.
- Search (ab-search.mjs), 4,100 games: 1,500 aimed (the right places, any order and moment), 800 that build first and then tunnel anywhere, 800 wild, 1,000 "child".
  298 wins. Not one lemming ever left the room before a Tunnel had been begun in it at y 377 or higher (346 to 377).

### b. Nobody can be lost: PASS
- No death in about 9,400 games looked at (the 4,100 above, 3,500 with one wrong tap, 360 with two, 1,500 in the scans of c). Longest fall 114 (ridge to gallery floor). By argument: everything that
  falls into the shaft starts under the shelf, so at most from y 407 to about 522; over the pit two stairs give at most 132. The limit is 175.

### c. Wide windows: PASS, with one advice
- First Build (left-walker): x 291 to 355, 65 units, 2.7 s of a walk, and the band passes there again and again: no hurry. x 281 to 286 works too. At 280 and less the stair is
  plainly too low. Close to a wall: refused, free. BUT x 287 to 290: see fault 1.
- Tunnel: anywhere on the finished stair and on the floor on the way to it (x 219 to 355), always taken, walks at most 5.8 s to the wall. On an unfinished stair: refused
  ("No wall ahead to tunnel."), free.
- Guard: on the first one on the ridge, x 67 to 153, 87 units, 3.6 s. About 5 s until the third falls into the pit, which is when the spare Build is needed.
  Later: the 2nd, 3rd or 5th one as Guard, 1 to 5 in the pit, all ten home with the rescue (70 to 79 s).
- Rescue (the whole band in the pit): Build walking right at x 13 to 33 and 38 to 43; 44 to 55 refused, free; 34 to 37: fault 1. Then the Tunnel anywhere (x 13 to 65).

### d. Every single wrong tap has an answer: PASS
- d-sweep.mjs: one extra tap of every job on every lemming at every 0.25 s (0.5 s) of two good games: 2,667 taken taps, each then played on by my player.
  ALL end with 8 or more: 2,581 with ten, 70 with nine, 16 with eight (2,646 of them with my player's first and plainest way of playing, the other 21 with one of up to 19
  variants: another place, or the Guard sent on at once). The eights and nines are all a stray Build on the ridge walking left (x 97 to 154): that stair leads over
  the pit, and the one or two who go that way have no Build left.
- Wrong first Build, 22 places, both directions (d-second.mjs): the second one works from the same x 291 to 355 or more, every time.
- Guard on the shelf or in the tunnel, or on the stair: send it on, then the rescue: ten (up to 92 s). No Guard at all: ten in 72 s, so Build, Tunnel, Build, Tunnel is a
  full second solution, 20 s longer. The stair-and-tunnel idea cannot be skipped, the Guard can; I think that is good for a family.
- Two wrong taps (d-pairs.mjs, 358 random pairs): 28% still bring eight, the rest mostly end with NOBODY home: Guard and one Build wasted = nobody gets out of the pit. That is where the
  difficulty is. I think it is fair: one mistake is forgiven, a second one costs the game, and a game is a minute long.

### e. Awkward taps: PASS
21 of them (e-taps.mjs, and the Guard right in front of the door in faults.mjs): two Builds in one second; a Guard right behind the builder; three jobs on the builder (refused, free); Build in the
moment of turning; Guard on the builder at the top; Guard in the tick the first one lands; Guard on the last unit of the shelf; Build on one the Guard has just turned, and at
the shaft's edge (refused); Build at the foot of the shaft; a stair over the door; two Tunnels in one second; a second Build on the half-built stair, a Guard on it; Build under the curtain, on
the shelf, on the edge of the pit; Guard in the pit; Guard sent on at once. Nineteen end with ten home, two with nine (the Builds on the ridge).

### f. Stuck for good: PASS, with advice
- After 4,100 games nobody was left anywhere but in the room or in the pit. No odd places, nobody hanging in a tunnel, nobody circling in the gallery.
- Two dead ends exist, both after two mistakes: both Builds wasted in the room, or the band in the pit without a Build. Tunnel (and Guard) are then left and do nothing. One can see why,
  except for fault 1.

## 3. Faults

1. THE HAIR'S BREADTH (fair play, small). A stair stops up to 4 units short of a wall. Is its last twig 8 below the top of the ice and touching, they step up; is there a gap of
   1 to 4 units (under 4 pixels on a phone), they drop into it and nobody ever gets up. In the room (Build at x 287 to 290) that costs the spare Build. In the pit (Build at x 34 to 37, walking
   right) it is the last Build and the end: 0 home, Tunnel and Guard left and useless. Replay (game step, lemming, tap): [253,0,build] [894,1,tunnel], no Guard, all ten in the pit, then
   [2063,9,build] ten home; [2068,9,build] NOBODY; [2073,9,build] NOBODY; [2076,9,build] ten home. A fifth of a second, and no eye sees why.
   No shape of the level removes it (for every ice step there is such a strip, 4 wide); it is 4 of the 31 units where the rescue's Build is taken, 13%.
   Smallest change: in the rules, what R3 already does for a Tunnel: when a builder stops at a wall whose top is within a step (9) of its last twig, one more twig goes across the crack.
   It changes the rules for every level, so it needs their tests. Without it I would still let the level go out.
2. THE CARD SAYS THE WRONG THING (words, the page's, not this level's). "No way on from here." with "Start again" comes at 29 s if nobody has tapped yet (tray full), and at 46.6 s when the whole
   band is in the pit with Guard 1, Tunnel 1, Build 1 left: exactly where this level wants its idea a second time, and all ten can still get home. A child will believe
   it and start again. (Level 6 has the 29 s too.) Smallest change: while a job is left that somebody could take, say "They need your help." and keep "No way on from here." for the empty tray.

## 4. Verdict
Ready. Fair: yes, more than most: nobody can be hurt, a refused tap costs nothing and says why, every single mistake can be made good. Difficult: in the middle. Tapping about does not win
it (child games: 0 of 1,000; wild: 3 of 800); somebody who knows the places but not the order wins 20% (294 of 1,500). But somebody who reads the picture and sees "blue below, white above" has the
plan before the first tap; I won at the first try with it (ten home, 60 s), though I measured the picture in units, which no family player does. A parent will need two or three
goes, a ten-year-old several and probably a word about the Guard. The best part is the second chance in the pit. Fault 2 works against exactly that,
and I would mend it before the family plays. Nothing in the level itself has to change.

## 5. What I decided, and limits
- A "win" is eight or more home; an "answer" is a continuation my player found, so where it found one the answer exists; for two wrong taps the 28% is a lower bound (8 variants tried).
- My player taps exactly where it means to. I did not play the page on a phone: how easy it is to hit one lemming in a crowd is not checked here.
- I did not run or check any of the builder's scripts. I started a sweep of the line without any Guard and stopped it half way (too slow for one core); c-pit.mjs covers its heart.
- Files: lib/player/answers/common.mjs are the harness; cells, c-*, d-*, e-taps, f-*, ab-search, faults.mjs the checks; out-* their results; `node faults.mjs` shows fault 1.
