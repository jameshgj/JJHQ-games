# Step 2f progress
- 17:05 started; before.js saved, before_tree/ made (copy of the critter engine+tests+levels as found, for all "before" figures)
- 17:07 A done: rules.js wave line fixed (need-1 -> need); E1 checks added to rules_fair (3 failed before, 557 pass after); after_A.js saved
- 17:09 B done: rules.js !wood->!stair in carve/digClips/bite; B checks in rules_fair (22 failed before, 589 pass after); after_B.js saved; ten sims run; stair cells compared (logs/cells.txt). NEXT: stair searches (probe/), then sweeps
- 17:21 stair searches running detached (probe/run_stair.sh; logs/l10_dig_*, l7_*, l9_*; logs/stair.done at end)
- 17:40 stair searches finished (before and after_B); next: analyse what is left, then sweeps
- 17:41 chain.sh started detached (L10 tunnel/slant search, sweeps, fuzz, solve; logs/chain.log, *.ok per step, logs/chain.done). Restart with: setsid nohup sh chain.sh & (skips finished steps). Browser tests NOT in it.
- 18:38 lead asked for two wide: chain.sh stopped (its level1 'before' sweep left running); front.sh + back.sh + common.sh started (no 'before' fuzz/solve). Restart after a stop: remove *.started folders that have no .ok, then start front.sh and back.sh. Next: report.md with sweep tables of the five Build levels as soon as they exist.
- 19:08 all 20 sweeps done; tables in report.md. fuzz/solve running (front.sh, back.sh). Then browser step.
- 19:57 fuzz 20/20 and solve 10/10 done, report handed to lead; browser step NOT run (lead's). Finished.
