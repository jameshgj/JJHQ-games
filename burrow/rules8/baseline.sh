#!/usr/bin/env bash
# Rules 8: the numbers asked for "before and after". Usage: bash baseline.sh <label> [game folder]
#   label        "before" or "after" (or anything): results go to /home/claude/work/out/rules8/<label>/
#   game folder  default /home/claude/work/critter
# Runs: rules_fair; the ten sims (last line of each); the First Snow sweep, every row, with spares. One thing at a time.
set -u
LABEL="${1:?label}"; GAME="${2:-/home/claude/work/critter}"
OUT=/home/claude/work/out/rules8/$LABEL; mkdir -p "$OUT"; cd "$GAME" || exit 1
date > "$OUT/started.txt"; sha256sum engine/rules.js tests/rules_fair.mjs tests/fuzz_rules.mjs >> "$OUT/started.txt"
node tests/rules_fair.mjs > "$OUT/rules_fair.txt" 2>&1; echo "exit $?" >> "$OUT/rules_fair.txt"
: > "$OUT/sims.txt"
for l in dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark; do
  printf '%s: ' "$l" >> "$OUT/sims.txt"; node tests/sim.mjs "$l" 2>&1 | tail -1 >> "$OUT/sims.txt"
done
( time node tests/sweep.mjs --level level1 --all --spare ) > "$OUT/sweep_level1.txt" 2> "$OUT/sweep_level1.time"; echo "exit $?" >> "$OUT/sweep_level1.time"
date > "$OUT/DONE"
