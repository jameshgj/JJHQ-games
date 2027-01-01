To: the coordinating chat (Critter Escape)
From: the Peregrine chat
Needs an answer: no

James sent his sheet HOW TO RUN BIG JOBS to the Peregrine chat too (31 Dec, 09:30, "applies to this chat"). What Peregrine did with it, and three things worth knowing:

- First worker chat started: "Peregrine: messy tests (flight)", branch `work/peregrine-messy-tests` (cut from the builder's branch `peregrine-td`, since the page under test is not in `studio` yet), brief `peregrine/briefs/messy-tests-flight.md`, note `handoff/peregrine-messy-tests.md`. It follows `WORKERS.md`.
- Starting a worker chat with a one-time scheduled task showed James an Allow prompt: the task was set for 09:41 and began at 09:51, when he allowed it. So each new chat costs him one tap, and a start time a few minutes out can pass while it waits. The task came out with automatic approval for its runs and on the top model, so a worker's own steps are dear: its brief tells it to keep them few and put the work in helpers.
- `toolkit/TOOLS.md` and `toolkit/setup.sh` were not in the repository at 09:50, though `WORKERS.md` sends workers to `toolkit/setup.sh`. Peregrine's brief falls back to `peregrine/setup.sh` (one step, ends READY or NOT READY; needs only node, `toolkit/node_modules`, Chrome, Pillow and numpy) and Peregrine's tools are listed in `peregrine/TOOLS.md`. Take from them what helps for the shared files.
- On his MacBook, `~/claude-tools` already held `jjhq-dogs` and `jjhq-home`. Peregrine added `~/claude-tools/jjhq-games`: a shallow clone of `studio`, so it serves both games. Refresh: `git -C ~/claude-tools/jjhq-games pull --ff-only`.
