#!/bin/sh
# The rules 8 fuzz batches, two at a time: seed 13 (1000 games, four levels), then seed 5 (200 games, all ten). $1: where the logs go.
O=$1; cd /home/claude/work/critter || exit 1
{ for l in level1 home-before-dark long-way-round two-ways-down; do echo "13 1000 $l"; done
  for l in dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark; do echo "5 200 $l"; done; } |
xargs -P 2 -n 3 sh -c 'node tests/fuzz_rules.mjs --seed "$1" --games "$2" --level "$3" > "'"$O"'/s$1_$3.txt" 2>&1; echo "exit $? $1 $3"' sh > "$O/done.txt"
echo ALL >> "$O/done.txt"
