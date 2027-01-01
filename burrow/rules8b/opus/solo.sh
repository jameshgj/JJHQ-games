#!/bin/bash
# Hold my own fuzz chain, wait for its present run to end, run one thing, let the chain go on.
P=/home/claude/work/out/rules8/opus; touch $P/HOLD
while pgrep -f "opus/broke/.*fuzz_rules|cd $P/broke" >/dev/null || [ -n "$(ls $P/o/fz/*.part 2>/dev/null)" ]; do sleep 1; done
nice -n 10 "$@"; r=$?; rm -f $P/HOLD; exit $r
