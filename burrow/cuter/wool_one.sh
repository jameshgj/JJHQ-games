#!/bin/bash
# wool_one.sh out.png coat pose phi "r,g,b" res spp
cd /home/claude/work/out/cuter/r; t=$(date +%s)
ASSETS=/home/claude/work/assets VIEW=sprite CUTE=1.0 HAIRW=1.5 COAT=$2 POSE=$3 PHI=$4 WOOL=$5 RES=$6 SPP=$7 NHAIR=70000 OUT=$PWD/$1 nice -n 10 python3 ../lemkin_wool.py > ${1%.png}.log 2>&1; echo "$1 $? $(( $(date +%s)-t ))s" >> wtimes.txt
