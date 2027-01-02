#!/usr/bin/env python3
"""specks.py both-sides <render path without .png>. Fit of a full picture against its level's map, measured as tool/render_level.py does it, (a) against the map as it is
and (b) with the map's specks left out. Usage: fit.py <level name> <the render's path without .png> (it reads <path>_face.png,
which tools/render_level.py writes beside the picture, and the level's mask.bin and level.json in /home/claude/work/critter/levels/)"""
import json, sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, label, binary_opening, find_objects
name = sys.argv[1]
FOLDER = '/home/claude/work/critter/levels/' + name
STEM = sys.argv[2]
LW, LH, PPU = 480, 1040, 2.0
cells = np.fromfile(FOLDER + '/mask.bin', np.uint8).reshape(LH, LW)
solid = (cells & 1).astype(bool)
face = np.asarray(Image.open(STEM + '_face.png').convert('L')) > 127
if face.shape == (LH * 2 - 1, LW * 2):                  # the tool's int() drops the top row at this camera height, as for the picture
    face = np.vstack([face[:1], face]); print('NOTE: face pass is %d rows; its top row repeated (the tool itself compares without this, half a unit off upright)' % (LH * 2 - 1))
assert face.shape == (LH * 2, LW * 2), face.shape

def opening(m, n):
    P = 8
    return binary_opening(np.pad(m, P, mode='edge'), np.ones((n, n), bool))[P:-P, P:-P]
thin_solid = solid & ~opening(solid, 2)
s1 = solid & ~thin_solid
thin_open = ~s1 & ~opening(~s1, 3)
clean = s1 | thin_open

def edge(m):
    e = np.zeros_like(m)
    e[1:] |= m[1:] != m[:-1]; e[:, 1:] |= m[:, 1:] != m[:, :-1]
    return e
xi = np.clip(((np.arange(face.shape[1]) + 0.5) / PPU).astype(int), 0, LW - 1)
yi = np.clip(((np.arange(face.shape[0]) + 0.5) / PPU).astype(int), 0, LH - 1)

def measure(m):
    want = m[np.ix_(yi, xi)]
    ew, ef = edge(want), edge(face)
    for e in (ew, ef): e[:4] = e[-4:] = False; e[:, :4] = e[:, -4:] = False
    res, places = {}, []
    for key, frm, to in (('map edge to picture edge', ew, ef), ('picture edge to map edge', ef, ew)):
        dist = distance_transform_edt(~to) / PPU
        d = np.where(frm, dist, 0)
        j, i = np.unravel_index(np.argmax(d), d.shape)
        res[key] = dict(worst=float(d[j, i]), at=[round(i / PPU), round(j / PPU)], p99=float(np.percentile(dist[frm], 99)),
                        p95=float(np.percentile(dist[frm], 95)), median=float(np.median(dist[frm])))
        lb, n = label(d >= 3, structure=np.ones((3, 3)))
        for k, sl in enumerate(find_objects(lb), 1):
            sub = np.where(lb[sl] == k, d[sl], 0); b, a = np.unravel_index(np.argmax(sub), sub.shape)
            places.append(dict(way=key, worst=float(sub[b, a]), at=[int((sl[1].start + a) / PPU), int((sl[0].start + b) / PPU)],
                               x=[int(sl[1].start / PPU), int((sl[1].stop - 1) / PPU)], y=[int(sl[0].start / PPU), int((sl[0].stop - 1) / PPU)]))
    res['pixels that disagree'] = '%.2f%%' % (100 * float((face != want).mean()))
    return res, places

def show(p):
    x, y = p['at']; x0, y0 = max(0, x - 9), max(0, y - 6)
    print('  map cells x %d to %d (# solid, . open, ~ water; s = thin solid taken out, o = thin open filled)' % (x0, x0 + 18))
    for yy in range(y0, min(LH, y0 + 13)):
        row = ''
        for xx in range(x0, min(LW, x0 + 19)):
            row += 's' if thin_solid[yy, xx] else 'o' if thin_open[yy, xx] else '#' if solid[yy, xx] else '~' if cells[yy, xx] & 4 else '.'
        print('   %4d %s' % (yy, row))

out = {}
for tag, m in (('a', solid), ('b', clean)):
    res, places = measure(m); out[tag] = dict(res=res, places=places)
    print('(%s) %s' % (tag, json.dumps(res)))
    for p in sorted(places, key=lambda p: -p['worst']):
        print(' ', json.dumps(p)); show(p)
print('cells taken out as thin solid', int(thin_solid.sum()), 'cells filled as thin open', int(thin_open.sum()))
lb, n = label(thin_solid | thin_open, structure=np.ones((3, 3)))
out['specks'] = []
for k, sl in enumerate(find_objects(lb), 1):
    here = lb[sl] == k
    out['specks'].append(dict(x=[sl[1].start, sl[1].stop - 1], y=[sl[0].start, sl[0].stop - 1], cells=int(here.sum()),
                              solid=int((here & thin_solid[sl]).sum()), open=int((here & thin_open[sl]).sum())))
