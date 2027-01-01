#!/usr/bin/env python3
"""Render mock-up frames one at a time (1 thread, niced), as bake2.py renders a cell.
python3 bake_m1.py [--test] coat:name[,name...] ...   frames that exist are skipped; waits while out/QUIET exists."""
import os, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); K = f"{W}/critterkit"; sys.path.insert(0, K)
from frames import wools
QUIET = os.environ.get("QUIET_FILE", "/home/claude/work/out/QUIET")
UNSET = "ASSETS OUT VIEW CUTE COAT POSE PHI RES SPP NHAIR HAIRW WOOL WOOL2 THREADS MESH KEYDIR SUN SKY EXPO ORTHO ASPECT HLSIZE HLGAIN SHEEN CATCH BORDER SPECIES YAW HDRI HROT".split()
args = sys.argv[1:]; test = "--test" in args; args = [a for a in args if a != "--test"]
size = dict(RES="240", SPP="16", NHAIR="40000") if test else dict(RES="480", SPP="32", NHAIR="70000")
top = f"{W}/test" if test else f"{W}/render"
Wl = wools(); jobs = [(c, n) for a in args for c, ns in [a.split(":")] for n in ns.split(",")]
base = {k: v for k, v in os.environ.items() if k not in UNSET}; failed = []
for coat, name in jobs:
    path = f"{top}/{coat}/{name}.png"
    if os.path.exists(path): continue
    os.makedirs(os.path.dirname(path), exist_ok=True); os.makedirs(f"{top}/log", exist_ok=True)
    while os.path.exists(QUIET): time.sleep(30)
    tmp = path[:-4] + ".part.png"
    env = dict(base, VIEW="sprite", CUTE="1.3", HAIRW="1.5", COAT=coat, WOOL=Wl[coat][1], WOOL2=Wl[coat][2], POSE=name, PHI="0", THREADS="1", OMP_NUM_THREADS="1", OUT=tmp, **size)
    t = time.time()
    with open(f"{top}/log/{coat}_{name}.log", "w") as log:
        r = subprocess.run(["nice", "-n", "19", sys.executable, f"{K}/lemkin2.py"], env=env, stdout=log, stderr=subprocess.STDOUT)
    ok = r.returncode == 0 and os.path.exists(tmp)
    if ok: os.replace(tmp, path)
    else: failed.append(name)
    if os.path.exists(path[:-4] + ".part.json"): os.remove(path[:-4] + ".part.json")
    print(f"{coat} {name} {time.time() - t:.0f}s{'' if ok else '  FAILED'}", flush=True)
print("done", len(jobs), "asked,", len(failed), "failed", failed, flush=True)
