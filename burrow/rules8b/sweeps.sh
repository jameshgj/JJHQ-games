#!/bin/bash
# The five sweeps on one copy of the game, two at a time. Usage: sweeps.sh <critter folder> <out folder>
G=$1; O=$2; mkdir -p $O; cd $G
one() { local t0=$(date +%s); node tests/sweep.mjs $G --level $1 --all --spare --json $O/sweep_$1.json > $O/sweep_$1.txt 2> $O/sweep_$1.err; echo "$1 exit $? $(( $(date +%s) - t0 )) s" >> $O/sweeps.log; }
( one level1 ) & ( one up-and-over; one hold-the-line; one long-way-round; one home-before-dark ) & wait
echo done > $O/sweeps.done
