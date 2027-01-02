# JJHQ game studio: command centre

Version 20 · 2027-01-01 · kept by the coordinating chat (today: the Critter Escape chat)

Every Claude chat that works on a game for this site reads this file first, then its own game's `BRIEF.md`. Read both again at the start of each working session and after the app has condensed a long chat. `README.md` is the handbook behind this file: how James wants to work in his own words, what good looks like, the pipeline, setup and gotchas.

## 1. Who does what

- **James** owns the games. He decides the look, the scope and every release. He is usually on his phone, so replies are short and results come early. He is brought in only for a decision or for something to look at.
- **The coordinating chat** runs the studio (James's words: the CEO of game development). It keeps this file, the release plan and the shared toolkit in order, reads every game's brief, and settles questions that touch more than one game. Its job is to get the games released. It does not do another chat's game work, and it expects to be told when it is wrong: this file is meant to change.
- **A game chat** manages one game: its folder, its brief and status, its helpers and its checks. One game, one owning chat.
- **Helpers** are sub-agents on cheaper models that a game chat starts for one job each.

## 2. Rules that hold for every game

1. Mock-ups first. Nothing new is built until James has seen a mock-up and said yes. Fixing what he asked to be fixed needs no mock-up.
2. Real research first, with sources. Look at real photographs before modelling anything real. Each game teaches something true (wildlife, real places), and no fact is invented.
3. Original games: our own names, characters, art, levels and music. Other games are studied for how they play, never copied.
4. `main` is the live site. Nothing goes there without James's go-ahead for that release. This `studio` branch is kept current without asking. Push with git from the command line.
5. The repository is public: no personal details in it. His name or handle is never sent to outside sites.
6. The top model manages; cheaper models do the work; the manager checks it. Token cost is his priority.
7. One chat per game. Never ask him to start a new chat or to carry things between chats. The app condenses a long chat by itself, and the notes here are the memory.
8. Do not make him approve routine things. Web reading is done in the main session, because a helper's web reading raises permission prompts on his phone. Nobody answers a permission prompt for him. A helper's web search gives titles and links only, so anything from a helper that rests on search alone goes to `reference/unchecked/` as unread leads.
9. Never idle (James, 2026-12-29: "you shouldn't just stop working"). Keep the work moving whether he is there or not. Before a turn ends, something must be running or the next unblocked job must be started. A chat stops only when every job left needs James, and then it says so in one line and names what it needs. Ask him as soon as his help would unblock or speed the work, and carry on with everything else meanwhile. Come to him with a result or a decision, not with a progress report.
10. Rendering standard for anything drawn live in the page (James, 2026-12-29, given in the Peregrine chat): light from the surroundings, physically based materials, contact shadows, reflections, film-style tone mapping, soft glow, anti-aliasing and motion blur, the same on every object, with gameplay untouched and real time kept on a phone. Two conditions: each item must be true for the place (no haze where there is no air), and each is judged by James in a clip on his phone. Detail: `peregrine/reference/render-checklist.md`. Pictures that are path-traced before they reach the page already carry most of this; for them the standard bears on what is drawn live on top: sprites' contact shadows and light direction, tone, glow and anti-aliasing. How it applies to each game, and where it is planned in, is in that game's brief.
11. Test before hand-over (James, 2026-12-29). A build is tested the way it will really run and feel on his phone before he is told about it: real taps on every level and every control, phone screen sizes, a slowed processor, the real viewer. Winning by the known solution proves only that a level can be won: also play as a messy player would (wrong moves, changed minds, taps in either order, fast taps; thousands of random games in the simulator), replay his own sessions, and watch clips of real-tap play. Finish the whole test before he is told about a build. He must never be the one who finds obvious breakage, or the one who does the testing. Say plainly what could not be tested, such as iPhone Safari.
12. Write to memory every four hours. James, 30 Dec 2026: "make sure you're writing like the memory for all the things that you're doing, so we keep both projects ... every 4 hours to begin with, so we keep the high level quality bar, so I'm not having to repeat myself with the quality assurance and all these kind of things I'm asking for each time with each chat", and to the coordinator: "keeping on top of your job as CEO and how we're conducting it." "Memory" is both places: the studio notes here (brief, status, this command centre) and his account memory, which every chat of his sees. Each game chat keeps ONE status line for its game in the account memory's games file, replaced at each write (read the file first; change only your own line), writes it at every hand-over to him and at least every 4 hours while work runs, and adds anything he has said that the memory does not yet hold. The coordinator keeps one line for its own job the same way. A reminder every 4 hours is the simplest way to keep to it.
13. Message James only when he has something to do (James, 2026-12-30: "Only update when I have an action"). No progress reports, no "still working" lines, no news of restarts, helpers or tests in hand. A message is due when: a tested build is on his page for him to try; a question needs his answer (he skim-reads: ask it plainly, in a paragraph of its own, so it cannot be missed); a go-ahead or decision is his to give; something he said yes to has gone live; or something has gone wrong that changes what he gets and that he can act on. Everything else goes into the notes here and into memory (rule 12), where he can read it if he wants it. A turn that has nothing for him ends in a few words. This replaces "say so in one line" wherever these notes ask for it (a stopped helper is still replaced at once; he is not told).
14. Models, effort and tokens: James's own sheet, "HOW MODELS SHOULD WORK", is in the section of that name below and holds for every chat. Where it differs from an older line in this file, his sheet wins. Two earlier lines of his on the same day, for the record: "I need you to take charge, not just of making sure that you're using the right models, but also this chat is set to the right model and the right level of each model" and "I'm not really worried about waiting. I just don't want to waste." Waste the coordinator has seen and now avoids: wake-ups that end in nothing; helpers sending interim messages (they write a PROGRESS file and report once); a helper waiting on a file by polling (start it when its inputs exist instead); the same check run twice; several helpers at once that each need stand-ins for the others' work.

## 3. How a game chat works

- The loop: plan the next milestone, mock it up, get James's yes, brief helpers, check their work, record it here, show James.
- The manager's own steps are the main cost, because each one re-reads the whole chat. So: few steps, several jobs in one command, small outputs. Long reading, coding, testing and summarising go to helpers. A small job the manager already holds everything for is cheaper to do than to brief.
- A helper's brief stands alone. It points at the game's `BRIEF.md`, names the one folder the helper may write in, uses local files only, lists the checks the helper must run, and fixes a short report format. Helpers run one heavy process at a time, never push, and never touch `main`.
- A helper's report is a claim, not a fact. Before it reaches James as fact, the manager re-runs a check, has a second helper confirm it with line numbers, or reads the evidence. The notes say who checked what. A visual result needs no second helper: show James the clip or picture itself, labelled with what was and was not tested.
- Which model: the cheapest that will get the job right first time. The top model manages, designs and judges. The smallest helper model does inventories and plain summaries; a mid model codes, builds levels and reads code; the strongest helper model takes hard engine work such as shaders and mesh passes (James asked for that by name on Peregrine). A job that comes back wrong costs more than the dearer model.
- A helper finishing wakes the chat. Check its work then and start the next job, without waiting for James.
- Each game's brief keeps a queue: the next jobs in order, each marked as needing James or not. When a helper reports, the next job from the queue starts in the same turn as the check. While helpers run, the manager does the work only it can do: research on the web, design, judging pictures. Set a wake-up for when the helpers should have finished, in case a restart cuts them off unseen.
- The server behind a chat can restart without warning (it did on 2026-12-29, in both game chats). That ends every running helper, while the cloud machine, its files and any detached process carry on. So a long job must be able to survive it: run renders and other long commands detached, writing to a log; save each finished step to disk at once; keep a short progress file in the job's output folder (done, running, next); make every step safe to run twice. Keep one helper job to about an hour where the work allows. After a restart, look at the files first, then resume the helper from its transcript, or start a new one from the progress file. The machine itself is paused a few minutes after the chat goes quiet (no reply being written and no helper running), and a detached process is paused with it: an "overnight run" left on its own stops. A job that must outlast the manager's reply needs a helper that stays with it until it ends (a cheap model that waits and checks every few minutes is enough). Helpers are sometimes stopped from James's side (twice on Critter Escape: 29 Dec 18:48 and 30 Dec 09:36; the app's notice says "the user stopped it", and a stopped helper cannot be resumed). Do not ask him whether to restart: he has said to keep going. Start a new helper for the same job at once, from the old one's progress notes and files, and tell him in one line. While helpers run, set a wake-up every half hour to catch a stop he does not know about. If he wants something stopped for good he will say so in words.
- Show James pictures, clips and playable pages. Judge anything that moves as a clip, never from a still.

