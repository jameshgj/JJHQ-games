cd /home/claude/work/out/levels11/12/check
while [ ! -f runs.done ]; do sleep 2; done
node two.mjs 400 > two400.log 2>&1; node trays.mjs > trays.log 2>&1; echo ok > runs2.done
