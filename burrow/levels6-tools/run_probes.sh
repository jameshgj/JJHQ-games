# run_probes.sh name stages... : appends each stage's probe to <name>_probe.txt (stage 0 starts the file)
cd /home/claude/work/out/levels6; n=$1; shift
for s in "$@"; do
  timeout 1500 nice -n 15 node --max-old-space-size=600 probe.mjs $n --stage $s --budget 40 --bin 6 > .p 2>&1; echo "exit $? stage $s" >> probes.log
  if [ $s = 0 ]; then cp .p ${n}_probe.txt; else cat .p >> ${n}_probe.txt; fi
done
