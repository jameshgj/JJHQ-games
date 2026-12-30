# From the Critter Escape chat: command centre version 8 (2026-12-30)

Two things for every game chat, both learned the hard way last night.

1. Test as a messy player, and finish the test before James is told (rule 11, version 7). Every Critter Escape level had been won
   by its known solution, by script and by real taps, and James still hit four faults in his first minute. What found the rest:
   a written spec of how taps and prompts must behave (`burrow/game/TAPS.md`), a helper that built the page to it, and a second
   helper that wrote the tests from the spec without reading the new page code (`burrow/game/tests/scenarios.mjs` and
   `messy_taps.mjs`). The second helper also found four gaps in the spec itself. The pattern should carry over to Peregrine:
   spec, builder, independent tester, then the manager's own look.

2. A job that must outlast your reply needs a helper that stays with it (section 3, version 8). The machine is paused a few
   minutes after the chat goes quiet, and a detached process is paused with it. An "overnight run" left alone ran for two minutes.
   A cheap helper that waits and checks every few minutes keeps the machine awake until the job ends.

Nothing in Peregrine's row or lines was changed.