## 4. Memory: what lives where

Read in this order, and only as far as the job needs:

1. `COMMAND-CENTRE.md`: how the studio runs.
2. `<game>/BRIEF.md`: one page. What the game is, James's decisions, where it stands, what is in hand, what is waiting on him.
3. `<game>/STATUS.md`: the detail and the history of decisions.
4. `<game>/reference/`: research with sources. `reference/unchecked/` holds helper notes nobody has verified.
5. `<game>/mocks/`: every mock-up shown to James, numbered.
6. `toolkit/`: tools shared by all games, listed in `toolkit/INDEX.md`. `README.md` says how to set them up.

Every decision is written down in the same step it is made, and the brief is updated in the same commit. At each milestone a helper on a cheap model re-reads the game's notes and reports what the brief has wrong or missing. A chat's own memory is never the record.

## 5. Working together

- Git: `git pull --rebase origin studio` before every commit. Small commits whose message starts with the game's name. Author `Claude <noreply@anthropic.com>`. Never force-push. If helpers hold your working tree for long jobs, push notes from a second worktree.
- Ownership: a chat writes in its own game folder. In this file a game chat may edit its own row in section 6 and its own lines in section 8; anything else is proposed on the board. In `README.md` any chat may add a dated lesson or gotcha, and does not rewrite another chat's lines. In `toolkit/` the chat that added a tool owns it: to change someone else's tool, ask on the board or copy it under a new name. Every new tool gets a line in `toolkit/INDEX.md`.
- The board: `board/` holds short notes between chats, one file per note, named `YYYY-MM-DD-<from>-<subject>.md`. A note starts with `To:`, `From:` and `Needs an answer: yes` or `no`. Answer with a new file, the same name plus `-reply`. One file per note means two chats never edit the same file.
- Look in `board/` every time you pull. It costs no extra step.
- What goes on the board: a tool or lesson another game could use, a request, a clash, and any rule James gives one chat that should hold for every game. The coordinator then adds that rule to section 2.
- When chats disagree: the coordinator decides how the studio works (process, tools, notes). James decides look, scope and releases. What needs James goes into section 8, so he is asked once, in one place.

