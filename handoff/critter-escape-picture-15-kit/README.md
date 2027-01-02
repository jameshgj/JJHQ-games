# The scripts behind picture 15

As they were used. The level's name, its places and the folder `/home/claude/work/out/art15` are written in; only `camrows.py` works for any level as it is.

| file | what it does |
|---|---|
| `picture_blueprint.py` | **needed to make pictures D and E again**: writes the private drawing plan (a copy of the level's blueprint with the way out drawn wider). It never changes the level's own files |
| `gapcheck.py` | what such a plan changes, cell by cell, and how far the real ground's edges are from the drawn ones. Run it before any render |
| `camrows.py <level>` | says before a render whether the PNG will have 2329 rows or 2328, and which `--camy` near the tool's own gives 2329 (Level 16's `rows.py` does the same) |
| `after-render.sh` | everything after the render in one go: `encode.py`, `sim`, the pack, `check_packed`, the page shots, the door's frames, the sheets |
| `encode.py <png> <level folder>` | `start.jpg` at the highest quality of at most 400,000 bytes; what differs from the copy in `before/` |
| `ruler.py <jpg>` | the ground's edges found again on the finished JPEG: the nearest clear edge and the strongest one, per border |
| `tones.py NAME=start.jpg` | lightness of named places, beside the caves of Levels 7, 9, 10, 11 and 16 |
| `shots.mjs <pack> <out>` with `lib.mjs` | 21 page shots, each at a moment found from the game's own state, whole screen and close up |
| `door_strip.mjs`, `strip.py` | one critter going in at the door, frame by frame, here and on Level 7 |
| `sheets.py main compare page` | the three sheets |
| `cold-looks.md` | what three viewers who knew nothing made of S, D and E, with their points |

Level 11's `door_measure.py` (what the page cuts off a critter at the door) was used unchanged.
