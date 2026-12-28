#!/bin/bash
# Side-view walk sprites with fur that holds still between frames.  Usage: sprites.sh [frames] [width] [outdir]
N=${1:-12}; RES=${2:-384}; D=${3:-./out/spr/walk}; mkdir -p $D
cd "$(dirname "$0")"
for i in $(seq 0 $((N-1))); do
  PHI=$(python3 -c "print($i/$N)")
  VIEW=sprite FURCACHE=$D/rest PHI=$PHI RES=$RES SPP=${SPP:-32} NHAIR=${NHAIR:-70000} HAIRW=${HAIRW:-1.5} OUT=$D/f_$(printf %02d $i).png python3 lemming2.py > $D/log_$i.txt 2>&1 || echo "frame $i failed"
done
echo done