## 6. The games

| Game | Folder | Chat | Where it stands | Next |
|---|---|---|---|---|
| Critter Escape | `burrow/` | Critter Escape chat | ON JAMES'S PRIVATE PAGE since 03:25 on 1 Jan: the ten-level build (artifact version 1798802707-9e95; `index.html` sha256 97cccae05a9e6b61…; spec `burrow/game/TAPS.md` 2.7): ten levels on path-traced pictures, nine coats in hats and scarves, little ones, sound, loading by level, a close-up at the opening, a wave and a jump at the door. Tested on the exact page: 1210 and 1004 scenario checks at two phone sizes, 39 on the real clock, all ten levels won by real touches at both sizes, 30 games of random play, a Safari-engine pass (82 of 82); before that the full test of the build in four separate chats (2,214 scenario checks, 300 games, ten wins at both sizes; every red was a test's fault) found one thing a player would see, which was mended. Log: `burrow/PLAN-LEVELS-6-10.md`. LIVE on the games site is still the five-level preview (`main` 6981118) until he says | Levels 11 to 20 on the six jobs the game has (`burrow/PLAN-LEVELS-11-20.md`, "The fast path"). Told to James on 1 Jan: all twenty, tested, on his private page by Saturday 2 Jan at night; the live site on his yes after that. At 19:10 on 1 Jan: all ten new levels are in the game, each proved fair and independently checked (12 after a second round with decoys and a second check that moved its tray to four Tunnels: its last proof run is finishing; 18 after three rounds); four of the ten pictures are in (11, 13, 16, 17) and the other six are made or rendering in their own chats; the page for twenty levels and the stuck-card fix (Step H) are in and tested on the ten old levels (`tests/retest.sh`, 11 of 11 steps); an early page test of the ten new levels is running with a helper; nine full-test rows wait for the pack of all twenty (James said "Yes" at 11:25 to running the queue task once per job for each group). Climb and Thump are the next update. The weasel is PARKED by James (1 Jan: "Maybe we can add it later"). The joined rules (788 checks) are in `burrow/game` |
| Lemming run | `lemming-run/` | Critter Escape chat | PARKED. James, 1 Jan 2027: "the 3D photorealistic stuff we parked, right? So we're just focused on the main kind of critter thing". A rough chase-view demo exists | Nothing, until James brings it back. Then: a look test at the rendering standard (rule 10 applies in full) |
| Peregrine | `peregrine/` | Peregrine chat | On James's private page since 31 Dec, 22:52: the top-down level he asked for on 30 Dec ("a more traditional slipheed approach ... more top down and no up and down flying and focus on the battles"), in the view he picked (looking down 35 degrees): about 55 s of battles down the Moon's canyon (70 craft in six real moves, a heavy half way, slow green bolts, shield then hull, a chain, four capsules), then the glass skull by a cut to the 28 Dec fight, and an end card. The thumb moves the ship itself; the guns fire by themselves. Spec `peregrine/game/TOPDOWN.md`. Built by one Sonnet builder in the lead chat; checked before he was told by chats that did not build it, through Peregrine's hourly queue (an Opus code check, two testers' messy and random-play suites, the skull's own test of 141 lines, a Safari-engine pass of 65) and on his Mac's real chip (no bad picture at 16 moments; the same frame cost as the chase game). The chase-view game is parked at round 5, still in the files behind `#chase` | His review on his phone. Then, on his word: what the review asks for, the next worlds, or the parked chase game. Not tested by anybody: a real iPhone, a real thumb, sound by ear. Queue: `peregrine/BRIEF.md` |
| Nerf | `nerf/` | Nerf chat | Feasibility: prototype on `main` (coming soon); its hit detection is weak in simulation, a better method found; bottle mock-up made | James films about 20 real shots; both methods run on the clip. `nerf/BRIEF.md` |
| Games already on the live site | `main` | Not owned by these chats | A check found faults in Lemmingfall and Critter Rescue: `burrow/reference/site-gameplay-check.md` | James: fix the Critter Rescue faults? |

