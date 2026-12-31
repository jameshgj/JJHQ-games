# Brief A2 (builder A, go on): a job that took nothing comes back, and the fuzz at 0 failed

Your changes 1 and 2 are looked at and committed as they are: good work, and right to report the shared-ground games instead of excusing them.
Joined since: the stair begun at the brink. The three files in `/home/claude/work/critter/` now hold all three changes (554 checks): go on
from them. Change 3 (the wall a stair leads to) goes to another builder, who works at the same time in `giveTunnel()`, `wallAhead()`, `bite()`,
`startTunnel()`, `begin()`, and puts its checks at the very end of `rules_fair.mjs`: leave those functions alone, and put YOUR new checks right BEFORE the
line `// ------------------------------------------------------------------ the starting state`. Same limits and same folder as before.
Aim to report within about 45 minutes of clock time (`date`); if a long run is still going then, report what is done.

## 1. The rules (your proposal, accepted: a real fault, R3 "a tunnel is never wasted" and R1 "not spent" say so)
"A Dig, Tunnel or Slant that ends without having taken any ground, because another lemming had it first, is given back."
- As in `A/proposal.diff`: `b.bit` true only once `carve()` has taken ground; one function gives back, used by `dig()`, `tunnel()` and `endsAtStair()`
  alike (it has its own copy of the words today: one place, please).
- The line: where ice, stone or the edge stopped it with nothing taken, the line keeps the reason (`REFUSAL.hard`, `REFUSAL.edge`), as `begin()` does for a
  job that never started, and the count comes back all the same; else "It never reached the wall, so the tunnel is given back." (spot, dig, slant).
  `digStopped` is still emitted. The fuzz must then know a return by the COUNT, not only by the words.
- Does a job ended by `die()` (drowned while working) with nothing taken come back? Today a job under way is lost with its lemming: keep it so.
- Checks, both directions, for dig, tunnel and slant, failing before and passing after: a neighbour takes the ground first (two workers, the second a few units
  behind in the first one's fresh bore; the wall opened before a tunneller who set out within reach gets there); stopped by ice after a neighbour took the snow
  before it; and unchanged: a job that took even one cell stays spent; the lemming walks on as today.

## 2. The fuzz check's last hindsight
What is left (7 of your 99, and builder B's `level1` 5300836): pieces cut with ground close behind them, and then ANOTHER worker takes that ground, or the floor.
When they were cut, the rule was kept. So judge at the moment of the cut, and excuse only a neighbour that really was there:
- At a cut that takes stair pieces and no ground, the test's own look ahead (not the rules' `bite()`): is there ground within a second's work of here, for that job's own
  box (a dig 11 units down, a tunnel 9 along, a slant 9 both ways, with the step's travel as margin)? If not, it fails there and then: "stair pieces went with no
  ground close behind them".
- The two hindsight failures stay, unless since the first such cut another lemming's cut fell inside the stretch this job had before it (its box swept over that
  second's work, and what holds its feet up). Say how you state it and why a lemming alone can never be excused by it.
- Show it still bites: `endsAtStair()` always false, as before, and a broken copy where a job cuts pieces with ground two seconds away.

## 3. Numbers
`rules_fair` (the 554 unchanged, plus yours, and how many of yours fail on the rules before); `fast.sh` into `A/run/A3` against `run/before/`; the 99 failing games of your
seeds 43 and 47 and the 78 of 17 and 41 replayed: 0 failed; B's 6100381 (`home-before-dark`) and 5300836 (`level1`); then fuzz, 1000 games on each of the ten levels,
seeds 43 and 47: 0 failed, every failure replayed and judged as before. Save the three files into `A/after_change3/` and report.
