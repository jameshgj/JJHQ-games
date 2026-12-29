# Check of site-gameplay.md, sections A9, B9 and the checklist numbers

"LF" = `/home/claude/jjhq-games/lemmings/index.html`. "CR" = `/home/claude/jjhq-games/critter-rescue/index.html`.
Method: code reading, plus small Node runs of the real game logic in `/home/claude/work/out/sitecheck/` (`lf.js`, `cr.js`). No browser was used, so how things look on screen is inferred from the drawing code. Fixes are suggestions; nothing was changed.

## A9. Lemmingfall

### A1. Long falls can be survived by accident: CONFIRMED
- LF 272, 279 (only places `airX` is set), 273 (the reset).
- A creature remembers where it last walked off a ledge; if it later lands more than 35 px sideways from there, the fall counts as zero. Falls are vertical, so the rule can only ever fire on an out-of-date value.
- Reproduced: a 500 px fall after digging was survived with an old `airX`, and was fatal without one. A creature that has never walked off a ledge is not affected.
- Player notices: identical drops kill some creatures and not others.
- Smallest fix: delete the `airX` clause on line 273. Some current solutions may rely on it, so replay the 12 levels afterwards.

### A2. Falls pass through thin bridges: CONFIRMED
- LF 272-273 (move, then test one point), 269 (bricks are one 2 px cell thick in most places).
- A fast faller moves about 4.5 px per frame, so it can jump over a 2 px floor.
- Reproduced at 60 fps: 114 of 200 drops passed through, both on a flat 2 px floor and on a builder-made bridge. The write-up's 24 of 30 is a higher share than this; the figure depends on drop height. A 4 px floor still let 24 of 200 through.
- Player notices: a creature drops straight through stairs they built. It is likelier at lower frame rates.
- Smallest fix: when falling, test every 2 px between the old and new height and land on the first solid one (CR already does this at CR 1274-1276).

### A3. Tap bias depends on screen position: CONFIRMED
- LF 197-198; the bias applies to Dig, Bash, Mine, Build and Block, beyond 14 px.
- The bias uses the creature's position across the whole screen, not its place in the crowd.
- Reproduced: a left-walker at x=300 tapped 20 px away was refused; on the right side, a right-walker 48 px away beat one 2 px from the tap.
- Player notices: on the right half, a near tap on a left-walker says "Tap a walking lemming", and the job can go to a different creature than the one tapped.
- Smallest fix: measure the lead from the tap, not from the screen edge (`(a.x - px)` in place of `a.x`), so the bias stays small.

### A4. Bash on flat ground runs on and can walk on air: CONFIRMED
- LF 251 (bash skips the footing check), 261-268.
- The "is there still earth ahead?" test looks up to 36 px below the feet, so the floor itself counts as something to bash.
- Reproduced: on flat ground it bashed from x=40 to x=412 (12.4 s), stopping only at the screen edge; over a ledge with ground 30 px lower it carried on in mid-air.
- Player notices: the basher never stops after its wall, and floats across gaps.
- Smallest fix: stop when the samples at body height (the -8 offset, plus one higher) are empty, and start a fall when there is nothing under the feet.

### A5. Climber under an overhang loops forever: CONFIRMED
- LF 247-248 (bonk, then fall), 280-282 (walk into the wall, climb again).
- After hitting the overhang it keeps the same direction and the climb ability.
- Reproduced: 62 climb attempts in 60 s.
- Player notices: one creature bobbing up and down the same wall until the clock or a bomb.
- Smallest fix: on the bonk, reverse direction (CR 1397 does this).

### A6. `shrug` does not check for ground: CONFIRMED (rarely visible)
- LF 246 returns before any footing check.
- Reproduced with no ground at all: the creature stayed put for the 0.6 s.
- Player notices: normally nothing, because it stands on its own last brick. It shows only if that ground is bombed or dug away during the pause.
- Smallest fix: apply the same no-footing test that blockers use on line 245.

### A7. Early finish can cut off creatures: CONFIRMED
- LF 288 (rules 4 and 5 share this line).
- Rule 4 (quota met, all living creatures blocking) does not wait for the hatch to finish. Rule 5 (quota met, one left) ends while that one is still walking.
- Player notices: the level ends with the last creature near the door, or with creatures still to come, and the "You saved X of N" figure is lower than it could be. The win itself is not affected.
- Smallest fix: remove the `aliveN<=1` clause and add `spawned>=l.n` to the blocker clause. In Fun and Tricky, blockers can still be tapped free, so consider waiting for that too.

### A8. "Coming soon" while 12 levels play: CONFIRMED
- LF 49 (badge on the title screen), 15 (its style, visible), 1 (share title "Lemmingfall — Coming soon"). The site home page tile also says coming soon: `/home/claude/jjhq-games/index.html` 1892.
- This may be deliberate while the levels await approval (comment at LF 63-66), so it is a decision more than a bug.
- Player notices: a "Coming soon" badge above a working Play button.
- Smallest fix: remove the badge and change the share title when the owner calls it released.

### A9. HUD counts "of 36" with 24 empty: CONFIRMED
- LF 138 (uses `L.length`), 94-103 (24 locked stubs, `PLAYABLE=12`).
- Player notices: "Fun 3 of 36" although only 12 can be played.
- Smallest fix: use `PLAYABLE` on line 138.

### A10. Unused Taxing/Mayhem blocker rules; no win or loss sound: CONFIRMED
- LF 207, 231 (rules); 68-92 (the 12 built levels are Fun or Tricky; the other tiers exist only on locked stubs); 292-295 (`finish` plays no sound).
- The unused rules are unfinished content, not a fault. The missing sound is noticeable: the result card appears with no jingle.
- Smallest fix: play a short win or loss tone inside `finish`.

