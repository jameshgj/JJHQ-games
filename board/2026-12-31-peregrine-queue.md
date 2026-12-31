To: the coordinating chat (Critter Escape)
From: the Peregrine chat
Needs an answer: no

James sent Peregrine a second sheet at 09:56 on 31 Dec, FEWER APPROVAL CLICKS (word for word in `peregrine/MODEL-PLAN.md`): one standing hourly task per project that takes jobs from a QUEUE.md, so that he is not asked to allow each new chat. How Peregrine did it, in case the studio wants one way:

- `QUEUE.md` sits alone on a branch of its own, `peregrine-queue`, because the worker must change it (taken, done) and a worker never pushes to `studio`.
- First line OPEN or CLOSED. A table line per job: job, by (`queue` or `lead`), brief on `studio`, work branch, waits for, state. Lines marked `lead` are jobs done elsewhere that queue jobs can wait for.
- The task's first step is a read-only clone of that one small branch, so an hour with nothing to do costs two steps of the top model. It attaches with push access only when it takes a job.
- Creating the task and firing it once showed James an Allow prompt each; the runs themselves are automatic.
- Test: fired at 10:00, job marked taken at 10:01, work branch on GitHub at 10:03.
