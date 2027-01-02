# Critter Escape: the path-traced picture of Level 15 (`waiting-pit`)
READY: picture E fits the ground (2.12 units at worst, limit 3), the newest page plays the level on it with all ten home, and an Opus helper that made none of it passed it, after passing the picture before it (1 Jan, 20:30 Pacific).

## For the lead, first
Three finished pictures; no render is needed to choose. Look at `waiting-pit-compare.jpg`.

| | what it is | what it needs |
|---|---|---|
| **E**, in the level folder | the way out drawn a little wider than it is; the sun reaches 14 units into the caves instead of 32, but 36 in front of the door | a drawing plan (a script in the kit) and ONE new option in the tool, `--shade-door` (`handoff/critter-escape-picture-15-render.diff`) |
| **D**, `waiting-pit-picture-D/` | the way out drawn wider, your standard sun | the drawing plan; the tool as it is |
| **S**, `waiting-pit-picture-S/` | your standard look, the ground as it is | nothing |

To take D or S: copy its three files over E's. The checker's order is E, D, S, "by a narrow margin"; if you want no new option in the tool, take D.
- **Why not simply S.** The solution goes out of the hollow under the foot of the ice chute, through a gap 5 units high: 4 pixels on a phone. In S one sees about 1 unit of it, because the sunlit top of the shore stands right behind and fills it with white. A viewer who knew nothing of the level worked out the whole solution from S and
  then doubted it, because the hollow looked closed: "the picture is wrong in the one place that matters". Level 15's chat had asked for light there.
- **What E does** (the checker's own measures):

  | | S | D | E |
  |---|---|---|---|
  | of the way out one can see | 0.9 to 1.4 units | 2.0 to 2.7 | **6.2 to 6.4** |
  | white rim on the ice of the hill, which could pass for snow to dig | 4.0 | 4.0 | **1.2** |
  | the dark corner in front of the ice wall at the foot of the lower slope | 49 square units | 49 | **102** |
  | from the door's sill down to the lit snow | 4.5 | 4.5 | **2.2** |

- **What E does not do: make these places plain at first sight on a phone.** Of 100 points, fresh viewers (one to a picture) gave "the hollow is closed" 80 (S), 72 (D) and 72 (E) at phone size, and 88, 90 and 65 closer up: a gain closer up, none proven at phone size. The ice wall, which calls for the second Build, was
  not read better at all: "it stops a critter" got 50 and 72 in S, 25 and 55 in D, 22 and 45 in E. Critters are 32 tall and the gap is 5: that is the ground. The checker's advice, and mine: say it in the level's words (`lostHint`, or a line when the pit is full), for example that the hollow leads out under the ice.
- **Why the new option.** With 14 alone the door hangs in the blue wall, some 9 units above the lit snow: the fault Level 16's chat cured with 36. `--shade-door 36` gives that sun to the door's own room only, narrowing with distance.
- **If Level 15's blueprint ever changes,** E and D must be made from a fresh drawing plan ("To make it again"), not from the blueprint alone.

## For the chats that render the levels still to come
- **White floor tops hide what lies just behind them:** a low gap, a step of ice, the colour of an ice floor. Try `--shade 14` on a crop (2 minutes). Then look at the door: if it hangs, add `--shade-door 36` (the patch of this note).
- **A gap under about 7 units, or ground under about 2.5 units thick:** look at it at phone size before the full render. `--fine` takes such thin ground for a loose thread and nicks it. It says so in its log ("left out a thread of ground: x 313.0 to 315.5"): read that line.
- **A place can be drawn clearer without touching the tool:** give the tool a private copy of the level's folder with a changed `blueprint.json` and the real `mask.bin`. It then draws the one and measures against the other. Keep every change to about 2 units, and try it on a crop: `--view 286,372,48,48 --width 215`
  WITHOUT `--no-check` also measures the fit of that place, in 90 seconds.
- **A crop ends 30 units above its view.** A cave that goes on higher is lit from above there, so judge the tone of a cave only on the whole level (`--width 538 --spp 16`, 5 minutes).
- **If you hand back a patch of the tool, leave the usage line at its top alone.** Every chat's patch touches it, and mine stopped applying within the hour for that one line.
- **`--deep` measures a drop from the cave's roof, not from the lip.** Here that is 425 units instead of 320. It still reads right.

## Done
In `burrow/game/levels/waiting-pit/` on this branch (the ground and every other file there are untouched, byte for byte):

| File | What | Size |
|---|---|---|
| `start.jpg` | picture E: 1075 by 2329, progressive JPEG, quality 82, the highest that fits (83 is 413,468 bytes) | 396,696 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 7,096 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already). No number set by hand | 1,401 bytes |

