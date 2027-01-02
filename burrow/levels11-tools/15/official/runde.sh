#!/usr/bin/env bash
# the every.mjs runs of point e, one after another; tables in official/every/*.txt, every tap in *.json (json not saved if over 3 MB)
cd "$(dirname "$0")/.."; D=official/every; mkdir -p $D
run() { local name=$1 job=$2 fdt=$3 o=$4; O="$o" node every.mjs $job 1 $fdt $D/$name.json > $D/$name.txt 2>&1; }
for dt in 30 60; do for j in dig tunnel build; do run $j-dt$dt $j 1/$dt '{}'; done; done
for dt in 30 60; do for xd in 135 125 115 105 97; do run tunnel-xd$xd-dt$dt tunnel 1/$dt "{\"xd\":$xd}"; done; done
for dt in 30 60; do for xb in 320 345 375; do for j in dig tunnel; do run $j-xb$xb-dt$dt $j 1/$dt "{\"xb1\":$xb}"; done; done; done
echo done > $D/ALL
