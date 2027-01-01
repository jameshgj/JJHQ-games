#!/bin/bash
# The Tunnel taps of the four levels whose solution has one, on three sets of rules: before (b), with the border rule (s), with the ice-floor cure too (i)
R=/home/claude/work/out/rules8; O=$R/run/tun; mkdir -p $O
one() { (cd $2 && nice node tests/sweep.mjs $2 --level $3 --job tunnel --all --spare --json $O/$3.$1.json > $O/$3.$1.txt 2> $O/$3.$1.err); echo "$3 $1 exit $?" >> $O/log; }
( for l in two-ways-down stand-guard; do for k in b:game_before2 s:side i:ice; do one ${k%%:*} $R/${k##*:} $l; done; done ) &
( for l in long-way-round home-before-dark; do for k in b:game_before2 s:side i:ice; do one ${k%%:*} $R/${k##*:} $l; done; done ) &
wait; echo done > $O/done
