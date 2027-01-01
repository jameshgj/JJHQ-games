#!/bin/bash
# one core, one after the other
cd "$(dirname "$0")"
nice -n 5 node ab-search.mjs aimed 1500 1 > out-ab.txt 2>&1
nice -n 5 node ab-search.mjs stairs 800 2 >> out-ab.txt 2>&1
nice -n 5 node ab-search.mjs wild 800 3 >> out-ab.txt 2>&1
nice -n 5 node ab-search.mjs child 700 4 >> out-ab.txt 2>&1
nice -n 5 node d-sweep.mjs 2 0.5 > out-sweep2.txt 2> out-sweep2.log
nice -n 5 node d-pairs.mjs 500 5 > out-pairs.txt 2>&1
echo done > out-rest.done
