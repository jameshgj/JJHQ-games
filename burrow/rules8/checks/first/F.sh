cd /home/claude/work/out/rules8/check
while pgrep -f "fuzz_rules.mjs.*--seed 4471" | xargs -r ps -o comm= -p | grep -q node; do sleep 2; done
for k in giveback_never hold_never endsatstair_nothing giveback_always giveback_twice floored_old no_sill_laid bit_too_early sill_cells_unmarked; do
 for l in long-way-round home-before-dark; do (cd brk/$k; node tests/fuzz_rules.mjs --level $l --seed 4471 --games 300) > F_${k}_$l.txt 2>&1; done
 (cd brk/$k; node tests/rules_fair.mjs) > F_${k}_fair.txt 2>&1
done; echo ALL > F_done.txt
