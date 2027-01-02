# Critter Escape: the path-traced picture of Level 16 (`over-the-ice`)
READY: picture D fits the ground (2.12 units at worst, limit 3), the newest page plays the level on it with all ten home, and an Opus helper that made none of it passed it (1 Jan, 18:20 Pacific).

## For the lead, first
- **Picture D is in the level folder:** your standard look with `--fine`, and two numbers changed for this level: `--shade 36` instead of 32, and `--camy 254.4` instead of the tool's own 254.5. Tool unchanged, nothing set by hand.
- **Why 36.** With 32 the door seems to hang: the lit snow begins 3.6 units below its foot, and between them lies floor in the shade, as blue as the wall. The checker, cold, named it the worst flaw of the picture (4 of 10). With 36 it is
  1.8, as on Level 7 (2.2) and Level 9 (1.4), and the checker gives it 1. The price: the lit edge of every floor is some 2 units deeper, and two small steps in it grow (the ridge at x 138 from 1.3 to 3.1 units, the left end of the room's
  floor from 3.6 to 5.4). Nothing else differs. Look at `over-the-ice-compare.jpg` first.
- **If you would rather have 32:** picture S is complete in `burrow/playtests/2027-01-levels-11-20/over-the-ice-shade-32/` (`start.jpg`, `door.webp`, `level.json`): copy it over, no render needed.

## For the chats that render the levels still to come
- **A picture one row short** (the fault of Level 17) can be seen before the render: `python3 handoff/critter-escape-picture-16-kit/rows.py <level>` says how many rows the tool will write and which `--camy`, a tenth of a unit away, gives
  all 2329. Then no row has to be doubled and no number moved. **Levels 14 and 18 are such levels:** `the-scout` wants `--camy 300.40`, `both-sides` `--camy 229.40`. Levels 12, 15, 19 and 20 come out whole at the tool's own height.
- **A door that seems to hang over a snow floor:** `--shade 36`. The back wall stands 36 to 44 back, so 36 is the most one can take before the sun could touch it. Try it on the door alone, 2 minutes:
  `--view <door x - 82>,<door y - 90>,170,110 --width 381 --no-check`. Level 6's door has the same gap (4.2 units).
- **`--fine` is worth having in a level all of snow, too.** Without it the sun slips past the ledge's end and leaves a pale scratch on the shaft's back wall (x 172 to 180, y 434 to 454). Otherwise it only takes a little sun from the ridge's
  right end (x 150 to 160, which makes a small step there) and from three places at the back of the lower floor.
- **`--deep` goes by length, not by danger.** It would find the tall cave behind the ice wall (229 units from roof to floor; nobody ever falls there) and blacken it beside the door. If nobody dies of a fall in your level, leave it out.
- All the caves at the picture's own scale, `--view 0,240,480,300 --width 1075 --spp 14 --no-check`, take 7 minutes, a full render 22. The kit's `rerun.sh` does every step after a render in one go (4 minutes).

## Done
In `burrow/game/levels/over-the-ice/` on this branch (the ground and every other file there are untouched, byte for byte):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 77: the highest that fits (78 is 410,290 bytes) | 398,904 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 6,606 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already) | 1,351 bytes |

- Made with `--width 1075 --tiles --shade 36 --lining 2 --fine --camy 254.4`. Render time on two cores: 1,053 s the picture, 50 and 47 s the door, **1,302 s in all**.
- Misalignment, the tool's own measure: **2.12 level units at worst** (limit 3), map edge to picture edge, at x 356, y 400, the corner where the room's floor meets the ice wall. The other way 2.00, at x 158, y 375, the top of the ledge near its
  end. Median 0.5, 99% within 1.5, 0.41% of pixels disagree. No place is over 3, so this map has no specks to explain. (S: the same numbers.)
- `node tests/sim.mjs over-the-ice`: ten home, 50.391 s, as before. `check_packed` on this branch, 15 levels: 87 ok, 0 FAIL. On the newest page (`studio` at de01b6c, 18:09, all 20 levels) with these three files: **112 ok, 0 FAIL**, this level
  ten home at 1x and at 4x.
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `over-the-ice.jpg` (the sheet you asked for, with Levels 7, 9 and 10 and the sketch beside it), `over-the-ice-compare.jpg` (S and D), `over-the-ice-in-the-page.jpg` (eight page shots).

## Does it show the level's one contrast, snow above and ice below?
Yes. Two Opus viewers looked cold, at phone size first: the first at a crop of the caves, the second (the checker, who knew only the jobs and where the lemmings come out) at the whole picture S. Of 100 points for the right reading they gave the
room's snow wall 88 and 93, the ice under it 93 and 93, the ice wall 94 and 96, the hanging ice 94 and 95, the hollows 80 to 84 and 82 to 86 (62 at one spot right under the ledge, 86 at full size). Both found the way: up on the ice step, then
through the white wall above it. The second also named the pit and what the Guard is for. Neither took ground for open or open for ground. Nobody has seen D itself cold.

## What is still not quite right, most serious first
- **Ice and hollow are both blue and equally light.** The cave walls are the palest of the five levels compared (lightness 69 of 100; the others 60 to 67), because lit floors lie all along them; elsewhere the ice is 2.5 to 10 lighter than the
  hollow. The greener tint, the pale rim and the cracks part them. Weakest at the thin ledge and the tip of the hanging ice. The checker: 76 of 100 for this pair, 82 for all materials.
