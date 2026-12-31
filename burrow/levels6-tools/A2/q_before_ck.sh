A=/home/claude/work/out/levels6/A2
cd $A/ck && export ROOT=$A/before_root
for s in late7:"late7.mjs 240" shelf7:"shelf7.mjs 240" far7:far7.mjs far7b:far7b.mjs cure7:cure7.mjs fix7:fix7.mjs; do node ${s#*:} > ../before7/${s%%:*}.txt 2>&1; done
