cd /home/claude/work/out/levels6/A2/ck_after
for s in idle:idle.mjs late7:"late7.mjs 315" shelf7:"shelf7.mjs 315" far7:far7.mjs far7b:far7b.mjs fix7:fix7.mjs; do node ${s#*:} > ../logs/${s%%:*}_after.txt 2>&1; done