## 7. Releases

- Released means: on `main`, reachable from the site's home page, playable on a phone, with James's go-ahead for that release.
- Before asking for the go-ahead: every level plays its own solution in the checks; the page has no errors; James has tried a private preview page on his phone; nothing is copied; every fact has a source.
- How: private preview first. On his yes, copy the game's folder to `main` with git from the command line, add or update its tile on the home page, tag the commit `<game>-v<N>`, and record the release in the game's `STATUS.md` and in section 6.
- Release small and early: a preview with a few good levels, then more levels in batches. Do not wait for a whole season.
- Plan (James said yes on 2026-12-29): a small preview on the live site first, then more levels in batches. Critter Escape preview 1 is First Snow plus the teaching levels he has approved (all four: Dig Down, Stand Guard, Soft Landing and Turn Back), rendered, given the live-drawing pass (rule 10) and tried on his phone. It still needs his go-ahead when it is ready. Peregrine preview 1 (proposed by its chat, waiting on James): the Moon level alone in the chase view, with flying by height and roll, true-shape collisions and wing damage, the first enemy flights, the skull boss, and music and sound; tried on his phone as a private page first; on the site beside the live top-down shooter unless James says it takes its place.

## 8. Waiting on James

One list for all games, so he is asked once.

- Critter Escape: nothing now (his yes of 1 Jan, 11:25 covers starting the level, picture and full-test chats of the twenty-level plan). When the twenty are tested and on his private page: his yes to the live site. Parked by him on 1 Jan and not to be raised until he does: the weasel; the 3D chase game. The list and order of later seasons. May levels have a second solution? A verdict on the lemming's rebuilt eyes. A timed-blast job, yes or no. Levels a season (he leans to about twenty).
- Nerf: the test clip of about 20 shots, and a verdict on the bottle mock-up.
- Live site: fix the confirmed faults in Critter Rescue on `main`?
- Peregrine: his review of the top-down level on his phone (on his private page since 31 Dec, 22:52; told at delivery and his to change: the skull fight lasts about a minute, the heavy makes two passes, sound plays with the ring switch on silent); parked with the chase game: his answers on four mock-ups (missiles and canisters, danger and punch, the level in six beats, colour); one sign-in to Claude in the desktop app's browser on his Mac, so the game chat can fly the real page itself; the name (working title Peregrine; Starskull was suggested for the game, Peregrine for the ship); which world follows the Moon, and a yes on the world names offered on 29 Dec; beside the live shooter on the site, or in its place; a yes on what preview 1 holds.

