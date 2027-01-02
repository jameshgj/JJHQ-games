# Critter Escape: how taps and prompts work (version 2.8 in the making, 2027-01-01; the build on James's private page is 2.7)

Why this exists. James's first real play found a guard that could not be released, a band boxed in with no
message, a tap that did nothing, and stray taps that threw his game away. His words: "odd issues when
selecting menu and assigning jobs", "looks badly tested". Every numbered rule below is something the page
must do and a test must check. If the page and this file disagree, this file is right, or it is changed first.

## Principles

1. Every tap gets a visible answer within a quarter of a second: something changes, or the game says why not.
2. Nothing the player has done is thrown away without asking.
3. A mistake can be recovered from wherever the rules allow.
4. The game says when it is stuck, lost, passed or won. It never just sits there.

## Words

- Job in hand: the job whose button is lit (`G.job`). At most one.
- Chosen lemming: the one with the ring (`G.chosen = {id, at}`). At most one.
- Reach: a tap counts for lemmings whose body middle is within the page's reach of the touch (about 30 pixels
  on screen; the value the page uses today).
- The line: the one line of words the page shows the player (`G.say`).

## Jobs

- J1. Tap a job button that has some left: that job is in hand and its button is lit. The first time each job is taken
  in hand in a visit, the line says what it does; after that it says nothing (W1).

- J2. Tap the lit button again: the job stays in hand and the button gives a short pulse. A job is never put away by
  tapping it. (Until 2.2 this tap put the job away. James tapped the job before each lemming, as most people do, so his
  second tap switched it off and the lemming he then tapped was only chosen.)
- J3. Tap another job button: that one is in hand instead.
- J4. Tap a job button with none left: nothing is in hand. The line says "None of those left."
- J5. A job stays in hand after it is given, while any are left. When the last one is given nothing is in hand. Nothing
  else puts a job away during a game, except taking another in hand (J3). A new game starts with nothing in hand.
- J6 (changed in 2.5). There is no slow time. James, 31 Dec, after the live preview: "There's this slowing animation when you click a button?
  Remove that". Nothing slows the game: not a tap on a job button, not choosing a lemming, nothing. Time runs at the speed the
  speed button shows (1x, 2x, 4x), or stands still when paused or during the opening look (Z1). The setting and its switch are
  gone (P4). (Until 2.5 time ran at half speed for up to 2 seconds after a job button was tapped, with a switch on the pause bar
  to turn that off.)
- L1. With a job in hand, a tap gives the job to the nearest lemming in reach that can take it, as long as that
  lemming is no more than 12 pixels further from the touch than the nearest lemming of all. (Two that stand
  together: the one that can take the job gets it. One clearly tapped that cannot take it: see L2.)
  The lemming that got the job flashes its ring for a moment, so the player sees who it was.
