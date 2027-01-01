#!/bin/bash
# run.sh <tag: before|8b|after> <script, relative to proofs/> [args]; RULES=<rules.js> may override the tree's rules
P=/home/claude/work/out/rulesN1/proofs; case $1 in before) export GAME=/home/claude/work/out/rulesN1/before_tree;; 8b) export GAME=/home/claude/work/out/rulesN1/rules8b/tree;; after) export GAME=/home/claude/work/out/rulesN1/after_tree;; *) echo bad tag; exit 2;; esac
[ -f "${RULES:-$GAME/engine/rules.js}" ] || { echo "no rules for $1"; exit 2; }
t=$1; s=$2; shift 2; mkdir -p $P/results/$t; cd $P/results/$t && case $s in *.sh) exec bash $P/$s "$@";; *) exec nice node $P/$s "$@";; esac