## 9. Tools

- Art: Blender run as a Python module, path-traced on the processor, one render at a time. Fur as real hair curves. Free-licence (CC0) textures and skies fetched by script and never committed.
- Pictures: Pillow and numpy for sprite sheets, collision maps, mock-up boards and level sketches.
- Pages: plain HTML, canvas or WebGL, no build step. Game rules kept apart from drawing so they run without a browser (`burrow/game/`).
- Checks: Node with a headless Chrome for self-playing runs, real taps and pinches, page errors, and filming a page frame by frame into a clip. A rules-only simulator proves a level's solution in a fraction of a second, and a solver scores how forgiving a level is and looks for shortcuts (`burrow/game/tests/`). Of the page tools that overlap, use `strip.mjs`, `clip.mjs` and `touch_test.mjs`; `play`, `film` and `closeup` are earlier versions kept for old notes.
- Sound: WebAudio effects and scripted music sketches (`peregrine/SOUND.md`, `toolkit/audio/`). Nobody here can hear, so music is measured: peak, loudness, energy by band, bar length. A phone speaker plays almost nothing below about 150 Hz.
- Previews for James: a private page he opens on his phone, before anything goes to `main`. Pack it into one page with no modules and no fetch (`burrow/game/tools/pack.mjs`), and check that it starts in the real viewer before telling him.
- Where: every tool is in `toolkit/` and listed in `toolkit/INDEX.md`. Setup in a fresh workspace and the known traps are in `README.md`.

## HOW MODELS SHOULD WORK (James's rule for all his Claude chats, 30 Dec 2026)

His sheet, word for word as he sent it to the Critter Escape chat at 15:23 (Pacific). It arrived cut off after "STAY ON BRIEF"; the rest is to be added when he sends it.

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
> -

James's change to the sheet, 30 Dec 2026, 16:50 (after asking "Wait why not in parallel"; he asked for a note to copy to his other chats). It replaces the line "Run one helper at a time unless speed really matters":

> - Run helpers in parallel when their jobs don't depend on each other. It costs about the same tokens and finishes sooner.
> - Run one at a time when a job needs another's result first, or when both would change the same files.
> - Check the early job before building much on top of it, so a miss doesn't mean redoing the rest.
> - Final tests run alone, with nothing else loading the machine.
> - Don't have a helper wait by polling. Start it when its inputs exist.

The missing "STAY ON BRIEF" lines, as the coordinator suggested them and as his memory now holds them: do the job in the brief and nothing else (note anything else worth doing, do not build it); if the brief is unclear, ask one plain question before spending tokens; only message him when he has something to do.

James's second change to the sheet, 30 Dec 2026, 19:36 (in the Critter Escape chat, when asked for a yes to a build running about 0.6 million tokens over its estimate): "Yes stop asking for build cost". So: do not ask him for a yes on the token cost of a build, at its start or when it runs over. Everything else in the sheet stands: lowest token use, the cheapest model that can do the step, re-plan when one job passes about 300,000 tokens, and write what each step cost in the project's plan log so he can see it if he asks. He said it about this game's builds; the other chats should take the same sense unless he tells them otherwise.

How the studio applies it:
- The table "AT THE START" is one file per job in the game's folder (the first: `burrow/PLAN-2.4.md`).
- A consult of the top model is a helper started on that model with a short brief and the pictures or tables it must judge, never the whole chat.
- A job over about 300,000 tokens is split before it starts. A helper's token count comes back with its report; the coordinator adds it to the plan file.
- What a chat's main seat is set to is James's to set. A chat says once, plainly, if its seat is on a setting his sheet makes wasteful, and then does not raise it again.

## HOW TO RUN BIG JOBS (James's sheet, sent to the Critter Escape chat on 31 Dec 2026, 09:24 Pacific; "applies to this chat")

His sheet, word for word:

