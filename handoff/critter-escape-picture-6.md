# Critter Escape: the path-traced picture of Level 6 (`up-and-over`)
NOT READY: the picture is final and on this branch; the last check of the branch, by a helper that made none of it, is running.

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
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 82: the highest that fits (quality 83 is 404,052 bytes) | 388,100 bytes |
| `door.webp` | 430 by 214: the door ajar and open, two tiles of 215 by 214 | 5,702 bytes |
| `level.json` | `wayIn`, `doorPicture` and `doorway` added by the render tool; nothing else differs (`pictureWidth` was 1075 already) | 1,374 bytes |

- Render time: 712 s for the picture, 38 s and 37 s for the two door tiles, **897 s in all** (14 min 57 s) with the scene
  build and the alignment pass, on two cores.
- Misalignment: **1.80 level units at worst** (limit 3; Turn Back's was 2.24). That is map edge to picture edge, at x 450,
  y 560, the foot of the cave's right wall. Picture edge to map edge: 1.50 at worst (x 134, y 324, a bump on the snow
  surface). Median 0.5 both ways; 0.18% of pixels disagree. `align.py` gives the same 1.8 and 1.5.
- `node tests/sim.mjs up-and-over`: ten home, the same line before and after
  (`{"home":10,"lost":0,"out":0,"time":34.609,"over":true,"passed":true}`).
- The packed page plays the level with its picture: `check_packed` 62 checks, 0 failed.
- The sheet: `burrow/playtests/2026-12-31-pictures/up-and-over.jpg`.

## What did not read right, and what I did about it
I rendered the level five times. Only the cave differs between the renders (measured, see Checked). The first, the
second and the last are side by side, as A, B and C, in `burrow/playtests/2026-12-31-pictures/up-and-over-compare.jpg`.
C is **the one in the level folder**.

1. **A, as `tools/render_level.py` renders it: the cave looked half full of snow.** The cave is about 130 units tall (125
   in the blueprint). The sun stands in front, up and to the left, and its light falls 1.58 units for each unit it goes
   back, so in any cave taller than about 63 units it lights the lower back wall. That lit wall is nearly as white as the
   cut snow round the cave, with a sharp top edge: it reads as a bank of snow standing in the cave, just where the band
   walks and builds, and the gap under it as a slab of ice to walk across. This is "ground where there is none".
   What I did: a new option on a COPY of the render tool, `--shade 32`. Inside caves the sun's own light then falls only
   on floors, and no further than 32 units back (the back wall stands 36 to 44 back). An unseen sheet across each cave
   mouth stops the sun's rays; sky light passes. The cave becomes one blue hollow with a white floor, as in the mock-up
   James approved. That was B.
2. **B: the gap read as dark blue water.** The tool makes the back wall of a hollow cut into ice out of ice, and in shade
   that ice is deep blue. The checker said "pool" before "gap" (about 70% sure a new player would too): Level 7's deadly
   water is drawn just so in the mock-up. It also found the open gap and its ice hard to tell apart at phone size.
   What I did: a second option, `--lining 2`. Where air is cut out of ice, the ice is treated as a lining: further than
   2 units from the ice that is left, the back wall is the snow the ice lies in.
3. **The third render: the gap's floor looked like a little water.** It was still bare ice and mirrored the sky in wavy
   lines. The checker passed this render ("put it in as it is") with a mild doubt on that strip, and found the gap quieter
   and easier to overlook than in B. A fresh viewer said "pool" first at phone size.
   What I did: `--lining` also lays snow on the floor of such a hollow.
4. **The fourth render: a dark blob in the gap.** The gap now read as a gap, with a white floor. But its left wall threw
   a shadow 4 to 5 units wide on that floor, and a second fresh viewer took the shadow for a flaw (95% sure), in the
   picture and in the zoomed page.
   What I did: with `--shade` and `--lining` together no sun falls in such a hollow at all. The gap is one shaded notch
   with pale ice down its sides and under it. That is C. A third fresh viewer's first word for it was "pit".

How the three fresh viewers split 100 between open gap, pool of water, solid ice to walk on, and something else. Each saw
one render only and was told nothing:

| Render | First word | At phone size | In the page, being played | At full size |
|---|---|---|---|---|
| third | "pool" | 33, 45, 12, 10 | 66, 24, 4, 6 | 68, 20, 3, 9 |
| fourth | "tray" | 50, 24, 14, 12 | 80, 7, 4, 9 | 85, 4, 2, 9 |
| fifth (C) | "pit" | 66, 22, 8, 4 | 80, 14, 3, 3 | 84, 11, 2, 3 |

Both options are in `handoff/critter-escape-picture-6-shade.diff` (50 lines added to
`burrow/game/tools/render_level.py`). I did NOT apply it: the tool is not my file. Without the options the tool makes A.

