OPEN

# Peregrine: job queue

The first line of this file is OPEN or CLOSED. CLOSED means the work is finished: the hourly task "Peregrine: queue" turns itself off when it reads it. Only the lead chat (the Peregrine chat) writes CLOSED.

How it is read. One line of the table is one job, in order. A job is READY when its "by" is `queue`, its state is `waiting`, and its "waits for" is `nothing` or names only jobs whose state begins with `done`. Each hour the task starts a new chat, which takes the FIRST ready job, does only that job, and hands it back on the job's own branch. If no job is ready it stops at once.

Who writes what. The lead chat adds jobs and marks its own (`by` is `lead`). The worker changes one thing only: the state of the job it takes, to `taken <UTC date and time>`, and at the end to `done READY` or `done NOT READY`. Jobs whose "by" is `lead` are done in the lead chat or in a chat it started by hand; they are listed so that other jobs can wait for them, and the hourly task never takes them.

Briefs are on the branch `studio`. Each is complete in itself. `WORKERS.md` on `studio` says how a worker chat works.

| job | by | brief (on the branch studio) | work branch | waits for | state |
|---|---|---|---|---|---|
| chase-regression | queue | peregrine/briefs/chase-regression.md | work/peregrine-chase-regression | nothing | taken 2026-12-31 18:01 UTC |
| battles | lead | built by a helper in the lead chat | peregrine-td | nothing | done READY 2026-12-31 20:00 UTC (head 1d9b303) |
| full-check | queue | peregrine/briefs/full-check.md | work/peregrine-full-check | battles | taken 2026-12-31 21:00 UTC |
| skull | queue | peregrine/briefs/skull.md | work/peregrine-skull | battles | taken 2026-12-31 22:00 UTC |
| messy-tests-flight | lead | peregrine/briefs/messy-tests-flight.md | work/peregrine-messy-tests | nothing | taken 2026-12-31 17:51 UTC |
| webkit-pass | queue | peregrine/briefs/webkit-pass.md | work/peregrine-webkit-pass | battles | taken 2027-01-01 00:00 UTC |
