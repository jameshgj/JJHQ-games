# Builder 1: the ground, and the pictures 54 (Climb) and 55 (Thump). Read common.md first.
The critter frames come from the lead, in W/render/<coat>/<name>.png (480 x 600 RGBA) with W/poses.json: {"<name>": {"wall": w, "lip": h}}: w = how far the
wall's face is to the right of the feet point, h = how high the lip is above the feet point (negative: below it), both in generator units; null when none.
They are being made now. Until they are there, build and test with stand-ins: cells of burrow/game/assets/lem.webp (256 x 320 each, 8 across: 0-7 walk,
12 climb, 14 land, 31 joy, 33 front_blink) resized to 480 x 600 in memory. Your scripts must run again unchanged when the real frames arrive.

## 1. W/ground.py: the game's own look of dug ground, in Python
Port `paintHoles` (burrow/game/engine/view.js, about lines 337-385; the softened picture it reads, IMG.soft, is made about line 1522) to numpy:
- load(level) -> picture (RGB), and from mask.bin (480 x 1040 bytes, row by row) solid, hard (ice, stone) and earth; the bits are named in
  burrow/game/engine/rules.js near line 96 (check: 1 solid, 2 hard, 8 earth).
- bowl(x, w=36, d=20): from the floor's surface at column x, take away solid cells that are NOT hard inside the half ellipse (dx/(w/2))^2 + (dy/d)^2 <= 1,
  and all soft cells above it in those columns up to the open air (no crust left hanging). Hard cells stay, and under a hard cell in a column nothing goes:
  over ice the bowl is flat-bottomed.
- paint() -> the picture with the holes painted as the page does it (the cells' colours, then the nine-copies softening at picture scale).
- grow: three bites for version C are three nested bowls: (16, 7), (27, 13), (36, 20).
Check your port once by eye against a dug shaft in burrow/playtests/2026-12-31-pictures/home-before-dark-in-the-page.jpg (frame 8).

## 2. Where (real places in the level pictures; check them in the mask)
- Wall of snow WITH a lip: `hold-the-line`, the right side of the left shaft: face at x about 56 units, lip (top of the floor) at y about 437. Above and left is
  blue open air, right of it the white floor of the big cave. (The caves of two-ways-down and home-before-dark have no lip: their walls end in a roof.)
- Wall of ice, the same shape: `long-way-round`, face at x about 54, lip at y about 357.
- Floor for Thump: `hold-the-line`, the big blue cave's snow floor, x 70 to 320, surface y about 437: no ice near the surface where you put a bowl (check).
- Ice under snow: `home-before-dark`, the lowest left snow cave (x about 100 to 285, y about 500 to 560 units): an ice slab under its snow floor at the left; find in the mask where
  it lies about 8 to 14 units under the surface and put the bowl there.

## 3. 54: W/sheets54.py -> /home/claude/studio/burrow/mocks/54_climb.jpg (1080 wide, about 2900 high, JPEG under 900 KB)
Title at the top, centred: "Climb: three looks". Then three cards (A, B, C) and a foot card. Margin 16, card padding 12 (1024 px inside), gap 14.
Each card: (1) three LARGE frames side by side, 334 x 380 each, round corners: the level picture enlarged 3.8969x behind (bicubic, plus a very light grain so it is
not mushy), the wall's face about 84 px from the panel's right edge, the critter cell pasted 1:1 so that its feet point + wall offset falls on the face; frames 1 and 2 well
below the lip (feet in the lower part of the panel), frame 3 with the real lip of the picture at its `lip` height. Letter badge (amber, big, in a dark round chip) in the
top-left corner of the first frame. (2) under them the caption, centred, about 44 px. (3) a row with, left, the same three frames at GAME SIZE enlarged 2x: three panels 216 x 300; right of it,
on top, the same three at 1x (the picture's own pixels): three panels 108 x 150 (exactly the same windows); under the 1x ones two tiles with the version's best frame in the coats
rusty and winter, critter about 125 px tall, on the same blue.
Game-size panels are made like this: cell resized to 123 x 154 (1x) or 246 x 308 (2x) with LANCZOS, pasted over the level picture at 1x or resized 2x (LANCZOS).
Within each card the three panels read as a film: the critter is higher in each (1: low on the wall, 2: higher, 3: over the lip), the same window of the wall in all three.
Frames: A = ca1 ca2 ca3, caption "Paw over paw". B = cb1 cb2 cb3, "Hug and hop". C = cc1 cc2 cc3, "Twig picks". Best frames for the coats: named in W/poses.json under "best".
Foot card: two large panels (507 x 380), ice wall: ci1 (pawing at the ice, standing at its foot) and ci2 (slid back). Under an ice wall there is no floor in the picture, so
paste a piece of real snow floor with its own soft edge (from `hold-the-line`, e.g. x 150-260, surface to 14 units below) as the ground at the foot of the ice: a composite, say so in your report. Caption "cannot grip ice".

## 4. 55: W/sheets55.py -> /home/claude/studio/burrow/mocks/55_thump.jpg (same style, same limits)
Title "Thump: three ways to play". Cards as above, three large frames each (334 wide, 420 high, the floor's surface at the same height in all three, room under it for the
bowl (20 units = 175 px) and above for the jump).
- A "Count and stamp": large: ta1 (walks; chip "3" over its head), ta2 (the jump; its cell already lifts it off the ground: feet point on the old surface), ta3 (the stamp: feet point on
  the bowl's bottom, bowl painted). Game-size strip is ONE wide window instead of three panels (2x: 648 x 314, 1x: 324 x 157): the same critter at five moments, left to right, walking on:
  chip 3 (ta1), chip 2 (ta1b), chip 1 (ta1c), the jump ta2, then ta3 in the bowl; about 27 units apart, the last a little more.
- B "Stamp now": tb1 tb2 tb3: crouch, jump, stamp in the bowl, all on the SAME spot. Game-size: three panels.
- C "Drum roll": tc1 tc2 tc3: drumming while the bowl grows in three bites: after bite 1, 2 and 3; the feet point on the bottom of each bite. Three panels.
- Coats tiles as in 54.
- Foot card: one wide large panel (1024 x 400): the bowl over the ice slab, flat-bottomed, the ice whole, `ts` (shaking its head) standing in it. Caption "ice stays whole".
The chip: a dark round-ended chip, fill rgba(20,16,12,.84), a thin amber line, the digit in amber Inter Bold, centred over the hat with a small gap: 92 x 80 px in the large frames,
76 x 66 at 2x, 38 x 33 at 1x (the page keeps such marks at a steady size on screen, so they look big beside a small critter).
Ground that has just given way may have a few loose crumbs (white dots 1 to 2.5 units across, like the page's own particles) near the rim: a few, not a cloud.

## 5. Report
Which files you wrote, where each panel is in which level (units), which parts of the ground are composites and how, each JPEG's size, and anything that looked wrong.
Write W/manifest.json too: for every pasted large cell: picture file, frame name, coat, the paste position (x, y of the cell's top-left corner in the final image), the visible crop box, and
for every game-size panel its scale and position. The checker uses it to compare pixels.
