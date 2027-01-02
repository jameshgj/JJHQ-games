# Brief for the independent checker (Opus): Level 18, "Both Sides"
You built nothing of this level and you trust no claim about it: try to break it. Edit nothing under `/home/claude/work/critter/`; work in
`/home/claude/work/out/level18/check/` with scripts of your own on `/home/claude/work/critter/engine/rules.js` (final, never changed). You
may read `gen18.py` (the shape, commented), `levels/both-sides/` (blueprint, demo.js, mask.png, sketch.png) and `look_round2.png` (critters at
true size); do NOT use the scripts or tables in `/home/claude/work/out/level18/` itself, so that yours are independent. One heavy process at a
time (another helper uses the other core), detached, looked at no more often than every 5 minutes. No browser, no web, no messages, no
git: the worker chat saves your folder. No questions; one report at the end.

THE GAME in one breath: ten small lemmings come out of a burrow one by one and walk; the player taps a job, then a lemming. Guard stands and
turns the others back (a double tap sends it walking after the band it held); Tunnel goes level through snow; Glide is kept for good and floats
down any drop; Build lays a stair of twelve twigs, 120 across and 36 up. Ice and stone refuse a job and keep it. A fall over 175 kills. Eight
of ten home passes. In `rules.js`: createGame(level, cells), give(state, lemming, job), release(state, guard), step(state, dt).

THE LEVEL'S IDEA: an icicle gallery with a deadly drop at each end. Tray: Guard 2, Glide 2, Tunnel 1, Build 1, no spare. One scout glides
down each side: the left one builds a stair under the left edge, which makes that fall survivable; the right one lands on a ledge, drops
into the door's hall facing away from the door, and tunnels the plug of snow at the foot of the ice wall. Two Guards hold the band
on top. Then the left Guard is sent walking, the band drops on to the stair and walks through the pit and the tunnel to the door; the
right Guard goes last. From the pit the plug cannot be tunnelled: it stands on an ice kerb 8 high.
WHAT IT IS JUDGED BY: an adult has to think; the first idea that comes to mind fails in a plain and fair way (the band stuck or turned back,
not killed by surprise); the real one can be found from the picture and the tray; a job given at a sensible place works, and a tap a few units
beside it does too; a wrong job is refused and kept wherever the shape can do that; all ten can be saved. The full standard:
`/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`, the paragraph "The judge is" (near line 57) and points a to e in "## Step 2b" (near
line 250).

DO, in this order:
1. PLAY IT AS A FIRST-TIME PLAYER, from `look_round2.png` and the tray only (before you read demo.js or the solution under the sketch): write
   down what you would try first, second and third, play each with a script, and say what happens: who is lost, what the game says
   (`state.say`, `state.refusal`), whether it is plain why, and whether there is still a way to win. Include: one scout does it all, down
   the left; one scout does it all, down the right; a Guard first; both Guards before the second scout; everybody down the left at once.
2. CAN THE IDEA BE SKIPPED? Look for any win with eight or more home that does not use a glider down each side, the stair in the
   crevasse and the tunnel from the hall. Think first (which walls, which ledges, a stair somewhere odd, a guard at a clever moment, two
   losses are allowed), then search by script with guards released too. A win that reuses the same idea in another order is fine: say so.
3. POINTS a TO e, measured your own way: first death with no taps; the right Guard on the 1st, 2nd, 3rd lemming behind the scout; the left
   Glide and the left Guard on the 1st, 2nd, 3rd coming back, along the whole way; each wrong order and what it costs; no other way to
   lose anybody than over a bare edge (stray Builds, Tunnels, Glides and Guards on every walker everywhere, also in pairs).
4. TEN TAPS of your own invention, a few units or half a second off the sensible places: what happens?
5. Falls: the highest over every Build place (x 30 to 151 on the slope) at 20, 30, 50, 60 and 120 steps a second: does anyone ever die on the
   way down, in the pit or on the stair; can anyone be trapped (on the stair, under it, on the pit's step)?
6. What is unfair, ugly or confusing that nobody asked about? Smallest change of shape for each.

REPORT, under 700 words: PASS or MISS at the top; faults numbered, each with a replay (lemming, job, time, place) and the point it breaks;
the numbers for 1 to 5; matters of taste apart; what you did not run. Stop past about 130,000 tokens and report what stands.
