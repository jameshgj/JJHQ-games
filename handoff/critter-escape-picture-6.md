# Critter Escape: the path-traced picture of Level 6 (`up-and-over`)
NOT READY: the last look, by a helper that did not make the picture, is running on the third render.

## Setup on this machine (first run of `toolkit/setup.sh` with Blender on a new machine)
One run, from a fresh clone of `studio` at `811ee12`, on 31 Dec 2026: `bash toolkit/setup.sh` (with Blender and assets).
It took **84 s** by its own count (1 min 24 s by the clock) and ended READY. Nothing in `toolkit/setup.sh` or
`toolkit/TOOLS.md` needed mending, and I changed neither.

    == self-test
    ok    Node 22 or newer (v22.24.0)
    ok    Chrome starts (Google Chrome for Testing 159.0.8154.112 )
    ok    puppeteer-core and esbuild
    ok    Python packages: numpy pillow scipy scikit-image opencv
    ok    Blender module (bpy)
    ok    ffmpeg
    ok    fonts Inter and DejaVu
    ok    outside assets (54 files)
    ok    rules_fair: 480 checks passed, 0 failed
    ok    pack of the game
          check_packed plays every level twice in headless Chrome; this takes a minute or more
    ok    check_packed: 62 checks, 0 failed
    ok    one tiny lemming frame (/home/claude/work/out/setup_selftest/lemming.png)
    setup took 84 s
    READY

What the machine had and what setup fetched:
- The machine: Ubuntu 24.04.5, 2 cores (Xeon 2.1 GHz), 8 GB memory, 60 GB free, no graphics chip. The same kind as the lead's.
- Already on the image: Node 22.24.0, Python 3.13.18, Chrome for Testing 159.0.8154.112 at `/usr/bin/google-chrome`, ffmpeg
  6.1.1, the fonts, numpy 2.5.3, Pillow 13.0.0, scipy 1.18.1, scikit-image 0.26.0, opencv 5.0.0.
- Fetched by setup: `bpy` 5.3.1 (pip), `puppeteer-core` and `esbuild` (npm), and the 54 Poly Haven files (259 MB).
- One warning in the lemming frame's log and in every render log, harmless: `CUEW initialization failed` (Cycles looks for
  a graphics chip, finds none and renders on the processor).

## Done
The picture of Level 6 is in `burrow/game/levels/up-and-over/` on this branch:

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 82: the highest that fits (quality 83 is 404,187 bytes) | 388,212 bytes |
| `door.webp` | 430 by 214: the door ajar and open, two tiles of 215 by 214 | 5,738 bytes |
| `level.json` | `wayIn`, `doorPicture` and `doorway` added by the render tool; nothing else differs (`pictureWidth` was 1075 already) | 1,374 bytes |

- Render time: 727 s for the picture, 39 s and 38 s for the two door tiles, **916 s in all** (15 min 16 s) with the scene
  build and the alignment pass, on two cores.
- Misalignment: **1.80 level units at worst** (limit 3; Turn Back's was 2.24). That is map edge to picture edge, at x 450,
  y 560, the foot of the cave's right wall. Picture edge to map edge: 1.50 at worst (x 134, y 324, a bump on the snow
  surface). Median 0.5 both ways; 0.18% of pixels disagree. `align.py` gives the same 1.8 and 1.5.
- `node tests/sim.mjs up-and-over`: ten home, the same line before and after
  (`{"home":10,"lost":0,"out":0,"time":34.609,"over":true,"passed":true}`).
- The packed page plays the level with its picture: `check_packed` 62 checks, 0 failed.
- The sheet: `burrow/playtests/2026-12-31-pictures/up-and-over.jpg`.

## What did not read right, and what I did about it
I rendered the level three times. Only the inside of the cave differs between the three (measured, see Checked).

