# The scripts behind picture 12 (blue-ice)
They grew out of the kit of picture 16. The job's folder (`R` below, with `before_blue-ice/`, `full/`, `pack/`) and the game
they read (`/home/claude/work/critter`) are written into them. `pageshots.mjs` needs puppeteer-core and Chrome.

| script | what it does |
|---|---|
| `full.sh` | the two full renders, one after the other: D (the patched tool, `--blue`), then S (the tool unchanged) |
| `files.py <png> <level folder>` | `start.jpg` at the highest quality of at most 400,000 bytes; what differs in the level folder from the copy kept before |
| `ruler.py <picture> <level folder>` | the walking lines, ceilings, both sides of every opening, lid undersides and room walls, found again on the finished JPEG |
| `reading.py NAME=<picture>... --out` | at 390 wide: colour of the three rows under every walking line, of the openings, the ice beside them and the back walls |
| `tiles.py`, `door_measure.py` | the door ajar and open laid over the picture; how much the page cuts off a critter going in |
| `pack.sh <level folder> <pack folder>` | packs every level that has a folder and runs `check_packed` |
| `pageshots.mjs <pack> <out>`, `moments.mjs` | nine page shots, each at a moment found from the game's own state; the ninth is a second game with a dig at lid A |
| `sheet1.py`, `sheet_compare.py`, `sheet_reading.py`, `sheet_page.py` | the four sheets |
| `common.py` | shared: sizes, the map, the tiles, text that must fit its column |

The slant at lid 3 is through in less than one step of the page's clock, so shot 5 is taken of the critter dropping under it.
