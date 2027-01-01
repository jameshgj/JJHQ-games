# Critter Escape: the path-traced picture of Level 10 (`home-before-dark`)
READY: the picture (D) fits the ground (2.12 units at worst, limit 3), the page plays the level with it, and a helper that made none of it passed the files, the picture, the play and the tool
change, on today's `studio` too (31 Dec, 19:34 Pacific).

## Where things stand (read this first)
- **Picture D is in the level folder:** Level 7's final options (`--shade 32 --lining 2 --deep --murk 0.7`, its patch of 7946153) plus one small option of this chat, `--pit`.
- **Picture S, complete, is beside it** in `burrow/playtests/2026-12-31-pictures/home-before-dark-picture-S/`: Level 7's options exactly, nothing added. Taking it instead costs no
  render: copy its `start.jpg` and `door.webp` over D's (`level.json` is the same file).
- **Why not S:** your brief asks that nothing look like ground where there is none. Level 10 is the first level drawn with `--shade` that has a pit open to the sky, and there the
  sun comes in over the pit's edge and lights the top half of its back wall. A viewer who knew nothing took that band for solid snow (70, then 72 points of 100), "a thick overhang of
  snow". Level 7's chat foresaw it and wrote that its patch does not cure it. Look at `home-before-dark-compare.jpg`: S, D and the mock-up side by side.

## Done
In `burrow/game/levels/home-before-dark/` on this branch (the ground and every other file there are untouched):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 82: the highest that fits (quality 83 is 404,171 bytes) | 387,645 bytes |
| `door.webp` | 430 by 214: the door ajar and open, two tiles of 215 by 214 | 13,316 bytes |
| `level.json` | `wayIn`, `doorPicture` and `doorway` added by the render tool; nothing else differs (`pictureWidth` was 1075 already) | 1,383 bytes |

- Render time: 1048 s for the picture, 33 s and 33 s for the door tiles, **1256 s in all** (21 minutes) on two cores.
- Misalignment: **2.12 level units at worst** (limit 3), map edge to picture edge, at x 190, y 446: the step where the snow floor of the left cave meets its ice. The other way 2.00, at
  x 274, y 312, the pool's right side. Median 0.5 both ways; 0.48% of pixels disagree. `align.py`'s way gives 2.1 and 2.0.
- `node tests/sim.mjs home-before-dark`: ten home, 103.204 s, as before. `check_packed` on a fresh pack of `studio` at fa50ea2 with these files: 62 ok, 0 failed.
- Sheets in `burrow/playtests/2026-12-31-pictures/`: `home-before-dark.jpg` (the sheet you asked for, with Levels 6, 7 and 10 side by side), `home-before-dark-compare.jpg` (S, D, the
  mock-up), `home-before-dark-in-the-page.jpg` (eight page shots), `home-before-dark-at-the-door.jpg` (one critter going in, frame by frame), `home-before-dark-door-on-levels-2-7-10.jpg`.
- The tool change as a patch: `handoff/critter-escape-picture-10-render.diff`. It goes on top of studio's tool with Level 7's patch (`handoff/critter-escape-picture-7-render.diff`) already in.

## What `--pit` does (off by default; without it the tool draws as Level 7's does)
For a pit open to the sky only:
1. The unseen sheet of `--shade` reaches on up above the snow's surface, over the pit, and stops the sunlight that would come in over its edge and strike the back wall. Light that comes
   down on a floor within 32 units, or on the snowfield, still passes.
2. The pit's back wall does not get the gloom the tool gives the middle of a big cavern.
3. No dry stalks stand in the air over the pit (four did; two of them hung visibly over its edge).

One slip in the measuring pass is mended too, for every level: the door's brass knob was not hidden there and could show as a speck of ground in the open air. On S the tool prints
"worst 21.5" for that reason (6 pixels at x 310, y 700, beside the door); with the knob hidden the same ground gives 2.00. (The Levels 8 and 9 chat mended the same line in its patch.) The help says "with --shade"; parts 2 and 3 in fact work without it too.

## What did not read right, and what I did about it
I rendered the level in full five times. Your brief says to use the numbers Level 7's note gives just before the final render, and they changed twice while I worked (green water, blue
water, then `--murk 0.7`), so the first two renders were overtaken. The last three, S, a first D and D, differ only in the pit and the top of the drop.

