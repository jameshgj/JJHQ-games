#!/bin/bash
# Run-cycle sprites of the lifelike lemming seen from behind and above, for a chase-view game.  Usage: chase_run.sh [frames] [size] [outdir]
N=${1:-8}; RES=${2:-320}; D=${3:-out/chase/run}; mkdir -p "$D"; D=$(cd "$D" && pwd); cd "$(dirname "$0")"
for i in $(seq 0 $((N-1))); do
  PHI=$(python3 -c "print($i/$N)")
  VIEW=sprite SPRCAM=${SPRCAM:--16,20,30} SPRCZ=5.3 ASPECT=1.0 KEYDIR=${KEYDIR:--0.07,0.93,-0.36} SUN=${SUN:-4.6} FURCACHE=$D/rest PHI=$PHI RES=$RES SPP=${SPP:-24} NHAIR=${NHAIR:-60000} HAIRW=${HAIRW:-1.5} OUT=$D/f_$i.png python3 lemming2.py > $D/log_$i.txt 2>&1 || echo "frame $i failed"
done
echo done
