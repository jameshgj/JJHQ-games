# Critter Escape: levels 11 to 20 (the second half of Season 1, Snow)

## THE FAST PATH (1 Jan 2027, 10:45 Pacific): the plan in force

Everything under "Plan of 31 Dec" below is kept for the record and is superseded wherever the two differ.

What James said on 1 Jan (the ten-level build had been on his private page since 03:25, with three questions):
- 10:34: "I haven't tested anything, but that all sounds good. If we continue to finish this build and I'm aligned with
  everything you're suggesting, when could we release this?" The coordinator answered "about a week" for all twenty
  levels with Climb, Thump and the weasel.
- 10:37: "A week? That's insane. Why does it take so long? [...] I thought that we had got to a point where, you know,
  we have a framework and then you basically use that framework going forwards for, you know, building the new levels.
  [...] building new levels and challenging levels and stuff at this point should just be like, you know, frameworky."
- 10:38, on the weasel: "that sounds like it's going to be complicated, although I like the idea, but it's not in
  keeping with the traditional lemmings, so maybe we want to not do it."

- 11:07: "sorry, to be clear, so like the 3D photorealistic stuff we parked, right? So we're just focused on the main
  kind of critter thing that you had the demo for. I think we can park the weasel for now for sure as well. I think that
  overcomplicates things. Lemming's original game doesn't include stuff like that. Maybe we can add it later. I think
  the levels hopefully are hard enough as you progress that this isn't really needed anyway. So with that in mind, what
  is your ETA to get all this released and build out all of the levels that we've agreed?" Answered: yes, the 3D game is
  parked and the weasel is parked (a maybe-later); all twenty levels, tested, on his private page by Saturday 2 Jan at
  night, Sunday only if a level or a picture needs a second go; live on the games site within the hour of his yes.
- 11:13: "Are you consulting with Fable to make sure that this is getting done efficiently as possible and running as
  many chats as possible with as many agents as possible? Make sure that you're having the CEO make these decisions to
  go as fast as you can, but maintaining high quality." (The coordinating chat runs on Fable: these are its decisions.)

What the coordinator decided and told him (he was right about the levels: the week was the three new things):
1. Levels 11 to 20 are built on the six jobs the game has: Guard, Dig, Tunnel, Slant, Glide, Build. Told to him: about
   two days, on his private page by Sunday 3 Jan, likely Saturday night.
2. Climb and Thump are the next update, after the twenty. His "all sounds good" is taken as Climb A, Thump A and job
   bar B of mock-ups 54 to 56.
3. The weasel is PARKED, by James at 11:07 ("park the weasel for now for sure [...] Maybe we can add it later"): out of
   this release, the den with it. It is not raised with him again until he raises it. The 3D chase game is parked too.
4. The job bar shows only the jobs a level gives (bar B), so the greyed Climb button goes. `game/TAPS.md`, T1 to T4.
5. The joined rules (job N1: 788 checks, independently checked) are the base of the twenty levels. In `burrow/game`
   since 1 Jan, 11:00: on the ten levels every solution brings ten home at the same times, and the pack passes 62 of 62.
   The build on his page, and what would go on the live site for levels 1 to 10, is the tested pack of 2.7, untouched.