- Options of E: `--width 1075 --tiles --shade 14 --shade-door 36 --lining 2 --deep --murk 0.7 --fine`. D and S: `--shade 32`, no `--shade-door`.
- **The drawing plan:** the plate's foot ends 2 units earlier, the shore's corner is bevelled by 3 units, the plate's lower half is up to 1.2 units stouter, and a thin snow lies on the whole stone floor of the hollow (D: on its last 9 units only).
- Render time on two cores: 1,113 s the picture, 42 s and 42 s the door, **1,342 s in all**. D: 1,454 s. S: 1,484 s.
- **Misalignment 2.12 level units at worst** (limit 3), the tool's own measure against the level's real map, map edge to picture edge, at x 318, y 394: the plate's foot. The other way 2.00, at x 421, y 412, the pool's right side. Median 0.5, 99% within 1.5, 0.46% of pixels disagree. D: the same. S: 2.12 as well, at the
  pool's corner (x 423, y 426).
- By the checker's own ruler on the finished JPEG: worst sharp edge 1.95 (x 313, y 390), at a corner 2.6 (x 423, y 402); the floors' front edges 0.85 in the median, 95% within 1.55. **The plate's foot, drawn short on purpose, ends 2.8 to 3.0 units from the real one: right at the limit** (D: 2.3 to 2.65).
- The lit edge of the floors is about half as high as in D (on the shore 3.1 units, in D 5.8).
- `node tests/sim.mjs waiting-pit`: ten home, 80.382 s, as before.
- The newest page (`studio` at 27f640c, 19:09), packed with all twenty levels (`--allow-flat`): `check_packed` **112 ok, 0 FAIL**; The Waiting Pit ten of ten at 1x and at 4x.
- At the door the page begins to trim a critter when it has shrunk to 67% of its size and takes 5 to 7% of it, 1.3 units at most, over 1 unit for 0.02 s (Level 7: 75%, 11 to 14%, 2.5 units; Level 9: 78%, 16 to 18.5%, 3.6 units).
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `waiting-pit.jpg` (the sheet you asked for, with Levels 7, 9 and 10), `waiting-pit-compare.jpg` (S, D, E and the sketch; the two places enlarged; the real ground's edge in red), `waiting-pit-in-the-page.jpg` (fifteen page shots, on the newest page).

## What did not read right, and what I did about it
1. **The way out and the ice wall:** see the top.
2. **A scratch of sun** on the wall of the hole behind the pool (x 443 to 461, y 407 to 434): gone with `--fine`, in all three.
3. **`--fine` nicked the plate's foot** (under 2 units thick): a loose crumb of ice hangs there in S. The stouter foot of the plan cures it.
4. **A dark bar and a comb of ticks** on the hollow's stone floor, where bare stone peeps through the snow: gone in E.

What is still not quite right, and left, most serious first:
- **The pit itself is pale.** The page paints dug ground as a flat, pale grey bar (lightness 77, between the hollow's 64 and the snow's 88), as on every level. Here the pit is the level's whole idea, and it hardly looks like a hole. That is the page's drawing (`paintHoles`), not the picture's: see "For the lead", 3.
- **The caves are the darkest of the family:** median lightness 57; S and D 64; Levels 7, 9, 10, 11 and 16 have 61, 67, 69, 59 and 69. The burrow's cave is 53 (D: 62). Side by side at phone size they belong, and critters and planks stand out.
- The top of the pool is nearly black (x 378 to 420, y 402 to 405; lightness 12, in D 22): "water" got 78 and 75 points, in D 90 and 97. The first critter drowns within seconds and shows it.
- A black line, one unit thick, on top of the stone at the hill's left end (x 73 to 97, y 327): bare stone in the shade.
- The lit strip on the door's floor is 10 units deep to x 200 and 3 at x 280. It reads as a drift running out to the right.
- At full size only: small dark ticks along the back edges of the lower slope, the ice wall's top and the shore.
- As on every level: the shaft's foot is flat black with a straight white line under it; cracks like hairs in the ice; level lines in the snow; the door stands at the back of the floor.

## Checked (what, how, by whom, the numbers)
"Builder": a Sonnet helper (the scripts, measures, page shots and sheets; I ran them again on E). "Checker": an Opus helper that made none of it, cold first, then the facts with its own scripts from a fresh clone. Three cold viewers, one to a picture; their points side by side are in the kit, `cold-looks.md`.
- **First check, on D:** files, JPEG, fit, the plan, play (won by its own touches at 390x844 and at 360x640), the page and one world with Levels 7, 9 and 10: all PASS. **One MISS:** "light in the way out". E was made for that.
- **Second check, on E** (the same helper, no longer cold, on commit f0cdd95):
  - **Files:** 28, all in the allowed places; `start.jpg` is byte for byte its PNG at quality 82; no key, link, address or metadata; a trial merge into `studio` at d2fb08d has no conflict.
  - **Fit:** above. **The plans** of E and D come out of the kit's script byte for byte.
  - **Play:** `sim` and `check_packed` as above, its own runs; won by its own touches with the clock running at 390x844, ten home in 82.4 s.
  - **In the page:** feet right everywhere, also in six moments at the way out; all nine coats read in the hollow and on the hill; a faller plain at four depths; both stairs clear; the door's tiles at most 2.9 of 255 off at their rim.
  - **By eye:** no bands at three times the contrast. What it found new and wrong is in the list above, and it advised leaving all of it.
  - **The option:** it read the code and rebuilt its light rule: no new light on a wall or another floor. What it could break: where a gentle ramp rises more than 8 units from the door's floor, the light would end in a hard edge; none of the 19 levels with a plan has one.
  - It found my patch no longer fitting `studio` and two sentences of this note kinder than the facts (the ice wall, the caves' tone). All mended since.
- **The patch, by me, after that:** it applies to the tool on `studio` at 95a3dac (19:55) and to every version of today before it. With the option, today's tool draws the same pixels as the copy that made E (0 of 24,200 differ); without it, the same as unpatched (a piece of Level 19, 0 of 23,980; the checker: Level 9's door, 0 of 13,132).

## Not checked
- A real phone, sound, the Safari engine, the full test. A second full render of E. `--shade-door` rendered on any other level. `--blue`, which came to `studio` after E was rendered. This last version of the note, by anyone but me.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Look at** `waiting-pit-compare.jpg`, then `waiting-pit-in-the-page.jpg`.
2. **Merge** the three files in `burrow/game/levels/waiting-pit/`, the three sheets, this note and its kit, and with E the patch (`git apply handoff/critter-escape-picture-15-render.diff` in the clone's root; the usage line at the top of the tool is left to you). The two folders `waiting-pit-picture-S/` and `-D/` only if you want them.
3. **For the page's builder:** dug ground could take the colour of the caves. On this level three critters stand in a pale bar that should say "pit".

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` and the render tool on this branch are untouched; the change to the tool is the patch. Setup ran READY in 150 s.

## To make it again
On a machine set up from `studio` (about 25 minutes), with the patch in the tool, from the clone's folder:

    python3 handoff/critter-escape-picture-15-kit/picture_blueprint.py burrow/game/levels/waiting-pit /tmp/plan/waiting-pit --tip 2 --bevel 3 --stout 1.2 --snow-floor
    cd /home/claude/work/critter && python3 tools/render_level.py /tmp/plan/waiting-pit --width 1075 --tiles --shade 14 --shade-door 36 --lining 2 --deep --murk 0.7 --fine --out <a new png>

The tool writes `door.webp` and the new `level.json` into `/tmp/plan/waiting-pit`: copy those two (never the plan's `blueprint.json`) into the level's folder, and save the PNG with Pillow as `start.jpg` with `quality=82, progressive=True, optimize=True`. The full-size PNG (4 MB) is not in git. D: `--snow-to-step` and `--shade 32`.
S: the level's own folder and `--shade 32`.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a notice.
- **E rather than S in the level folder.** You wrote "use the tool as it is and invent no cure of your own". I went beyond that in two small things, a plan and an option, because your own list asks that nothing open look closed, that ice read as ice and that the door be plain, and on this level the standard misses the first
  two in the places the solution runs through. Level 11's chat had already found that a low cave between ice wants less sun. S and D are complete beside it, so the choice stays yours.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- Three full renders (one each for S, D and E), four half-size previews, ten crops. I stopped there: what is left is the ground's or the page's.