## B9. Critter Rescue

### B1. Three stars is impossible on levels 11-30: CONFIRMED
- CR 1558 (formula), 860-989 (levels 11-30, each quota = total - 1).
- With quota one below total, two stars needs everyone and three needs one more than everyone.
- Computed for all 35 levels: a perfect run gives 3 stars on 1-10 and only 2 on 11-30. On 31-35 three stars depends on time, so it is possible by this formula.
- Player notices: saving every critter shows two stars, and the star total can never be completed.
- Smallest fix: cap the threshold at the total, `three = Math.min(total, ...)`, so a perfect save gives 3. Stored stars improve only when the level is replayed.

### B2. Level 33 candy gate has no button, and its record differs from its solid shape: CONFIRMED (the difference has no visible effect)
- CR 1015-1018. Solid cells cover y 606-666; the gate record covers y 562-670.
- The missing button looks deliberate: the lesson text says to build over the gate. The gate record is read only through buttons (CR 1472, 2224), so with no button the mismatch is never used.
- Player notices: only a gate that never opens.
- Smallest fix: none needed for play; delete the unused record for tidiness.

### B3. Lesson card shows base time, tablets get 30 percent more: CONFIRMED
- CR 2678 (card reads the base level), 2706 (timer times 1.3, release gap times 1.15).
- Applies to any window 700 px or wider (desktops too), not to EXTREME levels, and only where there is a time limit.
- Player notices: the card says 1:20 and the clock starts at 1:44.
- Smallest fix: apply the same factor in `showStep`.

### B4. Blocker hangs in the air and ignores water and brambles: CONFIRMED
- CR 1440 (blocker does nothing each frame), 1485 and 1497 (hazards and water checked for walkers and fallers only).
- Reproduced: a blocker with no floor, inside water and brambles, stayed where it was.
- Player notices: dig under a blocker and it floats.
- Smallest fix: in the blocker case, start a fall when there is no ground below; the existing checks then cover the rest.

### B5. Blockers release themselves at the end: CONFIRMED (deliberate design)
- CR 1534-1537; the comment at 1530-1533 records it as a requested change.
- Once all have spawned and only blockers remain, they set off home. They still have to get there alive, so "never has to be sacrificed" is a little strong.
- Player notices: "Everyone's home — my turn!".
- Fix: none; this is a design choice to keep or drop.

### B6. Diggers check for steel but not gate: CONFIRMED, and worse than described
- CR 1306 (steel only), 1310-1311 (moves down even when nothing was removed), 1168 (gate cells are never removed).
- A digger that reaches a closed gate sinks through it without opening it.
- Reproduced on level 32 (Gate Keeper), where a dirt ledge sits directly on gate 1: a digger started on the ledge at x=160 went down into the closed gate and out below, with the button never pressed. Tapping Digger while already standing on a gate is refused (CR 1136).
- Player notices: the critter slides down inside the candy stripes; it may let a level be beaten a way the designer did not intend.
- Smallest fix: on line 1306 stop for `GATE` as well as `STEEL`, then replay level 32's intended solution.

### B7. Basher and Miner ignore hazards, pools and the exit: CONFIRMED
- CR 1485, 1497, 1503.
- Those checks skip both states. Diggers also skip all three; builders skip water and brambles.
- Player notices: a basher or miner passes through brambles, water or the front of home unharmed and unsaved, and is affected only once it walks again.
- Smallest fix: include `basher` and `miner` in the three state tests.

### B8. Dead pinch, drag and hover variables; stacked CSS: WRONG in part
- CR 2921-2961, 3119-3132; `.skill-bar` rules from CR 307 to 5030.
- Pinch, zoom and pan are indeed dead (`pinchDist` is never read; zoom stays 1). Drag and hover are not: `dragInfo` decides whether a touch counts as a tap (CR 2956), and `hoverCritter` draws the ring and name tag (CR 3119-3132).
- The CSS half is right: the job rail is restyled many times. Which rule wins depends on specificity and screen size as well as order, and a drag script (CR 5032) can move it again.
- Player notices: nothing.
- Smallest fix: remove only the pinch, zoom and pan code; keep `dragInfo` and `hoverCritter`.

### B9. Levels 1-7 jobs are very generous: CONFIRMED (numbers), "very" is a judgement
- CR 812-840: level 6 has 10 climbers and level 7 has 20 brollies, each for 8 critters; level 1 has no jobs.
- Level 7 needs two brollies per critter, so 20 is 4 spare for saving all 8.
- Player notices: spare jobs left over. It reads as deliberate easing.
- Fix: none needed.

## Checklist numbers

| Number | Verdict | Where |
|---|---|---|
| LF walk speed 42 px/s | CONFIRMED | LF 275-276 |
| LF fatal fall: more than 170 | CONFIRMED (subject to A1) | LF 273 |
| LF builder 14 bricks | CONFIRMED | LF 183 |
| LF release interval `1.65 - rate/62`, minimum 0.2 | CONFIRMED (first creature after 0.7 s) | LF 237, 979 |
| CR walk speed 44 | CONFIRMED (belts add to it) | CR 758, 1225 |
| CR safe fall 215 | CONFIRMED (fatal above 215) | CR 758, 1284 |
| CR stars: 2 at `ceil((quota+total)/2)`, 3 at `max(two+1, total-1)`; EXTREME 3 at or under par, else 2 | CONFIRMED (stated at line 427 of the write-up, not in the checklist) | CR 1555-1562 |
| CR number of levels: 35 | CONFIRMED | CR 808-1038 |
