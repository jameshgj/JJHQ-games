# Bakes every frame for coats 2 to 9, one render at a time, at the settings of the present sheet.  Existing frames are skipped, so it can be run again.
import os, subprocess, time
from frames import FRAMES, NAMES
D = os.path.dirname(os.path.abspath(__file__)); GEN = "/home/claude/work/blend/lemkin.py"
total = len(FRAMES) * 8; path = lambda c, f: "%s/%d_%s/%s.png" % (D, c, NAMES[c - 1], f)
times = []
def progress(hand, nxt):
    done = sum(os.path.exists(path(c, f[0])) for c in range(2, 10) for f in FRAMES)
    avg = sum(times[-20:]) / len(times[-20:]) if times else 0
    open(D + "/PROGRESS.md", "w").write("# Coat bake\n- done: %d of %d frames (coats 2 to 9)\n- seconds per frame: %.0f (last 20), %.0f min left at that rate\n- in hand: %s\n- next: %s\n- resume: nice -n 19 python3 bake.py (skips existing frames)\n" % (done, total, avg, (total - done) * avg / 60, hand, nxt))
for c in range(2, 10):
    os.makedirs("%s/%d_%s" % (D, c, NAMES[c - 1]), exist_ok=True)
    for name, pose, phi, _ in FRAMES:
        out = path(c, name)
        if os.path.exists(out): continue
        progress("coat %d %s, %s" % (c, NAMES[c - 1], name), "the frames after it, then pack.py")
        tmp = out[:-4] + ".part.png"; t = time.time()
        env = dict(os.environ, ASSETS="/home/claude/work/assets", COAT=NAMES[c - 1], VIEW="sprite", CUTE="1.0", HAIRW="1.5", POSE=pose, PHI=str(phi), RES="384", SPP="32", NHAIR="70000", OUT=tmp)
        for go in (1, 2):
            with open(out[:-4] + ".log", "w") as log: r = subprocess.run(["nice", "-n", "19", "python3", GEN], env=env, stdout=log, stderr=subprocess.STDOUT)
            if r.returncode == 0 and os.path.exists(tmp): break
        else: print("FAILED", c, name, flush=True); continue
        os.replace(tmp, out); times.append(time.time() - t); print(c, name, round(times[-1]), "s", flush=True)
        with open(D + "/times.txt", "a") as tf: tf.write("%d %s %.1f\n" % (c, name, times[-1]))
progress("nothing", "pack.py"); print("BAKE_END", flush=True)