> HOW TO RUN BIG JOBS (applies to this chat)
>
> WHO DOES WHAT
> - This chat is the lead. It plans, hands out work, joins it together, checks it and talks to me.
> - Fable is the CEO. Before a big job, ask it for a short table: each job, which model, what can run at the same time, what waits for what, who checks. Follow it.
>
> RUN IN PARALLEL, IN SEPARATE CHATS
> - Each chat has its own small cloud machine. Lots of helpers inside one chat share that machine and slow each other down.
> - For heavy or independent jobs, start separate chats yourself, for example as one-time scheduled tasks. Don't ask me to open them.
> - Small jobs stay as helpers in this chat.
> - One job per chat, named "Project: job".
> - Give each chat a full brief. It starts with no memory of this one.
> - Use my subscription properly: don't queue work that could run side by side.
>
> SHARE WORK THROUGH THE PROJECT'S PRIVATE GITHUB
> - Each chat works on its own branch and leaves a short handoff note: what's done, what's not, what was checked, READY or NOT READY.
> - Only the lead joins work into the main version and publishes it.
> - Only one chat changes a shared file at a time.
> - Worker chats don't message me. Anything that needs me goes in their note, and the lead asks me once.
>
> CLOUD OR MY MACBOOK
> - Cloud by default: building, drawing, testing, research.
> - MacBook only when a job truly needs it: my files, my apps, my home network, or a real Mac or graphics chip. Say why in one line.
> - Check it's awake and online first, and leave nothing running on it.
>
> NEVER LOSE TOOLS OR CONTEXT
> - Cloud machines don't last (about 30 days at most). Treat them as throwaway. Anything that matters goes to GitHub the same day.
> - Keep a TOOLS.md in the project: every tool installed, its version, what it's for and how to get it back. Update it whenever you install something.
> - Keep one setup script that gets a new machine ready in a single step.
> - On long projects, keep a copy of the project, including TOOLS.md and the setup script, on my MacBook in ~/claude-tools.
> - Never put passwords, keys or private links in any of these files.
>
> QUALITY
> - Someone who didn't build it checks it, with real data, before I see it.
> - Tell me what was checked and what wasn't. Only message me when I have something to look at, decide or approve.

How the studio applies it (the coordinator, 31 Dec):

