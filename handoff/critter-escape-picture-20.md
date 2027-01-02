# Critter Escape: the path-traced picture of Level 20 (`last-light`)
READY: the picture fits the ground (2.50 units at worst, limit 3), today's page plays the level on it with all ten home, and two Opus helpers that made none of it checked it, the second on the final render (1 Jan, 20:57 Pacific).

## For the lead, first
- **The picture is in the level folder.** Look at `last-light-compare.jpg`, then `last-light-in-the-page.jpg`.
- **It needs two small patches of the tool.** Both go on `studio`'s tool as it is at bea215b (with the changes of Levels 12, 14 and 15) with `git apply`, in this order.
  - `handoff/critter-escape-picture-20-render.diff`, two rules, 7 lines new and 3 gone:
    1. with `--deep`, a drop under 9 units wide in all is the lowest corner of a shallower hole, not a drop. Without this a black stripe stands in the second shaft, where nobody dies (x 192 to 222). It also takes away the half-unit sliver that made Level 11's chat give `--deep` up;
    2. `--deep-by` counts only for a drop that runs from snow into earth, which is what its help says it is for. This is the first level with one drop of each kind: the cleft at the left, all in snow, keeps the fade of Levels 7 to 10.
  - `handoff/critter-escape-picture-20-render-no-sun.diff`: Level 18's `--no-sun`, its two lines word for word. Leave it out if you have joined Level 18's patch.
- **No other picture changes by them:** the seven finished levels drawn with `--deep` (7, 8, 9, 10, 13, 14, 15), each with its own options, get the same maps of dark, gloom and sun, cell for cell, and so do Levels 18 and 19 with their chats' own tools. Without `--deep` the rules do nothing.
- **Three numbers are not the brief's:** `--shade 36`, as you took it on Level 16 (with 32 there are 6 units of shade between the door and the lit floor, with 36 there are 3, as on Level 10); `--deep-by 140`, not 175, because the tool counts from the roof of the room, which stands 114 units
  above the lip here; `--deep-floor`, Level 14's, because the scout lands and builds at the cleft's foot, and because a black foot beside the door looked like a hole in its floor.
- **The first full picture** (`--deep-by 175`, every foot black) is complete in `burrow/playtests/2027-01-levels-11-20/last-light-first-picture/`. It passed its independent check (two points with advice); this one cures what that checker named as its weakest places. Taking it costs no render.

## For the chats that render the levels still to come
- **One Blender at a time.** Two at once were both killed here: 8 GB is not enough.
- **Before a render:** `probe.py` in this note's kit says in ten seconds which drops `--deep` finds and how dark it makes them; `sunmap.py` shows where the sun gets in. A thin white strip on a wall there is a flake of sun in the picture: `--no-sun` with that box takes it away.
- **A crop that begins below the top of a shaft lies:** the sun comes in over the crop's own cut edge and draws a pale smear, 57 units long, on the back wall. It is not in the full picture.
- **A deadly drop that begins under a room's roof:** `--deep-by` counts from that roof, not from the lip. Look at the lightness ten units above the turf line: Level 13's accepted picture has 9, this one 12.

## Done
In `burrow/game/levels/last-light/` on this branch (the ground and every other file there are untouched, byte for byte):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 83: the highest that fits (84 is 409,672 bytes) | 397,324 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 15,314 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already), no number set by hand | 1,305 bytes |

- Options: `--width 1075 --tiles --shade 36 --lining 2 --deep --deep-by 140 --deep-floor --pit --no-sun 440,620,472,690`. Render time on two cores: 1,241 s the picture, 38 s and 38 s the door, **1,487 s in all**.
- **Misalignment 2.50 level units at worst** (limit 3), map edge to picture edge, at x 393, y 330, the step under the burrow. The other way 2.00, at x 123, y 262, the run's sill. Median 0.5, 95% within 1.5, 99% within 2.0; 0.67% of pixels disagree.
  That leaves out three specks of the map, one or two cells thin, which no picture can show (6.58, 6.18, 6.02): a thread of soil under the ice wall (x 408, y 761 to 765) and the closed tips of two cracks between rock and ice (x 207 to 209, y 549 to 553; x 105 to 107, y 517 to 521).
