#!/usr/bin/env python3
"""reading.py <NAME=picture>... --out reading.json [--text reading.txt]
What a player can read off each picture at phone size (390 wide, Lanczos). Level units; 1 unit = 0.8125 px.
Walking lines: the row where open turns to ice is found on the stretch's median lightness profile: half way between the mean L of
3-5 px above the map's line (hollow or sky) and of 5-8 px below it (slab), first crossing going down from 3 px above. Then the
mean L*, a*, b* of that row and the two under it, of the slab's middle (rows within 2 px of 14 units under the line, 12 under
y 690; the buried snow pockets left out), and the share of columns where any of the three rows is pale (L > 80 or chroma < 8).
Openings: mean inside, 3 units in from its sides (lids 2 from top and bottom), and of the ice right beside it (lids: 3-13 units
to the left and right; walls: the slab right above and right below). Rooms: the back wall's middle."""
import argparse
from common import *
from skimage.color import rgb2lab

S = 390 / LW
PHONE = (390, round(390 * SIZE[1] / SIZE[0]))
WALK = [('top', 300, [(0, 54), (80, 370), (396, 480)]), ('first floor', 430, [(10, 92), (110, 152), (178, 250), (282, 444)]),
        ('second floor', 560, [(12, 76), (142, 262), (294, 356), (382, 420)]), ('third floor', 690, [(108, 200), (218, 420)])]
LIDS = {'lid 1 (real)': (370, 396, 300), 'lid 3 (real)': (152, 178, 430), 'lid 5 (real)': (356, 382, 560), 'lid A (decoy)': (54, 80, 300), 'lid C (decoy)': (116, 142, 560)}
WALLS = {'wall 2 (real)': (250, 282, 328, 430), 'wall 4 (real)': (262, 294, 458, 560), 'wall B (decoy)': (76, 108, 458, 560)}
ROOMS = {'under A (sealed)': (10, 92, 328, 430), 'first floor, middle': (110, 250, 328, 430), 'first floor, right': (282, 444, 328, 430),
         'blind room behind B': (12, 76, 458, 560), 'second floor, middle': (108, 262, 458, 560), 'second floor, right': (294, 420, 458, 560),
         'under C (sealed)': (108, 200, 588, 690), "door's room": (268, 420, 588, 690)}
POCKETS = [(210, 319), (334, 449), (322, 579)]

def lab_of(path):
    return rgb2lab(np.asarray(picture(path).resize(PHONE, Image.LANCZOS), float) / 255)

def px(a, b): return slice(int(np.ceil(a * S - 0.5)), int(np.floor(b * S - 0.5)) + 1)      # pixels whose centre is inside a..b units
def mean(v):
    L, a, b = v.reshape(-1, 3).mean(0); return dict(L=round(float(L), 1), a=round(float(a), 1), b=round(float(b), 1), C=round(float(np.hypot(a, b)), 1))

def stretch(lab, y, x0, x1):
    cols = px(x0 + 1.5, x1 - 1.5); line = round(y * S)                   # the row of pixels that begins at the map's line
    prof = np.median(lab[:, cols, 0], axis=1)
    A = prof[line - 5:line - 2].mean(); B = prof[line + 5:line + 9].mean()
    row, note = line, ''
    if abs(B - A) < 3: note = 'hollow and slab within 3 L: the map row is used'
    else:
        half = (A + B) / 2
        hit = [r for r in range(line - 3, line + 6) if (prof[r] - half) * np.sign(B - A) >= 0]
        if hit: row = hit[0]
        else: note = 'no crossing: the map row is used'
    mid = y + (12 if y == 690 else 14)
    keep = [c for c in range(cols.start, cols.stop) if not any(abs((c + 0.5) / S - qx) <= 17 and abs(mid - qy) < 10 for qx, qy in POCKETS)]
    m = round(mid * S)
    three = lab[row:row + 3, cols]
    pale = (three[..., 0] > 80) | (np.hypot(three[..., 1], three[..., 2]) < 8)
    return dict(x0=x0, x1=x1, y=y, row=row, row_from_line=row - line, above_L=round(float(A), 1), slab_L=round(float(B), 1),
                rows=[mean(lab[row + k, cols]) for k in range(3)], middle=mean(lab[m - 2:m + 3][:, keep]),
                pale_share=round(float(pale.any(0).mean()), 3), columns=cols.stop - cols.start, note=note)

