# First look at Level 14 (written before playing anything, before sketch, demo, blueprint, notes)

**Not a clean first look, and the reader should know it.** I was told to read the brief with a limit of 34 lines; the dashed
line is on line 21, so I had already read lines 23 to 34 (the idea in one paragraph, and claims 1, 2a to 2d) when I opened the
picture. What follows is what the bare picture and the tray say to me, but I cannot un-know that paragraph. Try 3 and "what I
think the idea is" are therefore worth little as evidence that a child finds the idea. Tries 1 and 2 I would have made anyway.

## What I see in start_flat.jpg (numbers read off the picture, 2.24 picture dots to one step of the map)
- Burrow top left; a flat snow run to the right (y about 398) under a low roof with a band of ice; it ends at x about 285.
- Then a wide open shaft, open to the sky. Stone wall on the right (x about 378). Under the lip a stone ramp falls from the right
  (378, 520) to the left (295, 572), then steeper into a narrow crack (283, 600 to 623).
- Left of the crack a cave with a flat floor (x 151 to 282, y 560), a snow wall (x 115 to 151), then the door's own little cave.
- Tray: the Tunnel can only be for the snow wall. The Build is for the crack, or for the big shaft: I cannot tell which. The Glide
  is for the drop, but there is one and we are ten. Guards hold the band back.
- What the picture does NOT tell me: whether the drop kills (it looks deep, but so do others); whether the crack is a hole that
  kills or only a notch; how the other nine get down.

## What I would try
**Try 1, first impulse: "glide the first one, the drop looks deep".** Glide on lemming 1 on the run (x about 240). Nobody holds the rest,
because I have not thought of them. Number 2 goes over and I see what the drop does. Then, in a hurry, Guard on the next one still
on the run. Number 1 comes down the ramp to the crack: Build there, walking left (x about 297). At the snow wall: Tunnel (touching it, x
about 153). When he is through, tap the guard and see what the drop does to the others now.

**Try 2, "stop them first": Guard on lemming 1 just before the lip (x about 270).** Then Glide on number 2, so that he can go down. I expect
he cannot pass the guard. Then I would give the glider to nobody else (it is spent), tap the guard so that he goes, and look what happens.
   Try 2b, the same start but thinking before the glider is spent: Guard on 1 at x about 270, then Glide on the guard himself, second Guard
   on the one nearest behind him, tap the first one: he goes down as the scout. Then Build and Tunnel as in try 1, tap the second guard.

**Try 3, with a plan:** Glide on number 1 on the run, Guard on number 2 close to the lip (x about 265), number 1 goes alone: ramp, turn,
Build at the crack, Tunnel at the snow, home; then tap the guard and all come after.

One more a child does sooner or later: **Try 4, "a bridge over the shaft": Build at the lip (number 1, x about 283), walking right.**

## What I think the idea is
One goes ahead and makes the road, a guard keeps the rest safe until it is ready. What I would NOT have said from the picture alone:
that the little stair over the crack is also the landing which makes the big drop short enough.

(What happened follows below, added after playing.)

---
# What happened (played with `tries0.mjs` after the text above was written; nothing above was changed)
(Between writing and playing I read `engine/rules.js`, `level.json` and the builder's `lib.mjs`, for the way to copy a game; the
tries were already fixed.) The start line in `level.json` also tells the child: "It is a long way down, and there is only one glider."

| Try | Result | What a child sees |
|---|---|---|
| 1 first impulse, no plan | **8 home, 2 lost: WON** | #1 dies at 11.7 s, #2 at 13.7 s, guard on #3 at 275; Build at the crack, Tunnel at the snow, guard sent walking: all seven others land (drop 170) |
| 2 guard on the first, glider on the second | lost: 0 home, 9 lost | the second cannot pass; sending the guard walking lets the whole band go over the lip |
| 2b guard on the first, glider on him, second guard behind | 10 home | works as the brief's claim 2d says |
| 3 glider first, guard on the second | 10 home | the intended way |
| 4 Build at the lip | refused, "No room to build here.", then lost | the low roof forbids it; nothing is spent |
| no taps | 10 lost, lost for good at 14.1 s | |

**What this says.** My first, unplanned impulse already wins with 8. The Build goes to the crack because that is the only gap one sees; that
it is also the landing for the others was never needed as a thought. So the surprise of the level (the stair makes the big drop short
enough) can happen to a child by accident. It is pretty when seen, but it is not something the child must find out.
The scout does not land on the ramp: he lands in the crack itself (286, 594), walks up the ramp, turns at the wall and comes back.
