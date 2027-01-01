cd /home/claude/work/out/rules8/snap3/critter
for l in level1 long-way-round home-before-dark two-ways-down stand-guard; do echo "== $l"; node tests/fuzz_rules.mjs --level $l --seed 6421 --games 300 | cut -c1-600; echo "exit ${PIPESTATUS[0]}"; done > ../../check2/out/fuzz6421.txt 2>&1; echo DONE >> ../../check2/out/fuzz6421.txt