1. **The pit in S: a bank of snow hanging where the map is open.** See above. The lit band's lightness is 80 of 100, between the closed caves (72 to 75) and the cut snow (87). Cured by
   part 1 of `--pit`.
2. **The pit in the first D: too deep a blue.** With the sun gone the wall took the cavern gloom, and its upper two thirds became the darkest, bluest wall of the set (lightness 52 to 54;
   Level 7's cave 59, Level 6's 65). The cold viewer, who was not told which picture was which, put S before that first D: S's heavy snow "says at once that this is a roofed hollow" (the wrong
   reading of an open pit, but the easier one), while the blue "can pass for sky or deep water", and the pit and the closed rooms "do not look like one material". Cured by part 2: the wall is now
   64 to 67 (the checker's own boxes: 62 to 69), as light as Level 6's cave and close to the closed rooms, as in the mock-up, where every open place has one blue.
   **Shown all three without being told which was which, the viewer put the final D first, S second and the first D last.** How it split 100 points for the pit between solid, open air and
   liquid: S 72, 26, 2; the first D 10, 82, 8; the final D 9, 85, 6.
3. **Two stalks hung over the pit's edge.** Level 7's chat and the cold viewer both named them. Cured by part 3.
4. **A white chip on the right cave's wall** (x 458 to 463, y 397 to 408) in the first renders. Level 7's last patch cures it.

What is still not quite right in D, most serious first:
- The foot of the drop is flat black for its last 40 units, with a hard white line under it (Level 7's rule; in S as well). The viewer knew that it kills (85 of 100) but called the black "a
  missing piece", and as checker the weakest spot of the picture.
- **The pit still does not read as open to the sky.** The snowfield behind it looks like a thick lid of snow over it: on the final D the viewer gave "a roof" 90 points and "open sky" 8, no better than
  on the first D. `--pit` cured the false bank of snow, not this. It comes from where the camera stands on every level. Nothing in play depends on it: nobody gets above the top floor and
  its stair.
- Soft dark smudges on the back wall behind the pool and above the jagged ice: no sunlit floor lies in front of the wall there to throw light on it. They are in S as well, and
  show a little more on D's paler wall.
- The earth chamber: a thin strip of shaded snow, up to 7 units high, shows here and there between its snow roof and the turf line on its back wall. That is the blueprint's own ground line,
  and the mock-up draws the same strip; the viewer said it looks like "a badly fitted cut-out".
- Common to all the levels' pictures: long level lines across the snow (its layers) that can pass for seams; ice softer than the snow round it; the door standing at the back of the floor, so
  its foot is drawn 12.5 units above the walking line.
- In the page, not the picture: a critter that falls is drawn half over the ice wall, because it drops right at the lip; dug shafts and tunnels are flat pale bars, as on every level.

## What you asked about this level
- **The stair's steps are drawn clear of the jagged ice block** on the far bank, with a narrow gap over its tallest part (shots 2 and 3 of the page sheet).
- **The door's tile does not hide a critter at the door.** It walks, jumps, waves and turns in front of the tile. Just before it is gone (1.33 s into its leaving, by its own
  clock) the fading critter has a straight left edge: the page cuts it to the doorway. Levels 2 and 7 show the same edge at the same moment (`home-before-dark-door-on-levels-2-7-10.jpg`), so it is the page's
  doing, not this picture's.
- **The same world as Levels 6 and 7:** the three side by side on the sheet. Water: hue 181 to 189, by the code Levels 7 and 9 use. The drop's lightness down its middle: 51 at the top floor
  (y 300), 39 at 350, 26 at 400, 14 at 450, 4 at 500, 0 at 550.
- **No `--tile-from`**, as you said: the bridge ends nowhere near the door.

## Checked (what, how, by whom, the numbers)
- By the two Sonnet helpers that rendered and measured: everything under "Done"; D against S: every pixel but 14 that differs by more than 8 of 255 lies within x 0 to 480, y 185 to 330 (the
  14 are the tip of a stalk that is gone); the page shots, each looked at.
- By me: every render at phone size and in crops at full size; the sun sheet drawn and compared, cell for cell, with Level 7's tool on Levels 4, 6, 7 and 10 (without `--pit`: no cell
  differs); the patch applied to today's tool gives, byte for byte, the copy that made D; the colours quoted here.
