"""The real-time ship: the delta airframe cut down to a phone's budget, with nozzles, for engine.js mesh craft.
  python3 build_mesh.py 0.05 /tmp/ship_hi.npz game
  python3 game_mesh.py mesh /tmp/ship_hi.npz ../game/assets/ship      -> ship.bin + ship.json
  python3 game_mesh.py views ../game/assets/ship <dir>                -> layout_top/under/rear.png, plain renders for the picture generator
Format of the .bin (little-endian): n vertices x 8 int16 [x,y,z (/32767*r metres), part, nx,ny,nz (/32767), 0], then m uint16 indices.
part: 0 hull, 1 nozzle metal, 2 glowing engine throat.
"""
import sys, os, json, math
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from geom import *
from parts import revolve, merge
import bpy

VIEWS = {   # object-space box each art picture covers: (centre across, centre up the picture, half-width, half-height), metres
    'top': (0, 0.4, 7.2, 7.2), 'under': (0, 0.4, 7.2, 7.2), 'rear': (0, 0.15, 3.6, 1.2)}


def bmesh_obj(name, v, f):
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f.tolist()); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob


def make(src, out, hull_tris=4300):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    d = np.load(src); V, F = d['verts'], d['faces']
    keep = V[:, 0] >= -1e-6                                             # one half, mirrored after, so both sides match exactly
    fh = F[keep[F].all(1)]; idx = np.unique(fh); mp = -np.ones(len(V), int); mp[idx] = np.arange(len(idx))
    ob = bmesh_obj('h', V[idx], mp[fh])
    m = ob.modifiers.new('w', 'WELD'); m.merge_threshold = 1e-3
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = hull_tris / 2 / len(fh); m.use_collapse_triangulate = True
    m = ob.modifiers.new('m', 'MIRROR'); m.use_clip = True; m.merge_threshold = 0.02
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    tris = [(me, 0)]
    noz, core, guns = [], [], []
    for (ex, ez, ey, er) in GAME_ENGINES:
        L = GAME_NOZ; n = 24
        noz.append(revolve([(ey + 0.21, er * 0.86), (ey - 0.10, er * 0.88), (ey - L, er * 0.80), (ey - L, er * 0.70), (ey - 0.05, er * 0.66)], ex, ez, n))
        core.append(revolve([(ey - 0.10, er * 0.67), (ey - 0.06, er * 0.30)], ex, ez, n, close_end=True))
    for sx in (-1, 1):
        v, f = revolve([(GUN_Y1 - 0.1, 0.10), (GUN_Y1 + 0.80, 0.075), (GUN_Y1 + 0.80, 0.0)], sx * GAME_GUN_X, 0.16, 8); guns.append((v, f[:, ::-1]))   # this profile runs forward, so its faces turn over
    for ms, part in ((noz, 1), (core, 2), (guns, 0)):
        v, f = merge(ms); tris.append((bmesh_obj('p', v, f).data, part))
    P = []; N = []; K = []
    for me, part in tris:
        me.calc_loop_triangles()
        a = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', a); a = a.reshape(-1, 3)
        t = np.zeros(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); t = t.reshape(-1, 3)
        e = a[t]; fn = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-7; t, fn, ar = t[ok], fn[ok], ar[ok]
        if part == 0 and me is tris[0][0]:                              # marching cubes may wind either way: signed volume decides
            if (np.einsum('ij,ij->i', a[t[:, 0]], fn)).sum() < 0: t = t[:, ::-1]; fn = -fn
        u = fn / ar[:, None]
        # smooth normals, split where faces meet at more than 42 degrees
        key = {}
        for fi, tri in enumerate(t):
            for vi in tri: key.setdefault(int(vi), []).append(fi)
        cs = math.cos(math.radians(42))
        for fi, tri in enumerate(t):
            for vi in tri:
                fs = key[int(vi)]; s = sum(fn[g] for g in fs if u[g] @ u[fi] > cs)
                P.append(a[vi]); N.append(s / np.linalg.norm(s)); K.append(part)
    P = np.array(P); N = np.array(N); K = np.array(K); r = float(np.abs(P).max()) * 1.001
    A = np.zeros((len(P), 8), np.int16); A[:, :3] = np.round(P / r * 32767); A[:, 3] = K; A[:, 4:7] = np.round(N * 32000 / 64) * 64
    U, inv = np.unique(A, axis=0, return_inverse=True); I = inv.reshape(-1).astype(np.uint16); assert len(U) < 65536
    open(out + '.bin', 'wb').write(U.astype('<i2').tobytes() + I.astype('<u2').tobytes())
    json.dump({'v': len(U), 'i': len(I), 'r': round(r, 5), 'views': VIEWS, 'engines': [[e[0], e[2] - GAME_NOZ, e[1], e[3]] for e in GAME_ENGINES],
               'bbox': [P.min(0).round(3).tolist(), P.max(0).round(3).tolist()]}, open(out + '.json', 'w'))
    print('tris', len(I) // 3, 'verts', len(U), 'bytes', os.path.getsize(out + '.bin'), 'bbox', P.min(0).round(2), P.max(0).round(2))


def read(base):
    j = json.load(open(base + '.json')); b = open(base + '.bin', 'rb').read(); A = np.frombuffer(b, '<i2', j['v'] * 8).reshape(-1, 8)
    return j, A[:, :3] / 32767 * j['r'], A[:, 4:7] / 32000, A[:, 3], np.frombuffer(b, '<u2', j['i'], j['v'] * 16).reshape(-1, 3)


def raster(base, view, W, ss=3):
    """orthographic z-buffer of the mesh from one art axis -> coverage, normal, part, depth (plain numpy)"""
    j, P, N, K, T = read(base); cx, cy, hw, hh = j['views'][view]; H = int(round(W * hh / hw)); w, h = W * ss, H * ss
    if view == 'top': a, b, z = P[:, 0], P[:, 1], P[:, 2]
    elif view == 'under': a, b, z = P[:, 0], P[:, 1], -P[:, 2]          # x is NOT mirrored: the picture is laid straight onto (x, y)
    else: a, b, z = P[:, 0], P[:, 2], -P[:, 1]
    sx = ((a - cx) / hw * .5 + .5) * w; sy = (.5 - (b - cy) / hh * .5) * h
    zb = np.full((h, w), -1e9); nb = np.zeros((h, w, 3)); kb = np.full((h, w), -1)
    for t in T:
        x, y = sx[t], sy[t]; x0, x1, y0, y1 = int(max(x.min(), 0)), int(min(x.max() + 1, w - 1)), int(max(y.min(), 0)), int(min(y.max() + 1, h - 1))
        ar = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
        if abs(ar) < 1e-9 or x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        l1 = ((X - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (Y - y[0])) / ar; l2 = ((x[1] - x[0]) * (Y - y[0]) - (X - x[0]) * (y[1] - y[0])) / ar; l0 = 1 - l1 - l2
        zz = l0 * z[t[0]] + l1 * z[t[1]] + l2 * z[t[2]]; m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0) & (zz > zb[y0:y1 + 1, x0:x1 + 1])
        zb[y0:y1 + 1, x0:x1 + 1][m] = zz[m]; nb[y0:y1 + 1, x0:x1 + 1][m] = (l0[..., None] * N[t[0]] + l1[..., None] * N[t[1]] + l2[..., None] * N[t[2]])[m]; kb[y0:y1 + 1, x0:x1 + 1][m] = K[t[0]]
    return zb, nb, kb, ss


def views(base, out):
    from PIL import Image
    from scipy.ndimage import gaussian_filter
    for v in ('top', 'under', 'rear'):
        zb, nb, kb, ss = raster(base, v, 768)
        face = {'top': (0, 0, 1), 'under': (0, 0, -1), 'rear': (0, -1, 0)}[v]; up = (0, 0, 1) if v == 'rear' else (0, 1, 0)
        L = np.array(face) * .75 + np.array(up) * .55 + np.array([-.35, 0, 0]); L = L / np.linalg.norm(L)
        nn = nb / np.maximum(np.linalg.norm(nb, axis=2, keepdims=True), 1e-6); s = np.clip(nn @ L, 0, 1) * .75 + .12
        on = kb >= 0; z = np.where(on, zb, zb[on].min()); ao = np.clip(1 - 2.2 * np.clip(gaussian_filter(z, 10 * ss / 3) - z, 0, .4), .3, 1)
        g = np.where(on, s * ao, 0); g = np.where(kb == 2, 1.0, np.where(kb == 1, g * .5, g))
        im = Image.fromarray((np.clip(g, 0, 1) ** (1 / 1.6) * 255).astype(np.uint8)).resize((zb.shape[1] // ss, zb.shape[0] // ss), Image.BOX).convert('RGB'); im.save(f'{out}/layout_{v}.png'); print(v, im.size)


if __name__ == '__main__':
    make(*sys.argv[2:4]) if sys.argv[1] == 'mesh' else views(*sys.argv[2:4])
