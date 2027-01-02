"""Will the picture come out 2329 rows high, or one short? Run it BEFORE a full render (half a minute).
Usage: python3 rows.py <level folder's name> [camera height] [levels folder]
Blender drops the fraction of the picture's height, so at some camera heights the top row of sky is missing and the picture is 2328 rows
high (met on Level 17). A camera a tenth of a unit higher or lower gives all 2329: pass it to render_level.py as --camy."""
import sys, json
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/claude/work/critter/tools')
import numpy as np, blueprint as BP
from scipy.ndimage import maximum_filter1d, minimum_filter1d, gaussian_filter1d
name = sys.argv[1]; L = sys.argv[3] if len(sys.argv) > 3 else '/home/claude/work/critter/levels'
bp = json.load(open(L + '/' + name + '/blueprint.json')); LW, LH = bp.get('size', [480, 1040]); GW, GH = LW * 2, LH * 2; PPU = 1075 / LW
def first(m): return np.argmax(m, axis=0).astype(np.float32) * 0.5, m.any(0)
def surface(b):                                                              # as render_level.py works out the lie of the land
    g = BP.rasterise(b, LW, LH, GW, GH)[1] != BP.AIR; s, has = first(g); return np.interp(np.arange(GW), np.where(has)[0], s[has]).astype(np.float32)
if any('drift' in s for s in bp['shapes']): base = surface(dict(bp, shapes=[s for s in bp['shapes'] if 'drift' not in s]))
else: s = surface(bp); base = minimum_filter1d(maximum_filter1d(s, 200, mode='nearest'), 200, mode='nearest')
own = float(np.median(gaussian_filter1d(base, 8.0))) + 2.5
def rows(c):
    hy = max(abs(c), abs(LH - c)); RH = int(round(2 * hy * PPU)); top = 1 - (0 - (c - hy)) / (2 * hy); foot = 1 - (LH - (c - hy)) / (2 * hy)
    return int(np.float32(np.float32(top) * RH)) - int(np.float32(np.float32(foot) * RH)), top * RH - foot * RH
c = float(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2] != '-' else own
n, exact = rows(c)
print('%s: camera %.2f (the tool\'s own is %.2f): %.2f rows, so %d in the file%s' % (name, c, own, exact, n, '' if n == round(LH * PPU) else '  <-- one short'))
if n != round(LH * PPU):
    good = sorted((abs(d), c + d) for d in np.arange(-1, 1.01, 0.05) if rows(c + d)[0] == round(LH * PPU) and 0.1 < rows(c + d)[1] % 1 < 0.9)
    print('  nearest heights with all rows: ' + ', '.join('--camy %.2f' % g for _, g in good[:3]))