- L2. With a job in hand, if L1 finds nobody: nothing is given, the line gives the reason for the nearest
  lemming (the rules' own words, `G.refusal.text`), and that lemming shows a short "no" (a shake or a red ring).
  The job stays in hand. If that nearest lemming is a guard, G1 applies as well.
- L3. With no job in hand, a tap on a lemming chooses it: a ring follows it, and the line says
  "Chosen. Pick a job for it." The choice lasts 6 seconds of unpaused time, or until another is chosen, or
  it is let go (L4, L6), or it dies or goes home.
- L4. While a lemming is chosen, a tap on a job button gives that job to it at once if it can take it. This
  comes before J1 to J3: while a lemming is chosen, job buttons act on it, and whatever job was in hand
  before stays exactly as it was (nothing new is taken in hand, nothing is put away). If it cannot take it, the line says why and the lemming stays chosen.
  A tap on the chosen lemming again lets go of it (for a guard see G2).
- L5. A lemming on its way out through the door cannot be chosen or given a job. A tap on it says
  "It is going home."
- L6. A tap on empty ground (nobody in reach) shows a small ripple where the finger was. A chosen lemming is
  let go. A job in hand stays in hand.
- L7. A drag or a pinch is never a tap (the finger moved more than 8 pixels, or two fingers were down).
- L8. Jobs can be taken in hand and given, and lemmings chosen, while the game is paused.

## Guards

- G1 (2.4). A tap that lands on a guard goes to the guard. If a guard is the nearest lemming to the touch, or no more
  than 12 pixels further from it than the nearest lemming of all, the tap chooses that guard: it gets the ring, its mark
  goes bright (G5), and the line says "Tap the guard again to send it walking." This holds with or without a job in hand,
  and even when a walker in reach could have taken the job: nothing is given and nothing is spent. The answer is
  `guardChosen`. One exception, as before: with Glide in hand and a guard that has no glider, the tap gives it the glider
  and it stays a guard. (Until 2.4 a job in hand went to a walker passing the guard.)

- G2. A tap on a chosen guard releases it. It walks after the band it was holding. The line says "Walking on."
  This works whether or not a job is in hand, and it comes before L1 and L3: if the chosen guard is in reach
  and no more than 12 pixels further from the touch than the nearest lemming of all, the tap releases it,
  even with a walker standing on top of it.
- G3. A guard whose ground is dug away falls and walks on (the rules do this; the page draws it).
- G4 (2.8). When only guards are left out (`G.guardsOnly`) and one of them is safe to send walking (S1's what-if), the line
  says "Only your guard is left. Tap it twice to send it home." and stays while that is so, and the rings of the guards that
  are safe pulse. Where none is safe the line does not say it and no ring pulses. (Until 2.8 the line said it, and every guard's
  ring pulsed, whatever sending the guard walking would do.)
- G5 (2.8). The guard's mark. James: "some sort of visual needs to make it clear that double tap stops the critter doing
  his job, like guard, unguard." Every standing guard carries a small mark just above its head, drawn by the page: a
  tapping fingertip with "×2" beside it, on a dark round badge like the top bar's. It is faint (about a third as strong)
  in ordinary play, and bright with a slow pulse whenever the player may need it: for the first 3 seconds after a
  lemming becomes a guard, while that guard is chosen (G1), and, only for a guard that is safe to send walking (S1's
  what-if), while only guards are left (G4) and while the game is stuck or hopeless (S1, S5). (Until 2.8 every guard's mark
  was bright then, safe or not.) A tap on a guard chooses it and a second tap sends it walking whatever the what-if says: the
  game never refuses the player's move, it only stops recommending a bad one. While a guard is chosen, a short arrow at its feet shows which way it will walk. The mark
  never covers the guard's face, and it is part of the guard for taps: a tap on the mark is a tap on the guard.
- G6 (2.4, found by the tester's random play on the finished build). A guard stands where it can be seen and tapped. A
  Guard is refused, and not spent, for a lemming within 24 units of the level's left or right side, and so always for one
  that has not yet walked into the picture (First Snow's band walks in from beyond the left side). The line is the edge
  line of R1: "That is the edge of the level." Only Guard is refused there. (Before this a Guard given at the very edge of
  First Snow stood out of sight and held the whole band there.)

## Stuck, passed, over

- S1 (2.8). The stuck card. NOTHING CAN BE GIVEN means: for every job with a number above zero and every lemming that is out,
  the rules' own answer to "could it take this job where it is now" has been no for the whole of the last 5 seconds of game
  time (the page asks five times a second).
  (1a) The pass mark not reached, the game stuck (`G.stuck`) and nothing can be given: the card comes. It says "No way on
  from here."
  (1b) The pass mark not reached, the game stuck and a job could still be given: no card. The player is thinking, and
  starting again is on the pause bar, as ever.
  (1c) The pass mark reached (`G.passed`) and the game stuck: the card ALWAYS comes, as soon as the game is stuck (20 seconds
  of game time with no progress), whether or not a job could still be given, so that the level can always be ended (S3). It
  says "No way on from here." if nothing can be given, and "Nobody is getting anywhere." if a job still could be.
  The card appears just above the job bar and has the button "Start again" (2.5: no "Show me", see A2). In each of 1a and 1c,
  if a guard is standing that is safe to send walking it adds "Or tap a guard twice to send it walking." SAFE: the page asks a what-if, a
  copy of the game with that guard sent walking and no more taps, run to the level's end or for 120 seconds of game time,
  whichever comes first; it is safe if nobody who is alive now is lost in that run. With several guards one safe guard is
  enough for the sentence. The what-if never touches the game being played, and is asked at most once a second for each
  guard, only while the game is stuck, hopeless or down to its guards. Once the pass mark is reached the card has a second
  button, "Finish here" (S3). The card never blocks taps on the level, and it goes as soon as the game is no longer stuck or,
  before the pass mark, a job can be given again. The too-many-lost card (S5) comes whatever is in the tray.
  (2.5) While only guards are left out (G4) and one is safe, the card does not say the same thing twice: in place of its own
  words it says G4's ("Only your guard is left. Tap it twice to send it home."), and the line is hidden while the card is up.
  Where none is safe the card says its own words (1a or 1c) and nothing about guards.
  (Until 2.8 the card came whenever the game was stuck, whatever was left in the tray, and spoke of the guard whenever one
  stood. Level 11's check of 1 Jan: with a Guard holding the band back from a deadly drop and the player thinking, it said
  there was no way on, while a job in the tray won the level, and to send the guard walking, which lost nine.)
- S2 (2.4). Pass mark reached (`G.passed`): the home counter shows it is passed and the line says once
  "Eight are home. Bring the rest in." (with the level's own number). There is no Finish button in play. The pass
  mark is on screen for the whole level, before and after it is reached.

- S3 (2.4). A level ends only when nobody is left out: every lemming is home or lost (rule R5). James: "it should only
  finish when you've, like, killed your last lemming or sent the last one home." The one other way is "Finish here" on
  the stuck card, which shows only once the pass mark is reached and ends the level with the result so far. `#finish` is
  that button and exists nowhere else.
  (2.8) Once the pass mark is reached the stuck card comes whenever the game is stuck, whatever is left in the tray (S1, 1c):
  eight home, two stranded and a job to spare never leaves a level that cannot be ended.
- S4. Level over: the end card. All home: "All ten home!" Passed with some lost or left behind:
  "9 of 10 home." (its numbers). Lost: the rules' reason (`G.endReason`) and nothing else: no hint (W2).
  Buttons: "Next level" when passed and there is a next level, and "Play again". (2.5: no "Show me".)

- S5 (2.4). Too many lost to reach the pass mark (`G.hopeless`, rule R5): the level does NOT end. A card like the stuck
  card says the rules' reason ("Too many lost. 8 needed, only 7 left.") with "Start again" (2.5: no "Show me"), play goes on
  behind it, and the level ends, lost, when nobody is left out. The card comes when the losing lemming's puff has ended, about half a second after the loss. If the game is stuck as well, this card is the one shown. Its button does not ask first (as on the stuck card, A3).

## Starting, watching, leaving

- A1 (2.4). A level opens paused on a start card: the level's number and name ("Level 4", "Turn Back"), the pass
  mark, and one button, "Play" (plus "All games" where A7 shows it, and since 2.6 the sound button, SN4; while the
  level's picture is on its way the button reads "Loading…", LD3). Nothing else: no "Show me" (2.5), no opening words and
  no instructions. James: "I don't know why it's telling us every time we go to the next level what to do. Just let
  people figure it out." No level plays itself unless the player asked to watch. The first level of a visit opens the
  same way.

- A2 (changed in 2.5). James, 31 Dec, after the live preview: "Can you remove the 'show Me'." There is no "Show me" button anywhere: not on
  the start card, the stuck card, the too-many-lost card or the end card, and nothing a player can tap starts the demo. The
  demo itself stays in the page for the tests and for making clips, and plays only when the address asks for it (film mode, and
  with `?qa=1` the hook `window.__showMe()`). What follows describes it as it plays there. The demo plays the level's solution
  with the ghost finger. While it plays, a bar says
  "Watching. Tap Play to try it yourself." with a Play button. Taps on the level do nothing during it except
  drag and pinch. When it ends: "That is one way." with "Play" and "Watch again".
- A3. During a game in which a job has been given and the level is not over, these ask first, with a card
  "Leave this game?" and the buttons "Leave" and "Keep playing": the two level arrows, the round Start again
  arrow in the top bar. The "Start again" button on the stuck card and the buttons on the end card do not ask again.
- A4. There is no tappable line or link inside the play area that restarts, leaves or starts the demo.
- A5. The speed button does not change the demo. The demo plays at its own pace.
- A6 (2.4, ten levels in 2.5; twenty in 2.8, T2). The first ten levels are called Level 1 to Level 10, in this order: Dig Down, Stand Guard, Soft Landing,
  Turn Back, First Snow, Up and Over, Hold the Line, Two Ways Down, The Long Way Round, Home Before Dark. The word "Lesson" is
  not used anywhere (James: "why is it called lessons?"). (2.5) A name too long for the top bar wraps on to two smaller lines;
  it is never cut off.

- A7 (2.3). The way back to the games site. It shows only when the page is on the live games site (the page's host
  name ends with `github.io`) or the address has `home=1`. Anywhere else none of it shows and the page is exactly as in 2.2.
  It is a quiet button with the words "All games" (not "Home": the house mark in the top bar already means lemmings
  home), in three places and nowhere else: on the start card after "Play"; on the pause bar after
  "Resume"; on the end card after its other buttons. It is never in the top bar or the play area (A4), and never on the
  stuck card, the leave card or the watching bar. It goes to the games home page, one folder up from the game (`../`),
  in the top window. From the start card and the end card it goes at once. From the pause bar it ALWAYS asks first (2.4), whether or not a job has been given: the leave card "Leave this game?" with
  "Leave" (goes) and "Keep playing" (back to the paused game, pause bar still showing).
  Each button is at least 44 pixels high and flashes when pressed (P1). At 360 by 640 the start card and the end card
  still fit without scrolling, and the pause bar stays on one line (P4).

## Fewer words (2.4)

James, 30 Dec: "I think there's too many tooltips."

- W1. The line is empty and hidden while there is nothing to say. It shows only: what a job does, the first time that job
  is taken in hand in a visit (J1); the reason a tap was refused (L2, R1, R3); the word that a lemming is chosen (L3); the guard lines (G1, G2, G4); the pass
  line, once (S2); why a dig stopped (X1); the word that a job was given back because its lemming never reached its place (R1, R3); and the speed hint, once in a visit (P3). A line stays for 4 seconds of
  watching and then goes, except G4's, which stays while only guards are left.
  A job that the demo has taken in this visit (film mode only, A2) counts as already taken in hand: its words are not shown again.
- W2. A level's opening words and its hint are not shown anywhere: not on the start card, not as an idle line during
  play, not on the end card. (2.5) Nor is there a "Show me": the player works a level out.

## The opening look (2.5; it starts closer since 2.6: Z2)

- Z1. James, 31 Dec: "when the game loads you should start zoomed in to see the cute critter then zoom out. Some transition to make it
  clear you can zoom." When Play is pressed, the level does not start at once. The picture is zoomed in (the zoom button's own
  zoomed-in scale, the button lit as it is when zoomed) on the way in: the burrow hole, or on First Snow the place at the left
  side where the band walks in. A lemming drawn by the page, in the first lemming's coat, peeks out of the hole to its chest,
  looks at us and waves (on First Snow it stands at the side and waves); it is not one of the band and the rules know nothing
  of it. After about a second the picture eases out to the whole level over about 1.2 seconds, the peeking lemming ducks back,
  and as the picture comes to rest the zoom button's light fades and it pulses twice. Only then does the game's clock start:
  until the picture is fully out nobody comes out, nothing can be lost, the timer stands at 0:00 and no job can be given, so the
  opening costs the player nothing. Any tap skips it at once (the picture goes straight out and the clock starts). It is played
  in full the first time a level is played in a visit; after "Start again" or "Play again" on the same level it lasts 0.4 seconds
  (no peek, a quick ease out). It never plays in film mode. With `?qa=1` it is skipped unless the address also has `intro=1`,
  and `G.intro` tells the tests where it is (`null`, `'peek'`, `'out'`).

## Going home (2.5; a jump for joy since 2.6: E2)

- E1. James, 31 Dec: "The leaving animation could be improved too" (and on 29 Dec, of the first demo: "lots of room to improve
  animations especially exit"). A lemming that reaches the door does not just vanish into it. The door swings open (ajar, then
  open) as the first one nears it. On the threshold the lemming turns to face us, gives a little hop and a wave in its own coat,
  then turns and goes in, growing a little smaller and darker as it passes into the doorway, and a soft warm glow breathes from
  the doorway as it goes. About 1.2 seconds a lemming, drawn by the page from the frames it has (walk, front, wave); it follows
  the game's clock (2x, 4x, pause) and never holds up the ones behind: each has its own, and they overlap. The
  rules count a lemming home when they always did, and the home count in the top bar ticks then; the end card waits until the
  last one's leaving has finished, and the door closes after it. `G.drawn.leaving` lists the lemmings being drawn leaving.

## Coats (2.5; woollies and the rounder shape since 2.6: C2)

- C1. James: "we don't create variations of critters. They're all kind of identical. It would be good to create variations for their
  colorings and fur patterns", and of the nine shown to him: "Can you just include all the variations?" There are nine coats: snow
  (the first one), small cap, long cape, rusty, golden, pale bib, winter, summer, brown. Each lemming wears one coat for its whole
  life, in every pose. In each level's band of ten all nine coats appear (one twice), in an order that differs from level to
  level, and the same lemming wears the same coat every time that level is played, so a second try looks the same as the first (and so does the demo in film mode).
  A coat is fur colour and pattern only: it changes nothing a lemming does, and the rules know nothing of coats. The job
  buttons keep the first coat. The first coat's pictures come with the page as before; the other eight load behind the
  game, and until a coat's pictures have arrived its lemmings are drawn in the first coat, never blank. Time to the first
  playable level is not made longer by the coats (T7: `G.drawn.coats` lists, for each lemming drawn in the last frame,
  its id and the coat it was drawn in).

## The way in, and a dig that stops (2.4)

- B1. James: "the critters are just coming out of midair." Where the lemmings come out there is a burrow hole in the
  snow: a picture, `assets/burrow.webp`, drawn at the place the level gives (`level.burrow = {x, y, flip}`, in level
  units; `flip` mirrors it for a band that sets off to the left). A lemming climbs out of it: for its first 0.4 seconds
  it is drawn rising out of the hole, cut off at the hole's rim, and then it walks. It is never seen appearing in
  mid-air. A level whose band walks in from the edge of the picture (First Snow) has no `burrow` and draws none. The
  rules do not change: the lemming is there, and can be tapped, from the moment it comes out.
- X1. When a Dig, Tunnel or Slant stops because it met ice, stone or the edge of the level (the rules say so: `digStopped`,
  R6), a small burst of chips flies from that spot for about half a second and the line says why ("Ice and stone cannot
  be dug." or "That is the edge of the level.").

## Speed, pause and buttons

- P1. Every button shows a short pressed flash when it is tapped, whatever else it does or does not do.
- P2. The speed button shows the speed in words: "1×", "2×" or "4×". Each tap goes to the next, and from 4× back to 1×.
  It is lit above 1×. At 2× and 4× the game is stepped more often, not in bigger steps, so nothing behaves differently
  from 1×. Every game starts at 1×. The demo plays at its own pace whatever the button says (A5).
- P3. Once in a visit, when lemmings are out, the speed is 1×, and the player has not touched the screen for 8 seconds,
  the line says "Waiting? Tap 1× at the top to speed up." and the speed button pulses.
- P4 (2.4). Pause stops the game and shows a bar just under the top bar, always on ONE line at every phone size: a
  "Resume" button, the sound button (2.6, SN4) and "All games" where A7 shows it (2.5: the slow-time switch is gone, J6). No word
  "Paused" (the pause button already shows it). Only the bar's buttons take taps: a tap on the bar between them goes
  through to the level. When the game is paused and a lemming is hidden under the bar, the view moves within a second
  so that none is; if the band is too spread out for that, the player can still drag the view. (The tester found on the
  2.3 build, at 360 by 640, a two-line bar hiding five lemmings for as long as the pause lasted, and a tap meant for a
  lemming landing on "All games" and leaving the game.) The bar never covers the job bar or blocks taps on the level, and jobs
  can still be taken in hand and given (L8).
  (2.7: the sentence about a setting that was kept went with the slow-time switch; the sound button's own is in SN4.)
- P5. The two level arrows are at least 44 pixels wide and 44 high, at every phone size.

## Rules that changed with 2.2 (in `engine/rules.js`)

- R1 (widened in 2.4). A Dig, Tunnel or Slant whose first bite could remove nothing at all is refused and not spent,
  whatever the reason, and the line says which: ice or stone ("Ice and stone cannot be dug."), the edge of the level
  ("That is the edge of the level."), or open air ("There is nothing there to dig."). Stair pieces in the bite do not
  change this: if ice or stone would stop the whole bite, it is refused. (2.2 covered ice and stone only; the checker
  found digs spent for nothing at the level's edge, over a drop, and where twigs and ice met.)

## Rules that change with 2.4 (in `engine/rules.js`)
 (2.5) The same holds for Build: a Build that could lay no piece from where the lemming stands (no room under the roof, ground in the way of its first piece, or the side of the level) is refused and not spent: "No room to build here." A Build that walks to its spot first and finds it cannot lay a piece there is given back, with the line the rules already use for a dig that never reached its spot. (Until 2.5 such a Build was taken, spent, and laid nothing: First Snow, x 231 to 236, and beside thin walls.) (2.5, from the levels with bridges) Stair pieces alone are nothing to dig. A Dig, Tunnel or Slant whose first bite holds no ground, only stair pieces and air, is refused and not spent ("There is nothing there to dig."), so a lemming on a stair over water or open air cannot cut the stair from under the band. A dig already under way that comes to a bite with no ground in it ends there, as it does when it breaks into open space, and the stair pieces stay. Where a bite holds ground, the ground is dug and any stair pieces inside the bite go with it, as before.
- R2. A stair is a floor, never a wall. The pieces a builder lays hold up a lemming that walks or lands on top of them,
  and a walker steps up onto them as onto any small step. They never turn a walker round and never box one in: a walker
  that meets a stair from underneath or from its high end walks on, under and through it, and comes out at the low end.
  So a wrong-way Build can never wall the band in. Dig, Tunnel and Slant remove stair pieces as before. Earth, snow, ice
  and stone behave as before.
  A walker on a stair that meets a roof too low to pass under does not turn round: it drops through the stair and walks
  on, the same way, along the ground beneath. A builder stops laying when the next piece would leave no room for a
  lemming to stand under the roof. Ground between a builder and its next place stops it, however thin; a bump low enough to step over does not. A walker steps up on to a stair only where there is room for its whole body. (Late on 30 Dec: random play found a builder moved into a sliver of ground beside a shaft, where it stayed.)
- R3. A Tunnel is never wasted. Given to a walker whose ground leads to a wall it can tunnel, with no drop and no turn
  before that wall, the lemming takes the job (it is spent), walks to the wall and starts there. Until it starts, a job
  tapped onto it is refused: "It is on its way to tunnel." If no such wall is ahead, the Tunnel is refused and not spent:
  "No wall ahead to tunnel." If the first wall ahead is ice or stone, R1 stands ("Ice and stone cannot be dug."). (2.5) A stair laid across its way does not take the job from a lemming that is on its way to tunnel, dig or build: a stair is a floor (R2), so it walks on, over or under the pieces as any walker would, and starts at its place. Its job is given back only if it can truly no longer get there (it is turned by a wall, a guard or a builder, falls, or the stair carries it up and away). (The random-play case that led here, First Snow seed 40039, turned out to be something else and is right as it is: the new builder stood 1.3 units in front of a lemming on its way to tunnel, and a builder turns a walker as a guard does, so the tunnel was given back.)
- R4. A Slant that breaks into open space finishes cleanly. It never stops on a crust thinner than one step (9 units):
  it breaks through, and the lemming falls or walks on as the ground allows.

- R5 (2.4). A level ends only when nobody is left out. Reaching the pass mark does not end it (as before). When the pass
  mark can no longer be reached, the level does not end either: `state.hopeless` becomes true, with the reason
  ("Too many lost. 8 needed, only 7 left."), and `hopeless` is emitted once. When every lemming has come out and none is
  left out, the level is over: won if the pass mark was reached, lost if not, with the same reason. `finish(state)` still
  ends a level at once with the result so far. (2.5) At the end of a lost level the reason gives the count as it ended: "Too many lost. 8 needed, only 6 home." The card during play (`state.hopelessReason`) keeps "only 7 left", the most that could still get home when the pass mark went out of reach.
- R6 (2.4). When a Dig, Tunnel or Slant stops on ice, stone or the edge of the level, `digStopped` is emitted with the
  lemming and why (`hard` or `edge`), as well as the line.

## Loading

- LD1. A loading sign with words is on screen within 2 seconds on a fast 3G connection, and stays until the
  level can be played. No blank field.
- LD2. Changing level releases the old level's canvases (their width and height set to 0) before making new ones.

- LD3 (2.6). The page carries no level picture. A level's pictures (`start.jpg`, and its door and built pictures where it has
  them) are fetched from the files beside the page when that level is opened. Until they have arrived the start card stands
  over a stand-in drawn from the level's own ground in flat colours (so its shape is already right), and its button reads
  "Loading…" and does nothing but flash (P1); when the picture is here it reads "Play". No level is ever played on the stand-in.
- LD4 (2.6). If a picture does not arrive the page tries once more by itself; if that fails too the card says "The picture did
  not load." with one button, "Try again". It never waits silently.
- LD5 (2.6). When the level in hand can be played, the next level's pictures are fetched behind the game, so "Next level" opens
  at once; nothing else is fetched ahead. The coats and the close-ups load behind the game (C1, Z2) and never hold a level up.
- LD6 (2.6). Files are asked for by the same plain address every time, so the browser's cache (and on the games site its
  service worker) can answer: on a second visit a level already seen opens with no network at all. Aim, on a fast 3G line
  (1.6 Mbit/s, 150 ms): Level 1 can be played within 6 seconds of a first visit and within 1 second of a second one.
  `G.loading = {level, next}`: each is `'coming'`, `'here'` or `'failed'` (`next` also `'none'`).

## Sound (2.6)

James, 31 Dec: "Yes it cannot be silent we talked about that." All sound is made by the page as it plays: no sound files and
nothing borrowed. It is the style called Musical with the tune called Kalimba walk from the sound board (`engine/sound.js`, the
board's own module; what it plays for each name below is the board's).

- SN1. No sound before the player's first tap in a visit (browsers allow none): the first tap on anything unlocks it. From
  then on a quiet wind and the tune play on the start card and through the level. The tune's layer is `calm`, or `busy` while
  at least one lemming is at work on a job (digging, tunnelling, slanting, building), changing no more often than once in
  4 seconds; `end` on the end card of a level that is passed. On a lost level's end card the tune stops.
- SN2. What sounds, by the module's names: `play` on Play; `out` as each lemming comes out of the burrow; `job_<job>` when a
  job is given; `refused` when a tap or a job is refused with a reason; `pause` and `speed` on their buttons and `button` on
  any other button; one `dig`, `tunnel` or `slant` for each stroke of a working lemming's picture; one `build` for each stair
  piece laid, with `n` the piece's number so a stair climbs the scale; `glide` when a glide opens; `fall` when a fall has gone
  far enough to hurt; `land` at the end of a fall that is survived and `land_hard` with the puff of one that is not; `turned`
  when a guard turns a walker; `guard_walk` when a guard is sent walking; `home` as each one is counted home, with `n` how
  many are home now; `pass` once when the pass mark is reached; `lost` for a lemming lost any other way; `toomany` with the
  too-many-lost card; `stuck` with the stuck card; `win10` on the end card when all ten are home and `win8` when the level
  is passed with fewer. The opening's close-up waves with one `out` (Z2).
- SN3. Each lemming has its own voice (the module's `id`) and a sound comes from where its lemming is on the screen, left to
  right. Sounds are thinned, never sped up, at every speed: no one name plays more than eight times a second; `land` no more than three times a second (a band dropping together is a patter, not a rattle); a working lemming's `dig`, `tunnel` or `slant` no more than twice a second for each lemming.
- SN4. The sound button: a round button with a speaker, on the start card (its top right corner) and on the pause bar between
  "Resume" and "All games" (the bar still on one line at 360 wide, P4). A tap turns all sound off or on at once and the speaker
  shows which. The choice is kept for the visit and remembered for next time where the browser allows. `#soundCard` and
  `#sound`, each with `aria-pressed` true while sound is on; at least 44 pixels each way; pressed flash as P1.
- SN5. Pause quietens: the tune and the wind fade out within 0.3 seconds when the game is paused or a leave card is up, and come
  back on Resume. When the page is hidden (another tab, the phone locked) all sound stops at once and comes back when the page
  is shown again.
- SN6. The phone's silent switch: on phones that let a page say what kind of sound it makes (`navigator.audioSession`), the game
  says "playback", so that a first play is not silent by accident with the phone on silent. The sound button and the phone's
  own volume are how it is quietened.
- SN7. For tests: with `?qa=1` the page makes no real sound at all (no audio context is made). It keeps `G.sounds`, a list with
  one entry `{at, event, id, n}` for everything SN2 would have played (the newest 500), `G.music = {tune, layer, on}` and
  `G.soundOn`. Film mode is silent too.

## Cuter (2.6)

James, 31 Dec: "Looks good anything you can do to make it cuter ?" Shown four ways (woollies, little ones, rounder, happy
moments), he said: "Get it all done". All four are in.

- C2. Woollies and the rounder shape. Every lemming wears a bobble hat and a scarf in its coat's own wool colours (nine coats,
  nine wools), and has the rounder shape: a bigger head and eyes on a smaller body. The nine sheets are 2048 by 1600: the 31
  cells of before in their places, then 31 `joy` (a jump for joy), 32 `wave_1` (the wave's other end) and 33 `front_blink`
  (eyes closed, smiling). The job buttons show the new look. Nothing a lemming does changes: the cell, its feet point and the
  size a cell is drawn at are as before.
- C3. Little ones. The lemmings in three of the nine coats (the page's coat table says which; the same three in every level,
  so a child can know "the little blue one") are little: drawn at 0.8 of full size about their feet, in every pose, all their
  lives, and in the end card's row (H1). They walk, fall, work and count like any other: the rules, the reach of a tap, the
  guard's mark and the chosen ring are as for the others. `G.drawn.coats` gives `little` (true or false) for each.
- Z2. The close-up. The opening look (Z1) starts closer, so that the critter is really seen. When Play is pressed the first
  thing on screen is one critter close up, in the coat and woollies of the level's first lemming, standing by the burrow (on
  First Snow at the left side): the critter itself about 160 CSS pixels wide on a phone (it fills under half of its cell, so the cell is
  drawn about 360 wide), whole, hat and bobble too, and clear of the top bar; drawn from that coat's close-up sheet (`hero_N.webp`: `front`, `front_blink`, `wave`, `wave_1`, each 640 by 800), with
  the level behind it at the pinch's greatest zoom (3.2) and softened, as a camera close to a small thing would see it. It
  blinks once, then waves (the two wave pictures in turn) with a little sound: about 1.4 seconds in all. Then the picture pulls
  back over about 1.2 seconds: the level eases out to the whole picture while the critter shrinks to its real size beside the
  burrow, and it hops into the hole as the picture comes to rest. The zoom button's light and two pulses are as in Z1. All else
  is as Z1: the clock waits, any tap skips it at once, a second play of the same level gets the 0.4 second version with no
  close-up, never in film mode, skipped with `?qa=1` unless `intro=1`. `G.intro` is `'close'`, then `'out'`, then `null`. If
  the close-up sheet has not arrived, the page uses the coat's ordinary cells enlarged and never waits for it.
- E2. A jump for joy. At the door (E1) the hop is a real jump: the `joy` cell, about 14 units off the ground at its highest (the cell itself already holds the critter
  about 4.5 units up), with three short
  pale strokes on the ground under it as it takes off; then the wave (`wave` and `wave_1` in turn) and in. While the door is
  open a warm light lies on the ground in front of it, about 70 units wide, and brightens for a moment as each one goes in. As
  the home count ticks, the counter in the top bar gives a small bump (to 1.15 of its size and back in a quarter of a second).
  About 1.4 seconds a lemming; all else as E1. `G.drawn.leaveStage` gives for each id in `G.drawn.leaving` one of `'jump'`,
  `'wave'`, `'in'`.
- H1. The ones who got home. The end card of a level that is passed shows, above its title, a row of the lemmings that got
  home, in their coats (little ones little), waving out of step with one another. Ten fit in one row at 360 wide, and the
  card still fits without scrolling at 360 by 640. The lost are not shown, and a lost level's card has no row. The card's words
  and buttons are unchanged (S4). `G.drawn.endRow` is the list of ids in the row.

## The demo's finger

- D1. The ghost finger plays by these same rules: it takes a job in hand only when it is not already in hand,
  taps the lemming, and puts the job away when the next step needs another job or the script ends.
  For a release step (`{release: true, b}` from `nextTap`) it taps the guard twice.

## For tests (only when the address has `?qa=1`)

- T1. `window.__demo` is the game state `G`, as today. The page keeps these fields true at all times:
  `G.job`, `G.chosen`, `G.say`, `G.paused`, `G.auto` (true while the demo plays), and
  `G.card`: null, or `{kind}` with kind one of `start`, `stuck`, `hopeless` (2.4), `leave`, `watching`, `watched`, `end`.
- T2. `G.answers` is a list. The page adds exactly one entry for every tap on the level and every button press
  it handles: `{at, kind, id}` with kind one of `give`, `refuse`, `choose`, `letGo`, `guardChosen`, `release`,
  `inHand`, `putAway`, `noneLeft`, `empty`, `button`, `ignored` (a tap during the demo), and `id` the lemming
  or the button where there is one.
- T3. `window.__qaStep(seconds)`: with `?qa=1` the page's own clock is stopped. Game time, and the page's own
  timers (J6, L3, the ripple, the flashes), move only when this is called, by that many unpaused seconds, and
  it draws a frame before it returns. The seconds are seconds on the player's watch: the timers count them
  as they are, and game time moves by more with Faster on (nothing slows it: J6). Without `?qa=1` nothing here changes how the page runs.
- T5. `G.speed` is 1, 2 or 4 (P2). (2.5) `G.slowOn` and `G.slowed` are gone with J6. `#fast` shows the text `1×`, `2×` or `4×`. `#pauseBar` (with `#resume`; no `#slowSwitch` since 2.5) shows while paused.
  A button that has just been pressed carries the class `pressed` for about 0.2 seconds (P1).
- T6 (2.3). The three "All games" buttons are `#homeCard`, `#homePause` and `#homeEnd`. When A7 does not show them they
  are absent or `hidden`. A press on one adds one answer `{kind: 'button', id}` like any button. With `?qa=1` the page
  does not leave: it sets `G.wentHome` to the full address it would have gone to. Without `?qa=1` it really goes.
- T7 (2.4). `G.hopeless` is true once the pass mark cannot be reached (S5). `#finish` is on the stuck card only (S3). The
  card's `data-kind` is `hopeless` for S5's card. `G.drawn` is what the page drew in the last frame, for things that are
  only drawn: `G.drawn.guardMarks`, a list of `{id, bright, x, y, w, h}` (screen pixels of each guard's mark);
  `G.drawn.arrow`, the id of the guard whose walking arrow is drawn, or null; `G.drawn.burrow`, null or `{x, y, w, h}` on
  screen; `G.drawn.rising`, the ids being drawn climbing out; `G.drawn.chips`, how many chip bursts are showing;
  `G.drawn.line`, the words of the line when it is showing and null when it is hidden.
- T4. Ids: every job button has `data-job="<key>"`. `#finish`, `#card` (with `data-kind`), `#cardText`,
  `#cardA` (the first button), `#cardB` (the second), `#loading`, `#ripple`, and the end card's `#endNext`
  beside today's `#end`, `#endTitle`, `#endText`, `#endAgain` (2.7: `#endWatch` went with "Show me"; it is absent or hidden). The top bar keeps `#pause`,
  `#again`, `#prev`, `#next`, `#zoom`, `#fast`, and the counters `#cHome`, `#cOut`, `#cTime`.

## Changes

- 2.8, the stuck card (1 Jan 2027). Before the pass mark the card waits until nothing in the tray could be given; after it
  the card comes as before, and says "Nobody is getting anywhere." while a job could still be given (S1). The guard is spoken of,
  ringed and marked bright only where sending it walking loses nobody (S1, G4, G5). James, 30 Dec: "too many tooltips [...]
  just let people figure it out." `engine/whatif.js` asks the two questions of a copy of the game; the rules are unchanged.
- 2.6 (31 Dec), from James: sound (SN1 to SN7, his "it cannot be silent"); loading by level (LD3 to LD6); and "cuter", all four ways he was shown: woollies and the rounder shape (C2), little ones (C3), the close-up at the opening (Z2), a jump for joy at the door (E2) and the ones who got home on the end card (H1). The start card and the pause bar gain the sound button (A1, P4).
- 2.5 also brings the nine coats (C1).
- 2.5, also from James on 31 Dec: slow time is removed altogether, with its switch (J6, P4, T5).
- 2.5, from James on 31 Dec after the live preview: "Show me" is removed (A1, A2, S1, S4, S5, W2); the opening look (Z1); going home (E1).
- 2.5 (31 Dec), the small rules pass before levels 6 to 10, from the checker's and testers' notes on the 2.4 build: R1 covers Build ("No room to build here.") and says that stair pieces alone are nothing to dig, so a bridge cannot be cut from under the band; R3: a stair across its way does not take a pending job; R5: a lost level's end reason gives the final count. Page: S1 and G4 no longer say the same thing twice when only a guard is left after the pass mark (the stuck card then says G4's words in place of its own and the line is hidden); the top bar wraps a level name that does not fit on to two smaller lines, never cuts it; the guard's badge is sized to its text (G5); W1 lists the "given back" lines.
- 2.4, late on 30 Dec, from the full test of the finished build: G6 added (a Guard cannot be given at the very side of
  the level or to a lemming not yet in the picture); W1 says that a job "Show me" has taken counts as taken in hand; S5
  says when the card comes. Rules: R1's refusals now also cover a Slant along a ramp or at an ice-and-snow seam (kept, not
  spent), and R2's low-roof sentence is in the rules. R2 also says that ground between a builder and its next place stops it,
  and that a walker needs room for its whole body to step on to a stair.
- 2.4 (30 Dec), from James's play of the 2.2 build. His words are quoted at each rule. A level ends only when nobody is
  left out, and the Finish button is gone from play (S2, S3, S5, R5); far fewer words (A1, J1, W1, W2, S4); levels, not
  lessons (A6); a tap on a guard goes to the guard, and a mark on the guard shows the two taps (G1, G5); a burrow hole
  where the band comes out (B1); a dig that stops says and shows why (X1, R6). With it, the rules batch R2 to R4: his
  slant on Turn Back "stopped digging before he gets to the end" because of the fault R4 mends.
- 2.3 (30 Dec), for the live games site: A7 and T6, a way back to the games home page ("All games" on the start card,
  the pause bar and the end card). The installed home-screen app has no Back button, so without it the game was a dead
  end. Nothing else changes from 2.2.
- 2.2 (30 Dec), from James's first play of the rebuilt page: "I seem to select a job for them, then tap the lemming, then they
  slow down, and then I seem to have to tap again", "part of the fun is the chaos", "there needs to be a button to speed the
  gameplay up". J2 no longer puts a job away; J6 is a brief half-speed after a job button tap only, and can be switched off;
  choosing a lemming no longer slows time; the speed button shows 1×, 2×, 4× (it was an unlabelled 2.5× that he did not find);
  a pause bar; pressed flashes; wider level arrows; a dig on ice is refused, not spent.
- 2.1 (22:45 on 29 Dec), from the tester's questions: G2 comes before L1 and L3 when the chosen guard is as near as
  anyone; L4 comes before J1 to J3 while a lemming is chosen and leaves the job in hand alone; G1 shows only its
  own line; `__qaStep` seconds are seconds on the player's watch.

- Open points for the next version (found by the tester on 30 Dec; the page's present behaviour was accepted for now):
  (a) a job button with none left, tapped while a lemming is chosen and another job is in hand: J4 or L4? Today J4's line shows.
  (b) the level arrows wrap round at the first and last level. (c) A tap on a card's shade is answered `ignored`; T2 should say so.
  (d) Job buttons while the leave card is up are answered `button` and do nothing. (e) A Dig given on ice is taken and spent,
  with the line "Ice and stone cannot be dug.": it should be refused without spending the job.

- Open since 2.2 (the page helper's note, 30 Dec): a job now always stays in hand, so there is no way to put it down. A tap meant
  for a guard, while a walker passes over it, gives that walker the job (L1). Decide for the next version: a way to put a job
  down (for example a tap on the lit button held for a moment), or guards taking the tap first when they are under the finger.

## Settled on 31 Dec, after the tests for 2.6 were written (2.7)

The chat that wrote the tests listed what this file did not say. Each line below settles one; where it says "not judged"
no test may fail a page over it.

- E1, E2 (2.7). One lemming stays longer at the door: the one whose arrival makes the pass mark (the eighth to reach the
  door on a level that needs eight). It waves about 0.85 seconds longer, about 2 seconds in all: the level is won in that
  moment. It goes by arrival, not by lemming. Nobody else stays longer. (Until 2.7 the rules gave it to the one before.)
- E1. The home count ticks when the rules count a lemming home. The picture of going in runs on about a quarter of a
  second after it (the end card waits for the last one), as E2's "about 1.4 seconds" already says.
- E2. "About 14 units off the ground" is the critter: the cell's feet point rises about 9.5 units and the `joy` cell holds
  the critter 4.5 higher. The turn to face us belongs to `'jump'`. The counter's bump runs on the real clock.
  `G.drawn.leaveStage` is a map from lemming id to stage.
- P3. The 8 seconds are counted from when the clock starts (after the opening look), not from the tap on Play.
- Z1. A tap on a top-bar button during the opening look skips the look and also does the button's own job (Pause pauses,
  the speed button goes to 2x). The full look is shown once for each level in a visit; after that the short one, however
  the level is reached.
- R1, R3. A Tunnel that is refused on a stair over nothing says R3's line, "No wall ahead to tunnel."
- A6. The right arrow on Level 10 leads to Level 1, and the left arrow on Level 1 to Level 10.
- LD3. How flat the stand-in is: not judged, beyond "not blank" and "ground and open air differ". The "Loading..."
  button is not a disabled button: it takes the tap, flashes (P1) and does nothing else.
- LD4. A picture that has had no answer for 20 seconds counts as not arrived. After "Try again" the page again tries
  twice by itself. "One button" means in place of Play: the card keeps its sound button.
  The card's words are "The picture did not load. Check your connection.": the page's three more words are kept (settled
  by the full test of 31 Dec).
- LD5. If the next level's pictures failed, `next` reads `'failed'`; "Next level" then opens that level with its own
  "Loading..." card, which tries again as LD3 and LD4 say. Files of the next level that are not pictures may be fetched
  ahead. `next` is `'none'` until the next level's pictures are asked for (that is, until this level can be played), and
  always on Level 10; it is never empty.
- SN2. `button` sounds on every button with no sound of its own: a job button taken in hand, the arrows, Start again, the
  zoom button, Resume, "All games", a card's buttons other than Play, and the sound button when it turns sound on (turning
  it off is silent). A tap on a lemming or on the ground is not a button. "None of those left." and "It is going home."
  are refusals with a reason: `refused`. `land` sounds at the end of a survived fall of more than 30 units (thinned by SN3); a shorter drop
  is silent, or a band following a digger down would patter without end. `glide` sounds when a gliding fall has gone 30
  units, though the seed is drawn open sooner: a small step down shows the seed and makes no sound. `fall` never sounds
  for a lemming with a glider. `build`'s `n` starts again with each
  stair; whether it starts at 0 or 1: not judged.
- SN7. While sound is off nothing is added to `G.sounds`. `G.sounds` lists what is left after the thinning of SN3, at
  every speed. With `?qa=1` nothing is said to `navigator.audioSession`. Where a sound comes from, left to right, the
  wind and each lemming's voice have no field: not judged.
- C2, Z2. The sheets: cells of 256 by 320, eight across, counted row by row from 0; the wave is cell 15. A close-up sheet
  holds four cells of 640 by 800 in this order: `front`, `front_blink`, `wave`, `wave_1`. Coat N is `lem_N.webp` and
  `hero_N.webp`; coat 1's sheet is `lem.webp`, its close-ups `hero_1.webp`.
- Z2. The close-up is the same size for every critter; in the pull back each shrinks to its own size, a little one to
  0.8 of the others'. In the close-up the blink and the
  wave's second picture are the first picture with only the eyes, or the arm, of the second laid over it, so that the fur
  holds still; the close-up is drawn down to the feet and no lower.
- C1 (2.7). Over the ten levels every coat is worn once by a level's first lemming, the one shown in the close-up.
- H1. The row is shown whenever the level is passed, however it ended ("Finish here" too), in the order the lemmings came
  out. `G.drawn.endRow` lists their ids in that order.
- LD2. The flat stand-in is a canvas too: it is given back (set to 0 by 0) when the picture takes its place, and when
  another level is opened before the picture came.
- LD6. The 6 seconds and the 1 second are aims the tests hold a build to: a build that misses one is not finished.
- Sound levels (2.7). The board's trims for the Musical style were set again from measurements taken a second into the
  audio context: in play every sound has the loudness the board meant (the button's click had been 8 dB over).


- W1, P3 (after the full test, 31 Dec, 22:10). The speed hint goes at once when the speed button is tapped: the line that
  asked for a tap does not outstay it. Every other line keeps its 4 seconds.
- The foot of the level (the same hour). Where the view shows past the level's foot (a card at the bottom lifts the foot
  clear of the tray so that a guard can be reached), the picture's last row is no longer carried on as stripes: within
  18 units it sinks into the tray's own dark. Behind the top menus the first row is carried on as before.

## Rules that changed on 31 Dec (2.7, in `engine/rules.js`)

- R3 (2.7). A stair, or a thin floor, is a floor to a tunneller. A Tunnel begun on a stair, or on a floor thinner than a
  step, goes on as it would on thick ground, and stops or falls only where there is truly nothing under it. (Before, it
  ended after one step: a sliver, and the job was spent.) A Slant is as it was (R4).
- R2 (2.7). A stair's foot joins the ground its builder stands on. A Build given in the last units before water, a drop
  or a gap lays its first piece reaching back to the builder's place, so that whoever follows steps on to it and no hole
  is left at its foot. (Before, a Build begun within two units of the water left a gap, and the followers fell through it.)
- R1 (2.7). Ice or stone under a stair stays ice or stone. A stair piece laid over hard ground does not make it diggable,
  and no cut removes it. Wood laid on open air is still cut away by a job that is rightly taken (R2). (Before, a Dig
  tapped on a stair's foot over ice was taken, cut the stair, and the band walked into the water.)
- E1 (2.7). The longer stay at the door goes to the lemming that makes the pass mark: see the section above.
- For tests: the rules' random-play check (`tests/fuzz_rules.mjs`) charges a cut to the lemming whose cut it was.

Open after 2.7: known, small, none of them loses a level to a fair player; for the next rules pass.
- Two workers on one ground. When another lemming has just cut the ground a worker was sent to, its Dig, Tunnel or Slant
  can be spent with nothing cut (about one random game in eighty); so can a Tunnel on a thin floor that another is digging
  through, and a Build whose ground a neighbour's tunnel cuts away before its first piece. The cure that is meant: a job
  that ends having taken nothing is given back.
- A Dig on a stair near ice is taken, walks a few units aside and is handed back ("It never reached the spot") where R1
  wants it refused at the tap. Nothing is spent.
- A Tunnel refused on a stair sometimes says "There is nothing there to dig." where R3's words are meant.
- The Tunnel at the wall a stair leads to (found on 30 Dec): it can be spent on a sliver, or refused where a wall is
  within reach.
- Two tunnels side by side can leave a wall one cell thick with both Tunnels spent, where ice lies at the far foot. No
  level of this build has that shape.
- A Dig at a wall's foot where a sliver of snow lies on ice is taken and spent (two corners of Level 10).
- The page: on First Snow the chips of a dig stopped on stone are drawn ice-blue; the open door's warm light spills a
  little over the ice beside it on Level 7.
- The page, from the full test of 31 Dec: when a card at the bottom goes (a guard is sent walking from the stuck card),
  the whole picture drops 28 to 53 px in one frame, because `inside()` takes the view's extra room back at once instead
  of easing; `window.__demo`, `__step`, `__give` and `__reset` are there without `?qa=1` too (no tap reaches them).
- The tests, from the same: no scenario taps a card's own words to see that it does not swallow taps (S1, S5); nothing
  notices a level shipped with its flat picture (compare each packed `start.jpg` with `start_flat.jpg`); no scenario
  gives a job after the pass mark any more (one line in S2); none taps a guard at its own place a second after the
  stuck card comes; random play's C3 check takes a little one still drawn in the first coat (its own sheet not yet
  arrived, which the loading rule allows) for a wearer of the first coat.

## Rules that change with 2.8 (in `engine/rules.js`; joined into the game on 1 Jan 2027)

The two rules lines of 31 Dec joined (queue job N1, branch `work/critter-escape-rules-next`), checked by a chat that built
none of it (N1b: "can be the base of 2.8 as it stands"). `node tests/rules_fair.mjs`: 788 checks. On the ten levels of
2.7 nothing plays differently but the words of a refused Tunnel: every solution brings ten home at the same time as before.
The sentences of 2.7 stay as they are: ice or stone under a stair stays ice or stone (R1), the stair or thin floor as a
floor (R3), the stair's foot (R2), the longer stay at the door (E1).

- R3 (2.8). On a stair a Tunnel is for the wall the stair leads to. Wherever on the stair it is given, or on the way to it, the
  lemming walks on as any walker would to the place where the wall stands in its way, and starts there, at that height; the stair stays
  whole. Given within 8 units of that wall it starts at once.
  A stair that ends against a wall mostly stops a little short of it, because the builder had no room for another piece. A crack no
  wider than a stair piece is long (14 units) is not a drop to a tunneller: from the end of the stair it lays one more twig across it
  and goes into the wall, and those behind can follow. (`1872a0a`)
- R3, R1 (2.8). When a Tunnel given on a stair is refused, and so kept, it says why: ice or stone at the wall, "Ice and stone cannot be
  dug."; a wall with the level's side close behind it (24 units or less), "That is the edge of the level."; no wall within a
  tunnel's reach of the stair's end (24 units), or none with a floor to go on to at that height, "No wall ahead to tunnel."
  "There is nothing there to dig." is never the line of a Tunnel refused on a stair. (`1872a0a`, `49011fe`, `2d0bb6d`)
- R1, R2, R3, R4 (2.8). A job that ends having taken nothing is given back. A Dig, Tunnel or Slant whose ground another lemming
  had first: "It never reached the spot, so the dig is given back." (a Tunnel: "the wall"); where ice, stone or the edge stopped it
  before it had cut anything, that line instead, and it is given back too. A Build that cannot lay even its first piece after all:
  "It never reached the spot, so the build is given back." (`23e7994`)
- To add to R2 (2.7), true of the delivered build too: "Where there is no room to stand on the piece at the edge, the Build is refused
  and kept." (`8fba87d`)
- For tests: the random-play check counts a cell as diggable only if it is not ice or stone, under a stair or not (`066c9ec`).

What 2.8 does to the list "Open after 2.7" above:

| line | now |
|---|---|
| Two workers on one ground (a job spent with nothing cut; a Tunnel on a thin floor another digs; a Build whose ground a neighbour cuts) | CLOSED by `23e7994`: 22,000 random games on the joined rules, 0 failed; the checker's own game of a Build spent with nothing laid (`level1` 21100059) passes too |
| A Dig on a stair near ice is taken, walks a few units aside and is handed back | STAYS OPEN, unchanged: Level 9, 28 of 28 taken are handed back, Level 10, 60 of 60, Level 7, 14 of 104 (`gb.mjs`). Nothing is spent. The cure the checker offered: `clearSpot()` offers a spot only where `bite()` says 'cut' |
| A Tunnel refused on a stair sometimes says "There is nothing there to dig." | CLOSED by `2d0bb6d` |
| The Tunnel at the wall a stair leads to: a sliver, or refused within reach | CLOSED by `1872a0a` and `49011fe`: 201 of 201 tries are full tunnels; no sliver on First Snow, Level 9 or Level 10 |
| Two tunnels side by side can leave a wall one cell thick, where ice lies at the far foot | STAYS OPEN: nobody worked on it |
| A Dig at a wall's foot where a sliver of snow lies on ice is taken and spent (two corners of Level 10) | STAYS OPEN: nobody worked on it |
| The page: ice-blue chips on First Snow; the door's light on Level 7 | STAYS OPEN: the page is not part of this job |

Added to the open list by that job (old faults it met on the way; none touched; new levels keep clear of them, see
"Step L" in `burrow/PLAN-LEVELS-11-20-briefs.md`):
- Where an icy floor rises by one row just ahead, a Tunnel is refused with "Ice and stone cannot be dug." though the wall ahead is snow;
  on Level 10's second floor about one tap in six. A cure is offered: `burrow/rules8b/offered/ice-floor.patch` on
  `work/critter-escape-rules-8b`. It applies cleanly to the joined files (checked with `git apply --check` only, not run).
- A Slant at the end of a stair can cut stair pieces for nothing. Random game `level1` 13100110 shows it, on the joined rules as on those of today. (The made-up case `c317.mjs` is handed back now.)
- A Dig near the end of a stair can take stair pieces for more than a second before it reaches ground: random game `level1` 21100581, the
  same on every version of 31 Dec. Not traced.
- A wall with a thin skin of snow before ice is taken, and the Tunnel spent on the skin.
- A Dig on a stair's end that touches ground can cut it, the new twig too.
- A lemming in a pocket at the picture's edge may read "No wall ahead to tunnel." where the edge's line is meant; seen only on levels
  given jobs they do not have.

## Twenty levels (2.8; the page)

Decided by the coordinator on 1 Jan 2027, after James's words of that morning: levels 11 to 20 on the six jobs the game
has, and the job bar of mock-up 56, picture B ("Only this level's jobs"). Climb and Thump are not in 2.8.

- T1. The job bar holds only the jobs the level gives: one button for each job whose number in the level's `jobs` is
  above zero when the level starts, in the fixed order Guard, Dig, Tunnel, Slant, Glide, Build. There is no greyed
  button for a job the level never had, so 2.8 has no Climb button anywhere. A job that is used up keeps its button and
  its place, greyed, with 0, and J4 holds. The buttons are equal in width and share the tray's width with today's
  gaps; none is wider than 96 px, and a bar that does not fill the width is centred. Height, name and number are as
  today. The picture is 50 px (it was 42) with five buttons or fewer and 46 px with six, as in the mock-up. Restarting a level or
  changing level builds the bar again. Every rule of "Jobs" and "Guards" stands as it is (a bar has no button with none
  left until a job is used up, so J4 is met only then).
- T2. The levels are listed once, in one file that the page, the pack tool and the tests read: the ten of 2.7 and then
  `break-the-fall`, `blue-ice`, `step-by-step`, `the-scout`, `waiting-pit`, `over-the-ice`, `under-the-pond`,
  `both-sides`, `long-winter`, `last-light`. The file is `engine/levels.js`. The arrows beside the title step through all of them; an end card's next
  button goes to the next in the list, and the last level's end card has none, as Level 10's has none today. A pack may
  hold only some of the listed levels (the pack tool is given their names): the page then steps through those it holds, in the
  list's order, and the last of those is the last. The page served from the source shows the listed levels that have a
  folder. Coats (C1): levels 11 to 20 have ten rows of their own, and a level's row goes by its place in the list.
- T3. Nothing on the page or in the tests counts on there being ten levels, or seven buttons. The pack tool stops with
  a plain message, naming every such level, when a level it is to pack (with no names given: every listed level) has no
  folder, no `level.json`, `mask.bin` or `demo.js`, no `start.jpg`, or a `start.jpg` that is still the flat stand-in (the
  same bytes as `start_flat.jpg`). `--allow-flat` lets the last two through, packing the flat picture. Where the page's
  own text names the number of levels (the search line in its head), the pack tool writes that number from what it packed,
  in words up to Twenty.
- T4. The page remembers the level last opened (the one whose start card was last put up), in the browser's storage
  (`critter-level`) where that is allowed (as the sound setting is kept), and a new visit opens on it; where storage is
  not allowed, where nothing is kept, or where the page no longer holds the level kept, on the first level. A `level=` in
  the address comes first, if the page holds that level. Nothing else is stored: no scores and no names.
