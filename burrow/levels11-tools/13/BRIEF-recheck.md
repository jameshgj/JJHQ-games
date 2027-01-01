# Brief: the second independent check of Level 13, on the mended ground (Opus helper that built none of it)
Read the first three paragraphs of `/home/claude/studio/burrow/levels11-tools/13/BRIEF-check.md` for the game, the files and the manners (own scripts,
write only in your folder, no network, no git, no agents, a replay for every fault). Your folder is `/home/claude/work/out/L13/check2/`.
Another checker went over this level before; its report and scripts are in `/home/claude/studio/burrow/levels11-tools/13/round1/check/` (`REPORT.md`).
The shape was then mended. You judge the level AS IT IS NOW (`/home/claude/work/critter/levels/step-by-step/`).
1. FIRST, before any other file than the three paragraphs above: look at the level's `start.jpg` (not `sketch.png`) and at `text.start` in
   `level.json`. You are ten and have played ten levels (stairs over a gap are begun a little way back from it; a guard holds a band back from a
   hole). Write down where you would place the Guard, the first stair, and what you would do when it turns out too low. Then play those tries.
2. WHAT CHANGED, and does each change do its work without a new fault: a lump of snow under the roof over the far side of the shaft (is there any
   Build, by anybody, anywhere, that now keeps the band alive without the Guard? eight or more home without it?); a hollow before the rock whose
   brink at x 238 should be the natural place to begin; the mouth of the passage at x 248 (can a stair still lead over a Guard, given anywhere from his
   first step on?); the spur at the mouth gone. Copy what you can use of the first checker's scripts into your folder (they read the level through
   their `lib.mjs`; some take "on the floor" to mean y 520, which the hollow and its slope are not) and run them on the new ground:
   its replays R1 to R10, the bridges, 30,000 random games without the Guard, 10,000 with it, nobody caught for good, the map of both Builds.
3. THE HOLLOW: walkers on its slope under, on and off stairs; a Build each way begun on the slope and in the bottom; a fall off a stair into it.
   Anybody lost, caught, or carried somewhere wrong? Is there any way to reach the rock's foothold (47 above the level floor) with one stair?
4. FAIR NOW? A first stair begun anywhere from x 76 to 298 and a second near its top: which starts lead home, which cost the spare, which leave no
   way? Is the sensible place (the brink, a little before it, a little after it) safe on both sides?
Write `REPORT.md` (at most 60 lines: a verdict for each item, numbers, replays). Final message: under 200 words. Budget: about 70,000 tokens, no run
longer than about ten minutes: this is a check of changes, not the whole work again.
