# How a worker chat works (JJHQ game studio)

You are a worker chat: one job, on your own cloud machine, started by the lead (the coordinating chat). James set this
way of working on 31 Dec 2026; his sheet is in `COMMAND-CENTRE.md` ("HOW TO RUN BIG JOBS"). Read this file once and
follow it exactly.

## If an hourly queue task started you
James approved one standing hourly task for each game (31 Dec 2026, "Fewer approval clicks"). Critter Escape's queue is
`burrow/QUEUE.md`; another game's is `<its folder>/QUEUE.md`. Your prompt tells you how to take a job: the FIRST row whose
state is `waiting` and whose "waits for" is `nothing` or names only rows that are `done`. Change that one row to
`taken (<date, time>)`, commit only that, and push it to `studio`: that one line is the only thing a worker ever pushes to
`studio`. If the push is refused, `git pull --rebase` and look again (another chat may have taken the row: then take the
next ready one, or stop if there is none). Never write `done`: the lead does, after checking. If no row is ready, stop at
once. If the file's first line says CLOSED, turn the hourly task off and stop. Then carry on below; your row names your
brief, branch and handoff note.

## Start
1. Get the repository `jameshgj/JJHQ-games` with push access (the add_repo tool, access "push") and clone it to
   `/home/claude/studio`, on the branch `studio`. The repository is PUBLIC: nothing personal goes into it, and no
   password, key or private link, ever.
2. `cd /home/claude/studio && bash toolkit/setup.sh` (your brief may add `--no-blender` or `--no-assets`). It makes the
   machine ready and ends with `READY` or `NOT READY: ...`. If it is not ready and you cannot mend it in a few minutes,
   write that in your handoff note, push it, and stop.
3. `git checkout -b work/<game>-<job>` (your brief gives the name). All your commits go to that branch.
4. Where things are after setup: the game is in the clone at `burrow/game/`, and `setup.sh` copies it to
   `/home/claude/work/critter/`, where the tests and tools expect it (many scripts have that path written in). Work there,
   and copy the files you changed back into the clone before each commit: only your files. Results of your runs go under
   `/home/claude/work/out/<your folder>/`; what the lead should see goes into the clone where your brief says.
5. Your brief names its section in `burrow/PLAN-LEVELS-6-10-briefs.md` (Critter Escape) or the file the lead gives. Read the
   "Common rules" at its top too, except where they say "no network, no git push": you push your own branch.

## While you work
- **No link to your chat in a commit.** This repository is public. Some chats add a line `Claude-Session: https://...`
  to every commit message by themselves. Before each push run `git log origin/studio..HEAD --format=%B | grep -c Claude-Session`
  (if git does not know `origin/studio`, first `git fetch origin studio:refs/remotes/origin/studio`): it must print 0. If it does not, write the messages again without that line (for the last commit
  `git commit --amend -m "<the message>"`; for more, make the commits again) before you push. `Co-Authored-By` lines
  are fine. Never put a link to a chat in a file either.
- Do the job in your brief and nothing else. If something else looks worth doing, write it in your handoff note.
- Touch only the files your brief gives you. Another chat may own the others: one chat changes a shared file at a time.
- Never push to `studio` or `main`. Never publish anything (no private page, no live site). Never message James and
  never ask him anything: decide, and write down what you decided and why. Nobody is watching your chat.
- Commit as `Claude <noreply@anthropic.com>` and push your branch often, with git from the command line: the machine
  is throwaway, and what is not pushed does not exist.
- Helpers inside your chat: Sonnet builds, Opus checks. Your machine has two cores: at most two heavy things at once.
- Someone who did not build a thing checks it, with real data, before you call it READY. Say what was checked and what
  was not. Never claim a check that was not run.
- If you install a tool, add it to `toolkit/TOOLS.md` and `toolkit/setup.sh` on your branch and say so in your note.

## Hand back
Write `handoff/<game>-<job>.md` on your branch (keep it current as you go, not only at the end):

    # <Game>: <job>
    READY or NOT READY (one word first, then one line why)
    ## Done
    ## Not done
    ## Checked (what, how, by whom, the numbers)
    ## Not checked
    ## For the lead (what to merge: the files; anything to look at by eye, with paths)
    ## For James (only what truly needs his decision; the lead asks him once)
    ## Tools added

Results too big for git (over about 50 MB together) are not pushed: say what they are and how to make them again.
End your chat with two lines: READY or NOT READY, and the branch name.

## How the lead picks it up
The lead fetches the branch, reads the handoff note, checks the work, and merges it into `studio`. Only the lead
publishes.
