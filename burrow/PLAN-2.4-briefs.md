# Briefs for the 2.4 fix build (written by the manager, 30 Dec 2026). The plan table is /home/claude/studio/burrow/PLAN-2.4.md.

Common to every builder and checker. The game is Critter Escape, in `/home/claude/work/critter/` (`engine/rules.js` rules,
`engine/view.js` + `index.html` the page, `levels/<name>/`, `tools/`, `tests/`, and the spec `TAPS.md`, version 2.4: read
the rules your step names, and the "Changes" entry for 2.4). Why this build exists: `/home/claude/studio/burrow/BRIEF.md`,
paragraph `0-feedback2` (the owner's own words). Work only on this machine; no network; never push to git. No interim
messages: keep a PROGRESS.md (Done / In hand / Next) in your step's folder and report once. Never claim a check you did
not run. If the spec is unclear, do the most reasonable thing and say what you chose. Change only the files your step
lists. Renders: `nice -n 10`, one at a time (check `ps` for another Blender job first).

## Step 1 check (Opus): the rules R2 to R6
Change under review: `/home/claude/work/out/rules3/rules.before.js` against `/home/claude/work/critter/engine/rules.js`
(also `rules_fair.before.mjs`, `fuzz_rules.before.mjs` against `tests/`). The builder's report is in
`/home/claude/work/out/rules3/R3_DONE` and `PROGRESS.md`; its long runs write `out/rules3/runs.summary` and `RUNS_DONE`.
Look at: each of R2 to R6 in TAPS.md against the code, sentence by sentence; run `node tests/rules_fair.mjs` and
`node tests/sim.mjs <level> --to-end` for the nine levels other than turn-back yourself; the owner's case
(`node /home/claude/work/out/turnback/probe_left.mjs /home/claude/work/critter turn-back`: a Slant to a left-walker at
x 172 to 184 must now get through; deaths from other starts are the level's shape and are being fixed in step 2); every
fuzz check that was changed (none may hide a real fault); the fuzz logs so far. The builder's own doubts, to judge: a
late Tunnel walks to the wall on the other side and is spent there; a Tunnel starts at once when there is ground at
chest height within 24 units; a crust up to 10 rows counts as thin, so a slant over a pool can break through; a walker
under a stair over water walks into it; the hopeless reason keeps its first count; a hopeless level with only guards out
stays open. Verdict per rule: pass, or fault with a script that shows it, or a question for the manager.

## Step 2 build (Sonnet, high): the sweep tool, and Turn Back made fair. Folder `/home/claude/work/out/levels4/`
A helper was stopped part-way: `tests/sweep.mjs` exists (unreviewed) and `out/levels4/sweep_turnback_before.txt`.
(The folder also holds older render files from 29 Dec.) You may write: `tests/sweep.mjs`, everything in
`levels/turn-back/`, and `levels/{dig-down,stand-guard,soft-landing,level1}/level.json` for Job 3 only.
Job 1, `tests/sweep.mjs`: for one level, play its demo, but give ONE of the demo's job taps somewhere else instead: to
the first walker reaching each position along the ground (steps of about 5 units), in each walking direction; carry on
with the rest of the demo where its conditions still fire; release guards when only guards are left. Classify: all home /
passed / stuck / lost (how) / refused (reason). One table per job; `--level`, `--job`, `--step`, `--json`. Fast.
Job 2, Turn Back (level 4). The owner gave the Slant to a left-walker at about x 178 and it "stopped digging before he
gets to the end"; with the mended rules some starts now drop the whole band from the cave roof to its death. Goal, with
the guard at the edge as in the demo: (a) a Slant given to ANY left-walking lemming from x 100 to where the ice starts
gets at least 8 home and nobody dies of the fall; (b) a Slant given to a right-walker never leads the band into water:
it meets visible ice and stops, or is refused; (c) jobs: 2 Guards and 2 Slants, and after any ONE wasted slant the spare
still wins; (d) the lesson stays (turn the band back, slope down to the door at the bottom left) and the demo gets all
ten home; (e) whatever decides the outcome is plain to see in the picture. Means are yours (a lower or stepped cave roof
so no break-through fall passes about 130 units; ice under every right-going slope; at least 12 units between
features). Change `blueprint.json`, regenerate mask and flat picture with `tools/blueprint.py`, `level.json`, `demo.js`.
Prove with the sweep (Guard and Slant), `node tests/sim.mjs turn-back --to-end`, `node tests/solve.mjs turn-back`, and
the fuzz as `/home/claude/work/out/rules3/PROGRESS.md` says. Then write `/home/claude/work/out/levels4/TURNBACK_READY`.
Job 3, `level.json` of the five live levels: `text.kicker` "Level 1" dig-down, "Level 2" stand-guard, "Level 3"
soft-landing, "Level 4" turn-back, "Level 5" level1; the word "Lesson" nowhere in these files; add
`"burrow": {"x": <spawn x>, "y": <feet height at that x from the mask>, "flip": false}` to the first four (not level1).
Job 4, report only: run the sweep on the other nine levels; list, worst first, every place where a misplaced job leaves
the band stuck with no spare or kills lemmings in a way the picture does not warn of.
Check (Opus) looks at: runs the sweep itself on Turn Back, both jobs, every place and direction, against (a) to (e); the
sim; the flat picture `levels/turn-back/start_flat.jpg`; the Job 4 list for sense.

## Step 3 build (Sonnet, medium): Turn Back's picture, and the burrow hole. Folders `out/levels4/`, `out/burrow/`
Part A, Turn Back's path-traced picture, exactly as the other levels were done (method and lessons:
`/home/claude/studio/burrow/STATUS.md`, entries of 2026-12-29 about `render_level.py`): a 360 px test render, look at
it, then the full render (1075 px, tiles, about 20 minutes), the misalignment check, `door.webp` if the door moved. A
phone-size picture of the level and the red-edge overlay go in `out/levels4/`.
Part B, one small picture of a lemming's burrow hole in snow (a helper was stopped part-way: `out/burrow/render.py`,
`sg.jpg`, `spots.jpg`). A low mound of wind-packed snow with a dark round tunnel mouth in its side, opening to the right,
seen side-on at the game's camera angle; the mouth about two thirds of a lemming tall and a little wider than one, the
mound about three lemming-widths wide and no taller than a lemming; a few dry grass stems; same snow, sun, sky and grade
as the level pictures (`tools/render_level.py` copies the look from `/home/claude/work/blend/terrain2.py`). Deliver
`critter/assets/burrow.webp` (RGBA at 4.48 px per level unit, edges feathered so it merges into the level's snow, under
60 KB) and `critter/assets/burrow.json` (`{w, h, ax, ay, rimY, mouth:{x0,x1,y0,y1}}` in level units; the anchor is the
spot on the ground in the middle of the mouth), and `out/burrow/check.jpg`: the sprite composited on each of the four
levels at `level.burrow`, at phone scale (390 px wide) and zoomed in 2.4 times, with a lemming from
`assets/lem.webp` beside it. Iterate until it reads at phone size as a hole the lemmings could come out of, with no seam
or halo. Then write `out/burrow/DONE`. No third-party images.
Check: the manager's (top model) by eye at the pictures gate; the foreman only confirms the files exist, sizes, and that
the json numbers are consistent with the picture.

