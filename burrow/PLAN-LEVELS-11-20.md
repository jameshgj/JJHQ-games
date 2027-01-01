# Critter Escape: levels 11 to 20 (the second half of Season 1, Snow)

Plan of 31 Dec 2026, 20:25 Pacific, written by the coordinator while the full test of the ten-level build runs.
Nothing here touches that build. Briefs are in `PLAN-LEVELS-11-20-briefs.md`; the dated log goes at the foot of this file.

## What James has already decided (his words are in `BRIEF.md`)
- Levels 11 to 20 are built straight, with no level mock-ups first (30 Dec, on the mock-ups of 6 to 10: "Looks awesome, yes.").
- Levels 15 to 20: "An adult has to think". About twenty levels a season.
- The blast job is "A thump, and it lives".
- Anything new to LOOK at gets cheap, light mock-ups in several really different versions, agreed with him before heavy
  building or rendering; and real research, so it is grounded in reality.
- How work runs: `COMMAND-CENTRE.md`, `WORKERS.md`, `QUEUE.md` (one standing hourly task; worker chats on Opus with Sonnet helpers).

## What is new in this stretch
1. CLIMB, the fifth job. Its button has sat greyed in the bar since Level 1; the rules say "not in the game yet". One
   `climb` pose is already in every coat's sheet (cell 12).
2. THUMP, an eighth job. Nothing of it exists.
3. Eight jobs in a bar made for seven: on a phone 360 wide each button would be about 41 px, under a comfortable tap.
4. The least weasel (storyboard `mocks/45-weasel-hunting-storyboard.jpg`, sent to James on 29 Dec, no verdict yet;
   `reference/weasel-in-play.md` has the true facts and two ways it could play, A and B).

## The coordinator's working design (until James picks from the mock-ups)
- CLIMB is kept for good, like the glider. A climber that walks into a wall of snow, soil or stone too high to step
  climbs straight up it, pulls over the lip and walks on. Under an overhang or a roof it lets go, drops and turns back.
  It cannot grip ICE: it paws, slides and turns back. A high fall still needs a glider.
- THUMP is timed. Tap Thump, tap a critter: it walks on while a small 3, 2, 1 counts over its head, then jumps and stamps.
  A round bowl of soft ground (snow, soil, twig steps) about 36 units wide and 20 deep gives way under it; ice and stone
  stay. It lands in the bowl, shakes its head and walks on. It lives.
- The bar shows only the jobs a level gives, so the buttons grow instead of shrinking.
- The weasel comes in Levels 17 and 18 if James says yes; otherwise those two are mixed levels with drops and water.