1. **Picture A, as `tools/render_level.py` renders it: the cave looked half full of snow.** The cave is 125 units tall. The
   sun stands in front, up and to the left, and its light falls 1.58 units for each unit it goes back, so in any cave taller
   than about 63 units it lights the lower back wall. That lit wall is as white as the cut snow round the cave (214 against
   221, of 255), with a sharp top edge: it reads as a bank of snow standing in the cave, just where the band walks and
   builds. The gap under it read as a slab of ice to walk across. This is "ground where there is none".
   What I did: a new option on a COPY of the render tool, `--shade 32`. Inside caves the sun's own light then falls only
   on floors, and no further than 32 units back (the back wall stands 36 to 44 back). An unseen sheet across each cave
   mouth stops the sun's rays and nothing else; sky light is untouched. The cave becomes one blue hollow with a white
   floor, as in the mock-up James approved. That was picture B.
2. **Picture B: the gap read as dark blue water.** The tool makes the back wall of a hollow cut into ice out of ice, and in
   shade that ice is deep blue. The helper that checked B said "pool" before "gap" (about 70% sure a new player would too),
   and Level 7's deadly water is drawn just so in the mock-up.
   What I did: a second option, `--lining 2`. Where air is cut out of ice, the ice is treated as a lining: further than
   2 units from the ice that is left, the back wall is the snow the ice lies in. The gap now shows the cave's own blue
   behind it, with pale ice down its sides and under its floor. That is picture C, **the one in the level folder**.

Both options are in `handoff/critter-escape-picture-6-shade.diff` (about 40 lines added to
`burrow/game/tools/render_level.py`). I did NOT apply it: the tool is not my file. Without the options the tool makes
picture A. All three are side by side in `burrow/playtests/2026-12-31-pictures/up-and-over-compare.jpg`.

Smaller things that are not quite right and that I left:
- The white floor strip stands 4 to 6 units above the collision floor (the floor seen going back). It is so on every level.
- The right wall of the low part shows a pale side face about 2.6 units wide.
- At full size only: a faint colour drift in the sky, and evenly beaded joints in the bedrock (the tool's look, as on
  the first five).
