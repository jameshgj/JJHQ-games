#!/usr/bin/env bash
# Rules 8: the fuzz asked for at the end, on seeds not used before: every level on 23 and 67, level1 also on 311 and 733,
# 1000 games each. One run at a time. Usage: bash fuzzfinal.sh <game folder> <out folder> [seeds for every level...]
set -u
GAME="${1:?game folder}"; OUT="${2:?out folder}"; shift 2
SEEDS="${*:-23 67}"
mkdir -p "$OUT"; cd "$GAME" || exit 1
run() { s=$(date +%s); node tests/fuzz_rules.mjs --level "$1" --seed "$2" --games 1000 > "$OUT/s$2_$1.log" 2>&1; echo "$1 seed $2 exit $? $(( $(date +%s) - s )) s" >> "$OUT/progress"; }
for seed in $SEEDS; do
  for l in dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark; do run "$l" "$seed"; done
done
for seed in 311 733; do run level1 "$seed"; done
echo ALL >> "$OUT/progress"
