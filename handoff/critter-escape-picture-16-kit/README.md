# The scripts behind picture 16
`rows.py` works for any level. The others have this level's name, its places and the folder `/home/claude/work/out/art16` written in; they grew out of the kits of pictures 11 and 17.

| script | what it does |
|---|---|
| `rows.py <level folder's name> [camera height]` | says BEFORE a full render whether the picture will come out 2329 rows high or one short, and which `--camy` cures it (half a minute) |
| `rerun.sh <render's name>` | every step after a render in one go: the files, ten home, the pack and its page check, the measures, the page shots, the sheets. Makes a second render cheap |
| `files.py` | `start.jpg` from the full PNG at the highest quality of at most 400,000 bytes; what differs in the level's folder from the copy in `before/` |
| `ruler.py` | 33 edges of the ground found again on the finished JPEG by colour, against where the map has them; says which ones colour cannot measure |
| `tones.py` | lightness, chroma and hue of named boxes, here and on Levels 7, 9, 10 and 11 |
| `tiles.py`, `door_measure.py` | the door ajar and open laid over the picture; how much the page cuts off a critter going in, worked out from `leavingOf` in `engine/view.js` |
| `pack.sh`, `pageshots.mjs`, `moments.mjs` | the pack of every level that exists, with `check_packed`; eight page shots, each at a moment found from the game's own state (the moments are in `moments.mjs`) |
| `sheet1.py`, `sheet_page.py`, `sheet_compare.py` | the three sheets |
