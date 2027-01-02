#!/usr/bin/env python3
"""ruler.py <picture> [level folder] [--draw out.png] [--json out.json]
Finds the named edges of Level 16 again on the finished picture, by colour, and prints for each: where the map has it (read from
mask.bin), where the picture has it, the difference in level units (+ = the picture's edge is right of / below the map's).

How: a profile in CIELAB across each edge, averaged over 2 units along it. A = the colour 3 to 5.5 units inside the solid, B = the
colour outside (1 to 3 units for level edges, 2.5 to 4.5 for upright ones). Coming from inside the solid outwards, the FRONT edge is where the colour first
comes nearer to B than 0.45 of the A-B distance, in any direction, and stays so for 1 unit (so the pale rim the renderer gives
ice along its edge counts as ice). At the two ice-against-snow borders it is the point half way from A to B.
From this camera floors are seen going back, so a floor's far edge is drawn higher up (open side) than the map's line; the walk
starts inside the cut face and stops at the first change, so it meets the front edge first. For floors the far edge (strongest
colour step further out) is printed apart. "step" is a second opinion: the strong colour step nearest the solid side.
WEAK = A and B differ by under 6 (Lab): the edge cannot be measured by colour. UNSURE = the two methods differ by over 1.5 units,
or the readings along the edge spread over 2 units (25th to 75th percentile). Neither kind is counted in the totals."""
import argparse
from common import *
from skimage.color import rgb2lab
from scipy.ndimage import map_coordinates

# name, 'h' (a level line y=c, span in x) or 'v' (an upright line x=c, span in y), c, spans from, to, s (+1: solid at larger
# coordinate), what changes in the map: 'solid' or 'hard' (ice against snow)
E = [
  *[('room: snow wall face x218, y %d' % y, 'v', 218, y - 3, y + 3, -1, 'solid') for y in (312, 327, 342, 357, 370)],
  ('room: ice step face x228', 'v', 228, 381, 397, -1, 'solid'),
  ('room: ice step top y377', 'h', 377, 219, 227, +1, 'solid'),
  ('room wall: snow above, ice below, y377', 'h', 377, 189, 215, +1, 'hard'),
  ('room floor y400', 'h', 400, 236, 352, +1, 'solid'),
  ("wall's left face x184", 'v', 184, 320, 373, +1, 'solid'),
  ('ledge: end x154', 'v', 154, 379, 387, +1, 'solid'),
  ('ledge: top y377', 'h', 377, 156, 182, +1, 'solid'),
  ('ledge: underside y389', 'h', 389, 158, 182, -1, 'solid'),
  ('ridge: left end x66', 'v', 66, 411, 451, +1, 'solid'),
  ('ridge: right end x156', 'v', 156, 411, 453, -1, 'solid'),
  ('ridge: top y407', 'h', 407, 70, 152, +1, 'solid'),
  ('pit: ice step face x56', 'v', 56, 458, 466, +1, 'solid'),
  ('pit: ice step top y456', 'h', 456, 57, 65, +1, 'solid'),
  ('pit: floor y467', 'h', 467, 15, 53, +1, 'solid'),
  *[('ice wall: face x356, y %d' % y, 'v', 356, y - 4, y + 4, +1, 'solid') for y in (308, 340, 372, 394)],
  ('ice wall: floor beside its face y400', 'h', 400, 340, 354, +1, 'solid'),
  ('ice wall: right face x380', 'v', 380, 345, 425, -1, 'solid'),
  ('ice wall: its lower end (ice/snow) y435', 'h', 435, 359, 377, -1, 'hard'),
  ('curtain: tip y371', 'h', 371, 122, 128, -1, 'solid'),
  *[('curtain: %s side, y %d' % (side, y), 'v', None, y - 3, y + 3, s, 'solid') for y in (320, 352) for side, s in (('left', +1), ('right', -1))],
  ('door floor y520, left of the door', 'h', 520, 322, 354, +1, 'solid'),
  ('door floor y520, right of the door', 'h', 520, 394, 430, +1, 'solid'),
]
CURTAIN_NEAR = {'left': {320: 113, 352: 119}, 'right': {320: 135, 352: 130}}

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('picture'); ap.add_argument('level', nargs='?', default=GAME + '/levels/over-the-ice'); ap.add_argument('--draw'); ap.add_argument('--json')
A = ap.parse_args()
pic = picture(A.picture)
lab = rgb2lab(np.asarray(pic, float) / 255)
cells = mask(A.level)
grid = {'solid': (cells & 1) > 0, 'hard': (cells & 2) > 0}

def map_edge(ax, t, near, s, what):
    """the border in the map on the line through t that is nearest `near`: solid (or hard) on side s, not on the other"""
    g = grid[what]; line = g[:, int(t)] if ax == 'h' else g[int(t), :]
    found = [k for k in range(max(1, int(near) - 8), int(near) + 9) if k < len(line) and (line[k] and not line[k - 1] if s > 0 else line[k - 1] and not line[k])]
    return min(found, key=lambda k: abs(k - near)) if found else None

off = np.arange(-9, 6.001, 0.125)
def profile(ax, t, c, s):
    """Lab along the normal; offset o is in units from c, + into the solid"""
    along = t + np.arange(-1, 1.01, 0.5)
    T, O = np.meshgrid(along, c + s * off, indexing='ij')
    x, y = (T, O) if ax == 'h' else (O, T)
    return np.stack([map_coordinates(lab[..., k], [y * P - 0.5, x * P - 0.5], order=1, mode='nearest') for k in range(3)], -1).mean(0)