- The page's burrow mound spills a little over the foot of the cave's left wall (the page's drawing, not the picture).

## Not done
- "The older five" was not in my prompt: no re-encoded copies were made.
- The full-size PNGs are not in git (4.2 MB each). To make C again, with the patch applied (about 15 minutes):
  `cd /home/claude/work/critter && python3 tools/render_level.py up-and-over --width 1075 --tiles --shade 32 --lining 2 --out /home/claude/work/out/art6/up-and-over.png`,
  then save the PNG with Pillow as `start.jpg` with `quality=82, progressive=True, optimize=True`.

## Checked (what, how, by whom, the numbers)
"Helper" is the Sonnet helper that ran the renders. "Checker" is an Opus helper that made nothing.
- Setup: its own self-test, above.
- Misalignment of C: the render tool's own measure and `align.py` (helper): 1.80 and 1.50.
- Misalignment by a second method, the cave's outline found from the picture's colours (checker, on picture B, whose
  outline is the same): roof 1.35, left wall 1.03, the wall that steps down 0.90, the gap's sides 0.25 to 1.0 and its
  bottom 1.5 to 1.75; roof and right wall of the low part 2.61 (3.09 at its strictest setting, which it put down to the
  pale side face). It could not measure the floor line (white on white).
- `sim.mjs` (helper, and again by the checker): ten home, unchanged.
- Packed page (helper; the checker packed afresh and ran it again): 62 ok, 0 failed.
- `start.jpg` (helper; the checker re-encoded the PNG): quality 82 gives the shipped bytes, quality 83 is over 400,000.
- JPEG against PNG, on C (me): the 8-pixel block averages are off by 1.9 levels of 255 at most in the sky and 1.4 on snow
  (typical 0.4 to 0.7). The checker's figures on B: typical error 0.88 in the sky, 1.2 on snow. Neither of us saw banding
  or blocks at phone size; at full size the checker saw a faint colour drift in the sky.
- Door tiles: the tool's "mean difference from the picture round the door" is 0.94 (ajar) and 1.37 (open) of 255. No
  seam, shift or colour step in the sheet or in the page shots (me, checker).
- The three pictures outside the cave (me): A against C and B against C differ by 5 of 255 at most, and no pixel by more
  than 8.
- The look, by me, at phone size and full size: stone as stone; ice as ice (pale, with cracks and a rim, not streaks); no
  water on this level and nothing that reads as water in C; no deadly shaft on this level; the door plain to see.
- The look by the checker, on A and B without being told which was which: it chose B and ruled A out (the snow bank, the
  slab). On B: door, stone, snow, sky and mood passed; its one real fault was the gap as water, which C answers.
- The level in the page (me, checker): page shots at 390 by 844 from headless Chrome, in
  `burrow/playtests/2026-12-31-pictures/up-and-over-in-the-page.jpg`. Feet land on the floor line, the steps clear the
  gap, the open door sits right.
- The branch (checker): only the files listed below changed; `mask.bin` and `blueprint.json` untouched.

## Not checked
- A real phone, other screen sizes than 390 by 844, a real new player. "Reads as" is the judgement of two viewers.
- `--shade` and `--lining` on any other level. I only drew where the shade would lie on Levels 3, 4, 7 and 8 (no render):
  floors come out clean; the right-hand walls of tall rough shafts may keep small sunlit flecks.
- The page with picture A or B in it.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
To merge:
- `burrow/game/levels/up-and-over/start.jpg`, `door.webp`, `level.json`.
- `burrow/playtests/2026-12-31-pictures/up-and-over.jpg` (the sheet), `up-and-over-compare.jpg` (A, B, C),
  `up-and-over-in-the-page.jpg`, and `up-and-over-picture-A/` (`start.jpg` 385,479 bytes, `door.webp` 5,654 bytes).
- `handoff/critter-escape-picture-6.md`, `handoff/critter-escape-picture-6-shade.diff`.

To look at by eye: the comparison first, then the sheet.

Yours to decide:
1. **Whether the patch goes into `tools/render_level.py`.** Until it does, the picture in the level folder cannot be made
   again from the repository. `git apply handoff/critter-escape-picture-6-shade.diff` applies cleanly at `811ee12`; with no
   option given the tool renders as before. Levels 7 to 10 all have caves taller than 63 units, so their picture chats will
   meet the same sunlit wall. The older five were rendered without it; their tall open shafts have sunlit back walls.
2. **If you would rather have the picture as the tool renders it:** copy the two files from `up-and-over-picture-A/` over
   those in the level folder. `level.json` is the same for all three pictures.

Also seen, not mine to mend: `tools/pack.mjs` still writes every level's picture into `index.html` as well as beside it
(6.5 MB), so the 400 KB limit saves nothing there until the page fetches its pictures one at a time.

What it cost: three full renders (17, 17 and 15 minutes), four test crops and one alignment-only pass (2 to 5 minutes
each). Helpers: Sonnet about 59,000 tokens for its first round (later rounds not reported to me), Opus checker 108,000
for its first round.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing that needs him. If the lead wants his eye on one thing, it is `up-and-over-compare.jpg`: A or C.

## Tools added
- None installed. `toolkit/TOOLS.md` and `toolkit/setup.sh` are unchanged.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned
  it as told and went on. Pushing works.
- Commit messages carry no link to this chat: the repository is public, and a chat link is a private link.
- No pull request: `WORKERS.md` says the lead fetches the branch, and a pull request would send James a notice.
- "At most 400 KB" read as 400,000 bytes. Read as 409,600 it would allow quality 83.
- I used a patched copy of the render tool, kept outside the game folder, rather than hand over a picture I knew read
  wrong. The brief asks what I did about what does not read right, and it lets me write the picture, not the tool. The
  tool is untouched and the change is offered as a patch.
- Files beyond the brief's list, all in my own two folders: the comparison, the page shots, picture A's two files (so that
  choosing A costs no render) and the patch.
- Helpers: Sonnet at medium effort ran the renders, the measurements and the sheets; Opus checked; I briefed, judged by
  eye and wrote this note.
