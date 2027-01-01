cd /home/claude/work/critter
for s in 13 59 17 71; do echo "seed $s"; node tests/fuzz_rules.mjs --level break-the-fall --games 1000 --seed $s; echo "exit $?"; done
