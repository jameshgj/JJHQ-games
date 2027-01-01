# Critter Escape: the path-traced picture of Level 11 (`break-the-fall`)
READY: the picture fits the ground (1.80 units at worst, limit 3), the packed page plays the level on it with all ten home, and an Opus helper that made none of it passed it (1 Jan, 14:16 Pacific).

## For the lead, first: where this leaves Step X, and why
The tool is `studio`'s, unchanged. Three settings are not the ones your brief names, and two numbers in `level.json` are set by hand.
1. **`--camy 622.5`: the camera stands at the height of the ground at the cliff's FOOT** (620 + 2.5), not of the cliff's top. Level 11 is the first level whose open side is plain sky in its blueprint: there is no
   back wall. From the tool's own camera a sunlit snow plain fills that side up to y 433, as white as the cut snow, and looks like solid ground. From the foot it is sky, far trees and a low snow bank, as in the level's
   `sketch.png`. Of 100 points for the open side a cold viewer gave "open air" 55 with the tool's camera and 84 with this one.
2. **`--shade 5` instead of 32:** no sun in the cave. With 32 the cave had the tone of the sky and the ice round it (brightness 167 to 179 of 255, against 157 to 167), and the same viewer took it for solid, 58 to 42. Now it is 133 to 137, the lightness of
   Level 7's cave, and a second, fresh viewer gave "hollow" 62 at phone size and 72 at full size. Nothing else in the picture changed: this camera is below the cave's floor and never sees the sunlit strip that is gone.
3. **No `--deep`.** The drop is open sky, not a shaft. The option finds only a half-unit sliver along the face and paints a black chip at the cliff's foot.
4. **`doorway.sill` 616.1 (the tool wrote 618.6) and `wayIn.y` 616.7 (617.8).** With so low a camera the door's sill lies level with the critters' feet, and the page then cut every critter at a straight edge, at full size, as it went in
   (the fault the Level 9 chat met). See "The door" below.

If you would rather have `--shade 32`: it is complete in `burrow/playtests/2027-01-levels-11-20/break-the-fall-shade-32/` (`start.jpg`, `door.webp`, `level.json`): copy it over, no render needed.
I also looked at a back wall with a dark drop, as on Levels 7 to 10 (a small preview only, from a private copy of the blueprint). The door then stands in the black: "makes home a dungeon", and it came last.

## For the chats that render Levels 12 to 20
- Does your level have a side where nothing was ever painted (sky down to a low floor, no cave)? Then the tool's camera shows a white plain there. Use `--camy <that floor + 2.5>`. A sign of it: `--deep` prints a drop whose columns are half a unit wide.
- If the door stands on that floor, set `wayIn.y` = door y - 3.3 and `doorway.sill` = door y - 3.9 after the render (`--tiles` writes both afresh each time). The cut then begins when the critter has shrunk to 71%.
- A low cave between ice and seen from below: `--shade 5`.
- `handoff/critter-escape-picture-11-kit/` holds the scripts for the files, the measures, the page shots and the sheets. They are written for this level; its README says what to change.

## Done
In `burrow/game/levels/break-the-fall/` on this branch (the ground and every other file there are untouched, byte for byte):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 88: the highest that fits (89 is 405,235 bytes) | 390,941 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 8,418 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already) | 1,391 bytes |

- Render time: 969 s the picture, 43 s and 43 s the door, **1,220 s in all** on two cores.
- Misalignment, the tool's own measure: **1.80 at worst**, at the lip (x 380, y 380); the other way 1.50 (x 378, y 382). Median 0.5, 99 of 100 within 1.5, 0.11% of pixels disagree. No specks.
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `break-the-fall.jpg` (the sheet you asked for, with Levels 7 and 10 beside it), `break-the-fall-compare.jpg` (the tool's camera, shade 32, taken, back wall, the sketch),
  `break-the-fall-in-the-page.jpg` (page shots, the nine coats, the door frame by frame).

## The door
What the page cuts off a critter going in (the first column worked out from `leavingOf` in `engine/view.js`, the others measured on the page's own canvas with the checker's script):

| | the cut begins | most of the body cut | widest, off the side with the open door | longer than 1 unit for |
|---|---|---|---|---|
| Level 11, the tool's numbers | at full size | 27 to 50% | 9.3 units | 0.15 s |
| **Level 11 now** | at 71% of its size | 5 to 16% | 2.7 | 0.05 s |
| Level 7 | 75% | 7 to 15% | 2.7 | 0.07 s |
| Level 9 | 78% | 3 to 12% | 2.1 | 0.05 s |

## What is still not quite right, most serious first
- **The cave at first sight, at phone size:** 38 of 100 still for "solid". Its floor is hidden, while the hollows of Levels 7, 9 and 10 show a lit ledge: the price of the low camera. Once critters walk in it, it is plain.
- At the cliff's foot, x 380 to 388, y 586 to 617: a thin pale edge like a leaning pane of glass (the tool's snow slope behind the cut). Hardly seen at phone size.
- The big ice block and the sky beside it are nearly one tone; its pale rim is what parts them.
- The snow bank behind the door (y 577 to 620) could pass for ground to stand on: 14 of 100. The cliff's blue shadow on it: "shadow" 60 of 100 at phone size (water or ice 25), 90 at full size.
- Grey and white critters are faint against the far trees (y 515 to 575) for the half second they fall past.
- The slope the player cuts meets the darker cave in a pale seam at y 460, less than on Level 9.
- As on every level: cracks like hairs in the ice, level lines in the snow, a door lower than a critter. The ruler-straight edges are the blueprint's.