- `node tests/sim.mjs last-light`: ten home, 123.76 s, as before. **Today's page** (`studio` at 95a3dac), all twenty levels: `check_packed` **112 ok, 0 FAIL**; Last Light: home 10 of 10 at 1x and at 4x.
- At the door the page begins to trim a critter when it has shrunk to 65% of its size and takes at most 5% of it, over 1 unit for 0.013 s (Level 7: 75%, 14%, 0.07 s).
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `last-light.jpg` (the sheet you asked for, with Levels 7, 9 and 10 beside it), `last-light-compare.jpg` (the brief's options alone, the first picture, this one, the sketch, and the places where they differ at full size), `last-light-in-the-page.jpg` (fourteen page shots).

## What did not read right, and what I did about it
1. **A bank of sunlit snow hung in the cleft's mouth** (lightness 90, 20 units below the surface; now 53): Level 10's `--pit`.
2. **A black stripe in the second shaft:** rule 1 above.
3. **The deadly drop beside the door fell apart** into pale snow over a dark box (lightness 39 at the lip, 33 eight units lower, 4 under the turf line; a cold viewer: one drop 62, two things 38 of 100). Now 19, 12, 3. I tried 175, 150, 140 and 125 on small views; 125 gathers like smoke behind the shelf's end.
4. **The floor under that drop was black** and looked like a hole beside the door (4 of 10 for the first checker), the scout's landing in the cleft was black, so was the well, whose fall is survived, and the cellar's floor had a black corner at its left end (x 50 to 86): `--deep-floor`.
5. **The door hung over its floor:** `--shade 36`.
6. **A flake of sun on the right drop's wall** (x 466, y 660 to 690), which came with `--deep-floor`: `--no-sun`.

Not used: `--fine` (three quarters of the open space is one cave, 59% of it in earth, so it would let the sun on to the snow walls too), `--door-wall` (the roof over the door is 65 units up), `--murk` (no water), `--blue` (the three places to dig read as snow, 80 to 92 of 100).

## What is still not quite right (0 nothing, 10 spoils the level; the checkers' points)
- The dark behind the shelf's end has a smoky border (3). The left end of the hanging soil melts into the cellar's back wall (x 228 to 250, y 673 to 720; 3).
- A brown peg hangs under the ice wall (x 408, y 757 to 766; 2): it is in the map. A small black triangle stands over the stone corner at the right (x 460 to 470, y 752 to 763; 2), a black sliver at the cliff's top edge (x 46 to 50, y 223 to 252; 2).
- The notch in the ice block (x 217 to 229, y 530) reads as open only 18 to 40 of 100; the second stair passes over it.
- Both cold viewers thought a fall down the second shaft kills (62 and 66 of 100). It is survived (148 to 171). It is the one deep place that is not dark, which is the right sign.
- The cleft's top reads as open to the sky 45, then 60 of 100, as on Level 10: it comes from where the camera stands. Nobody gets there.
- In the page, not the picture: the burrow's mound of snow hangs 12 units over the step at its left (the map's; Level 19 has the same), and the low run is 20 high, so hats stand before its ice.

## Checked (what, how, by whom, the numbers)
Two Opus helpers that made none of it, each cold first (phone size, told only what kind of game it is), then the facts with scripts of its own. A had the first full picture, B this one.

