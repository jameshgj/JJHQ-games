# Critter Escape: mock-ups of Climb and Thump (job M1)
NOT READY: stopped at the brief's token limit. The research note and picture 56 exist; pictures 54 (Climb) and 55 (Thump) do not, because no new pose was made.

## Why it stopped
The brief says: past about 300,000 tokens, stop and hand back. The three Sonnet helpers reported 83,804 (research), 118,940 (ground and sheets) and
76,025 (bar): 278,769 together. This chat's own use comes on top (it has no counter I can read), so the job is over the limit.
The order was my choice and it was the wrong one: I ran the three helpers side by side first, and the budget was gone before the poses, the heart of the job, were begun.

## Done
- `burrow/reference/climb-and-thump.md` (46 lines): research, each statement with its link, the "Not found" line, one fact-card line for each job.
- `burrow/mocks/56_job_bar_eight.jpg` (1080 x 3190, 462 KB): the bar with eight jobs, A, B, C. THE THUMP TILE IS A STAND-IN: it is cut from the existing `joy`
  cell (a real render), since there is no Thump frame yet.
- `handoff/critter-escape-mockups-climb-thump-kit/` (`kit/` below): the scripts that make all three pictures, the helpers' briefs, the quotes behind the research note.

## Not done
- The new poses (so there is no `...-poses.diff`), the bake (0 of 35 cells), pictures 54 and 55, and the independent Opus check.
  54 and 55 were only laid out with stand-in cells from today's sheet. With those the three Climb versions look the same, so they are not pushed and not for James.

## Checked (what, how, by whom, the numbers)
- Picture 56, by its builder in the page (`kit/bar/measures.json`): buttons at 390 / 360 wide are A 44.6 / 40.9 px, B 90.8 / 83.3, C 90.8 / 83.3 (68 high in A and B, 50 in C);
  the bar is 92 px high in A and B, 130 in C; no label cut, no button touching another. I looked at the picture once: it reads well.
- The three scripts run again without error (me); 56 came out pixel for pixel the same.
- The scripts and notes hold no key, private link or chat link (searched, me).

## Not checked
- The research note: I read it, but nobody who did not write it has opened its links. Its quotes came through a page reader, and the drumming review was seen only as an abstract or summary.
  Four pages could not be opened (a Springer paper, a BioOne paper on voles, the full drumming review, Wikipedia's Norway lemming page). The snow vole link is a mirror address of archive.org that may not last.
- The ground painter is a Python copy of the page's `paintHoles`; its builder compared it with a page screenshot by eye only.
- Nobody but its builder and me has looked at picture 56.

## For the lead
Merge: `burrow/reference/climb-and-thump.md` after its links are opened. Picture 56 can be judged now: the choice of bar does not hang on the tile. Each version shows the bar at true size
(390 and 360 px wide, as the brief asks) and, added by me, once enlarged, which is about life size when the picture fills a phone's width.
In C the higher bar hides the lower half of critters that stand low on the screen.

Research, in short: no record was found of lemmings drumming or stamping, and none of how well they climb. Thumping is recorded for kangaroo rats, great gerbils and rabbits; climbing for some voles.
So both jobs are the game's own make-believe, and the two card lines speak of voles and rabbits.

To finish the job, as one new queue row (my estimate: about 150,000 tokens, most of it for the poses and the check):
1. `bash toolkit/setup.sh --no-assets` (70 s, READY here). Copy the kit folder's contents to `/home/claude/work/out/mock11/` and the critter kit beside them.
2. Make the poses and render each frame at RES=480 (480 x 600; the critter is then about 300 px tall) to `mock11/render/<coat>/<name>.png`. In asnow: ca1 ca2 ca3, cb1 cb2 cb3, cc1 cc2 cc3
   (Climb A, B, C), ci1 ci2 (pawing at ice, slid back), ta1 ta1b ta1c (walk), ta2 ta3 (jump, stamp), tb1 tb2 tb3, tc1 tc2 tc3, ts (shakes its head): 23. The best of each version in rusty and winter: 12 more.
   Write `mock11/poses.json` as `kit/briefs/ground_and_sheets.md` says.
3. `python3 sheets54.py`, `python3 sheets55.py`; `python3 bar/cut_thump.py <best Thump frame>`, `sh bar/make56.sh <out.jpg>`. The first two write to `burrow/mocks/` by themselves once every frame is there. Then the Opus check.

What I found in the generator (read in its code, not tried):
- The scarf cannot fly and the bobble cannot flop from `POSES` alone: both are placed in `wool.py` (the pom's centre, the tails' `spine`), so the patch must cover `wool.py` too.
- The `twig` prop is one bar across both paws. Twig picks need a new prop, one short twig through each hand, ending at the wall's face because the page draws critters over the ground.
- In `climb` the hands reach about 9.5 to 10 generator units (about 12 level units) in front of the feet: that is where the wall belongs.

Decisions, and why:
- The wall of snow is Level 7's (`hold-the-line`, the right side of its left shaft), not the caves the brief names: those walls end in a roof, this one has a real lip.
  `long-way-round` has the same shape in ice. Solid snow hangs about 23 units above Level 7's lip, so look at the "over the lip" frame there.
- Ice under 8 to 14 units of snow was not found in any level (the builder's search), so the foot of 55 is a composite: an ice slab from `home-before-dark` laid in Level 7's floor.
  The floor at the foot of the ice wall in 54 is a composite too. With stand-ins 55 is 3740 px high; its large panels may be cut down.
- The add_repo tool was not in this chat; the repository was already attached, with push access. No pull request was opened, as with the earlier branches.

What each version would cost in the game (an estimate from the frame lists, no cell is made; a sheet has 6 free cells, times nine coats):
| version | new cells a coat | the page | the rules |
|---|---|---|---|
| Climb A | 3 (mirror-reach, over the lip, slipping on ice) | two cells in turn, then the lip | the same for all three looks: climb soft walls, let go under a roof, slide on ice |
| Climb B | 4 (hug, bunch, hop, slipping) | the climb goes in hops, so the height is eased | as A |
| Climb C | 4 (two swings, over the lip, slipping) | as A | as A |
| Thump A | 3 (jump, stamp, shake) | a count over the head, crumbs | a timer on a walker, then the bowl |
| Thump B | 4 (crouch, jump, stamp, shake) | crumbs | stops at once, then the bowl |
| Thump C | 3 (two drumming cells, shake) | crumbs at each bite | stops, three bites one after another |
Climb A with Thump A or C just fits the 6 free cells. Every other pair needs a sixth row.

## For James
Nothing now. The choice of bar (56) belongs in the one message with Climb and Thump.
## Tools added
None.
