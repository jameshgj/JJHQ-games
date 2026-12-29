#!/bin/bash
# Bakes the upright lemming's job poses as game sprites.  Usage: kin_sprites.sh [outdir] [cute] [width]
D=${1:-out/kin/spr}; C=${2:-1.0}; W=${3:-384}; mkdir -p "$D"; D=$(cd "$D" && pwd); cd "$(dirname "$0")"
for p in walkA walkM walkB guard fall float dig build climb; do
  VIEW=sprite CUTE=$C POSE=$p RES=$W NHAIR=${NHAIR:-70000} SPP=${SPP:-32} HAIRW=1.5 OUT=$D/$p.png python3 lemkin.py > $D/log_$p.txt 2>&1; echo $p done
done
