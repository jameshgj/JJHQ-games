# Air (or water) the band can never see: small pockets left by the smoothing pass. usage: python3 pockets.py
import numpy as np
from scipy.ndimage import label, find_objects
m = np.fromfile('/home/claude/work/critter/levels/long-winter/mask.bin', np.uint8).reshape(1040, 480)
lab, n = label((m & 1) == 0)
for k, sl in enumerate(find_objects(lab), 1):
    print('air', k, 'cells', int((lab == k).sum()), 'x', sl[1].start, sl[1].stop - 1, 'y', sl[0].start, sl[0].stop - 1)
solid = (m & 1) == 1; hard = (m & 2) == 2
lab, n = label(solid & ~hard)
for k, sl in enumerate(find_objects(lab), 1):
    c = int((lab == k).sum())
    if c > 20: print('soft ground', k, 'cells', c, 'x', sl[1].start, sl[1].stop - 1, 'y', sl[0].start, sl[0].stop - 1)
