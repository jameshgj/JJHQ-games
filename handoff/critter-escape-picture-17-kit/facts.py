"""What the render tool will see in a level's ground: what lies behind each water, which caves are joined, what --deep and --door-wall would find. Usage: facts.py <level folder's name>"""
import sys, json, os
sys.path.insert(0, '/home/claude/work/critter/tools'); sys.dont_write_bytecode = True
import numpy as np, blueprint as BP
from scipy.ndimage import label, distance_transform_edt, binary_opening
name = sys.argv[1] if len(sys.argv) > 1 else 'under-the-pond'
F = '/home/claude/work/critter/levels/' + name
bp = json.load(open(F + '/blueprint.json')); LW, LH = bp.get('size', [480, 1040]); GW, GH = LW*2, LH*2
mat, back = BP.rasterise(bp, LW, LH, GW, GH)
names = {BP.AIR: 'air', BP.SNOW: 'snow', BP.SOIL: 'soil', BP.ICE: 'ice', BP.STONE: 'stone', BP.WATER: 'water'}
known = (back == BP.SNOW) | (back == BP.SOIL)
_, idx = distance_transform_edt(~known, return_indices=True); ground = back[idx[0], idx[1]]
def share(a): u, c = np.unique(a, return_counts=True); return {names.get(int(k), int(k)): round(float(v) / float(c.sum()), 3) for k, v in zip(u, c)}
w = mat == BP.WATER; lab, n = label(w)
for k in range(1, n+1):
    m = lab == k; j, i = np.nonzero(m)
    print('water %d: x %.1f to %.1f, y %.1f to %.1f; behind it %s; ground %s' % (k, i.min()/2, (i.max()+1)/2, j.min()/2, (j.max()+1)/2, share(back[m]), share(ground[m])))
sky = (mat == BP.AIR) & (back == BP.AIR); air2 = ((mat == BP.AIR) & (back != BP.AIR)) | w; cave = air2 & ~w & ~sky
lab, n = label(cave)
for k in range(1, n+1):
    m = lab == k
    if m.sum() < 8: continue
    j, i = np.nonzero(m); print('cave %d: x %.1f to %.1f, y %.1f to %.1f, %.0f sq units; ground %s; behind %s' % (k, i.min()/2, (i.max()+1)/2, j.min()/2, (j.max()+1)/2, m.sum()/4, share(ground[m]), share(back[m])))
best = 0; 
for i in range(GW):
    s = np.diff(np.concatenate([[0], cave[:, i].astype(np.int8), [0]]))
    for a, b in zip(np.where(s == 1)[0], np.where(s == -1)[0]):
        if (b-a)*.5 > best: best = (b-a)*.5; at = (i/2, a/2, b/2)
print('longest open column %.1f at x %.1f, y %.1f to %.1f' % ((best,)+at))
grd = ~(air2 | sky); lb, n = label(grd & ~binary_opening(np.pad(grd, 8, mode='edge'), structure=np.ones((4, 4), bool))[8:-8, 8:-8])
for v in range(1, n+1):
    jj, ii = np.nonzero(lb == v)
    if max(np.ptp(jj), np.ptp(ii))+1 >= 6: print('thread of ground --fine would leave out: x %.1f to %.1f, y %.1f to %.1f' % (ii.min()/2, (ii.max()+1)/2, jj.min()/2, (jj.max()+1)/2))
d = bp['door']; i = int(d['x']*2); j = int((d['y']-8)*2); t = j
open_ = air2 & ~sky
while t > 0 and open_[t-1, i]: t -= 1
b = j
while b < GH-1 and open_[b+1, i]: b += 1
print('room over the door: roof %.1f, floor %.1f, %.1f high' % (t/2, (b+1)/2, (b-t+1)/2))
