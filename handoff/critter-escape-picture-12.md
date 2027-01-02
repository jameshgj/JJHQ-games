# Critter Escape: the path-traced picture of Level 12 (`blue-ice`)
READY: the picture (D) shows your three points at 390 wide, fits the ground (2.12 units at worst, limit 3), the page for twenty levels plays the level on it with all ten home, and an Opus helper that made none of it passed it on every point, with no new render asked
for (1 Jan, 19:22 Pacific).

## For the lead, first
- **Picture D is in the level folder.** It needs one new option in the render tool, `--blue`: `handoff/critter-escape-picture-12-render.diff`, one condition, `git apply --check` passes on `studio`'s tool (at 250cc2c). You allowed a cure on this level if the tool could not do your
  points 1 to 3. It could not do 1.
- **Picture S, the best the tool gives unchanged, is complete beside it:** `burrow/playtests/2027-01-levels-11-20/blue-ice-picture-S/`. Taking it costs no render: `cp burrow/playtests/2027-01-levels-11-20/blue-ice-picture-S/* burrow/game/levels/blue-ice/`. The checker and I
  would take D. Look at `blue-ice-compare.jpg` first.
- **What the cure does.** The tool paints the outer 2 to 4 units of all ice pale, as if frosted. At 390 wide that is a near-white line along every floor: in S it is as white as the snow (lightness 82 to 88 of 100; the snow 86 to 89). `--blue` leaves the pale rim out where the ice
  is cut through, and keeps it on the ice inside the hollows. In D the same line is ice-blue (70 to 79; the middle of the slabs 61 to 72), and the edge between ice and snow is crisp.
- **Three settings are not your standard**, for reasons below: `--camy 692.2`, `--shade 5`, and no `--deep`, `--murk` or `--fine`. No number of `level.json` was set by hand.

## Your three points, at 390 wide
The crops with their numbers are in `blue-ice-reading.jpg` (cut from the 390-wide picture, enlarged 3 times). L is lightness, 0 to 100.
1. **Floors and top surface are blue ice up to the walking line.** Mean of the three rows of pixels under the line, all 13 stretches: D 68.8, 72.8, 70.7 (S 73.8, 85.4, 79.3). Columns with a nearly white or colourless pixel in those rows: D 7% (cracks, bubbles, the lightest patches
   of the ice, just over the mark), S 100%. Lightest stretches in D: right of lid 5 (x 382 to 420, y 560; 77, 79, 76) and the floor of the sealed room under C (70, 75, 75).
2. **The eight openings are the only white a critter can reach.** Inside them L 84 to 89 with almost no colour (chroma under 1), the ice beside them 65 to 69 with chroma 17 to 20. All eight lie within 3 of each other in lightness (lid 3, a real one, has a thin grey line along its top).
   The three pockets are as the ground has them.
