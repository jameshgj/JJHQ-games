#!/usr/bin/env python3
"""door_measure.py <level folder> [more level folders to compare] [--no-compare]
How much the page cuts off a critter going in at the door, worked out from leavingOf (last stage) and clipToDoorway in
engine/view.js, with the first coat's frames from assets/lem.webp at full body size (the three little coats, 0.8, lose less).
A computation, not a measure on the page's canvas. Levels 7 and 9 are printed after the given level for comparison.
Figures are over the frames where the critter is still visible (fade above 0.05), and the worst of lanes 0, 0.5 and 1."""
import argparse, re
from common import *
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('levels', nargs='+'); ap.add_argument('--no-compare', action='store_true')
A = ap.parse_args()
view = open(GAME + '/engine/view.js').read(); rules = open(GAME + '/engine/rules.js').read()
num = lambda name, src=view: float(re.search(r'\b%s = ([\d.]+)' % name, src).group(1))
UP_S, IN_AT, TAIL, EXIT_TIME = num('UP_S'), num('IN_AT'), num('TAIL'), num('EXIT_TIME', rules)
for line in ('const q = Math.min(1, (u - IN_AT - more) / (end - IN_AT - more)), e = smooth(0, 0.92, q);', 'p.inside = p.y <= doorway.sill + 0.8;',
             "p.x = tx + (way.x - tx) * e; p.y = ty + (way.y - ty) * e; p.sc *= 1 + (way.s - 1) * e;"):
    if line not in view: die('view.js has changed; this script copies this line of leavingOf: ' + line)
SPW, SPH, FEET, FW, FH, COLS = 55, 68.75, 0.86, 256, 320, 8
assert re.search(r'SPR = \{w: 55, h: 68.75, feet: 0.86, fw: 256, fh: 320, cols: 8\}', view), 'SPR has changed'
AL = np.asarray(Image.open(GAME + '/assets/lem.webp').convert('RGBA'))[..., 3] / 255.
def smooth(a, b, x):
    t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

def run(L, lane):
    D, w, door = L['doorway'], L['wayIn'], L['door']
    ty, tx, end, out = door['y'] - 2.5, D['cx'], EXIT_TIME + TAIL, []
    for u in np.arange(IN_AT, end + 1e-5, 1 / 600):
        q = min(1, (u - IN_AT) / (end - IN_AT)); e = smooth(0, 0.92, q)
        f = 29 if int((u - IN_AT) / 0.09) % 2 else 30
        x, y = tx + (w['x'] - tx) * e, ty + (w['y'] - ty) * e
        size = 1 + (w['s'] - 1) * e; sc = (0.96 + 0.06 * lane) * 0.9 * size
        lift = abs(np.sin(q * np.pi * 3)) * 1.2 * (1 - e); fade = 1 - smooth(0.68, 1, q)
        inside = y <= D['sill'] + 0.8
        gx, gy = np.meshgrid(np.arange(x - 22, x + 22, 0.1) + 0.05, np.arange(y - lift - 48, y - lift + 8, 0.1) + 0.05)
        fx = ((gx - x) / sc + SPW / 2) / SPW; fy = ((gy - (y - lift)) / sc + SPH * FEET) / SPH
        ok = (fx >= 0) & (fx < 1) & (fy >= 0) & (fy < 1)
        al = np.zeros(gx.shape)
        al[ok] = AL[((f // COLS) * FH + 0.5 + fy[ok] * (FH - 1)).astype(int), ((f % COLS) * FW + 0.5 + fx[ok] * (FW - 1)).astype(int)]
        m = al > 0.5
        top = D['arch'] - np.sqrt(np.maximum(0, D['r'] ** 2 - (gx - D['cx']) ** 2))
        sides = {'bottom': gy - D['sill'], 'left': D['x0'] - gx, 'right': gx - D['x1'], 'top': top - gy}
        cut = m & ((sides['bottom'] > 0) | (sides['left'] > 0) | (sides['right'] > 0) | (sides['top'] > 0)) if inside else np.zeros_like(m)
        depth = {k: (float(v[cut & (v > 0)].max()) if (cut & (v > 0)).any() else 0.0) for k, v in sides.items()}
        out.append(dict(size=size, inside=bool(inside), share=float(cut.sum() / max(1, m.sum())), depth=depth, fade=fade))
    return out

folders = list(A.levels) + ([] if A.no_compare else [GAME + '/levels/' + n for n in ('hold-the-line', 'long-way-round')])
print('%-16s %-7s %-14s %-18s %-38s %-14s %s' % ('level', 'sill', 'cut begins at', 'share of body cut', 'deepest cut: bottom/left/right/top, u', '>1 u for', 'door.y-2.5-wayIn.y'))
for folder in folders:
    L = level_json(folder); name = os.path.basename(os.path.normpath(folder))
    note = ''
    if 'doorway' not in L or 'wayIn' not in L:      # as setUp in view.js does without them
        sill = L['door']['y'] - 2
        L.setdefault('doorway', {'x0': L['door']['x'] - 9, 'x1': L['door']['x'] + 9, 'sill': sill, 'arch': sill - 18, 'cx': L['door']['x'], 'r': 9})
        L.setdefault('wayIn', {'x': L['door']['x'], 'y': sill, 's': 0.62}); note = '  (no doorway/wayIn in level.json: the page\'s own defaults)'
    begins, most, deep, dur = [], [], {k: 0 for k in ('bottom', 'left', 'right', 'top')}, []
    for lane in (0, 0.5, 1):
        o = run(L, lane)
        first = next((s for s in o if s['share'] > 0), None); begins.append(first['size'] if first else None)
        vis = [s for s in o if s['fade'] > 0.05]
        most.append(max(s['share'] for s in vis))
        for k in deep: deep[k] = max(deep[k], max(s['depth'][k] for s in vis))
        dur.append(sum(1 for s in vis if max(s['depth'].values()) > 1) / 600)
    b = [v for v in begins if v is not None]
    print('%-16s %-7.1f %-14s %-18s %-38s %-14s %.1f%s' % (name, L['doorway']['sill'], '%.0f%% of size' % (100 * max(b)) if b else 'never',
          '%.0f to %.0f%%' % (100 * min(most), 100 * max(most)), '%.1f / %.1f / %.1f / %.1f' % (deep['bottom'], deep['left'], deep['right'], deep['top']),
          '%.2f s' % max(dur), L['door']['y'] - 2.5 - L['wayIn']['y'], note))