def band(v, a, b): return v[(off >= a) & (off <= b)].mean(0)

def measure(ax, t, c, s, what):
    v = profile(ax, t, c, s)
    a, b = band(v, 3, 5.5), band(v, *((-4.5, -2.5) if ax == 'v' else (-3, -1)))
    contrast = float(np.linalg.norm(a - b))
    front = None
    if contrast > 0:
        if what == 'solid':                                # how far from the open colour, in any direction: a pale rim in the ice is not open
            changed = np.linalg.norm(v - b, axis=1) >= 0.45 * contrast
        else:                                              # ice against snow, both cut face: half way
            changed = (v - b) @ (a - b) / contrast ** 2 >= 0.5
        i = int(np.argmin(np.abs(off - 3)))
        while i >= 0 and off[i] >= -6:
            if not changed[i] and not changed[max(0, i - 8):i + 1].any(): front = off[i] + 0.0625; break     # it must stay so for 1 unit
            i -= 1
    g = np.linalg.norm(v[8:] - v[:-8], axis=1); o = off[4:-4]          # step over 1 unit
    win = (o >= -5) & (o <= 4)
    pk = [i for i in range(1, len(g) - 1) if win[i] and g[i] >= g[i - 1] and g[i] > g[i + 1] and g[i] >= 0.5 * g[win].max()]
    step = o[pk[-1]] if pk else None
    far = [i for i in range(1, len(g) - 1) if -9 <= o[i] <= (front if front is not None else 0) - 1.5 and g[i] >= g[i - 1] and g[i] > g[i + 1] and g[i] >= 5]
    return contrast, front, step, (o[max(far, key=lambda i: g[i])] if far else None)

out, lines = [], []
print('%-42s %8s %8s %6s  %-14s %6s %6s  %s' % ('edge', 'map', 'picture', 'diff', 'range of diff', 'step', 'A-B', 'note'))
for name, ax, c, a, b, s, what in E:
    if c is None:
        y = (a + b) // 2; c = CURTAIN_NEAR['left' if 'left' in name else 'right'][y]
    ts = np.arange(a + 1, b - 0.99, 2.0)
    if not len(ts): ts = np.array([(a + b) / 2])
    maps, d, st, con, far = [], [], [], [], []
    for t in ts:
        m = map_edge(ax, t, c, s, what)
        if m is None: continue
        k, f, g, q = measure(ax, t, m, s, what)
        maps.append(m); con.append(k)
        if f is not None: d.append(s * f); lines.append((ax, t, m, m + s * f))
        if g is not None: st.append(s * g)
        if q is not None: far.append(s * q)
    if not maps: print('%-42s NOT IN THE MAP near %s' % (name, c)); out.append(dict(edge=name, note='not in the map')); continue
    mp = float(np.median(maps)); k = float(np.median(con))
    if not d: print('%-42s %8.1f  no edge found (A-B %.1f)' % (name, mp, k)); out.append(dict(edge=name, map=mp, note='not found')); continue
    med = float(np.median(d)); lo, hi = min(d), max(d)
    sm = float(np.median(st)) if st else float('nan')
    q1, q3 = np.percentile(d, [25, 75])
    note = 'WEAK: not measurable by colour' if k < 6 else 'UNSURE' if (st and abs(sm - med) > 1.5) or q3 - q1 > 2 else ''
    floor = ax == 'h' and s > 0 and what == 'solid'
    if floor and len(far) >= len(maps) / 2: note += ' (far edge at %+.1f)' % np.median(far)
    print('%-42s %8.1f %8.2f %+6.2f  %+.2f..%+.2f   %+6.2f %6.1f  %s' % (name, mp, mp + med, med, lo, hi, sm, k, note))
    out.append(dict(edge=name, axis=ax, map=mp, picture=mp + med, diff=med, lo=lo, hi=hi, step=sm, contrast=k, n=len(d), good=not (note.startswith('WEAK') or note.startswith('UNSURE'))))

good = [r for r in out if r.get('good')]
if good:
    w = max(good, key=lambda r: abs(r['diff']))
    print('\ncounted: %d of %d edges; median |diff| %.2f; worst %+.2f (%s)' % (len(good), len(out), np.median([abs(r['diff']) for r in good]), w['diff'], w['edge']))
    print('not counted (WEAK, UNSURE, not found): %s' % ('; '.join(r['edge'] for r in out if not r.get('good')) or 'none'))
if A.json: json.dump(out, open(A.json, 'w'), indent=1)
if A.draw:
    Z = 3
    big = pic.resize((pic.width * Z, pic.height * Z), Image.BICUBIC); d = ImageDraw.Draw(big)
    for ax, t, m, f in lines:
        for v, col in ((m, (0, 255, 0)), (f, (255, 0, 255))):
            p = [((t - 1) * P * Z, v * P * Z), ((t + 1) * P * Z, v * P * Z)] if ax == 'h' else [(v * P * Z, (t - 1) * P * Z), (v * P * Z, (t + 1) * P * Z)]
            d.line(p, fill=col, width=2)
    big.crop((0, round(270 * P * Z), pic.width * Z, round(540 * P * Z))).save(A.draw); print('drawn (green map, magenta picture):', A.draw)
