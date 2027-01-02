"""How many rows tools/render_level.py will write for a level, before you render it. The full picture must be 1075 by 2329; at some
camera heights the last fraction of a row is lost and it comes out 2328 high, without the topmost row of sky.
Usage: python3 rows.py <level folder's name> [width]      (reads /home/claude/work/critter/levels/, as setup.sh makes it)
Prints the tool's own camera height, the rows it gives and, if a row would be lost, the nearest --camy that gives them all."""
import sys, json
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/claude/work/critter/tools')
import numpy as np, blueprint as BP
from scipy.ndimage import gaussian_filter1d, maximum_filter1d, minimum_filter1d
name = sys.argv[1]; width = int(sys.argv[2]) if len(sys.argv) > 2 else 1075
bp = json.load(open('/home/claude/work/critter/levels/%s/blueprint.json' % name)); LW, LH = bp.get('size', [480, 1040]); GW, GH = LW * 2, LH * 2
# the lie of the land, as the tool works it out (wind drifts left out)
back = BP.rasterise(dict(bp, shapes=[s for s in bp['shapes'] if 'drift' not in s]), LW, LH, GW, GH)[1]; ground = back != BP.AIR; has = ground.any(0)
sy = np.interp(np.arange(GW), np.where(has)[0], (np.argmax(ground, axis=0) * 0.5)[has])
if any('drift' in s for s in bp['shapes']): base = sy
else: base = minimum_filter1d(maximum_filter1d(sy, 200, mode='nearest'), 200, mode='nearest')
own = float(np.median(gaussian_filter1d(base, 8.0))) + 2.5; ppu = width / LW; want = int(LH * ppu)
def rows(camy):
    hy = max(camy, LH - camy); RH = int(round(2 * hy * ppu))      # frame() in the tool: the whole frame's rows, of which the level is a part
    return int(LH / (2 * hy) * RH + 1e-6)
print('%s: camera y %.2f gives %d rows of %d' % (name, own, rows(own), want))
if rows(own) < want:
    for k in range(1, 40):
        for c in (own - k * 0.05, own + k * 0.05):
            if rows(c) >= want: print('use --camy %.2f: %d rows' % (c, rows(c))); raise SystemExit