## Shape of the ten levels (proposal; names come with the grounds)
| level | what it is |
|---|---|
| 11 | Climb taught: one wall, one climber, a stair let down for the rest |
| 12 | Climb mixed with Guard and Build; an ice wall that cannot be climbed |
| 13 | Thump taught: a thin floor, the count, the right spot |
| 14 | Thump mixed with Dig and Tunnel; ice under the snow stops the bowl |
| 15, 16 | everything so far, two ways down, no spare job: an adult has to think |
| 17, 18 | the weasel arrives (on James's yes), or two more of the kind of 15 and 16 |
| 19 | all eight jobs, a long way, deadly drops and water |
| 20 | the season's last level: the whole band, no spares, one clean idea |

## The table (who builds, who checks, what runs beside what)
| step | what | builds | checks | runs beside | waits for |
|---|---|---|---|---|---|
| M1 | research, then light mock-ups: Climb, Thump, the bar with eight jobs (`mocks/54`, `55`, `56`) | worker chat (Sonnet renders) | its Opus helper; the coordinator judges before James sees them | anything | nothing |
| J1 | James picks, in ONE message with the weasel question | | | | M1, and the ten-level build delivered |
| N1 | next rules base: the rules chat's last four changes (proved on `work/critter-escape-rules-8b`) joined with the two of the delivered build; ten levels proved again | worker chat from the queue (Sonnet, high) | its Opus helper, independent; the coordinator reads | M1 | nothing (queued 31 Dec, 21:34) |
| S1 | `TAPS.md` 2.8: Climb and Thump, every edge case in a table | coordinator decides; a Sonnet helper drafts the table | Opus reads spec against rules | N1 | J1 |
| R1 | rules: Climb and Thump; `rules_fair`, fuzz, solver and sweep know them | rules chat (Sonnet, high) | Opus, independent | A1 | S1 |
| A1 | new cells in nine coats (three chats, three coats each, as job K3) and the job pictures | worker chats | each chat's checker; the coordinator's eye | R1 | J1 |
| L1 | Levels 11 to 14: grounds and solutions, every-start sweep (two chats) | worker chats (Sonnet, high) | Opus, independent, real data | each other | R1 |
| L2 | Levels 15 to 20 (three chats, two levels each) | the same | the same | each other | R1, and what L1 taught |
| P1 | the page: Climb and Thump drawn and heard, the bar, twenty levels, loading | page builder (Sonnet, medium) | the tests | L1, L2 | R1, A1 |
| X1 | pictures of Levels 11 to 20 with the ONE render tool (Level 10's `--pit` merged in first) | worker chats, one or two levels each | each chat's checker; the coordinator looks | each other | each level's ground final |
| T1 | tests brought to 2.8, then the full test in four chats | tests chat, then four | the coordinator judges every flag | | P1, X1 |
| D1 | James's private page; the live site on his word | coordinator | | | T1 |

Carried over, small: the page's web font; landscape; the list "Open after 2.7" in `TAPS.md`.
Budget rule for every job: past about 300,000 tokens, stop and hand back what exists.

## Log
- 31 Dec, 20:25: plan written; job M1 added to the queue (the hourly task takes it at 21:02). Nothing else of this
  stretch starts before the ten-level build is delivered.
- 31 Dec, 21:33: M1 came back NOT READY after 19 minutes (taken 21:02, handed back 21:21): it ran three helpers side by
  side (research, the ground and sheet scripts, the bar) and reached the brief's 300,000-token line before the poses,
  the heart of the job, were begun. What exists is good: the research note (honest: no record was found of lemmings
  thumping or of how well they climb; thumping is recorded for kangaroo rats, great gerbils and rabbits, climbing for
  some voles; so both jobs are the game's own make-believe and the fact cards speak of voles, rabbits and snow),
  picture 56 (the bar three ways; the coordinator looked: it reads well; its Thump tile is a stand-in), and scripts
  that lay out 54 and 55 once the frames exist. FIRST MISS, so one retry at the same level with notes (James's rule):
  STEP M1b, a Sonnet helper (high) in the lead's chat, on the lead's idle machine: poses FIRST, each looked at before
  the next; then 35 frames at 480 by 600, one at a time at nice 19, pausing while `out/QUIET` exists (the lead's
  browser tests come first); then the three pictures. Climb C may become "Scramble" (as a vole climbs) if a twig in
  each paw does not come out right at the second try. Then an Opus check of the pictures and of the research note's
  links, then the coordinator's eye, then James. Lesson for briefs: say the ORDER, and name the heart of the job.
- 31 Dec, 21:34: job N1 added to the queue (the hourly task takes it at 22:02): one rules.js with both of today's lines of rules work, proved; the helper 2f's scripts are now in `burrow/rules2f/` for it. It does not touch the delivered build.
- 31 Dec, 22:37: STEP M1b DONE (Sonnet helper, high, 265,873 tokens, 64 minutes): mock-ups `mocks/54_climb.jpg`,
  `55_thump.jpg`, `56_job_bar_eight.jpg` are in, with 35 real renders (23 frames in coat asnow, six each in rusty
  and winter; about 43 s a frame on one thread). Climb: A "Paw over paw", B "Hug and hop", C "Twig picks" (the twig
  in each paw came out at the first try), and "cannot grip ice". Thump: A "Count and stamp" (walks on under 3, 2, 1),
  B "Stamp now", C "Drum roll" (the bowl grows in three bites), and "ice stays whole". The bar: eight in a row, only
  the level's jobs, two rows of four; its Thump tile is now cut from a real Thump frame. Composites, said on no
  picture but here: the backgrounds are level pictures, the bowls are painted by `ground.py` (a copy of the page's
  dug-ground look), crumbs, count chips and letters are drawn on, and the ice under snow is laid in from another level.
  THE COORDINATOR LOOKED AT ALL THREE, whole: every critter is the game's critter, the three versions of each job
  differ at a glance, nothing is cut off. Weak, and left for a mock-up: the drum roll reads as kicking in stills; the
  twigs are thin at game size; both pictures are tall and need a scroll on a phone.
  Cost to put in the game, by the helper's count: each Climb look 3 new cells and 1 or 2 for the ice; each Thump 3 or 4
  with the shake; a sheet has 6 free cells, so Climb A with Thump A fits only if today's `climb` cell is reused:
  otherwise a sixth row in all nine sheets. The poses are in `handoff/critter-escape-mockups-climb-thump-kit/m1b/`
  (`poses.diff` against the kit: new poses, a wrist or ankle placed exactly, the two-twig prop, shorter scarf tails).
  STILL DUE before a fact card is written: the research note's links opened by a reader who did not write it (the
  first chat could not open four pages). NOT YET SHOWN TO JAMES: they go to him in one message, with the bar and the
  question of the weasel (`mocks/45`), once the ten-level build is on his private page.
- 1 Jan, 02:34: N1 came back at 00:18, NOT READY only because its budget ran out before the independent check: one
  `rules.js` with both lines (788 checks; A or B taken out makes exactly their own checks fail), the ten levels at
  the same times to the thousandth, 7,955 sweep rows with 57 changed only in a refused Tunnel's words, all the stair
  proofs of both lines, 22,000 fuzz games with 0 failed (about 230 of 20,000 fail on the delivered rules), packed 62
  and the page's rules scenarios 45 of 45. Its branch `work/critter-escape-rules-next` is kept; nothing of it is in
  `burrow/game`. The missing step is row N1b (an Opus chat that built none of it checks it; brief "Step N1b"),
  for the hourly task at 03:02. After that the queue has nothing to start until James has picked from the mock-ups.
- 1 Jan, 06:38: N1b READY (an Opus chat that built none of it, 03:02 to 05:33; row done): THE JOINED RULES CAN BE THE BASE
  OF 2.8 AS THEY STAND (`work/critter-escape-rules-next` at `c69d11e`; it merges cleanly with today's `studio`).
  Every claim of the N1 note PASS, four with advice, one MISS that stops nothing: the cure offered for icy floors
  applies but fails six checks, so it waits for a decision (a Tunnel at ice under a stair: refused as ice, as B says,
  or walk on up the stair, as the other line did). Its own probes: 31,093 single taps and 17,671 with random ice (no
  ice cut, no job spent for nothing), 16,161 games with two to four workers on one ground (none spent for nothing;
  on the delivered rules 286), 32,605 Tunnels against an oracle, 33 made cases at four frame times, fuzz 32,000
  games with 0 failed. For the spec of 2.8 (step S1): three draft sentences need more words (a Tunnel tapped before
  a stair whose foot lies on ice higher than the feet is refused; "starts at once" only with no crack between; "taken
  nothing" means not one cell of ground); low on a stair close to the picture's side the "edge" answer is missed
  (Level 9, 3 of 5,798); a thin skin of snow before ice at a stair's end spends a Tunnel (none on the real levels:
  to cure before new levels put ice walls near stairs); four conditions have no check; and two old faults on no list
  yet (a Tunnel spent on a crumb behind a lemming that has just turned; see its note, finding 8).
  Nothing of this is in `burrow/game`: the delivered build stays as tested until James has played it.
  The queue is CLOSED and has no row waiting or taken. Waiting on James: the live site; his picks from mock-ups 54 to
  56; the weasel.
