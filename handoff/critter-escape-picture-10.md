# Critter Escape: the path-traced picture of Level 10 (`home-before-dark`)
NOT READY: the final picture is in the level folder, measured and played; the independent fact check is running.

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
"worst 21.5" for that reason (6 pixels at x 310, y 700, beside the door); with the knob hidden the same ground gives 2.00.

## What did not read right, and what I did about it
I rendered the level in full five times. Your brief says to use the numbers Level 7's note gives just before the final render, and they changed twice while I worked (green water, blue
water, then `--murk 0.7`), so the first two renders were overtaken. The last three, S, a first D and D, differ only in the pit and the top of the drop.

1. **The pit in S: a bank of snow hanging where the map is open.** See above. The lit band's lightness is 80 of 100, between the closed caves (72 to 75) and the cut snow (87). Cured by
   part 1 of `--pit`.
2. **The pit in the first D: too deep a blue.** With the sun gone the wall took the cavern gloom, and its upper two thirds became the darkest, bluest wall of the set (lightness 52 to 54;
   Level 7's cave 59, Level 6's 65). The cold viewer, who was not told which picture was which, even preferred S for that reason: the blue "can pass for sky or deep water", and the pit
   and the closed rooms "do not look like one material" (adding that S misleads if that space is open, which it is). Cured by part 2: the wall is now 64 to 67, as light as Level 6's cave
   and close to the closed rooms, as in the mock-up, where every open place has one blue.
3. **Two stalks hung over the pit's edge.** Level 7's chat and the cold viewer both named them. Cured by part 3.
4. **A white chip on the right cave's wall** (x 458 to 463, y 397 to 408) in the first renders. Level 7's last patch cures it.

What is still not quite right in D, most serious first:
- The foot of the drop is flat black for its last 40 units (Level 7's rule). The cold viewer knew that it kills (88 of 100) but also said it looks like "a missing piece".
- At phone size the snowfield behind the pit looks like a thick lid of snow over it, not like the far side of an open pit: on the first D the viewer gave "a roof" 82 to 90 points and "open
  sky" 8 to 13. It comes from where the camera stands on every level. Nothing in play depends on it: nobody gets above the top floor and its stair.
- Soft dark smudges on the back wall behind the pool and above the jagged ice: no sunlit floor lies in front of the wall there to throw light on it. They are in S as well.
- The earth chamber: a strip of shaded snow shows between its snow roof and the turf line on its back wall, which hangs 6 to 18 units lower. That is the blueprint's own ground line, and the
  mock-up draws the same strip; the viewer called it "a badly fitted cut-out".
- Common to all the levels' pictures: long level lines across the snow (its layers) that can pass for seams; ice softer than the snow round it; the door standing at the back of the floor, so
  its foot is drawn 12.5 units above the walking line.
- In the page, not the picture: a critter that falls is drawn half over the ice wall, because it drops right at the lip; dug shafts and tunnels are flat pale bars, as on every level.

## What you asked about this level
- **The stair's steps are drawn clear of the jagged ice block** on the far bank, with a narrow gap over its tallest part (shots 2 and 3 of the page sheet).
- **The door's tile does not hide a critter at the door.** It walks, jumps, waves and turns in front of the tile. Just before it is gone (about 0.80 s after it reaches the door) the fading
  critter has a straight left edge: the page cuts it to the doorway. Levels 2 and 7 show the same edge at the same moment (`home-before-dark-door-on-levels-2-7-10.jpg`), so it is the page's
  doing, not this picture's.
- **The same world as Levels 6 and 7:** the three side by side on the sheet. Water: hue 181 to 189, by the code Levels 7 and 9 use. The drop's lightness down its middle: 51 at the top floor
  (y 300), 39 at 350, 26 at 400, 14 at 450, 4 at 500, 0 at 550.
- **No `--tile-from`**, as you said: the bridge ends nowhere near the door.

## Checked (what, how, by whom, the numbers)
- By the two Sonnet helpers that rendered and measured: everything under "Done"; D against S: every pixel but 14 that differs by more than 8 of 255 lies within x 0 to 480, y 185 to 330 (the
  14 are the tip of a stalk that is gone); the page shots, each looked at.
- By me: every render at phone size and in crops at full size; the sun sheet drawn and compared, cell for cell, with Level 7's tool on Levels 4, 6, 7 and 10 (without `--pit`: no cell
  differs); the patch applied to today's tool gives, byte for byte, the copy that made D; the colours quoted here.
- By an Opus helper that made none of it: a cold look at the first D and at S, before it knew anything about the job (the points above are its words and numbers). Its fact check of the final
  picture is running.

## Not checked
- A real phone, sound, other screen sizes than 390 by 844, the Safari engine.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** `burrow/game/levels/home-before-dark/start.jpg`, `door.webp`, `level.json`, the five sheets named under "Done", `home-before-dark-picture-S/` if you want it on `studio`, and
   the two files in `handoff/`.
2. **Look at** `home-before-dark-compare.jpg` and the page sheet.
3. **D or S is yours to decide.** You wrote "do not invent your own cure" for the three things Level 7's chat had solved, and I have not: its options are used as they are. `--pit` is for a
   fourth thing that no level before had. If you would rather have the plain options, copy S's two pictures.
4. When the chats' tool changes are made into one: `--pit` touches the `--shade` block, the lines after `HOLLOW`, the sedge loop and the measuring pass, and nothing else.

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
- Full renders beyond the two that Level 7's changes overtook: S, the first D and D. The last one cured what someone who had not made the picture had named.
