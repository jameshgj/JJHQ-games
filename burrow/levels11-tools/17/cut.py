# Can the idea be skipped? On the collision map: which cells can be reached from the burrow through anything that is not ice,
# stone or water (so through air and through every cell that could ever be dug), and does that region still hold the balcony
# and the door once (1) the air over the pond is taken away, (2) the gap left of the stone bed's tip is taken away as well?
import sys, numpy as np
from scipy.ndimage import label
d = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/critter/levels/under-the-pond'
m = np.frombuffer(open(d + '/mask.bin', 'rb').read(), np.uint8).reshape(1040, 480)
free = ((m & 2) == 0) & ((m & 4) == 0)
def reach(f):
    l, n = label(f); a = l[435, 150]
    return {k: bool(l[y, x] == a) for k, (x, y) in {'balcony': (330, 540), 'door': (442, 505), 'crack': (240, 540)}.items()}
print('as it is              ', reach(free))
f = free.copy(); f[:446, 334:394] = False
print('without the pond gap  ', reach(f))
g = f.copy(); g[484:487, :130] = False
print('and without x < 130 at the height of the stone bed', reach(g))
bed = [int(np.flatnonzero((m[485, :] & 2) > 0)[0]), int(np.flatnonzero((m[485, :] & 2) == 0)[np.flatnonzero((m[485, :] & 2) == 0) > 200][0])]
print('at y 485 the stone runs without a break from x', bed[0], 'to x', bed[1] - 1)