print('specks (%d):' % n, json.dumps(out['specks']))

# (c), (d): as (a) and (b), and also without the few pixels the face pass marks inside the door's outline (the door, not ground)
D = json.load(open(FOLDER + '/level.json')).get('doorway')
if D is None: D = dict(cx=438, r=0, arch=0, sill=0); print('NOTE: level.json has no doorway; (c), (d) take nothing out')
x0, x1, y0, y1 = int(2 * (D['cx'] - D['r'] - 2)), int(2 * (D['cx'] + D['r'] + 2)) + 1, int(2 * (D['arch'] - D['r'] - 2)), int(2 * D['sill']) - 4
lb, n = label(face, structure=np.ones((3, 3)))
out['doorPatches'] = []
for k, sl in enumerate(find_objects(lb), 1):
    if sl[1].start >= x0 and sl[1].stop <= x1 and sl[0].start >= y0 and sl[0].stop <= y1:
        out['doorPatches'].append(dict(x=[sl[1].start / 2, sl[1].stop / 2], y=[sl[0].start / 2, sl[0].stop / 2], pixels=int((lb[sl] == k).sum())))
        face[sl][lb[sl] == k] = False
print('door patches taken out for (c) and (d):', json.dumps(out['doorPatches']))
for tag, m in (('c', solid), ('d', clean)):
    res, places = measure(m); out[tag] = dict(res=res, places=places); print('(%s) %s' % (tag, json.dumps(res)))
json.dump(out, open(STEM + '_fit.json', 'w'), indent=1)

# ---- how much the picture shortens the icicles: the lowest row of the hanging run, in the map and in the face pass, per icicle
bp = json.load(open(FOLDER + '/blueprint.json'))
ici = [s['poly'] for s in bp['shapes'] if s.get('mat') == 'ice' and 'poly' in s and max(q[1] for q in s['poly']) <= 320]
def hang(col_solid, top):
    i = top
    while i < len(col_solid) and col_solid[i]: i += 1
    return i
rows = []
for p in ici:
    xs = [q[0] for q in p]; cx = (min(xs) + max(xs)) / 2; drawn = max(q[1] for q in p)
    mx = range(int(cx - 1), int(cx + 1) + 1)
    mtip = max(hang(solid[:, x], 285) for x in mx)                                    # map: 1 row a unit
    ftip = max(hang(face[:, x], 570) for x in range(int(2 * (cx - 1)), int(2 * (cx + 1)) + 1)) / PPU
    rows.append(dict(x=round(cx, 1), drawn=drawn, map=mtip, picture=ftip, shorter=round(mtip - ftip, 1), long=drawn >= 309))
out['icicles'] = rows
print('icicles: x, drawn tip y, map tip, picture tip, shorter by (units)')
for r_ in rows: print('  %6.1f %6.1f %5d %7.1f %+5.1f %s' % (r_['x'], r_['drawn'], r_['map'], r_['picture'], r_['shorter'], 'long' if r_['long'] else 'short'))
for tag, sel in (('long', True), ('short', False)):
    v = [r_['shorter'] for r_ in rows if r_['long'] == sel]
    if v: print('%s icicles (%d): shorter by median %.1f, most %.1f, least %.1f units' % (tag, len(v), np.median(v), max(v), min(v)))
json.dump(out, open(STEM + '_fit.json', 'w'), indent=1)

# ---- (e): everything, but the band of the hanging icicles (y 285 to 313, x 140 to 440) left out of the count
dmap = solid[np.ix_(yi, xi)]
for key, frm, to in (('map edge to picture edge', edge(dmap), edge(face)), ('picture edge to map edge', edge(face), edge(dmap))):
    for e in (frm, to): e[:4] = e[-4:] = False; e[:, :4] = e[:, -4:] = False
    d = np.where(frm, distance_transform_edt(~to) / PPU, 0); d[570:627, 280:881] = 0
    j, i = np.unravel_index(np.argmax(d), d.shape)
    print('(e) outside the icicle band, %s: worst %.2f at [%d, %d]' % (key, d[j, i], i / PPU, j / PPU))
    out.setdefault('e', {})[key] = dict(worst=float(d[j, i]), at=[round(i / PPU), round(j / PPU)])
    lb, n = label(d >= 3, structure=np.ones((3, 3)))
    for k, sl in enumerate(find_objects(lb), 1):
        print('    past 3: %.2f, x %d to %d, y %d to %d' % (d[sl][lb[sl] == k].max(), sl[1].start / PPU, (sl[1].stop - 1) / PPU, sl[0].start / PPU, (sl[0].stop - 1) / PPU))
json.dump(out, open(STEM + '_fit.json', 'w'), indent=1)
