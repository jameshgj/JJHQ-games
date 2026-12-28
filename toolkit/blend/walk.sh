#!/bin/bash
# Walk-cycle clip of the skeleton view: one stride, looped.  Usage: walk.sh [frames] [size]
N=${1:-12}; RES=${2:-640}; D=${OUT_DIR:-./out}/walk; mkdir -p $D
cd "$(dirname "$0")"
for i in $(seq 0 $((N-1))); do
  PHI=$(python3 -c "print($i/$N)")
  VIEW=xray LABELS=0 TICKS=1 PHI=$PHI RES=$RES SPP=${SPP:-16} OUT=$D/f_$(printf %02d $i).png python3 lemming2.py > /dev/null 2>&1 || echo "frame $i failed"
done
ffmpeg -y -loglevel error -stream_loop 3 -framerate ${FPS:-12} -i $D/f_%02d.png -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -pix_fmt yuv420p -crf 20 ${OUT:-${OUT_DIR:-./out}/Burrow-lemming-walk-cycle.mp4}
echo done