## Checked (what, how, by whom, the numbers)
"Builder": a Sonnet helper. "First viewer": Opus, three small previews, told only what the game is. "Checker": another Opus that made none of it, cold first, then the facts with its own scripts from a fresh copy of this branch.
- **Files** (checker): only the allowed ones differ; `start.jpg` is byte for byte its PNG at quality 88; no key, link or address in a file, a picture's metadata or a commit.
- **Fit** (checker, its own ruler on the finished JPEG): worst sharp edge 1.85 (the face of the big ice block), worst soft edge 2.70 (the cave's roof under the ice). Readings over 3 were the ruler's (grass, a pebble, clouds in the ice) or the visible underside of the ice strip.
- **Play:** `sim.mjs` ten home, 62.036 s, as before (checker and me). `check_packed` on the ten levels with this as the eleventh: 66 ok and 1 FAIL, the expected one: that test wants exactly the ten names it knows. The checker won the level by its own taps at 390x844 and
  at 360x640: ten home, 66.25 s, no errors.
- **In the page** (checker and builder): feet within 1.2 units of the drawn edges on the cliff, in the cave and on the slab; the burrow clear against the sky; falling critters readable at every height.
- **The door's tiles** (checker): at most 5 of 255 at the border, no seam or jump.
- **Sky** (checker): no bands at phone size, nor with the contrast raised three times.
- **One world** (checker; lightness here, then Levels 7, 9 and 10): ice 68, 68 to 70; snow 89.5, 89.2 to 89.5; cave 59, 60 to 76; slab 71, 68 to 72. Different: a deeper blue sky (this camera sees higher up) and no snowfield behind the cliff top. "Another day, not another game."
- **After the check** I changed two things, both on its findings: `doorway.sill` from 616.2 to 616.1 (measured with its own script, table above; `sim` and `check_packed` run again, same results) and the crops of one row of the page sheet.
- `studio` at 94c0afe (14:11) merges without a conflict and changes nothing this picture depends on.

## Not checked
- A real phone, the Safari engine, sound. The full render a second time. The page for twenty levels and its new job bar.
- The first viewer's points for the camera are for small previews; the full picture was then seen cold by the checker only.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** `start.jpg`, `door.webp`, `level.json` in `burrow/game/levels/break-the-fall/`; the three sheets; `break-the-fall-shade-32/` only if you want it on `studio`; this note and the kit.
2. **Look at** `break-the-fall-compare.jpg` first, then `break-the-fall-in-the-page.jpg`.
3. For the page's builder, only if more levels get a low camera: in `leavingOf` (`engine/view.js`) the cut could wait until the critter is smaller than the doorway, whatever the sill. Then no number has to be set by hand.
4. For a release: the site's worker keeps pictures, so its cache name must change with this one too.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` and the render tool are untouched. Setup ran READY in 123 s.

## To make it again
On a machine set up from `studio` (about 21 minutes), in `/home/claude/work/critter`:
`python3 tools/render_level.py break-the-fall --width 1075 --tiles --shade 5 --lining 2 --camy 622.5 --out <a new png>`, then save the PNG with Pillow as `start.jpg` with `quality=88, progressive=True, optimize=True`, and set the two numbers of point 4
again. The full-size PNG (3.8 MB) is not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
- "Invent no cure of your own": I read it as no change to the tool, and made none. The settings above are its own options.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- Two full renders: the second cured what the first viewer had named as the strongest thing against the first. I also tried the camera at 650 on a crop (no gain) and `--shade 14` (half the effect).
