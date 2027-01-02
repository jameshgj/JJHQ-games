# Where the sun gets into the caves with --shade, and where it strikes: the tool's own code for the unseen sheet, without scene or render.
# usage: sunmap.py <tool> <out.png> <level> <options...>      white: the sun passes the cave's mouth here; the list: back wall places it would reach
import sys, io, contextlib, numpy as np
from PIL import Image
tool, out = sys.argv[1:3]; src = open(tool).read()
a = src.index("def samp(a, x, y)"); b = src.index("if A.shade > 0:\n"); c = src.index("    Vp, Fp = [], []\n", b)
sys.argv = [tool] + sys.argv[3:] + ['--out', '/home/claude/work/out/pic20/prev/_probe.png']
g = {'__name__': 'probe', '__file__': tool}
samp = src[a:src.index("\n", a)+1]; sund = [l for l in src.splitlines() if l.startswith('SUND = ')][0]
b_ = io.StringIO()
with contextlib.redirect_stdout(b_): exec(compile(src[:a] + samp + sund + '\n' + src[b:c], tool, 'exec'), g)
shade, cave, sky, left = g['shade_'], g['cave'], g['sky'], g.get('left_', 0)
sh = shade[:, left:] if left else shade
mouth = cave & ~sh                                   # the sun passes here
# follow that light back, past every floor, to where it strikes: what flies on to 36 units behind the cut reaches the back wall
sx, sy = g['sun_x'], g['sun_y']; GH, GW = cave.shape; rj, ri = np.mgrid[0:GH, 0:GW]; fly = mouth.copy()
wall = np.zeros_like(cave)
for back in np.arange(0.5, 36.0 - 4.0 + 0.01, 0.5):
    gj = np.clip(np.rint(rj + 2*sy*back).astype(int), 0, GH-1); gi = np.clip(np.rint(ri + 2*sx*back).astype(int), 0, GW-1)
    fly &= cave[gj, gi]
wall[gj[fly], gi[fly]] = True
from scipy.ndimage import label
lb, n = label(wall)
for k in range(1, n+1):
    j, i = np.nonzero(lb == k)
    if len(j) >= 12: print('sun could reach the back wall at x %.1f to %.1f, y %.1f to %.1f (%.0f sq units)' % (i.min()/2, (i.max()+1)/2, j.min()/2, (j.max()+1)/2, len(j)/4))
im = np.zeros((GH, GW, 3), np.uint8); im[...] = (70, 60, 60); im[cave] = (25, 25, 45); im[mouth] = (255, 255, 255); im[wall] = (255, 120, 0)
Image.fromarray(im).resize((480, 1040), Image.NEAREST).save(out)
