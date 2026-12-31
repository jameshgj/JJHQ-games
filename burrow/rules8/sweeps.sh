#!/usr/bin/env bash
# Rules 8: the every-start sweep of the other levels that have a Tunnel, for a before/after comparison of the tunnel changes.
# Usage: bash sweeps.sh <game folder> <out folder> [levels...]     One level at a time.
set -u
GAME="${1:?game folder}"; OUT="${2:?out folder}"; shift 2
LEVELS="${*:-long-way-round home-before-dark two-ways-down stand-guard}"
mkdir -p "$OUT"; cd "$GAME" || exit 1
for l in $LEVELS; do
  s=$(date +%s)
  node tests/sweep.mjs --level "$l" --all --spare > "$OUT/sweep_$l.txt" 2> "$OUT/sweep_$l.err"
  echo "$l exit $? $(( $(date +%s) - s )) s" >> "$OUT/sweeps.done"
done
date >> "$OUT/sweeps.done"