- **By an Opus helper that made none of it:** three looks before it read anything about the job (S and the first D cold; the final D after those two, so less fresh; the points
  and quotes above are its own), then the facts, on the branch at 21dec4c in its own clone, with
  its own scripts, against `studio` at f532066:
  - The branch: 13 files changed, all in the allowed places; `level.json` gains the three fields only; the ground files and `tools/` untouched; no link, key or address in any file or commit; a trial merge into
    today's `studio` has no conflict.
  - `start.jpg` is byte for byte the PNG at quality 82; quality 83 is over the limit. `door.webp`: the tile's border differs from the picture by 4.7 of 255 at most (ajar) and 5.5 (open); no seam.
  - Alignment from the picture's own colours: the drop's lip within 1.3 units, its sides 2.3, its floor 2.1, the pool's sides 1.6 and water line 2.1, the slab 0.9. Readings over 3 on ice (up to 5.6) and at the
    chamber's turf and the slab's underside (up to 6), where cracks, turf or the stone's pattern make a stronger step than the edge does; there it laid the map's outline over the picture, and it sits on the edges. Floor tops stand 3 to 7 units above the map's line because one sees the floor going back, as on every level.
  - Play, on the branch and on today's `studio` with these files: ten home, 103.204 s; `check_packed` 62 ok, 0 failed; no orders at all: none home, ten lost.
  - 22 page shots of its own: every step clear of the jagged ice, critters in front of the door's tile, feet on the floors, a falling critter plain to see at five depths.
  - Snow without banding, also with the contrast raised three times.
  - The tool change: applies, gives the copy that made D, read line by line; without `--pit` a view of 120 by 80 units has 0 pixels different from Level 7's tool.
  - This note: six places wrong or kinder than the facts, mended in this version.
  (One slip: its page script let Chrome ask for the page's web font six times; nothing else went out.)

## Not checked
- A real phone, sound, other screen sizes than 390 by 844, the Safari engine, all nine coats one by one on this picture.
- `--pit` rendered on any other level. A second full render of D (the command below was run once).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** `burrow/game/levels/home-before-dark/start.jpg`, `door.webp`, `level.json`, the five sheets named under "Done", `home-before-dark-picture-S/` if you want it on `studio`, and
   the two files in `handoff/`.
2. **Look at** `home-before-dark-compare.jpg` and the page sheet.
3. **D or S is yours to decide.** You wrote "do not invent your own cure" for the three things Level 7's chat had solved, and I have not: its options are used as they are. `--pit` is for a
   fourth thing that no level before had. If you would rather have the plain options, copy S's two pictures.
4. **Level 8's door room and this one are lit differently.** With its `--fine` the Levels 8 and 9 chat lets the sun into caves in earth, so its room has a warm strip of light along the foot of the back wall;
   this one has none (the back walls' lightness is 17 and 14). Both read well and the door is plain, so I kept to the options you named. If you want them alike, add `--fine` once the tools are
   one: one more render of 21 minutes.
5. When the chats' tool changes are made into one: `--pit` touches the `--shade` block, the lines after `HOLLOW`, the sedge loop and the measuring pass, and nothing else.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` is untouched; setup ran READY in 83 s. The render tool on this branch is untouched too: its change is the patch.

## To make D again
On a machine set up from `studio` (about 25 minutes), in the clone: `git apply handoff/critter-escape-picture-7-render.diff` (leave this out if the tool already has `--murk`), then
`git apply handoff/critter-escape-picture-10-render.diff`; copy `burrow/game/tools/render_level.py` into `/home/claude/work/critter/tools/`; there run
`python3 tools/render_level.py home-before-dark --width 1075 --shade 32 --lining 2 --deep --murk 0.7 --pit --tiles --out <a new png>`, and save the PNG with Pillow as `start.jpg` with
`quality=82, progressive=True, optimize=True`. `--tiles` writes `door.webp` and `level.json` afresh. The full-size PNG (4.3 MB) is not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- D rather than S in the level folder: the viewer's reading, the measured lightness and the mock-up all say the same thing, and S is kept complete beside it.
- I tried the lighter pit wall on a test strip before the cold look and set it aside as not clearly better; the viewer's words and the measurements changed my mind.
- Full renders beyond the two that Level 7's changes overtook: S, the first D and D. The last one cured what someone who had not made the picture had named, and I stopped there: what is left is
  the ground's, the page's or every level's.
- Pictures A, B and C of the other chats' notes have no twin here; I kept their letters D (taken) and S (the plain standard) so that the names mean the same on every level.
