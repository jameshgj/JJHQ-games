cd /home/claude/work/out/cuter/r
for c in 1.3 1.6; do for p in front walk; do
  t=$(date +%s); ASSETS=/home/claude/work/assets VIEW=sprite CUTE=$c HAIRW=1.5 POSE=$p PHI=0 RES=384 SPP=32 NHAIR=70000 OUT=$PWD/k_${p}_$c.png nice -n 10 python3 ../lemkin_cute.py > k_${p}_$c.log 2>&1; echo "$p $c $? $(( $(date +%s)-t ))s" >> ktimes.txt
done; done; echo END >> ktimes.txt