3. **The sealed rooms have ice on every side**, and the wall x 200 to 218 is plain ice (it has the slabs' tone; the hollows beside it are 62 and 63, and greyer).

## Cold answers, from the 390-wide picture alone
The checker saw picture D first, 390 pixels wide, before the sketch or any note; it knew only what a player knows (where the band comes out, the door, the jobs, the level's start words). Its words; x and y are pixels of the phone-size picture.
- **Where would you dig first?** "On the white cap in the top surface at about x 311, y 247 (cap x 300-322), into room C. Not on the first white cap the critters come to (x 54, y 247, cap x 43-65): it is the tempting one, but the room under it, A, is blue on every side." (Lid 1; not decoy A.)
- **Which rooms have no way out?** "A (x 10-74, y 267-348), D (x 10-61, y 373-454), G (x 88-162, y 478-559)": the room under lid A, the blind room behind wall B, the room under lid C. "G: blue wall x 162-178 stands between it and the door's room, blue floor below."
- **Which white places lead on?** The five real openings, all of them and no other. "Can be dug but end in a closed room": the three decoys, all of them. "Lead nowhere": the three pockets and the white outside the ice. Its whole road is the sketch's, with Dig and Slant changed about.
- Is there a white, pale or frosted strip along a floor that you could take for snow? "No. What I see is at most a hair-thin paler line (about 1 px) where each room's floor meets the blue, and the same at the top edge of the surface; I read it as the lit edge of the ice, not as snow." Floors and top as ice: 90, 92, 92, 90 of 100. The wall between the two bottom rooms: ice 93,
  snow 2, gap 5. Rooms open 74, blue is ice 88, white is snow 74.
- Then picture S, not told what it was: a white, frosted strip on the top surface ("the whole width", "nearly as white as the two caps") and on every floor; as ice they get 60 to 70 of 100. "The caps no longer stand out by being white, only by being a bit thicker." Which would a player read more surely? D, "85 to 15".

An earlier cold viewer, at a small preview with my first version of `--blue`, gave the same answers to all three questions.

## For the chats that render the levels still to come
- **A floor of ice shows a white strip, because the tool lays snow on every cave's floor behind the cut edge.** With `--camy <the lowest floor + 2.5>` every floor is seen edge-on or from below, and the strips are gone in all rooms at once. The sky then stands behind the top surface, so a snow lid
  in it stays visible; with the tool's own camera the white snowfield behind swallows it.
- **With that camera take `--shade 5` between ice.** With 24 the hollows come out at lightness 59 to 68, as light as the ice; with 5 at 50 to 63. With 32 (tried on a crop of the bottom rooms) the sun also draws a thin white line along their floors, `--blue` or not.
- **`--blue`** (this note's patch) where a floor of ice must not pass for snow.
- A door in a cave keeps good numbers from that camera (the floor rises behind the cut, so its sill lies 6.6 units above the map's floor); Level 11's door stood in the open, and needed numbers by hand.

## Done
In `burrow/game/levels/blue-ice/` on this branch (the ground and every other file there are untouched, byte for byte; `mask.bin` md5 5a1b3930...):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 87: the highest that fits (88 is 421,120 bytes) | 397,416 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 7,114 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already) | 1,362 bytes |

- Made with the patched tool and `--width 1075 --tiles --camy 692.2 --shade 5 --lining 2 --blue`. Render time on two cores: 865 s the picture, 39 and 37 s the door, **1,050 s in all**. S: the same without `--blue`, `studio`'s tool, 1,166 s in all, quality 87, 392,014 bytes.
- **Misalignment 2.12 level units at worst** (limit 3) by the tool's own measure, map edge to picture edge, at x 262, y 560, the inner corner where white wall 4 meets the floor. The other way 1.58, at x 410, y 462. Median 0.5, 99% within 1.5, 0.61% of pixels disagree. The same numbers for S.
  A ruler on the finished JPEG: 62 of 71 edges could be measured by colour, median 0.8, worst 2.0 (the right wall of the first floor's right room). All walking lines are drawn 0.8 to 1.3 units above the map's.
- `node tests/sim.mjs blue-ice`: ten home, 77.095 s, as before (the tray with Tunnel 4).
- **The page of `studio` at de01b6c (TAPS 2.8)**, packed with all twenty levels: `check_packed` **112 ok, 0 FAIL**; Blue Ice ten home at 1x and at 4x.
- At the door the page begins to trim a critter when it has shrunk to 74% of its size (Level 7: 75%, Level 9: 78%); the tiles meet the picture (0.05 and 0.11 of 255 at their border).
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `blue-ice-compare.jpg` (S and D, the sketch, the tool's own camera), `blue-ice-reading.jpg` (your three points), `blue-ice-in-the-page.jpg` (nine page shots), `blue-ice.jpg` (the sheet you asked for, with Levels 7, 9 and 10 beside it).

## Not done
- Nothing of the brief.

## What did not read right, and what I did about it
1. **White strips on every floor, and two lids lost in the snowfield** (the tool's own camera, `--shade 32`; the small preview on `blue-ice-compare.jpg`). Cured by the camera.
2. **The near-white rim along the floors** that was left: `--blue`.
3. **Dark "brackets" under the lids**: my first version of `--blue` left the rim out inside the hollows too, and the undersides of the ice beside each lid came out dark. A cold first viewer named them ("like hinges"). In the version handed in the ice inside the hollows keeps its pale edges.

What is still not quite right, most serious first:
- **The door seems to hang a little:** its foot is 5.5 to 5.8 units above the drawn edge of the floor, with shaded floor between (4 to 5 pixels on a phone). The checker did not notice it cold, and found it plain at full size. A lower camera sets it down (`--camy 880`: no gap), but darkens the sky, widens the rough ceilings, and the page would then cut every critter at full size as it goes in (at 89% with `--camy 800`), unless numbers were set by hand (worked out from the page's own formula).
- **The sky is plain and a deeper blue** than on Levels 7, 9 and 10: no forest and no snowfield behind the top, as on Level 11 and for the same reason.
- The three buried pockets are as white and as large as the lids and draw the eye. That is the ground.
- When the door opens, its lamp lights the floor before it: a pale strip, x 236 to 260, lightness 74 to 78. By then the way is found.
- A glint of sun, 5 by 2 units, on the top surface at x 32, just under the burrow's mouth.
- Dry stalks (three or four hairs) stand against the sky behind the ice.
- The snow walls are very plain, "more like plaster or paper than snow" (4 of 10). As on every level: plain snow, cracks like hairs in the ice.
- Faint hook-shaped marks repeat on the back walls when one zooms in.
- In the page, not the picture: the page paints dug snow in a fixed pale blue (L 76). Here the hollows are darker (49 to 55), so a finished tunnel looks like a light niche until somebody walks through it.

## Checked (what, how, by whom, the numbers)
"Builder": a Sonnet helper (files, measures, page shots, sheets). "Checker": an Opus helper that made none of it, in its own clone and with its own scripts, on commit f606b26, cold first (above). "First viewer": another Opus, one small preview only.
- **Files: PASS.** `start.jpg` is byte for byte its PNG at quality 87; only this job's paths differ from `studio`; no metadata, link, key or address in a file or a commit.
- **Fit: PASS.** The checker's ruler on the finished JPEG: 605 of 648 pieces of edge measured, median 0.8 units, worst 2.7 (ceilings; room walls 2.4, snow walls 1.6, lids 0.3).
- **Your three points: PASS for D on all three, the first with advice; MISS for S on all three.** Columns of a walking line with a pixel nearer to snow than to ice: D 6%, S 100%. D is weakest right of lid 5 (33%) and on the floor under lid C (17%).
- **Play: PASS.** `sim` ten home. Packed again with all twenty levels: 112 ok, 0 FAIL. Won by its own real touches at 390x844 and at 360x640, ten home each, no page errors. Feet on the drawn floors; pale and dark coats read against sky, hollow and snow; no seam at the door's tiles (0.1 of 255).
  The wrong ways: after a dig at A or C the band is shut in and the ice refuses every job tried, the wall to the door's room too; behind B the band can walk back out. Picture and game agree.
- **The patch: PASS.** It applies to `studio`'s newest tool and then is byte for byte the tool that made D. Without `--blue` 0 pixels differ in two small views (this level and Level 10). With it ice changes by 15 to 17 of 255 on average, snow and hollows by 1 to 2.
- **One world: PASS.** Lightness here, then Levels 7, 9, 10 and 11: ice 68 (68 to 70), snow 89 (89 to 90), hollows 58 (59 to 67), sky 47 (66 to 68 on 7, 9 and 10; 49 on 11). "A different time of day, not a different game."
- **Sheets and note: PASS WITH ADVICE.** After the check I changed only this note: its answers and results put in, and four things it found added or said better.
- By me: the previews, every sheet, the picture at full size, the tones quoted for the camera and `--shade` trials, a trial merge with `studio` at 27f640c (no conflict; nothing there touches this level or the tool).

## Not checked
- A real phone, sound, the Safari engine. D rendered a second time. S on the page.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** `start.jpg`, `door.webp`, `level.json` in `burrow/game/levels/blue-ice/`; the four sheets; `blue-ice-picture-S/` if you want it; this note, the patch and the kit (`handoff/critter-escape-picture-12-kit/`). If your tray work changed `level.json` meanwhile, take only the three keys `wayIn`, `doorPicture`, `doorway` from mine.
2. **Put the patch into the tool**, or `studio` cannot make D again. Without the option the tool draws what it drew before.
3. **Look at** `blue-ice-compare.jpg`, then `blue-ice-in-the-page.jpg`.
4. For a release: the site's worker keeps pictures, so its cache name must change with this one too.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` is untouched; setup ran READY in 131 s. The render tool on this branch is untouched too: its change is the patch.

## To make D again
On a machine set up from `studio` (about 18 minutes), in the clone: `git apply handoff/critter-escape-picture-12-render.diff`; copy `burrow/game/tools/render_level.py` into `/home/claude/work/critter/tools/`; there run
`python3 tools/render_level.py blue-ice --width 1075 --tiles --camy 692.2 --shade 5 --lining 2 --blue --out <a new png>`, then save the PNG with Pillow as `start.jpg` with `quality=87, progressive=True, optimize=True`. `--tiles` writes `door.webp` and `level.json` afresh. The full-size PNG is not in git.

## Decisions I made and why
- **692.2 and not 692.5** ("that floor + 2.5"): at 692.5 the tool would write 2330 rows instead of 2329 (foretold by `rows.py` of Level 16's kit).
- **The camera at the lowest floor, not lower or higher:** higher, and the bottom rooms show their floors; lower, see "the door seems to hang".
- **The smallest cure:** a larger change (floors of ice drawn as ice right to the back wall) would have let the usual camera and the forest stay. You asked for the smallest one.
- No `--deep`: nobody dies of a fall here. No `--murk`: no water. No `--fine`: with `--shade 5` no sun enters the caves. No `--door-wall`: the roof over the door is 101 units up.
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a notice.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- Budget: first viewer 83,000 tokens, builder 193,000, checker 203,000.