- The ledge ends 18 units above the ridge's edge, two thirds of a door's height; the first viewer could not tell whether a lemming fits (4 of 10, its worst). They pass in front of it. The foot of the ice wall juts out over a thin tongue of snow.
  Both are the ground's shape, which is final.
- The two small steps named above. Both are shadows (the hanging ice's, the wall's), but they look a little rubbed out.
- A thin double line, like pencil, where the ice at both edges of the picture meets the hollow (x 15, y 300 to 460; x 464, y 310 to 515), and a weaker one along the hanging ice.
- The white critter with the teal hat is the faintest of the nine coats: 21% of its outline melts into the pale wall of the lower cave, 28% while it falls down the shaft. Hat, scarf and eyes carry it.
- As on every level: the broken grey line under the snow's lip, a step of tone where the snow's layers cross a back wall (here y 356), cracks like hairs in the ice, very plain snow, and far down green plants in the gravel and toothed joints in the rock.
- In the page, not the picture: a thin pale line at both mouths of the dug tunnel.

## Checked (what, how, by whom, the numbers)
"Builder": a Sonnet helper. "Checker": an Opus helper that made none of it, cold first (on S), then the facts on D with its own scripts, from a fresh clone of this branch at 8834d13.
- **Branch** (checker): 24 files, all in the allowed places; `level.json` gains the three fields only; the ground files are `studio`'s; no key, link or address in a file, a picture's metadata or a commit; a trial merge into `studio` at de01b6c has no conflict.
- **`start.jpg`** (checker): byte for byte its PNG at quality 77.
- **Fit** (checker, its own ruler on the finished JPEG, 29 edges, 2,064 lines): median 0.65, 95% within 1.9, 99% within 2.8. The places the level depends on: the snow wall 0.5 at most, the ice step 0.8 (face) and 1.25 (top), the ledge's end 1.8, the
  ridge 2.15, the hanging ice's tip 2.2, the floors 2.15, the ice wall's face 2.7 (the worst). Two lines over 3 were the ruler's. Where ice meets a hollow it is good to about 1.5 only, the colours are so near; there the map was laid over enlargements and lies on the drawn edges.
- **Play** (checker): by its own touches in real time ten home in 50.0 s at 390x844 and at 360x640; without a Guard, out through the pit, ten home in 69.6 s. No errors.
- **In the page** (checker and builder): feet 0.9 above to 0.8 below the floor; the stair clear of the wall behind; the tunnel meets the ice step cleanly; all nine coats can be read everywhere.
- **The door** (checker, on the page's own canvas): the page begins to trim a critter at 69% of its size and takes 3 to 7% of it, over 1 unit for one frame (Level 7, worked out: 75%, 11 to 14%). No seam and no jump as it opens; the tile's border is 2.3 of 255 off at worst.
- **D against S** (checker and me): different in six strips at the back of the floors and nowhere else; no sun on a back wall, no new scratch.
- **Bands** (checker): none in sky or snow, also with the contrast raised three times. **One world** (checker, against Levels 7, 9, 10, 11): snow and ice the same to the eye and by measure, cave walls paler as said above.
- **Sheets, this note, the kit** (checker): it found one script missing from the kit, one wrong sentence here and some kinder than the facts; all mended since. I then ran the kit's `rerun.sh` from the clone: the same `start.jpg` and main sheet, byte for byte (`door.webp` and `level.json` come from the render itself).

## Not checked
- A real phone, sound, the Safari engine. Picture D rendered a second time. The mended kit and this last version of the note, by anyone but me.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** `start.jpg`, `door.webp`, `level.json` in `burrow/game/levels/over-the-ice/`; the three sheets; `over-the-ice-shade-32/` only if you want it on `studio`; this note and its kit.
2. **Look at** `over-the-ice-compare.jpg`, then `over-the-ice-in-the-page.jpg`.
3. About the level, not the picture: in 3 of the checker's 5 games by touch one critter slipped past the Guard into the pit (9 home: passed, but not all ten). After a stair begun near x 335 two of them walk side by side. Level 16's note knows one such stair.
4. For a release: the site's worker keeps pictures, so its cache name must change with this one too.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` and the render tool are untouched. Setup ran READY in 137 s.

## To make it again
On a machine set up from `studio` (about 22 minutes), in `/home/claude/work/critter`:
`python3 tools/render_level.py over-the-ice --width 1075 --tiles --shade 36 --lining 2 --fine --camy 254.4 --out <a new png>`, then save the PNG with Pillow as `start.jpg` with `quality=77, progressive=True, optimize=True`. `--tiles` writes `door.webp`
and `level.json` afresh. S: the same with `--shade 32`. The full-size PNG (4.6 MB) is not in git. The tool on `studio` has changed since (deep drops, water in stone); this level has neither.

## Decisions I made and why
- D rather than S in the level folder: you wrote `--shade 32` always, and I changed that one number because the door is what a player looks for, the builder had noted the gap and the checker named it first, and the cure is the tool's own option.
  S is beside it if you see it otherwise.
- No `--deep`, `--murk`, `--water`, `--door-wall` or `--pit`: no deadly drop, no water, the roof over the door is 76 units up, no pit open to the sky.
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a message.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