## Step 4 build (Sonnet, medium): the page, part 1: endings, words, names. Folder `/home/claude/work/out/p24/`
You may write `index.html`, `engine/view.js`, `tools/pack.mjs`. A helper was stopped part-way and its edits ARE in the
tree, unreviewed, for BOTH page parts: originals are `out/p24/index.before.html`, `view.before.js`, `pack.before.mjs`;
its script is `out/p24/edit.py`. First read the diff; keep what is right, fix what is not. Build to TAPS 2.4: S1 to S5
with R5 (no Finish in play; "Finish here" on the stuck card after the pass mark; the hopeless card, play going on behind
it; the end only when nobody is out), A1 and W2 (start card: number, name, pass mark, Play, Show me, All games where A7
shows it; no opening words or hint anywhere), A6 ("Level N" from `text.kicker`; "Lesson" nowhere, labels included), J1
and W1 (the line hidden when there is nothing to say; a job's words only the first time in a visit; lines gone after
4 s; no idle line), P4 and A7 as changed in 2.4 (pause bar on ONE line at every size: "Resume", "Slow time: On/Off",
"All games"; taps between its buttons go through; "All games" on the pause bar ALWAYS asks first), T7's `G.hopeless`,
`#finish`, `data-kind="hopeless"`, `G.drawn.line`. Keep everything else in TAPS working, and the demo finger (D1).
Prove at 390x844 and 360x640 with a script of your own (the tests use puppeteer-core with /usr/bin/google-chrome; see
`tests/lib/` and `/home/claude/work/out/a7/check_a7.mjs`): at least one check per sentence of each rule above,
including: pass mark reached then one lost; too many lost with lemmings still walking; stuck after the pass mark; the
same job picked three times; a refusal's reason still shown; a lemming under the pause bar. Pack with
`cd /home/claude/work && node critter/tools/pack.mjs out/preview_next7`. The existing `tests/` belong to the tester: run
them if useful, never edit them; say which now fail and why.
Check (Opus) looks at: the diff against the rules named; wins each of the five levels by real taps in the packed build;
loses one on purpose to see the hopeless card and the true end; no console errors.

