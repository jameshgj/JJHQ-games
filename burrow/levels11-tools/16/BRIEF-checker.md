# Level 16, "Over the Ice": the independent check

You built nothing of this level. Try to break it. Write your own scripts (folder `check/` here), on `/home/claude/work/critter/engine/rules.js` and the built level in
`/home/claude/work/critter/levels/over-the-ice/` (`level.json`, `mask.bin`: one byte a cell, 480 x 1040, bit 0 solid, 1 hard, 2 water, 3 earth). You may read the
builder's scripts here afterwards, but no claim is checked by running them. Change nothing of the level, the rules, the tests or the tools: describe what you find,
with a replay (who gets which job, where, when). One other heavy run is going on: use one core. Near 110,000 tokens stop and report.

THE ORDER MATTERS.
1. FIRST, before you read anything else here (not `demo.js`, not `sketch.png`, not `BRIEF-builder.md`, not the handoff note): look ONLY at
   `/home/claude/work/critter/levels/over-the-ice/start_flat.jpg` (pale blue-green is ice, white is snow, both as a player sees them; the band of ten comes out of a burrow at x 288,
   y 400, walking right; the red door stands at x 372, y 520; 1075 pixels wide for 480 units) and the tray: Guard 1, Tunnel 2, Build 2; eight of ten must get home. You are an adult who has
   played fifteen levels: Guard stands and turns the others back (a double tap sends it on), Tunnel digs level through snow or soil, never ice or stone, Build lays a stair of
   twelve steps, 120 long and 36 up. Write down, before you run anything: what would you try first, second, third? Where do you think the way home goes? What looks like a trap? Then play
   exactly that in a script, and go on honestly from what happens (what the game says, where the band stands), until you win or are stuck. How many tries did you need? What was
   plain, what was confusing, what felt unfair? Would a ten-year-old win by tapping about? Does an adult have to think?
2. Then read `BRIEF-builder.md` (the level in words and why its numbers matter) and check with your own scripts:
   a. The idea cannot be skipped: is there any way out of the room (x 218..356) but a Tunnel begun at y 377 or higher, which only a stair reaches? Argue it from the cells and the rules, and
      attack it by search (many random and aimed games, any order of jobs). Any win with eight home by another way is a hole.
   b. Nobody can be lost: with any jobs in any order, no death ever, no fall near 175. Say how many games you ran and the longest fall.
   c. The right moves have wide windows: the first Build in the far half of the room; the Tunnel anywhere on the finished stair or on the way to it; the Guard on the first one on the
      ridge. In units and in seconds. What happens a few units outside each window? Is it plain to the player why?
   d. Every single wrong tap has an answer that still brings eight or more (say how many of ten): a Build the wrong way, too near, or anywhere else; the Guard wasted in the room, on the stair, on the
      shelf; the Guard too late; a stray Build on the shelf or the ridge; a second Tunnel given while the first one digs, and side by side with it. The brief names the answers; prove them, or find the tap that has none.
   e. Ten or more taps of your own invention, a few units off the sensible places or at awkward moments (two jobs in one second; on the builder itself; on one that has just turned; at the
      curtain; at the edge of the shaft; on the landing spot under the shelf; while the stair is half built).
   f. Can one lemming get stuck for good where nobody would see why, or the band loop for ever with jobs left that do nothing?
3. Report in `check/REPORT.md` (and as your last message, under 500 words): your first-time play as it went; a to f each with PASS, PASS with advice, or MISS, with numbers; each fault with its
   replay and the smallest change you would make; your verdict: is this level ready for a family that wants "difficult, and fair"?