The ten levels (the ideas, trays and folders are the table in `PLAN-LEVELS-11-20-briefs.md`, "Step L"):
11 Break the Fall, 12 Blue Ice, 13 Step by Step, 14 The Scout (a ten-year-old solves these in a few tries);
15 The Waiting Pit, 16 Over the Ice, 17 Under the Pond, 18 Both Sides, 19 The Long Winter, 20 Last Light ("An adult
has to think": the first idea fails in a plain and fair way; the real one can be found by looking).

Who does what (the table his sheet asks for):

| step | what | who builds | who checks, and what they look at |
|---|---|---|---|
| L11 to L20 | one level each: shape, solution, sweep of every start, points a to e, solver, fuzz (brief "Step L") | one worker chat each (Opus), all ten started together; while the queue is off, a Sonnet helper in the lead's chat, one level at a time | an Opus helper that built none of it (own scripts; plays it from the sketch as a first-time player); then the lead: the sketch, every lost or stuck row, the numbers |
| X11 to X20 | each level's path-traced picture (brief "Step X") | one worker chat each, as soon as the lead has passed that ground | a helper that did not render it; then the lead looks at every picture at phone size and at full size |
| G | the page for twenty levels: bar B, one list of levels, the level remembered, tests for any number of levels (brief "Step G") | a Sonnet helper in the lead's chat | the lead: six before-and-after shots of the bar; the tests' numbers |
| P20 | all twenty packed on their pictures | the lead | `check_packed`; the real viewer |
| F | the full test on that exact pack (`game/tests/FULL_RUN.md`) | four worker chats, started together | each list has its own independent checker; the lead judges, mends and retests |
| D | his private page updated; one message to James | the lead | `list_files` and the page's hash |

The queue (1 Jan): `QUEUE.md` is OPEN since 11:10 and the hourly task on since 11:12. Running the task now, several
times, was refused by the app's auto mode at 11:13 until James had been asked in the chat. Asked at 11:17 for all the
groups of this plan together; at 11:25 he answered "Yes": the level chats now, then the ten picture chats and the four
full-test chats as each group is ready, one run of the task per job. Eight level chats took their rows between 11:44
and 11:52 (L13 to L20; the first run waited 17 minutes before it went through, the rest went at once, 70 seconds
apart). Levels 18 to 20 read the branches of 13 to 16 as they go (briefs, "Step L"). L11 and L12 are with Sonnet helpers
in the lead's chat, beside the page helper (Step G).
Not asked any more: an early release of levels 1 to 10 (he answered with the whole release in mind). The live site gets
all twenty, on his yes, when they are tested and on his private page.

## Plan of 31 Dec (superseded where it differs)

Written on 31 Dec 2026, 20:25 Pacific, by the coordinator while the full test of the ten-level build runs.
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
- 1 Jan, 10:34 to 11:05: James asked when it could be released; the coordinator's "about a week" drew "A week? That's
  insane", rightly: the week was Climb, Thump and the weasel, not levels. The plan changed to THE FAST PATH (top of this
  file). Done in this hour: the joined rules put into the working game and `burrow/game` (788 checks; ten solutions at
  the same times; pack 62 of 62); the ten level ideas tested against the rules' own numbers and two of them replaced or
  reshaped (a released guard walks after its band, so "one guard too many" cannot strand anybody: Level 16 is "Over the
  Ice" instead); briefs "Step L", "Step X" and "Step G" written; twenty rows added to `QUEUE.md`, which stays CLOSED;
  `TAPS.md` now carries the rules of 2.8 and T1 to T4 for the page. The machine restarted once more at about 10:39
  (nothing was running).
- 1 Jan, 11:07 to 11:16: James confirmed the 3D game parked and parked the weasel; asked for the ETA (told: Saturday
  night on his private page). The queue was opened and the hourly task switched on; running it seven times at once was
  refused by the app's auto mode, so he was asked for his yes for all the groups together. A third helper started in
  the lead's chat (Level 12). The page helper had T1 to T4 in the code and a first pack within ten minutes.
- 1 Jan, 11:25 to 11:54: James: "Yes". All ten levels are in work: eight worker chats (L13 to L20, rows taken 11:44 to
  11:52) and two helpers here. LEVEL 11 has its steps 1 to 5 (helper, Sonnet, 267,000 tokens, 53 minutes): cliff of 240
  with an iced face, a cave half-way down, the slope cut leftward by one walking back from the Guard; ten home in 62 s;
  sweep: Guard 42 of 42 all home, Slant 170 tries with none lost (52 all home, 32 refused, 78 stuck with the spare still
  winning); first death with no taps at 11.6 s; the solver finds no win that skips the cave (one skips the Guard: two
  Slants); fuzz 0 failed on four seeds. The lead read its note and looked at its sketch: it stands; its independent
  Opus check (step 6) is running. The page helper has T1 to T4 in the code and its targeted checks green; the whole
  scenario suite is running at both sizes.
- 1 Jan, 11:55: James, to "Saturday night": "Why so long with all the blueprints we have already though". Answered with
  where the time goes (levels this afternoon, pictures this evening, the full test overnight, mending and retesting
  on Saturday morning; the real expectation is Saturday around midday). TO DO, so that the date comes forward and
  not back: (1) write the full-test rows NOW-ish, split by level range so that twenty levels take no longer than ten
  did (two sizes, each in two halves, plus the real-clock, packed, random-play, real-touch and Safari-engine lists:
  about eight chats instead of four), and start them the minute the pack exists; (2) start each picture chat the minute
  its ground passes, never in a batch; (3) start each level's independent check the minute its designer reports;
  (4) the retest of a mended page is one detached script, ready before the full test comes back.
- 1 Jan, 12:06: LEVEL 11 PASSED its independent Opus check (172,000 tokens, 11 minutes): READY, nothing to change; every
  number of the note confirmed but one (the drop into the cave is 51, not 40); no win skips the cave in 24,000 random
  games; its taps all fair. Joined into `burrow/game/levels/break-the-fall`; row L11 done; its picture chat (X11)
  started. FOUND BY THAT CHECK, for every level with a Guard at a deadly drop (7, 9, 10 today): the stuck card says "No
  way on from here. Or tap a guard twice to send it walking." while a job in the tray still wins, and following it
  loses the band. Decided: the card comes only when nothing in the tray can be given, and it names the guard only
  where a what-if shows nobody is lost (brief "Step H", to run after Step G in the lead's chat).
- 1 Jan, 14:11: LEVEL 17 (Under the Pond) joined, the first from a worker chat: handed back READY at 13:47, two hours
  after it started. As built: the pond's stone bed reaches back under the burrow, so a slope towards the pond ends on
  stone; the way is down the other way, past the end of the stone, a tunnel back under it, and a stair at once over a
  second lake. Tray Guard 1, Slant 2, Tunnel 2, Build 2 (a spare of each worker job: with the table's numbers 61 sweep
  rows had no way back). No row without a way back; first loss with no taps at 8.5 s; the solver's 722 wins all use
  Guard, Slant, Tunnel and Build; its own Opus check ran twice and two misses were mended. Fuzz: 1 of 4,000 failed, by
  the open rules fault "a Slant at the end of a stair can cut stair pieces for nothing" (not the level's). The lead
  read the note, looked at the sketch and ran the solution (ten home, 81.1 s). Its picture chat (X17) started.
  Noted from its note: the rules' own line at the pass mark is `text.allHome` ("All ten are home.") though eight are
  home (`rules.js` line 1041; the page says its own words, S2): for the open list. Other levels with a low ice roof
  may want its two one-cell dips (a strip where a Slant is taken and stopped at once).
  At 14:09 otherwise: L13 was mended after its first independent check and is in its second; L14, L15 have shape and
  solution and are in their proofs; L16 has a settled design and is building its ground; L18, L19, L20 are building
  shapes; X11 is rendering. In the lead's chat: L12's last proofs are running; the page helper has the scenario suite
  green at both sizes (1361 and 1225 checks) and is running the new `tests/retest.sh`.
- 1 Jan, 14:43: LEVEL 13 (Step by Step) joined: READY at 14:09. The door on a rock, foothold 47 up: one stair never
  reaches it, two in a row do when the first is begun before the hollow; a deadly shaft the other way, one Guard; tray
  Guard 1, Build 3 (the table's). Sweep: no lost row, every stuck row has a way back; no win without the Guard or with
  fewer than two Builds; fuzz 0 failed on four seeds; two Opus checks in its chat each found a real fault, both mended
  and proved on the final files. The lead read the note, looked at the sketch, ran the solution (ten home, 71.0 s) and
  kept three Builds: a first stair in the hollow and a second on top leave no way, with nobody hurt, and both blind
  players of that chat had it at the second go. Its picture chat (X13) started. That chat used about 730,000 tokens in
  helpers, far over the budget: its first check alone ran to three times its share.
  For the next rules pass, found there: a builder is not stopped by a Guard (`build()`): a Build given to one walking
  towards the guard, 8 to 50 before him, carries that builder past him into the drop (Levels 7, 9, 10, 13: one lost,
  nine can still pass).
  THE PICTURE OF LEVEL 11 is in (X11, READY at 14:23; 1,220 s of rendering): fit 1.80 units at worst; the packed page
  plays the level on it with ten home; an Opus helper that made none of it passed it. The lead looked at it at phone
  size and at full size: ice reads as ice, the open side as sky and far trees, the door stands clear. Weak: the cave
  is a dark band whose floor cannot be seen from the low camera (38 of 100 of that chat's cold viewers still said
  "solid" at phone size); plain once critters walk in it. Its note carries advice for the other picture chats; the
  brief "Step X" now points to it.
  The page helper's `tests/retest.sh` ran green on the ten-level pack with the new page (all steps; Safari engine 82).
  The server behind the lead's chat restarted at 14:19: the page helper and Level 12's checker were resumed at once.
- 1 Jan, 14:47: LEVEL 12 (Blue Ice), first round checked (Opus, 191,000 tokens): a fair ground, nobody can ever be lost,
  no win skips its five openings, one stray job never strands it (5,206 wasted jobs tried), tray Dig 2, Tunnel 3,
  Slant 2 is right for a clumsy player. But it FAILS "cannot win by tapping about": random jobs on random lemmings
  win 93 per cent at one tap a second (Levels 7 to 10: 0; Level 11: 2), because every wrong job is refused and kept.
  Decided by the lead: one second round with notes (his sheet: first miss, retry once at the same level). A fresh
  Sonnet helper adds decoys the picture lets you read: a white gap through the top ice over a sealed room (a hard dead
  end, nobody hurt, start again), a white wall into a blind room (costs the spare Tunnel), 45 units at least from any
  real opening; targets: the know-nothing tapper under 20 per cent, the clumsy knower still 95, one stray job never
  strands it except at a decoy's own opening. The first round's files are kept and are the fallback if the round
  misses. For its picture (X12), from the check: the ice floors must be blue up to their top; a pale strip on them
  reads as snow to dig.
- 1 Jan, 15:05: THE PAGE FOR TWENTY LEVELS IS IN (Step G; a Sonnet helper, cut once by the 14:19 restart and resumed).
  `burrow/game` now has: the job bar that shows only a level's jobs (T1; buttons equal, none wider than 96 px, the
  pictures 50 px, 46 with six), one list of levels in `engine/levels.js` for the page, the pack tool and the tests
  (T2), a pack tool that stops on a level with no folder or with its flat picture unless `--allow-flat` (T3), the level
  last opened remembered between visits (T4). Tests on the ten levels with the new page: rules 788; scenarios 1431 of
  1431 at 390x844 with home and 1225 of 1225 at 360x640 (and the two halves add up: 996 + 229); real clock 39 of 39;
  packed 62 from disk and over http; Safari engine 82; wins by real touches 21 of 21 at both sizes; random play 30
  clean; twenty levels proved with stand-ins (listed, loaded, won, ended). New: `tests/retest.sh` (everything a mended
  page needs, one script), `--levels` and `--whole-list` in the suites, `tests/FULL_RUN.md` rewritten as lists F1 to
  F8 for any number of levels. The lead looked at the before-and-after shots of the bar (one job, six jobs; both
  sizes): right. `burrow/playtests/2027-01-01-page20/`. A pack of the thirteen levels that exist (three on flat
  pictures) plays whole: `check_packed` 77 ok, 0 failed. `toolkit/setup.sh` now packs the levels that exist, flat
  pictures allowed, so that a new worker machine still reports READY. Nine full-test rows (F1 to F9) wait for P20.
  STEP H (the stuck card) started with a fresh Sonnet helper. Idea noted, not built: a level picker.
- 1 Jan, 15:53: LEVELS 14 AND 16 joined; their picture chats (X14, X16) started.
  LEVEL 14 (The Scout), READY at 15:27: a low run under ice to a lip with a fall of 194; one glider goes down, lays a
  stair that both catches the band under the lip and is its own way over a crack into the cave, then tunnels to the
  door; the guard is sent walking last. Tray Glide 1, Guard 2 (one spare, so that a Guard wrongly put on the first
  lemming can be answered with ten home), Tunnel 1, Build 1. Every Build and Tunnel tap is right or refused and kept;
  the only lost rows are a Guard set too late or on the scout below with nobody holding the band; no win skips the
  idea; fuzz 0 failed on four seeds; three looks by an Opus checker, the first two each made the level better. Ten home
  in 74.8 s here. Its checker calls it a little easy for its place; left so.
  LEVEL 16 (Over the Ice), READY at 15:22: a closed room; the wall by the door is ice to the top, the other is snow on
  an ice step 23 high; a stair begun far back lifts a tunnel over the ice (2.8's R3); beyond the wall a Guard on the
  ridge turns the band into the shaft that leads home; a pit that hurts nobody is the second chance, by the same idea
  in small. Tray as the table's. Nobody can ever be lost; random tapping passes 1.1 per cent; no win leaves the room
  without a stair. Ten home in 50.4 s here.
  From their notes, for the rules pass after this release: where a stair's last twig ends 1 to 4 units short of an
  ice top within a step, walkers do not get up (Level 16: a first Build at x 287 to 290 costs the spare; in the pit a
  Build at x 34 to 37 ends the game); a Tunnel tapped while the stair is still being built says "No wall ahead to
  tunnel." though the builder is the reason. Both chats say what Step H is for: the stuck card comes up while the
  level's own idea can still save all ten.
  Also at 15:53: L19's ground is final and proved, its last searches running; L15 is in its second check; L18 and L20
  are still building shapes; the pictures of 13 and 17 are made and in their independent checks; Step H's retest is
  running; Level 12's second round has its decoys in (the know-nothing tapper now wins 1 to 6 per cent, the clumsy
  knower 99.6) and is finishing its proofs.
- 1 Jan, 16:20: LEVELS 15 AND 19 joined; their picture chats (X15, X19) started. Seven of ten levels are in.
  LEVEL 15 (The Waiting Pit), READY at 15:56: no Guard in the tray (Dig 1, Tunnel 1, Build 2, the table's). The first
  lemming bridges the water; the builder turns the others back towards a deadly shaft; the first to come back digs in
  the one snow patch, where stone lies under it, and the pit pens the rest; the builder goes on, drops a floor and lays
  the second stair over an ice wall; a Tunnel out of the pit frees the band under the ice. Sweep: a Dig or Tunnel is
  right or refused and kept everywhere; the rows still stuck or lost are the last stair laid on the first or towards
  the shaft, plain in the picture. No play passes without the pit. Two Opus checks. Ten home in 80.4 s here.
  LEVEL 19 (The Long Winter), READY at 15:55: three rooms; one Guard and two places that want it (the lip at the top,
  the last room): the top is held by a pit on stone so that the Guard can go down with the scout. Tray Guard 1, Dig 2,
  Tunnel 2, Slant 1, Glide 1, Build 2 (a spare Dig, Tunnel and Build; "a stair on a stair" was left out: no shape can
  refuse its wrong first Build). A player who repeats The Scout gets all ten into the last hollow: nobody lost, stuck,
  and plain why. 211 stuck rows are the one Guard used anywhere but the last passage: that is the level. Ten home in
  108.6 s here.
  The lead's own fuzz of Level 16 on a fresh seed (313): 1000 games, 0 failed.
  The server behind the lead's chat restarted once more at about 16:05: the Step H helper resumed by itself.
  LEVEL 12's second round is built (three decoys; the know-nothing tapper wins 2.8 per cent, the clumsy knower 99.6)
  and is with a fresh Opus checker.
- 1 Jan, 16:20: THE PICTURE OF LEVEL 13 is in (X13, READY at 16:16; 1,106 s of rendering). It handed back two: the tool's
  own, whose shaft falls apart into a pale column over a dark box where it passes from snow into earth, and a second
  with one new number in the tool (`--deep-by 175`: black by the depth that kills). The lead looked at both side by
  side at phone size and took the second; the tool on `studio` has the option now, and "Step X" points the later
  picture chats to that chat's advice. Fit 1.80 units at worst; `check_packed` on the fifteen levels that exist: 87 ok.
- 1 Jan, 16:58: LEVEL 20 (Last Light) joined, READY at 16:54 after five hours; its picture chat (X20) started. Eight of
  ten levels are in. The season's last level: the tray is the table's (Guard 2, Dig 1, Tunnel 2, Slant 1, Glide 1,
  Build 2), all nine jobs used, no spare; the first level that runs from right to left. Nobody needs a guard at the
  top: a Dig opens a hollow under a patch of snow and the band waits in it; one scout with the glider opens everything
  from below (a stair up over an ice kerb, a tunnel from the ledge, a stair that catches the rest); both Guards are for
  the two places that cannot do without one, the deep drop and the well. The habit "a Guard first" fails: the band is
  held, and then either dies at the long drop when that Guard is sent walking (245, open, plain) or sits in the well
  for want of a Guard. Sweep 1,720 rows; every Build on the rocks is right or refused; a wrong Guard has no answer, by
  design; fuzz 0 failed on four seeds; two Opus checks each said NOT FAIR at first, and what they found was mended and
  their scripts replayed on the final ground. Ten home in 123.8 s here.
  For the rules list: a Guard given in the 0.2 s a lemming crouches after landing stands exactly where the others come
  down, and those that land a hair beyond it walk on.
- 1 Jan, 16:58: THE PICTURE OF LEVEL 17 is in (X17, READY at 16:51; 1,194 s of rendering). Two were handed back: S, the
  tool as it was (the two waters, which lie in stone, a cloudy green, nearly black in the pond), and D, with two
  lines of the tool widened so that `--murk 0.7` also counts pools walled in stone: water as on Levels 7, 9 and 10.
  The lead looked at D at phone size and at full size and took it: the stone slab under the run reads as stone against
  the soil, both waters as water, the balcony and the door stand clear. Weak, in both: the open space above the door's
  cave is as light as the ice beside it (nobody gets there in play). Fit 1.80 units at worst; the lake's line is up
  to 3.3 units above the map at 25 of 267 columns (nobody stands on it). "Step X" points to that chat's advice too.
- 1 Jan, 17:32: LEVEL 12, SECOND CHECK (Opus, its own scripts, 210k tokens): all eight targets pass on the ground with
  decoys (tapper 2.8 and 2.9% at one tap a second, 7.5 and 4.7% at one in four; knows the idea but clumsy 99.5%; nobody
  lost; a single stray job strands the level only at decoys A and C), and NOT READY by one number: with three Tunnels,
  a second tap at the first wall and then one Tunnel into decoy B strands the level (185 of 200 such games), silently,
  because a Dig can still be given at C. With four Tunnels: 0 of 200, and the tapper wins 4.3 and 5.7%.
  THE LEAD'S DECISIONS: Tunnel 3 to 4 (tray Dig 2, Tunnel 4, Slant 2; the ground unchanged, mask.bin the same to the
  byte; ten home in 77.1 s). The start words "Find the soft snow" pointed at decoy A, the first white the band walks
  over: now "Look where the snow leads." The whole proof is running again with four Tunnels (sweep, one stray job,
  fuzz on four seeds, losses, tapper, clumsy player, solver: `out/levels11/12/round2/tray4/` on the lead's machine);
  the level is joined as proved when it ends. Because the picture depends on the ground alone, the ground went into
  `studio` now and the picture chat (X12) was started at once: its row waits for nothing. "Step X" has a section for
  Level 12 only: the picture carries the puzzle (floors blue to the walking line, the eight openings the only white in
  reach, the sealed rooms plainly sealed), a tool change is allowed there if needed, and the cold checker answers from
  the picture alone.
- 1 Jan, 17:33: LEVEL 18 (Both Sides) joined, READY at 17:08 after five hours and three rounds; its picture chat (X18)
  started. NINE of ten levels are in; the tenth (12) has its final ground in and its tray being proved again.
  The band comes in on an icicle gallery with a deadly drop at each end (180 and 208). One scout with a glider goes
  down each side: the right one opens a plug of snow at the foot of an ice wall from the door's side (from the other
  side an ice kerb 8 high refuses it), the left one builds the stair the band lands on as he comes back down an ice
  slope; two Guards hold the band until both are ready, and go home last. AS BUILT the tray is Guard 3 (one spare),
  Glide 2, Tunnel 1, Build 1: with two Guards the independent check said MISS (a left Guard tapped too early, or one
  that lands on a scout where two lemmings overlap, ended the level); with the spare every such slip has a way back
  (592 of 592 tries). No win without both Glides, the stair and the Tunnel (40,000 + 8,000 games searched); every
  Build on the slope going down brings ten home, everywhere else it is refused and kept; fuzz 0 failed on four seeds.
  Ten home in 75.4 s here. Known and accepted: the Tunnel has one pass (the right scout walks by the plug once, then
  goes home; the spare Guard can hold him there). To make it harder some day: Guard 2, the ground stays.
- 1 Jan, 18:09: STEP H, THE STUCK CARD, is in (a Sonnet helper in the lead's chat; `engine/view.js`, the new
  `engine/whatif.js`, `TAPS.md` S1, S3, G4, G5, and the tests; the rules are untouched). Before the pass mark the card
  "No way on from here." comes only when the game is stuck AND nothing in the tray could be given for five seconds;
  while a job could still be given there is no card (starting again is on the bar, as ever). Once the pass mark is
  reached the card always comes when the game is stuck, with "Finish here", and says "Nobody is getting anywhere."
  while a job still could be given. A guard is spoken of, ringed and marked bright only where a what-if on a copy of
  the game (that guard sent walking, no more taps, 120 s or the level's end) loses nobody; the game never refuses the
  player's move. The what-if costs 3 to 12 ms. `tests/retest.sh` on a pack of the ten old levels, 11 of 11 steps passed
  on one pack (checksum 3162e48b9def): rules 788, what-if 18 of 18, packed from disk and over http, scenarios 1478 of
  1478 at 390x844 with home and 1272 of 1272 at 360x640, real clock 39 of 39, wins by real touches 21 of 21 at each
  size, random play 30 of 30 clean, Safari engine 82 and 0 failed. The lead read the code and the rules text and
  checked that no game file changed after the pack was made. Evidence: `burrow/playtests/2027-01-01-stuck-card/`.
  List F5 of the full test now also runs `rules_fair` and `whatif`. Not done: the ten new levels (the full test), a
  real phone. An early page test of the ten new levels on flat pictures is running on the lead's machine
  (`out/smoke20`): pack of twenty and `check_packed` passed at 18:08.
- 1 Jan, 18:38: THE PICTURE OF LEVEL 16 is in (X16, READY at 18:20; 1,302 s of rendering; the tool unchanged). Its D has
  `--shade 36` in place of 32, so that the door stands on lit snow and does not seem to hang (its cold checker's worst
  flaw at 32), and `--fine`; the picture with 32 is kept beside it. The lead looked at it at phone size and at full
  size and took D: snow, ice (lighter, with a white rim) and the shaded caves read apart, the door stands on its floor.
  Fit 2.12 units at worst; ten home in 50.4 s. Four pictures of ten are in (11, 13, 16, 17).
  THE MACHINE of the lead's chat restarted at 18:36 (the whole machine this time, not only the server): Level 12's
  solver run and the early page test of the new levels were cut and are running again (the page test in two halves
  side by side; 357 checks had passed and none failed when it was cut).
- 1 Jan, 19:07: WHY THE RUNS WERE CUT: the lead chat's machine goes to sleep a few minutes after the lead's turn ends
  when no helper is at work in the chat (uptime 0 min at 18:36 and again at 19:06; the detached runs were gone both
  times). Until 18:08 there had always been a helper running, which kept it awake all day. From now on a long run on
  the lead's machine gets a helper that stays with it to the end. A Sonnet helper has the early page test of the ten
  new levels (scenarios at 390x844 in two halves, then the wins by real touches) and Level 12's solver; it judges each
  failure (the test's, the page's or the level's) and may mend tests only. Nothing was lost but time: 357 and then
  387 checks had passed, none failed, when the two runs were cut.
- 1 Jan, 19:37: LEVEL 12 (Blue Ice) is joined as proved: ALL TEN NEW LEVELS ARE IN. With four Tunnels: ten home in 77.1 s;
  one stray job strands the level 0 times outside decoys A and C (31,109 taken); 0 lost in 4,000 games; the tapper wins
  2.8% at one tap a second and 4.0% at one in four; the player who knows the idea but is clumsy passes 100%; 126 stuck
  rows of the sweep replayed (A 20 and C 18 no way back, the other 88 all ten home); fuzz 0 failed on four seeds; the
  solver finds no win with fewer than five jobs. Note: `handoff/critter-escape-level-12.md`, the two check reports
  beside it. The early page test of the ten new levels: scenarios at 390x844 with home 324 of 324 and 260 of 260;
  the wins by real touches were cut by one more restart of the cloud environment (19:34, with the helper at work: so
  restarts also come by themselves) and are running again.
- 1 Jan, 19:38: THE PICTURE OF LEVEL 12 is in (X12, READY at 19:23, under two hours). This is the level that is won by
  reading the picture, so the lead judged it at 390 wide against the three points of the brief: every floor and the
  top surface are blue ice up to the walking line (the tool as it was frosted the outer 2 to 4 units of cut ice, a
  near-white line along every floor: its picture S, kept beside it); the eight openings are the only white in reach
  and a decoy looks exactly like a real one; the sealed rooms under A and C show ice on every side. Its chat made the
  one allowed tool change, the option `--blue` (one condition; off by default; in the tool on `studio` now), and set
  the camera at the lowest floor. Its cold checker, shown the phone-size picture alone, named the right first dig
  (not decoy A), the three rooms with no way out and the five openings that lead on. Fit 2.12 units at worst; ten home
  in 77.1 s on it. Five pictures of ten are in (11, 12, 13, 16, 17).
- 1 Jan, 19:39: THE PICTURE OF LEVEL 14 is in (X14, READY at 19:15 after 3 h 20 min; 1,802 s of rendering). Two were
  handed back; the lead looked at the one in the level folder at phone size and took it: the deadly shaft goes dark as
  on Levels 7 to 10 and the snow slope at its foot, where the scout lands and builds, keeps its sun; the bedrock
  beside it has clean cracks. Weak, and accepted: the dark ends in a soft upright edge between shaft and cave ("like a
  curtain; ugly, but it misleads nobody", its checker). The pale one is kept beside it. Its tool change (Level 10's
  `--pit` at last, `--pit-gloom`, `--deep-floor`) did not apply on the tool as it stood after Level 12's `--blue`;
  `git apply --3way` merged it cleanly and the tool parses. THE MERGED TOOL HAS NOT RENDERED ANYTHING YET: the first
  chat to use it renders a small preview first. Fit 1.80 units; ten home in 74.8 s. Six pictures of ten are in
  (11, 12, 13, 14, 16, 17).
- 1 Jan, 19:54: THE EARLY PAGE TEST FOUND SOMETHING. On a flat pack of all twenty: scenarios at 390x844 with home, the
  ten new levels: 584 of 584. The wins by real touches on the wall clock at 390: ten home on 11, 12, 13, 14, 15 and 18;
  FAIL on 16 Over the Ice (eight home, nobody lost, two never got home, the game never ended) and 17 Under the Pond
  (nine home, one lost); 19 and 20 not yet run, nothing yet at 360. Both levels win with ten in the rules alone, so
  the likely cause is a solution that leaves a real touch too little time; a Sonnet helper finds the cause from the
  trace, mends the demo where it is the demo's (reports where it is the level's or the page's), and runs the rest at
  both sizes, one level per call because the machine keeps restarting (the cloud environment restarted at 19:34 with a
  helper at work and left that helper silent; the lead stopped it and ran three levels itself).
- 1 Jan, 20:47: THE PICTURE OF LEVEL 15 is in (X15, READY at 20:26 after four hours and two independent checks). Three
  finished pictures came back; the lead looked at the one in the folder at phone size and at the sheet that sets the
  three side by side, and took E: the way out of the hollow under the chute's foot is drawn a little wider than the
  ground (6.2 to 6.4 units to be seen instead of about 1), the sun reaches 14 units into the caves and 36 at the door
  (new option `--shade-door`, applied to the tool on `studio`; the tool parses). Fit 2.12 units at worst; ten home in
  80.4 s. KNOWN AND ACCEPTED: fresh viewers still take the hollow for closed at phone size (72 of 100 in E, 80 in the
  standard look): the gap above the shore is 5 units high, 4 pixels on a phone, and a critter is drawn 32 tall. That is
  the ground's, not the picture's. The lead's call: the level stays as it is for this release: the Tunnel out of the
  pit can only go that way, nobody is hurt by trying, and the band is then seen walking out. For a later pass: open
  the mouth of the hollow in the ground (it then needs its proof and its picture again). Seven pictures of ten are in
  (11 to 17).
- 1 Jan, 21:11: THE PICTURE OF LEVEL 19 is in (X19, READY at 20:49 after four and a half hours). The lead looked at its
  D at phone size and took it: the deadly cleft is dark, its dark fades into the cave beside it with no upright edge,
  and the slope at its foot, where the scout walks and builds, keeps its snow and sun; bedrock with clean cracks; the
  door in its niche. Three new options, all off by default, applied to the tool on `studio` (it parses; the chat has
  rendered small windows with the merged tool, to the pixel as before): `--cleft`, `--lined-snow`, `--no-sun`. The
  standard picture S is kept beside it (two fresh viewers put it last: they took the dark's upright edge for a wall).
  Its chat also shows Level 14's "curtain" cured by `--cleft 120` in a small preview: one render of 30 minutes, FOR A
  LATER PASS, not this release. Fit 2.12 units at worst; ten home in 108.6 s. Eight pictures of ten are in.
- 1 Jan, 21:13: PAUSED FOR USAGE. At 21:11 James sent his usage screen: the week's allowance for all models is 99% used
  ("at this pace you'll run out tonight"), reset Wednesday 6 Jan, 11:00. The nine-chat full test cannot run on that.
  Done at once, to lose nothing: the picture of Level 20 joined (READY 20:57, two independent checks; the lead looked
  at it at phone size; fit 2.50; ten home 123.8 s); its tool change merged BY HAND where it met Level 19's (`_end[k_]`
  in both the drop and the `--cleft` block; the tool parses; NOT rendered with since: first use renders a small window
  and compares); its own `--no-sun` diff left out, Level 19's is in. NINE pictures of ten are in; Level 18's is made
  and in its chat's independent check (branch `work/critter-escape-picture-18`).
  THE REAL-TOUCH WINS: the cause of the two failures was a touch that lands on a neighbour a few units behind in a
  tight bunch (the test aims where the lemming was 0.1 s before). A player's finger does the same: on Level 16 the
  player then sends the guard walking and all get home; on Level 17 one is lost and the level still passes. The two
  demos were mended so that their jobs are not asked for in a bunch (in `game/levels/over-the-ice/demo.js` and
  `under-the-pond/demo.js`; sim ten home: 16 and 17 as before in the rules). After the mend: both ten home by real
  touches at 390 and twice each at 360; 19 and 20 ten home at 390; 11 and 12 ten home at 360; 13, 14, 15, 18, 19, 20
  at 360 NOT YET RUN. The helper's notes: `handoff/critter-escape-wins-new-levels.md`. The helper was stopped to save
  usage. `QUEUE.md` says CLOSED, so the hourly task switches itself off at its next run.
  WHAT IS LEFT for the twenty-level build: Level 18's picture (join when READY), the pack of all twenty (P20), the
  full test, the private page, James's yes for the live site. CHEAPER WAY for the full test, to use after the reset:
  one Sonnet helper on one machine running `tests/retest.sh` on the pack of twenty (about four hours), not nine chats.