| Cold, points of 100, phone size / full size | A, the first picture | B, this one |
|---|---|---|
| the drop beside the door is one deep drop | 62 / 70 | **86 / 82** (Level 13's accepted one: 82) |
| one could stand on its turf line | 30 | **12 / 22** |
| at its foot | "black, floor in deep shade or a hole" | a lit floor; who gets there walks to the door: 95 |
| a place to land and work at the cleft's foot | not asked | 68 / 74 |
| the well is a pit with a bottom | not asked | 90 / 95 |
| phone size: the three places to dig and the bank are snow; the ice shelf and the rock are hard | 84 to 93; 85 and 97 | 80 to 92; 90 and 97 |
| twenty places, the right reading, mean | 81 / 86 | 84 |

- **Side by side,** not told which was which, B gave this picture 70 to 93 of 100 at each of the five places where the two differ.
- **Files** (B): only the allowed ones differ; `start.jpg` is byte for byte its PNG at quality 83; no key, link or address in a file, a picture's metadata or a commit.
- **Fit:** the tool's measuring pass gives the same file for both pictures. A, its own ruler on the JPEG, 5,261 points: 95% within 2.7, the worst rim of a walked floor 3.4 (its rounded edge). B, on the floors that are lit now: under the right drop 0.7 at worst, the well's 1.9, the rocks in the cleft 3.0 (x 56).
- **Play:** ten home by their own real touches: A on the first picture at 390x844 (130.6 s) and 360x640 (132.9 s), B on this one at 390x844 (129.4 s). `check_packed` 112 ok, 0 FAIL, by me and again by B. Nobody was misled: in the well the critters stand in plain view, alive.
- **Coats** (A, on the first picture): all nine stand out from the black by 33 to 62 in lightness; the little dark ones least, and still plain.
- **The door** (both): no seam, no jump. The tile's rim steps by 1.2 of 255 at most, smoothed.
- **One world** (A; the first picture, which differs from this one only in the five places, then Levels 7 to 10 and 13): ice 70, 68 to 71; snow 89, 89 to 90; stone 66, 58 to 65; cave in snow 67, 61 to 75; cave in earth 13, 14 to 17. No bands in sky or snow at three times the contrast.
- **The tool** (B): the patches give the tool that made this picture, but for Level 12's `--blue`, which is off; a small view from both: 0 of 37,994 pixels differ. The maps of the levels named above: 0 cells. I ran both proofs of the maps again on `studio`'s newest tool (bea215b): 0 cells.
- **The note** (B): one sentence would have changed Level 18's picture, and four places were kinder or shorter than the facts. They are mended; B has not read the mended note.
- By a Sonnet helper: the first picture's sizes, fit, packs, door numbers, its page shots and sheets. By me: both renders' options and the trials, this picture's numbers under "Done", the lightness quoted, every sheet and page shot looked at.

## Not checked
- A real phone, the Safari engine, sound. This picture at 360x640 and with all nine coats. A second full render of it.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** the three files in `burrow/game/levels/last-light/`, the three sheets, `last-light-first-picture/` only if you want it, and from `handoff/` this note, the two patches and the kit (`critter-escape-picture-20-kit/`).
2. **Look at** `last-light-compare.jpg`, then `last-light-in-the-page.jpg`.
3. **The rules beside the other chats' patches:** they go on with Level 18's plain patch in either order. Level 18's `...-render-with-deep-side.diff` and Level 19's patch touch the same lines and refuse: there use `python3 handoff/critter-escape-picture-20-kit/rules20.py <tool> <tool>`, which puts the rules in by their text.
   **Leave the line `A.deep_by or _whole[k_] - 41.0` in Level 19's code as it is:** Level 18's picture uses it with `--deep-by 230`.
4. For a release: the site's worker keeps pictures, so its cache name must change with this one too.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` is untouched; setup ran READY in 186 s. The render tool on this branch is untouched too: its changes are the patches.

## To make it again
On a machine set up from `studio` (about 30 minutes), in the clone: `git apply handoff/critter-escape-picture-20-render.diff handoff/critter-escape-picture-20-render-no-sun.diff`; copy `burrow/game/tools/render_level.py` into `/home/claude/work/critter/tools/`; there run
`python3 tools/render_level.py last-light --width 1075 --tiles --shade 36 --lining 2 --deep --deep-by 140 --deep-floor --pit --no-sun 440,620,472,690 --out <a new png>`, and save the PNG with Pillow as `start.jpg` with `quality=83, progressive=True, optimize=True`.
`--tiles` writes `door.webp` and `level.json` afresh. The first picture: the same with `--deep-by 175` and without `--deep-floor` and `--no-sun`. The full-size PNGs (4.4 MB each) are not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
- "Invent no cure of your own": `--pit`, `--deep-floor` and `--shade 36` are on `studio` already, and `--no-sun` is Level 18's. The two rules are mine; each only makes `--deep` keep to what its help already says.
- A second full render, although the first had passed: the brief asks for "a deadly shaft that reads as a deep open drop", and on this line the first was the weakest.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
