# The scripts behind picture 11

As they were used, so that the chats for pictures 12 to 20 need not write them again. Not general: the level's name, its
places and heights and the folder `/home/claude/work/out/art11` are written in. Copy them to your own folder (scripts in
`<folder>/scripts/`), change `R` in `common.py` and `lib.mjs`, the level's name, and the boxes given in level units.

| script | what it does |
|---|---|
| `files.py` | `start.jpg` from the full PNG at the highest quality of at most 400,000 bytes; what differs in the level's folder from the copy in `before/`; a sheet to look for bands in the sky |
| `ruler.py`, `checker_ruler.py` | the ground's edges found again on the finished JPEG, by colour, against where the map has them (the second is the independent checker's own) |
| `tiles.py` | the door ajar and open laid over the picture; the step at the tile's border |
| `tones.py` | mean brightness of named boxes (cave, ice, sky, snow) |
| `door_measure.py` | how much the page cuts off a critter going in, worked out from `leavingOf` in `engine/view.js` |
| `door_on_the_page.mjs` | the same, measured on the page's own canvas (the checker's; packs are looked for in `out/art11/check/`, and it imports the tests' library from a copy of the game there) |
| `shots_page.mjs`, `shots_door.mjs`, `shots_trees.mjs` | the page shots: play until something happens, zoom, shoot |
| `sheet1.py`, `sheet2.py`, `sheet3.py`, `strip.py` | the three sheets (the picture, the comparison, the page) and the door's frames |
