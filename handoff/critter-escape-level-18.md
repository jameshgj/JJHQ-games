# Critter Escape: Level 18, "Both Sides" (`both-sides`), queue job L18
READY (ten home in 72 s; no win without a glider down each side, the stair and the tunnel; the independent check said MISS to round 2 and PASS to the final ground)

**The tray is not quite the table's: Guard 3 (spare 1), Glide 2, Tunnel 1, Build 1.** The table gives Guard 2. Why: with two Guards the
independent check said MISS. A left Guard tapped too early, or one that landed on a scout where two lemmings overlap, ended the level. With one
spare every such slip has a way back (592 of 592 tries by script, and the checker's own). The idea still needs every other job. To have it
harder, set `"guard"` to 2 in `gen18.py`, `blueprint.json` and `level.json`: the ground stays as it is.

## FOR THE CHATS OF LEVELS 19 AND 20: what was measured here and can be taken over
- A slope of 0.64 up per unit, away from the drop, refuses every Build on the way up and takes it on the way down (Level 14 found it; true here too).
- An ice rim 16 high at the slope's foot, between the scout and the way on, keeps him pacing until he is given the Build: no clock. Every stair the
  slope allows passes over the rim. He can be given it on any pass.
- Icicles under a roof of 44, tips 20 above the floor, at most 12 apart and 11 past each edge: every Build there is refused, and the
  lemmings (drawn 34 high) still fit under the roof. Without them a stray stair on a shelf carries walkers over a guard and off the edge.
- From the lower side a snow plug on an ice kerb 8 high refuses the Tunnel; from the side whose floor is level with the plug it is cut, and
  the band steps up the 8.
- Lemmings walk at different paces. Of 0.9, 1.0, 1.2, 1.35 and 1.5 for `spawn.every`, only 1.5 keeps the order on the way back wherever the first guard
  stands on this shelf (`pace.mjs`): "the first one coming back" stays the first.

## Done
Everything is in `burrow/game/levels/both-sides/` (the level) and `burrow/levels11-tools/18/` (scripts, tables, briefs; `gen18.py` writes
the blueprint and its comments name every part of the shape). `start.jpg` is the flat picture: the real one is job X18.

**The idea as built, in three sentences for AFTER winning.** Nobody could be on both sides of the ice wall, so two had to go, one down each drop.
The one on the left built the stair the others landed on, and the one on the right opened the snow from the door's side, where no ice was in
the way. Two guards held the band until both were ready, and went home last.

**The shape.** An icicle gallery (y 330, x 157 to 422) with the burrow in it and a deadly drop at each end: left 180, right 208. Left, below: an ice
slope, its rim, a pit with one step; nobody climbs back out of the pit. Right, below: a shaft 38 wide, too narrow for a stair to help, a ledge, and the
door's hall with the door tucked under the ledge. Between pit and hall an ice wall with a plug of snow at its foot.

**The solution** (`demo.js`; ten home, 71.7 s in play, 75.4 s in film mode): Glide to the first one (1.0 s); Guard to the second at x 300 (4.5 s);
Glide to the first one coming back (8.3 s); Guard to the next at x 214 (10.4 s); Tunnel to the right scout in the hall (19.4 s); Build to the left
scout as he comes back down the slope (21.8 s); send the left guard walking when the stair stands (31.5 s); send the right guard
last (40.2 s). It uses two of the three Guards. Another order wins too: a Guard first of all, the left side next, and the last one up goes down the
right with the second Glide as that first guard is sent walking.

How it came to this, in three rounds: round 1 (`round1/`) had one fault, a Build on the shelf that carried up to nine over a guard, and one likely wasted
tap, a Build before the left scout had turned. Round 2 cured both by shape (icicles, slope). The independent check then said MISS: no clock for the Build, and a
spare Guard, are round 3.

## Not done
- The path-traced picture (job X18).

## Checked (what, how, by whom, the numbers)
S = the Sonnet helper that measured rounds 1 and 2 (its tables: `round1/`, `round2/`); its scripts were run again by the worker chat on the final ground.
W = the worker chat's own scripts. C = the independent checker (Opus; built nothing; its own scripts, `check/`). Every number is from the final ground unless a line says otherwise.

**The sweep** (`sweep.mjs --all --spare`; W; `sweep.txt`):

| tap | all | pass | refused | stuck | lost | not reached |
|---|---|---|---|---|---|---|
| first Glide | 13 | 0 | 68 | 70 | 0 | 0 |
| right Guard | 2 | 0 | 0 | 38 | 5 | 0 |
| second Glide | 35 | 7 | 48 | 0 | 0 | 0 |
| left Guard | 0 | 0 | 1 | 18 | 95 | 0 |
| Tunnel | 35 | 0 | 247 | 0 | 0 | 0 |
| Build | 28 | 0 | 133 | 73 | 0 | 41 |

The sweep gives a job to the FIRST walker that reaches a place, and here that is a scout nearly everywhere. So it says little about the two Guards;
point c below measures them on the right lemming. Every row still stuck or lost, and why:
- First Glide, 70 stuck, nobody lost: 12 where the solution's own tap still wins; 58 given to somebody who does not go down the right side: no right scout,
  and the level is begun again.
- Right Guard, 38 stuck, nobody lost: on the first scout himself. Way back: another Guard behind him, then send him walking (60 of 60). 5 lost: on him
  when he is already down on the ledge, with the right edge left open. Plain, and the spare Guard at the edge answers it.
- Left Guard, 18 stuck, nobody lost: on the left scout himself. The same way back (100 of 100; C 176 of 176). 95 lost: the Guard spent
  somewhere other than the left edge (on a scout below, on walkers going right, or right of the burrow) while that edge is open and in full view.
  The sweep taps nothing more and stops at three lost. A player has the spare Guard for it (point d).
- Build, 73 stuck, nobody lost: the only Build given to somebody on the right side (hall 51, ledge 15, pit's floor 7). No way back. That is the first idea
  of the level, one scout does it all, failing in the plain way the table asks for. In the crevasse and on the shelf no Build can be wasted.

**a.** Both drops are open from edge to floor, in full view: 180 and 208. Every wall a lemming can walk up to is ice where a tunnel would begin, but the plug from
the hall's side. From the pit the plug's ice kerb refuses it (111 taps of 111).
**b.** No taps: first death 9.5 s after the first one is out. A Glide still saves him in mid-air, until the same 9.5 s.
**c.** At every 4 units (S's script; C the same counts with its own, on the shelf of round 2, which is the same):
- right Guard on the 1st, 2nd, 3rd behind the scout, x 244 to 421: 10, 9, 8 home everywhere;
- second Glide on the 1st, 2nd, 3rd one coming back, the whole way: 10, 9, 8;
- left Guard on the next one: 10 home from x 238 to the edge (3.5 s) with the right guard near the burrow, from x 290 (5.7 s) with it
  near the right edge. Earlier than that up to six walk off the left edge, unless the third Guard stands there.
**d.** Wrong orders (S's script). Both Guards up before the left scout has gone: held, nobody lost, a way back (below). The left guard sent walking before the stair stands: up to eight lost;
ten home from 26.6 s on, when the stair is under the edge though not finished (31.5 s). The right guard sent walking too soon: up to nine lost; ten home from 34.75 s on. After such a release there
is no way back, and it is plain: the player opens the drop himself, with the edge in view.
**e.** One moved Build, Tunnel or Glide on every walker at every third frame of the solution's game, the rest carried on (S's script): 306 games. No Build and no Tunnel loses anybody. 151 games with a moved Glide do, every
one over a bare edge, because the seed went to somebody else. C: 653 stray Guards on the shelf, 642 still pass with sensible play; three of the other eleven, replayed by hand, brought ten home; eight were not looked at.
**Ways back after a slip** (`back.mjs`, W; places and moments varied):

| slip | what a player does | tries that pass |
|---|---|---|
| left Guard too early, in the middle of the band | the third Guard on the first one that then comes to the left edge | 144 of 144 (143 with ten) |
| left Guard lands on the left scout | another Guard behind him, send him walking: he turns at it and goes over his edge | 100 of 100, all ten (C: 176 of 176) |
| right Guard lands on the right scout | the same on that side | 60 of 60, all ten (C, with sloppier timing: 75 of 90; the rest had let the band go over the edge first) |
| both Guards up before the left scout has gone | send the left one as the next comes, Glide to that one, third Guard to the one after | 72 of 72 (67 with ten) |
| both Guards first of all | the same, then the last one up goes down the right | 216 of 216 (192 with ten; C: all of 300 sloppy tries 8 or more) |

**The Build.** On the slope, going down, every half unit from x 30 to 145 brings ten home, at 20, 30, 50 and 60 frames a second and on the first, second and
fourth pass; from there to the foot, and everywhere going up, it is refused and kept. 753 Builds played out: nobody lost, longest fall survived 168.5 (the limit
is 175). C: 2,168 games at 20 to 120, nobody dead or trapped. Given nothing for 150 s, the scout still paces.
**Skipping the idea.** `solve.mjs` (8,000 games) finds no win at all; it never sends a guard walking, so that proves little here. Own search with releases
(`skip.mjs`, S's script): 40,000 games with the full tray, 1,170 wins, every one with both Glides down the two sides, the stair in the crevasse and the plug cut from the hall.
With less in the tray, 25,000 games each, there is no win: one Glide (most home 1), no Tunnel (2), no Build (2), one Guard (1).
C's own search: 8,000 games, 4,827 wins, none skips a part.
**Fuzz.** 1,000 games each on seeds 13, 59, 17 and 71: 0 failed.
**The independent check** (C, two rounds). Round 1, on the ground of round 2: MISS. Its three faults: a left Guard too early
kills up to six; the left scout and the next one overlap near the left edge, and a Guard on the wrong one ends the level; the Build and the Tunnel had one chance each. Round 2, on the final ground: **PASS**: the early left Guard and the Guard on a scout
"answered", the wasted Build "cured", the Tunnel's one pass "open, and I accept it", nothing new broken.
**First-time play** (C, from the picture and the tray). Most likely first: a Guard at each edge. All ten are held, nobody is lost, and nothing happens: the player sees that somebody must
go down first. Ten can still get home from there. Next: one scout does it all. Down the left, he builds the stair, the whole band comes down, and all ten stand before the plug:
"Ice and stone cannot be dug." Down the right, he opens the plug and his stair is no use there. Nobody dies in either; the level is begun again.
**In the page** (W, by eye): the level stood in for Level 1 in a scratch copy of the game; its demo brought ten home at phone size (`page_look.jpg`).

## Not checked
- No real finger and no iPhone. The overlap of two lemmings was judged from their places, not by tapping.
- The page's own tests (scenarios, messy_taps, phone_qa, check_packed) on this level: the lead puts it in the list first.
- Three or more wrong taps in one game, beyond what random play and C's strays did.

## For the lead
To merge: `burrow/game/levels/both-sides/` and `burrow/levels11-tools/18/`. Nothing else is changed.
1. By eye: `look_final.png` (critters at true size laid on the flat picture), `page_look.jpg` (the real page), `sketch.png`.
2. For X18. What play hangs on, drawn exactly: the shelf's edge y 330 and the crevasse's foot y 510; the rim x 158 to 166, 16 high; the pit's step y 556 and floor y 618;
   the hall's floor y 610. The kerb under the plug is only 8 high and is the clue of the level: keep it plainly ice, and the plug plainly snow. The icicles are 2 to 8 units wide; if the tool shortens them
   a little, nothing in play changes. The caves are closed above, so no `--pit`; two deadly drops, so `--deep`; the door stands at x 438, close to the side, as on Level 7.
3. The Tunnel has one pass: the right scout walks by the plug once, 7.8 s after he lands in the hall, and then goes home. I found no shape that turns him back and still lets the band through: both walk the same way
   on the same floor. C accepts it, and found that the spare Guard can hold him in the hall before the plug for as long as one likes (6 of 6, ten home).
4. From C, not faults: with three guards standing send the left one first, then the middle, then the right; and once the Tunnel is missed the line reads "1 home. 7 to go." until the stuck card comes.
5. Old and not mine: at the eighth one home the rules' own line is the level's "All ten are home.", on every level with a pass mark of 8.
6. How this chat worked where the papers were silent: no pull request (the lead fetches the branch; one on this public repository would send James a notice); the add_repo tool does not exist in a scheduled run and was not needed.
   This job passed the brief's 300,000 tokens: the first check said MISS, and the mended ground had to be proved again.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.