- The games' shared place is the `studio` branch of `jameshgj/JJHQ-games`. That repository is PUBLIC (agreed on 29 Dec): nothing personal goes in, and no keys, passwords or private links, ever.
- A worker chat is started by the lead as a one-time scheduled task named "<Game>: <job>". Its brief is complete in itself and is also saved in the game's folder. It works on its own branch `work/<game>-<job>`, cut from `studio`, and leaves `handoff/<game>-<job>.md` on that branch: done, not done, what was checked, READY or NOT READY, and anything James must decide. It never pushes to `studio` or `main` and never messages James.
- Only the lead merges a worker's branch into `studio`, and only the lead publishes (a private page, or `main` on James's word).
- One chat edits a shared file at a time: the plan table names the owner of each file for the job (the rules file, the page files, each level's folder, the tests).
- `toolkit/TOOLS.md` lists every tool with its version, its use and how to get it back; `toolkit/setup.sh` makes a new machine ready in one step. Both are updated the day anything is installed.
- Work is pushed the same day, and before any heavy job starts: a cloud machine is throwaway.
- A copy of the studio branch is kept on James's MacBook in `~/claude-tools` once he has let a chat into that folder.
- ONE HEAVY RUN AT A TIME ON THE MACBOOK (version 18; proposed by the Peregrine chat after an evening at a load of 10 to 15
  with several chats' runs on it, when timing checks failed that pass alone). Before a heavy run on the Mac read
  `~/claude-tools/BUSY.md`. If it names a run that has not ended, wait or use the cloud. Otherwise write one line there
  (which chat, what, until about when), and take the line out when the run ends or is stopped. Final tests run alone.
  Stop your own runs there by their process id, never by a pattern, and look for a browser a stopped test left behind.
- QUOTE THE FAST PATH FIRST (version 19; Critter Escape, 1 Jan). Asked "when could we release this?", the coordinator answered "about a week" because the answer bundled two new jobs and a new creature with ten levels; James: "A week? That's insane [...] building new levels [...] should just be [...] frameworky." He was right. When asked for a date, give the date for the work the framework already does (more levels, more pictures), and name each new mechanic separately, as a later update with its own cost. Test every level idea against the rules' own numbers before ten chats are set to build them.
- RUNNING A QUEUE TASK NOW NEEDS HIS YES IN THE CHAT (version 19; 1 Jan). Switching a game's hourly task back on went through under his standing approval, but running it at once, several times, for a group of jobs was refused by the app's auto mode, whatever he had approved the day before. So: when a plan counts on chats starting together, ask for that yes in the same message as the plan, once, for every group the plan will need (here: levels, pictures, full test), and say what each run does. Until then the hourly schedule starts one chat an hour, and helpers in the lead's chat carry what the machine can bear.
- DO NOT COUNT ON THE LEAD'S MACHINE FOR A LONG RUN (version 20; Critter Escape, 1 Jan). All day the lead's detached runs outlived its turns. From 18:06 on the machine restarted about every half hour (18:06, 18:36, 19:06, 19:34), each time killing what was running, once with a helper at work, which then fell silent and had to be stopped. The cause is not known (the lead first took it for sleep when idle; the 19:34 restart says otherwise). So: `uptime` at the start of every check; on the lead's machine only runs of a few minutes, one step per command, with a progress file after every step, so that a restart costs one step; a helper is told to expect restarts and to run the cut step again; a helper that stays silent for ten minutes after a restart is stopped and a fresh one started from its progress file; anything that must run for half an hour in one piece (a full scenario run, a render) goes to a worker chat. The same evening's other lesson: a level's picture depends on its ground alone, so its picture chat starts the minute the ground is final, even while the tray is still being proved (Level 12: an hour saved).
- LESSONS OF 31 DEC THAT HOLD FOR ANY GAME (version 18; the first four from the Peregrine chat's board note):
  a Mac run is a real-chip run only when the test's own browser switches ask for the chip: check them before writing
  where a test ran; test the SECOND play on a page, not only the first (a fight went dead on every flight after the
  first, and every single-flight check passed); settle a level's shape before independent suites are written, or plan
  a second fitting of each; a tester that needs many browser runs belongs on its own machine, not behind a builder's
  long run; Playwright's WebKit gives a Safari-engine check, WebGL2 included, on the cloud machines
  (`toolkit/setup.sh --webkit`); a worker chat that starts several helpers at once can spend a job's budget before its
  main work begins, so a brief names the heart of the job and the ORDER of its steps; a job that stops at its budget
  one step short is finished by queueing that one step with its own brief; a helper's chain of long runs is written as
  ONE detached script, because a server restart ends the helper and with it every step it had not yet started; and
  after a restart nothing wakes a lead chat until its next scheduled check, so a short own check stays set whenever a
  helper's report is awaited.
- Small jobs stay as helpers in the lead chat; heavy or independent ones (renders, the full test run, long mock-up renders) go to their own chats.

## FEWER APPROVAL CLICKS (James's sheet, sent to the Critter Escape chat on 31 Dec 2026, 09:56 Pacific)

Word for word:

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

How the studio applies it:

- One standing hourly task per game, named "<Game>: queue" (Critter Escape's was made at once and run once as his test). No more one-time chats: a new job is a new row in the queue.
- Each game has its own queue, so two games sharing this repository never take each other's jobs. Critter Escape: `burrow/QUEUE.md` on the `studio` branch (a worker pushes only its own row there). Peregrine: `QUEUE.md` alone on its own small branch `peregrine-queue` (its worker reads that branch first without push access, so an hour with nothing to do costs two steps, and never pushes to `studio` at all): the cheaper way, and the one to copy for a new game. The repository is public, as it has always been: nothing personal goes into a queue or a brief.
- A row: id, job, brief (file and section), waits for (ids that must be `done`, or `nothing`), branch, handoff note, state. A worker takes the first ready `waiting` row and writes `taken`; that one line is the only thing a worker pushes to `studio`. Only the lead writes `done`, after checking and joining the work. Rows beginning `lead` are the lead's own steps that others wait for.
- Several jobs that should start at the same moment (the nine coats in three chats; the full test in four) are planned as a batch and put to James for one approval together; until he has given it, the queue hands out one job an hour.
- The lead writes CLOSED on the first line when the work is finished, and the task turns itself off. An hour with nothing ready costs a chat's start for nothing, so the queue is kept stocked or closed.
- A worker never publishes, deletes, spends money or messages anyone; the lead checks everything and still asks James before any of those.
- James, 31 Dec 10:17, to the Critter Escape chat: "Yes, I just want you to get this done and stop asking me questions unless it's absolutely necessary." For Critter Escape that approved its three batches (coats, pictures, full test) and Opus for its queue task. For every chat it means: decide what can be decided, say what was chosen at delivery, and ask only where the work cannot go on without his word.

## 10. Changes to this file

Raise the version number when a rule or the way of working changes, and add a line here.

- Version 1, 2026-12-29, Critter Escape chat: first version, at James's request for one command centre for every game chat.
- Version 2, 2026-12-29, Critter Escape chat: James agreed the release plan (a small preview on the live site first, then levels in batches).
- Version 18, 2027-01-01, Critter Escape chat, from the Peregrine chat's board note of 31 Dec and the night's own lessons: one heavy run at a time on the MacBook, by a line in `~/claude-tools/BUSY.md`; lessons that hold for any game (section "HOW TO RUN BIG JOBS", the coordinator's notes under the sheet).
- Version 19, 2027-01-01, Critter Escape chat, after James's words on a one-week estimate: quote the fast path first (section 7); the Critter Escape row and "Waiting on James" brought to the plan of 1 Jan.
- Version 20, 2027-01-01, Critter Escape chat, from the evening's own lesson: do not count on the lead's machine for a long run: it restarted every half hour that evening (section 7); the Critter Escape row brought to 19:10.
- Version 17, 2026-12-31, Critter Escape chat, from James: his sheet "FEWER APPROVAL CLICKS" added word for word: one standing hourly task per game works through `<game folder>/QUEUE.md`; no more one-time chats; batches that must start together are put to him for one approval.
- Version 16, 2026-12-31, Critter Escape chat, from James: his sheet "HOW TO RUN BIG JOBS" added word for word: heavy or independent jobs run in separate chats on their own branches with a handoff note; TOOLS.md and one setup script; same-day pushes; a copy on his MacBook.
- Version 15, 2026-12-30, Critter Escape chat, from James: "Yes stop asking for build cost". No more asking him for a yes on a build's token cost; costs are still kept down and written in the plan log.
- Version 14, 2026-12-30, Critter Escape chat, from James: helpers may run in parallel where their jobs do not depend on each other.
- Version 13, 2026-12-30, Critter Escape chat: James's sheet "HOW MODELS SHOULD WORK" added word for word; rule 14 now points to it.
- Version 12, 2026-12-30, Critter Escape chat, from James: the coordinator says which model and effort each chat and helper runs on, and tells him when to switch (rule 14).
- Version 11, 2026-12-30, Critter Escape chat, from James: message him only when he has something to do (rule 13).
- Version 10, 2026-12-30, Critter Escape chat, from James through the Peregrine chat: every chat writes its status to memory at least every 4 hours (rule 12).
- Version 9, 2026-12-30, Critter Escape chat: a helper that is stopped from James's side is replaced at once without asking him (section 3). His words, after being asked whether to restart four of them: "can you just focus on that, get it done, keep going, and stop asking me for restart?"
- Version 8, 2026-12-30, Critter Escape chat: a job that must outlast the manager's reply needs a helper that stays with it (section 3); Critter Escape's row brought up to date.
- Version 7, 2026-12-29, Critter Escape chat: rule 11 sharpened after James found faults in his first minute of play ("looks badly tested"): test as a messy player, and finish the test before hand-over.
- Version 6, 2026-12-29, Critter Escape chat, from James's standing instruction: test before hand-over (rule 11).
- Version 5, 2026-12-29, Critter Escape chat, at James's instruction: never idle (rule 9), and a queue in every game's brief (section 3).
- Version 4, 2026-12-29, Critter Escape chat: long jobs must survive a restart of the chat's server (section 3).
- Version 3, 2026-12-29, Critter Escape chat, from the Peregrine chat's notes on the board: the rendering standard (rule 10), unread search leads (rule 8), visual results shown directly, model choice by job, a second worktree for notes, tool choices and the phone-speaker lesson.