def measure(path):
    lab = lab_of(path); box = lambda x0, x1, y0, y1: lab[px(y0, y1), px(x0, x1)]
    out = dict(lines=[], openings={}, rooms={})
    for name, y, l in WALK:
        for x0, x1 in l: out['lines'].append(dict(floor=name, **stretch(lab, y, x0, x1)))
    for n, (x0, x1, y0) in LIDS.items():
        beside = np.concatenate([box(x0 - 13, x0 - 3, y0 + 2, y0 + 8).reshape(-1, 3), box(x1 + 3, x1 + 13, y0 + 2, y0 + 8).reshape(-1, 3)])
        out['openings'][n] = dict(inside=mean(box(x0 + 3, x1 - 3, y0 + 2, y0 + 8)), ice=mean(beside))
    for n, (x0, x1, y0, y1) in WALLS.items():
        beside = np.concatenate([box(x0 + 3, x1 - 3, y0 - 13, y0 - 4).reshape(-1, 3), box(x0 + 3, x1 - 3, y1 + 4, y1 + 13).reshape(-1, 3)])
        out['openings'][n] = dict(inside=mean(box(x0 + 3, x1 - 3, y0 + 6, y1 - 6)), ice=mean(beside))
    for n, (x0, x1, y0, y1) in ROOMS.items():
        out['rooms'][n] = mean(box(x0 + 15, x1 - 15, y0 + 25, y1 - 20))
    return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('pictures', nargs='+'); ap.add_argument('--out', required=True); ap.add_argument('--text')
    A = ap.parse_args()
    res, t = {}, []
    f = lambda m: '%4.1f %5.1f %5.1f' % (m['L'], m['a'], m['b'])
    for p in A.pictures:
        name, path = p.split('=', 1); r = res[name] = measure(path)
        t += ['', 'PICTURE %s (390 wide)' % name, 'Walking lines: L a b of the 1st, 2nd, 3rd row under the line, of the slab\'s middle; share of pale columns; row found, px from the map\'s line',
              '%-13s %-9s  %-16s  %-16s  %-16s  %-16s %5s %4s' % ('floor', 'x', 'row 1', 'row 2', 'row 3', 'middle', 'pale', 'row')]
        for l in r['lines']:
            t.append('%-13s %3d-%-5d  %s  %s  %s  %s %4.0f%% %+3d %s' % (l['floor'], l['x0'], l['x1'], *map(f, l['rows']), f(l['middle']), 100 * l['pale_share'], l['row_from_line'], l['note']))
        w = [l['columns'] for l in r['lines']]
        for k in range(3): t.append('  all lines, row %d: mean L %.1f (by columns)' % (k + 1, np.average([l['rows'][k]['L'] for l in r['lines']], weights=w)))
        t.append('  all lines: pale columns %.1f%%' % (100 * np.average([l['pale_share'] for l in r['lines']], weights=w)))
        t += ['', 'Openings                inside L  chroma     ice beside L  chroma']
        t += ['%-22s  %7.1f  %6.1f     %11.1f  %6.1f' % (n, o['inside']['L'], o['inside']['C'], o['ice']['L'], o['ice']['C']) for n, o in r['openings'].items()]
        t += ['', 'Back walls              L'] + ['%-22s %5.1f' % (n, m['L']) for n, m in r['rooms'].items()]
    json.dump(res, open(A.out, 'w'), indent=1)
    print('\n'.join(t))
    if A.text: open(A.text, 'w').write('\n'.join(t).strip() + '\n')