What is still not quite right in C, most serious first:
- The inside of the gap is the darkest, most saturated blue in the picture, with a flat bottom edge. The last fresh viewer
  thought it could still be taken for deep water in a tank (60% sure that is a real doubt), and at phone size about a
  fifth of its hundred went to "pool".
- The gap shows no floor of its own, only a thin light line at its bottom: the price of keeping the sun out of it.
- The gap looks shallow, about half the door's height: a step down, not a trap. It is 12 units deep in the ground, which
  is final. The ice is a neat square-cornered U where the cave's other edges are rough: also the ground's shape.
- A darker column rises from the gap into the back wall above it (less light bounces there).
- At full size: small strong-blue marks on the gap's inner sides (its ice walls, in shade), and a pale upright stripe in
  the ice under the gap.
- The white floor strip stands 4 to 6 units above the collision floor (the floor seen going back), so the door seems to
  hang a little above the walking line. The tool draws floors so.
- The right wall of the low part shows a pale side face about 2.6 units wide, with a small nick at its top.
- At full size only: a faint colour drift in the sky; evenly beaded joints in the bedrock; long straight lines in the
  snow (its layers) that two viewers thought might be seams.
- The page's burrow mound spills a little over the foot of the cave's left wall (the page's drawing, not the picture).
- Level 6's cave is now evenly shaded, while the first five pictures have sunlit patches on cave and shaft walls.

## Not done
- "The older five" was not in my prompt: no re-encoded copies were made.
- The full-size PNGs are not in git (4.2 MB each). To make C again, with the patch applied (about 15 minutes):
  `cd /home/claude/work/critter && python3 tools/render_level.py up-and-over --width 1075 --tiles --shade 32 --lining 2 --out /home/claude/work/out/art6/up-and-over.png`,
  then save the PNG with Pillow as `start.jpg` with `quality=82, progressive=True, optimize=True`.
- The third and fourth renders are not in git and cannot be made from the patch as it now stands.

## Checked (what, how, by whom, the numbers)
"Helper": the Sonnet helper that ran every render and measurement. "Checker": an Opus helper that made nothing; it looked
at A and B, then at the third render. "Fresh viewers": three more Opus helpers, each shown one render cold. The second of
them then checked the facts of the fourth render, and of C after it: "fact checker" below.
- Setup: its own self-test, above.
- Misalignment of C: the render tool's own measure and `align.py` (helper): 1.80 and 1.50, the same for all five renders.
- Misalignment by other methods. The checker, from the colours of the third render (its outline differs from C's by 22
  pixels of the tool's mask): roof 1.35 (1.75 at another setting), left wall 1.03 (1.58), the wall that steps down 0.90
  (1.59), the gap's sides 1.0, its bottom 1.25 (found only by searching near the true bottom: a free search stopped 7
  units high, at the wavy strip), right wall and roof of the low part 2.61 (3.09 at its strictest setting, which it put
  down to the pale side face). The fact checker, on the fourth render: the roof in 18 columns, 0.92 at worst by
  brightness, 1.53 by blueness. Nobody could measure the floor line (white on white).
- `sim.mjs` (helper on every render; checker twice; fact checker): ten home, unchanged.
- Packed page (helper on every render; checker and fact checker each packed afresh): 62 ok, 0 failed, every time.
- `start.jpg` (helper; fact checker by re-encoding the PNG): quality 82 gives the shipped bytes, quality 83 is over 400,000.
- JPEG against PNG (fact checker): see "The last check" below for C. No viewer saw banding or blocks at phone size.
- Door tiles: the tool's "mean difference from the picture round the door" is 0.94 (ajar) and 1.37 (open) of 255. Laid
  over the picture, a tile differs from it by 1 of 255 at most at its border (fact checker, fourth render). No seam in
  the sheet or in the page shots (me, checker). One page shot catches the door between ajar and open, with two knobs and
  a see-through leaf: a passing moment of the page's cross-fade, not a fault of the tiles.
- The renders away from the cave (helper's run of my measure): C against A, leaving out the cave and 6 units round it,
  differs by 5 of 255 at most, and no pixel by more than 8. Nearer the cave they do differ (by up to 46 at its edge).
- The look, by me, at phone size and full size, on every render: stone as stone; ice as ice (pale, with cracks and a
  rim, not streaks); no water and no deadly shaft on this level; the door plain to see.
- The look by the checker. On A and B, not told which was which: it chose B and ruled A out (the snow bank, the slab);
  on B it passed stone, snow and sky, door, ground against open, and mood, and gave a doubt each to ice, water and the
  gap. On the third render: every line passed but "no water" (a mild doubt). It has not seen the fourth or C.
- The looks by the fresh viewers: the table above, and the list of what is still not right.
- The level in the page: page shots at 390 by 844 from headless Chrome (helper), in
  `burrow/playtests/2026-12-31-pictures/up-and-over-in-the-page.jpg`. Feet land on the floor line and the steps clear
  the gap (me on every render; checker on B and the third; fresh viewers on the third, fourth and C).
- The branch and the patch: see "The last check".

### The last check (fact checker, on the branch as pushed with C)
Running; its findings will be written here.

## Not checked
- A real phone, other screen sizes than 390 by 844, a real new player, the game in motion. "Reads as" is the judgement
  of five viewers on still pictures, one of them (me) not fresh.
- `--shade` and `--lining` on any other level. I only drew where the shade would lie on Levels 3, 4, 7 and 8 (no render):
  floors come out clean; the right-hand walls of tall rough shafts may keep small sunlit flecks.
- The page with picture A in it, by eye.
- The floor line's place, by any measure but the tool's own.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
To merge:
- `burrow/game/levels/up-and-over/start.jpg`, `door.webp`, `level.json`.
- `burrow/playtests/2026-12-31-pictures/up-and-over.jpg` (the sheet), `up-and-over-compare.jpg` (A, B, C),
  `up-and-over-in-the-page.jpg`, and `up-and-over-picture-A/` (`start.jpg` 385,479 bytes, `door.webp` 5,654 bytes).
- `handoff/critter-escape-picture-6.md`, `handoff/critter-escape-picture-6-shade.diff`.

To look at by eye: the comparison first, then the sheet. Look at the gap: is it a gap to you, or a pool?

Yours to decide:
1. **Whether the patch goes into `tools/render_level.py`.** Until it does, the picture in the level folder cannot be made
   again from the repository. `git apply handoff/critter-escape-picture-6-shade.diff` applies cleanly at `811ee12`. Levels
   7 to 10 all have caves taller than 63 units, so their picture chats will meet the same sunlit wall. To know before you
   use it elsewhere: shafts open to the sky count as caves, so `--shade` darkens those too; the sheet also stops sky
   light from within 3 degrees of the sun; `--lining` changes only air cut out of ice, and ice behind water stays ice
   (Level 7), though air just above a shallow pool in ice might be marked for snow (not tried); the older five were
   rendered without either option.
2. **If you would rather have the picture as the tool renders it:** copy the two files from `up-and-over-picture-A/` over
   those in the level folder. `level.json` is the same for every render.

Also seen, not mine to mend: `tools/pack.mjs` still writes every level's picture into `index.html` as well as beside it
(6.5 MB), so the 400 KB limit saves nothing there until the page fetches its pictures one at a time.

What it cost: five full renders (17, 17, 15, 15 and 15 minutes), seven test crops and one alignment-only pass (2 to 5
minutes each), and three small renders by the fact checker; about three and three quarter hours by the clock. Helpers,
as far as their counts came back to me: Sonnet 59,000 tokens for its first round of nine; Opus checker 108,000 for its
first round of two; each fresh viewer's look about 55,000.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing that needs him. If the lead wants his eye on one thing, it is `up-and-over-compare.jpg`: A or C, and whether
  the gap in C reads as a gap.

## Tools added
- None installed. `toolkit/TOOLS.md` and `toolkit/setup.sh` are unchanged.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned
  it as told and went on.
- Commit messages carry no link to this chat: the repository is public, and a chat link is a private link.
- No pull request: `WORKERS.md` has the lead fetch the branch. My own reading, not the file's: a pull request would also
  send James a notice.
- "At most 400 KB" read as 400,000 bytes. Read as 409,600 it would allow quality 83.
- I used a patched copy of the render tool, kept outside the game folder, rather than hand over a picture I knew read
  wrong. The brief asks what I did about what does not read right, and it lets me write the picture, not the tool. The
  tool is untouched and the change is offered as a patch.
- Five renders is more rounds than James's sheet allows for one miss. Each round answered a fault named by a helper who
  had not made the picture, and I stopped at the first render in which no helper named a plain flaw. I set that stop
  before the fifth render and would have kept to it whatever the render showed.
- Between the fourth and the fifth I chose the fifth: no blob, and the best first reading at phone size ("pit", 66). The
  fourth did a little better against "pool" close up (7 and 4, against 14 and 11). Three single viewers cannot settle so
  small a difference.
- Files beyond the brief's list, all in my own two folders: the comparison, the page shots, picture A's two files (so that
  choosing A costs no render) and the patch.
- Helpers: Sonnet at medium effort ran the renders, the measurements and the sheets; Opus checked and looked; I briefed,
  judged by eye and wrote this note.