## Step 5 build (Sonnet, high): the page, part 2: guard, burrow, chips. Same folder and files as step 4
G1 (a tap that lands on a guard goes to the guard, job in hand or not, walker in reach or not; Glide to a guard without
a glider is the one exception), G5 (the guard's mark: a tapping fingertip and "×2" on a small dark round badge in the
style of the top bar, faint normally, bright with a slow pulse when G5 says; an arrow at a chosen guard's feet; a tap on
the mark is a tap on the guard; it must not cover the guard's face and must read at phone size), B1 (the burrow picture
at `level.burrow`, mirrored when `flip`; a lemming drawn rising out of it for 0.4 s, cut at the rim; nothing drawn when a
level has no `burrow` or the files are missing), X1 (on `digStopped`, a small burst of chips for half a second and the
line), R3's pending tunnel shown like a pending dig, the rest of T7 (`G.drawn.guardMarks`, `arrow`, `burrow`, `rising`,
`chips`). Prove as in step 4, plus: a walker standing on a guard with a job in hand; "Show me" on all five levels ends
with all ten home; a game won by real taps on each level ends "All ten home!". Make `out/p24/sheet.jpg`, one contact
sheet with a caption under each picture: level 4's start card at both sizes; a guard with the faint mark, the bright
mark, and chosen with the arrow, zoomed out and zoomed in; the burrow with a lemming climbing out; chips on ice; the
hopeless card; the stuck card with "Finish here"; the one-line pause bar at 360 wide. Pack `out/preview_next7` again and
write `out/p24/BUILD_READY` (folder, sha256 of index.html, time).
Check (Opus) looks at: G1 with a walker on the guard; the marks' boxes and `bright` through T7; B1 and X1 by screenshots;
demos and tap-wins on all five levels; then the sheet goes to the manager's pictures gate.

## Step 6 build (Sonnet, medium): the tests brought to 2.4, and the full run. Folder `/home/claude/work/out/messy/`
You are the independent tester: you write checks from `TAPS.md` alone, never from the page's code. The suite is
`tests/scenarios.mjs`, `tests/messy_taps.mjs`, `tests/lib/messy_*.mjs`, `tests/check_packed.mjs`; how it is run and what
each flag means: `tests/README.md`, `out/messy/TESTS_READY_22`, `out/messy/PROGRESS.md`, `out/messy/FINAL_23_DONE`.
Bring every check to 2.4 (everything marked 2.4 in TAPS.md, including R2 to R6 as seen through the page, and the
builder's note that `messy_taps.mjs` still expects "on its way to dig" for a pending tunnel). Then run on
`out/preview_next7`, two streams, nothing else loading the machine: the full scenario suite at 390x844 and 360x640 with
`home=1` (the live-site case) and at 360x640 without it; random-tap games with `home=1`, 30 a level at 390x844 and 15 a
level at 360x640, the player also pressing "All games", the guard mark, and the pause bar. Replay and judge every flag
from its own trace: fault in the page, or fault in the test (then fix the test and rerun that seed). Clip sheets of the
2.4 changes in `out/messy/clips24/`. Write `out/messy/FINAL_24_DONE` (one line per run). If this job nears 300,000
tokens, stop after the checks are written and say so.
Check (Opus) looks at: every flagged game from its trace; that no older check was weakened or removed without a spec
reason; `tests/sweep.mjs` tables for the five live levels (no silent dead end from any start that the picture does not
warn of); `node tests/check_packed.mjs out/preview_next7`.
