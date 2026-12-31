cd /home/claude/work/out/cuter/r
for c in 1.35 1.7; do for p in front walk; do
  t=$(date +%s); ASSETS=/home/claude/work/assets VIEW=sprite CUTE=$c HAIRW=1.5 POSE=$p PHI=0 RES=384 SPP=32 NHAIR=70000 OUT=$PWD/c_${p}_$c.png nice -n 10 python3 /home/claude/work/blend/lemkin.py > c_${p}_$c.log 2>&1; echo "$p $c $(( $(date +%s)-t ))s" >> times.txt
done; done; echo END >> times.txt
