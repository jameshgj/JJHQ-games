# Peregrine: who does what, on which model

## James's rule, in his words (sent to this chat on 30 Dec 2026, 15:23 and again, complete, at 15:36)

> HOW MODELS SHOULD WORK (James's rule for all my Claude chats, 30 Dec 2026)
>
> Goal: the right model at the right time, lowest token use, and I shouldn't have to ask or switch anything myself.
>
> ROLES
> - Main chat: stays on the model and effort I've set. It plans, briefs helpers, checks results and talks to me. Don't ask me to change it unless there is truly no other way.
> - Fable is the CEO. Consult it on the approach, on taste or likeness, and on big go/no-go moments. Use a short, fresh brief, not the whole chat. Not for routine work.
> - Sonnet does most of the building: code, scripts, searches, tests.
> - Opus checks the work, and takes over a build when Sonnet can't get there.
> - Haiku does summaries and simple notes.
>
> AT THE START
> Ask Fable for a short table: each step, who builds it and at what effort, who checks it, and what they look at. Save it in the project's notes and follow it without being asked.
>
> WHEN TO STEP UP
> - 1st miss: retry once at the same level, with notes.
> - 2nd miss: raise the effort one notch, or if it's already high, move to a stronger model.
> - 3rd miss: stop and ask me one plain question. No 4th round.
> - Once a step passes, go back down to the cheaper setting.
>
> TOKENS
> - Before a big job, give me a rough token estimate and wait for my yes.
> - Run one helper at a time unless speed really matters.
> - Pause and re-plan if one job passes about 300,000 tokens, or the agreed budget is reached.
> - Keep my replies short. Long chats cost more every time.
>
> STAY ON BRIEF
> - Do the job in the brief and nothing else. If something else looks worth doing, note it for me; don't build it.
> - If the brief is unclear, ask one plain question before spending tokens.
> - Only message me when I have something to do: a result to look at, a question, or a yes you need.

(The first sending, at 15:23, stopped after the heading "STAY ON BRIEF"; he sent the whole rule again at 15:36.)

### His update of 30 Dec 2026, 16:51: helpers in parallel

> UPDATE to HOW MODELS SHOULD WORK (James, 30 Dec 2026): helpers in parallel
>
> This replaces the line "Run one helper at a time unless speed really matters":
>
> - Run helpers in parallel when their jobs don't depend on each other. It costs about the same tokens and finishes sooner.
> - Run one at a time when a job needs another's result first, or when both would change the same files.
> - Check the early job before building much on top of it, so a miss doesn't mean redoing the rest.
> - Final tests run alone, with nothing else loading the machine.
> - Don't have a helper wait by polling. Start it when its inputs exist.

## How it reads for this chat

- The main chat here runs on the model and effort James set, which is the top model. So the consult on approach, taste and go or no-go happens in the main chat itself, and no second top-model helper is started for it.
- The saving this chat can make is in its own steps: each one re-reads a long chat. Routine watching of a long run goes to the cheapest helper, and the main chat keeps to planning, briefing, judging and talking to James.
- When the rule arrived, round 5 was in its last stretch with an Opus builder (at work since the morning) and a Sonnet tester. Both were cut back to what only they could finish and left to end, since starting colder helpers would have cost more. The table holds from the next job on.

## The table (written by the main chat, which is the top model here)

| Step | Builds (model, effort) | Checks | What the checker looks at |
|---|---|---|---|
| 1. James's verdict into a plan; the design; the briefs | main chat | none | his words, `BRIEF.md`, the study in `reference/` |
| 2. Web research and reference pictures | main chat (web reading is only allowed there: command centre rule 8) | none | sources, screenshots |
| 3. Game code and its tests (`game/`, `tests/`) | Sonnet, medium; high for engine, shader, collision and camera work | Opus, medium | the diff, the guards' logs (`tests/README.md` lists the guards), four stills |
| 4. Messy-player checks against `game/TOUCH.md` | Sonnet, medium; never the helper that built the page | main chat | each failing line: is the page wrong or the spec |
| 5. Long runs on the Mac (messy suite, random play, flight scan, frame cost, phone-sized pictures) | a script (`accept5.sh` on the Mac); Haiku, low, watches a long run and sums it up | main chat | the summary, the fails, two pictures |
| 6. Board of stills, clip and clip sheet | Sonnet, low (the scripts exist) | main chat | look, pace and whether it answers his last verdict; a clip is judged as a sheet of frames |
| 7. Go or no-go before a hand-over | main chat | none | steps 3 to 6 against his last verdict |
| 8. Notes, summaries, the memory line | Haiku, low, drafts them | main chat | the diff |
| 9. His private page | main chat (only it holds that tool) | none | a hash compare of the files |

Stepping up, as his rule has it: after a first miss the same helper tries once more with notes; after a second, one notch more effort, or Opus where the effort is already high; after a third, the work stops and James gets one plain question. A step that has passed goes back to the cheaper setting.

Tokens: a big job (a round of building, a new level, a new kind of enemy: anything likely to pass about 300,000 tokens in helpers) gets a rough estimate and his yes first. Helpers run side by side when their jobs do not depend on each other and do not change the same files; the early job is checked before much is built on it; final tests run alone, with nothing else loading the machine (here and on the Mac, which other chats use too); no helper waits by polling. A job that passes about 300,000 tokens, or its agreed budget, is paused and planned again. A helper's token count is read from the usage its report carries. Replies to James stay short.

Stay on brief: a helper does the job in its brief and nothing else, and so does the main chat with James's brief. Anything else that looks worth doing is written under "Noted for James, not built" in `BRIEF.md`. An unclear brief gets one plain question before tokens are spent. James is messaged only when he has something to do: a result to look at, a question, or a yes that is needed.

## The programme of 30 Dec, 18:22: "we need to make it enjoyable"

James took all six things the game chat named as missing. One builder at a time works in `game/game.js` (it is one file); mock-ups, sound and models are made beside it. Each stage ends in a tested page for him. Estimates are helper tokens as the app reports them, and rough.

| Stage | What | Builds (model, effort) | Checks | What the checker looks at | Estimate |
|---|---|---|---|---|---|
| A0 | Clear the play area (rule A5) | Sonnet, medium | Opus, medium; then main chat | diff, `hud_test`, guards, four sizes, the suite on the Mac | 280,000 |
| A1 | Danger: aimed bursts with a wind-up, a scout that dives in, one on the tail to shake off | Sonnet, high | Opus, medium; main chat | thumb tables (a casual thumb takes 3 to 5 hits and can lose), clip sheet | 310,000 |
| A2 | Punch: fatter tracers, muzzle flash, shake, a beat's stop on a big kill, wreckage that hits the walls | Sonnet, medium | Opus, medium; main chat | frame cost beside the build before, clip sheet | 250,000 |
| A3 | Sound effects in a file of their own (`game/sfx.js`), measured, since nobody here can hear | Sonnet, medium | main chat | the measures table and sheet; James hears it | 150,000 |
| B0 | Mock-up board: missiles and power-ups | Sonnet, low, from the main chat's design | James | the board | 60,000 |
| B1 | Missiles and power-ups built; touch spec and messy checks extended | Sonnet, high; tester Sonnet, medium | Opus, medium; main chat | guards, suite, clip sheet | 850,000 |
| C0 | Beat sheet for the level; mock-ups of two enemy kinds, things to thread, the skull | Sonnet, low to medium, from the main chat's design | James | the boards | 150,000 |
| C1 | Two enemy kinds (models and flying) and things to thread | Sonnet, high | Opus, medium; main chat | photos beside renders, guards, clip sheet | 700,000 |
| C2 | The skull in 3D: model, moves, phases | Sonnet, high; Opus takes over where it cannot | Opus, medium; main chat | the same | 900,000 |
| D0 | Colour: three looks as stills | Sonnet, medium | James | the stills | 80,000 |
| D1 | The chosen look built | Sonnet, high | Opus, medium; main chat | frame cost, pictures on the Mac | 200,000 |

About 3.9 million in all. The step-up ladder and the 300,000 line for one job hold as above: a job that reaches it is cut or planned again.


## The top-down battle level (proposed 30 Dec, 19:25; nothing starts before James's yes)

His ask of 19:01: a more traditional approach first, seen from above, no flying up and down, the battles first. Steps are named TD so they are not mistaken for the three cameras T1 to T3 of mock-up 18.

| Step | What | Who builds, at what effort | Who checks | What they look at | Rough tokens |
|---|---|---|---|---|---|
| TD0 | Mock-ups 18 and 19 | Sonnet, medium; the main chat for 19 | James | the boards | 167,000 spent |
| TD1 | The view from above and flying on a plane: the chosen camera, the ground drawing it needs, the thumb moving the ship left, right, forward and back at one height, guns straight ahead, obstacles placed for a ship that cannot climb, the HUD without height | Sonnet, high | Opus, medium; main chat | frame cost on the Mac beside round 5, the touch tests, stills at phone size, a clip judged by the main chat before TD2 is built on it | 280,000 |
| TD2 | The battles: flights of 3D scouts that come down the screen in a few patterns, their bolts, capsules, the hand-over to the skull in the 28 Dec view | Sonnet, high | Opus, medium; main chat | thumb tables (hits taken, scouts downed, flights finished), a clip sheet | 300,000 |
| TD3 | The touch spec and the messy checks for the new mode, random play, four phone sizes | Sonnet, medium, an independent tester | main chat | the suite here and on the Mac's real chip | 250,000 |
| TD4 | A clip and a board for James | Sonnet, low | main chat | the clip | 80,000 |
| | Opus checks of TD1 and TD2 | Opus, medium | main chat | the diff and the guards | 150,000 |

About 1.06 million in all, said to James as 1 to 1.5 million because the last estimates ran about half over. TD1 and TD2 change the same files, so they run one after the other; TD3's spec work can run beside TD2. The final tests run alone. The step-up ladder and the 300,000 line for one job hold as above.

30 Dec, 19:37: James picked T1. TD1 runs in two stages with a hand-back between them, so that no one job passes the 300,000 line and the early work is checked before more is built on it: A, the modes, the camera, the flight, the guns, stills and a clip sheet (about 200,000); B, rock for a ship at one height, damage, the picture, the bank, the version's own test and all the guards (about 150,000). He has said not to ask him for a build's token cost; the estimate above stands as the budget to re-plan against.

Spent on the top-down version by 31 Dec, 08:10: TD0 the mock-up 167,266; TD1 stage A 152,513; TD1 stage B not reported (the count was lost when the session restarted; it ran about 80 minutes). TD2 is briefed as one job with a measure after its first two moves; the skull is taken out of it and is a job of its own. The tester runs once, on the finished battles, not in two stages.

31 Dec, 08:35: the Opus check of TD1 cost 241,074 (planned: about 150,000 for both checks). It found seven real faults by running the game's code in node, so it is counted as well spent; the second Opus check is kept to the battles' new code only.


## The rest of the top-down level, planned on his sheet HOW TO RUN BIG JOBS (31 Dec, 09:50)

His sheet is in `COMMAND-CENTRE.md` word for word. The table it asks for: each job, where it runs, which model, what runs beside it, what it waits for, who checks.

| Job | Where | Model | Runs beside | Waits for | Who checks |
|---|---|---|---|---|---|
| The battles, steps 3 to 6 | helper in the lead chat (already half done) | Sonnet, high | the messy tests | nothing | Opus reads the new code; the lead looks at stills, clip sheets and the thumb table |
| Messy tests of the flight | its own chat, "Peregrine: messy tests (flight)", branch `work/peregrine-messy-tests` | Sonnet, medium, inside it | the battles | the builder's branch on GitHub (done) | the lead reads each failing line's probe |
| Opus check of the battles' code | helper in the lead chat (small, reads only) | Opus, medium | the full test | the battles | the lead |
| Full test of the finished level (the TB rules, the messy cases and random play again) | its own chat, "Peregrine: full test" | Sonnet, medium, inside it | the Opus check | the battles and the messy tests | the lead |
| Fixes from both | helper in the lead chat (the battles' builder, which knows the code) | Sonnet, high | nothing: it changes the game's files | the two checks | the tester's failing lines run again |
| Checks on a real graphics chip | the lead, on James's MacBook (needs a real chip; checked awake first; nothing left running) | none | nothing: final tests run alone | the fixes | the lead |
| His private page | the lead | none | nothing | all of the above | James |
| The skull | its own chat, later | Sonnet, high, inside it | nothing: it changes the game's files | the page being out | Opus and the tester |
| The level in the Safari engine (added 31 Dec, 15:14) | its own chat through the queue, job `webkit-pass`, branch `work/peregrine-webkit-pass` | the queue's model leads; Sonnet builds the script inside it | everything: it changes no game file | the battles | the lead reads its findings and runs its script again on the final build |

Owners of shared files while this runs: `peregrine/game/*` the battles' builder; `peregrine/tests/top_test.mjs` and `top_table.mjs` the builder; `peregrine/tests/top_messy*.mjs` the tester's chat; every note in `peregrine/` the lead.


## FEWER APPROVAL CLICKS (James to this chat, 31 Dec 2026, 09:56; "replaces any earlier version")

His sheet, word for word:

> FEWER APPROVAL CLICKS (replaces any earlier version)
> I approve ONE standing hourly scheduled task for this project, and I approve running it once straight away as a test. Set it up now, without asking me again.
>
> How it works
> - Keep a file called QUEUE.md in this project's private GitHub repo. One line per job: what it is, where its brief is, what it must wait for, and its state (waiting / taken / done).
> - Each hour the task starts a new chat on its own cloud machine. It marks the first ready job as taken, does only that job, and hands it back on its own GitHub branch.
> - If no job is ready, it stops straight away.
> - If the first line of QUEUE.md says CLOSED, it turns itself off. The lead chat writes CLOSED when the work is finished.
> - Leave the task's approval setting on automatic, if that's allowed.
>
> What the task's instructions must say
> - Each run starts with no memory of this chat, so write everything it needs.
> - Name the exact GitHub repo, and say to attach it with push access, clone it, then read QUEUE.md.
> - Say to finish the job without asking me anything.
>
> What you do
> - Put at least one real job in QUEUE.md, then run the test. It passes when the job is marked taken and work appears on its branch.
> - Add new jobs to QUEUE.md. Don't schedule more chats one by one.
> - If several jobs need to start at once, plan them all first and ask me to approve them together.
> - Make every brief complete, so the chat doing it never has to stop and ask me.
> - If something is blocked, carry on with the other jobs and put all your questions to me in one message.
>
> Limits
> - The task never publishes, deletes, spends money or messages anyone. The lead chat checks all its work first, and still asks me before doing any of those.

How it is done here (set up 31 Dec, 09:59 to 10:03):

- The queue is `QUEUE.md`, alone on the branch `peregrine-queue` of `jameshgj/JJHQ-games`. It is on a branch of its own because the worker has to change it (taken, done) and a worker never pushes to `studio`. First line OPEN or CLOSED; then one table line per job: the job, who does it (`queue` or `lead`), its brief on `studio`, its work branch, what it waits for, its state. Jobs marked `lead` are done in this chat or in a chat it started by hand, and are there so that queue jobs can wait for them: the lead marks them done.
- The task: "Peregrine: queue" (id `trig_01SMeCmJnD2GJLowbtaqsBe9`), every hour at 59 minutes past, approval automatic, no notifications. Its instructions are complete in themselves: the repository by name, read the queue (first by a small read-only clone of that one branch, so that a run with nothing to do costs two steps), stop at once if nothing is ready, turn itself off on CLOSED, attach with push access, mark the job taken, follow `WORKERS.md` and the job's brief, hand back on the job's branch, mark it done, and the limits word for word in sense (never publish, delete, spend or message; never push to `studio` or `main`; one job only; never ask James).
- The test: fired once at 10:00. By 10:03 the job `chase-regression` was marked `taken 2026-12-31 18:01 UTC` on the queue branch and `work/peregrine-chase-regression` was on GitHub with its first note. Passed.
- Each run is a chat on the top model, so a job's brief tells the worker to keep its own steps few and put the work in Sonnet and Opus helpers.
- New jobs are added to the queue, not scheduled one by one. A job that changes the game's files waits for whoever owns them (the `waits for` column).
- The lead's reading of the last limit: nothing goes to the live site (`main`), nothing is deleted on GitHub or his MacBook, no money is spent and nobody is messaged without asking James first. His private page is not the live site: it gets a build once that build is fully tested, as he asked on 30 Dec, and he is told.

31 Dec, 12:40: the battles' builder (TD2, Sonnet, high) reported 334,690 tokens for the whole job, the seven flight faults included; planned 300,000 for the battles alone. Spent on the top-down version so far, as reported: mock-up 167,266; flight stage A 152,513 (stage B not reported); Opus check of the flight 241,074; battles 334,690.

31 Dec, 19:00, spent by the queue's worker chats as their notes give it (helpers only; each chat's own lead steps are not counted by the tool): the skull 417,854 (a Sonnet builder 213,010, an Opus reader 204,844; planned 300,000); the Safari-engine pass 265,096 (Sonnet 141,034, Opus 124,062; planned 150,000: two helpers at once cost far more than the brief allowed, and the job stopped at its line without its second check). Lesson for the next brief: say how many helpers and of which model, not only a total. Started at 18:50 in the lead chat: a tester helper (Sonnet, medium, planned 200,000) fitting the two testers' suites to the joined game. The battles' builder has been resumed for polish round 1, fix round 2 and the join since 13:43; its count comes with its report.

31 Dec, 23:00, the end of the top-down level: the tester helper 215,782 (planned 200,000). The battles' builder, resumed five times after server restarts: 351,149 by the tool's count for its last stretch (polish round 1, fix round 2, the join and the last mends; the tool does not give one figure for the whole day, and the stretch was planned at 200,000 for fix round 2 alone). The queue's chats by their notes: chase-regression 278,545, the skull 417,854, the Safari-engine pass 265,096; the full check and the flight tester's chat gave no total. What cost most that a better plan would have saved: the level's shape changed late (the skull joined after three suites had been written against the level without it), so five test files had to be fitted again; and one two-core machine with one lock served a builder and a tester at once, so short checks waited twenty minutes behind long ones.
