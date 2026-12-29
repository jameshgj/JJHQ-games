"""The rock kit: broken blocks of basalt for the Moon canyon, as real triangles in the ship's mesh format.
  python3 kit.py ../game/assets [sheet.png]        -> kit_a .. kit_f, kit_l, kit_r (.bin + .json)
Each block is flat fracture planes cut into one another, corners knocked off, a rough skin, then cut down to a phone's budget with Blender's
decimator.  One unit is the block's own width: the level scales it to metres.  z = 0 is the ground line; the block goes on a little below it.
Sides lean inward (no overhangs), because the level's collision is a map of heights.
.bin: per vertex 8 int16 [x,y,z (/32767*r), part 3 = rock, normal (/32767), how open to the sky (/32767)], then uint16 indices.
  .json: lods [[first index, count], ...] near, middle and far; all use the same vertex list."""
import sys, os, json, math
import numpy as np
from skimage.measure import marching_cubes
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector

FLOOR = -.34


def noise(p, seed, f):                                                       # smooth value noise in 3D, -1..1
    r = np.random.default_rng(seed); T = r.uniform(-1, 1, (17, 17, 17)); q = p * f + 40.3; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t); s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                s = s + T[(i[..., 0] + a) % 17, (i[..., 1] + b) % 17, (i[..., 2] + c) % 17] * abs(1 - a - t[..., 0]) * abs(1 - b - t[..., 1]) * abs(1 - c - t[..., 2])
    return s


def plane(p, az, lean, d, seed, rough=.013, step=.034):                       # inside is negative.  az: way it faces; lean: degrees it tips back; the face itself breaks in shallow steps
    a, e = math.radians(az), math.radians(lean); n = np.array([math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)])
    s = noise(p, seed, 2.3); fl = step * np.tanh((s - .15) * 14) * .5
    return p @ n - d + fl + rough * noise(p, seed + 1, 6.5) + rough * .5 * noise(p, seed + 2, 13)


def block(p, seed, sides, top, chips=7, chip=.09, bevel=()):
    """sides: [(azimuth, lean, distance)]; top: (azimuth it slopes toward, slope, height); chips: corners knocked off; bevel: more broken faces, laid back 30 to 65 degrees, (azimuth, lean, distance)"""
    r = np.random.default_rng(seed); P = [plane(p, a, l, d, seed * 31 + i * 7) for i, (a, l, d) in enumerate(sides)]
    P.append(plane(p, top[0], 90 - top[1], top[2] * math.cos(math.radians(top[1])), seed * 31 + 97, .010, .030)); P += [plane(p, a_, l_, d_, seed * 31 + 120 + i * 5, .012, .03) for i, (a_, l_, d_) in enumerate(bevel)]; d = np.max(P, 0)
    ns = []
    for (a, l, dd) in sides: a, l = math.radians(a), math.radians(l); ns.append((np.array([math.cos(a) * math.cos(l), math.sin(a) * math.cos(l), math.sin(l)]), dd))
    a, l = math.radians(top[0]), math.radians(90 - top[1]); t = (np.array([math.cos(a) * math.cos(l), math.sin(a) * math.cos(l), math.sin(l)]), top[2] * math.cos(math.radians(top[1])))
    k = len(sides)
    for c in range(chips):                                                   # a chip: a plane across an upper corner, or down one of the upright edges
        i = r.integers(k); q = [ns[i], ns[(i + 1) % k], t]; kind = r.random()
        try: v = np.linalg.solve(np.stack([x[0] for x in q]), np.array([x[1] for x in q]))
        except np.linalg.LinAlgError: continue
        w = np.array([1, 1, .9 if kind < .6 else .12]) * r.uniform(.55, 1.3, 3); n = sum(wi * x[0] for wi, x in zip(w, q)); n /= np.linalg.norm(n); n[2] = max(n[2], .1); n /= np.linalg.norm(n)
        d = np.maximum(d, p @ n - v @ n + chip * r.uniform(.5, 1.5) + .012 * noise(p, seed * 13 + c, 7))
    return d


def rot(p, az): a = math.radians(az); c, s = math.cos(a), math.sin(a); return np.stack([p[..., 0] * c + p[..., 1] * s, -p[..., 0] * s + p[..., 1] * c, p[..., 2]], -1)


def slot(p, side):                                                           # the crack that split the gate block: one broken surface shared by both halves, a little wavy, leaning apart
    q = p[..., 0] + .020 * noise(np.stack([p[..., 0] * 0, p[..., 1], p[..., 2]], -1), 77, 3.1) + .012 * np.tanh(9 * noise(np.stack([p[..., 0] * 0, p[..., 1], p[..., 2]], -1), 78, 1.9))
    return -q * side + .035 * p[..., 2] - 0.0


big = lambda p, s: block(p, 71, [(4, 5, .60), (62, 8, .56), (100, 4, .52), (178, 6, .62), (236, 9, .57), (276, 4, .50)], (200, 7, 1.12), 9, .10)
SHAPES = {
    # a: a thick block, top tilted, one shoulder sheared off
    'a': (lambda p: block(p, 3, [(-8, 4, .47), (71, 3, .40), (128, 8, .48), (188, 3, .45), (262, 5, .41), (318, 9, .52)], (30, 12, .60), 6, .07, [(225, 48, .60), (100, 38, .60)]), 620),
    # b: a flat slab off one lava bed, lying down
    'b': (lambda p: block(p, 9, [(5, 7, .54), (84, 4, .34), (147, 12, .48), (184, 5, .52), (268, 6, .36), (330, 9, .50)], (250, 7, .30), 6, .05, [(20, 52, .56)]), 460),
    # c: a slab that came to rest on its edge: one long sloping back
    'c': (lambda p: block(p, 15, [(-14, 4, .42), (66, 4, .38), (205, 9, .47), (277, 5, .40)], (165, 34, .70), 6, .09, [(20, 57, .74), (262, 50, .66)]), 540),
    # d: two beds still joined, the upper one broken back into a step
    'd': (lambda p: np.minimum(block(p, 21, [(-4, 5, .50), (80, 4, .42), (133, 9, .50), (182, 5, .52), (270, 3, .43)], (90, 5, .32), 6, .06),
                               block(p - np.array([.12, .05, 0]), 22, [(6, 5, .36), (76, 5, .35), (170, 8, .36), (232, 6, .38), (284, 5, .36)], (325, 14, .66), 6, .08, [(200, 44, .56)])), 760),
    # e: a blunt boulder, every edge gone
    'e': (lambda p: block(p, 27, [(12, 8, .48), (68, 10, .46), (118, 6, .43), (175, 11, .47), (232, 7, .45), (300, 9, .46)], (120, 10, .56), 8, .09,
                          [(-20, 42, .60), (45, 50, .62), (95, 36, .57), (150, 47, .60), (205, 40, .58), (262, 52, .62), (322, 38, .60)]), 560),
    # f: a length of broken outcrop: two level beds, the upper one set back, their joints not in line
    'f': (lambda p: np.min([block(p - np.array([x, y, 0]), 40 + i, [(-3 + 5 * i, 3, w), (88, 5, .30), (176 + 4 * i, 3, w), (269 + 3 * i, 4, .27)], (270 + 35 * i, 3 + i, h), 4, .05, [(250 + 20 * i, 50, h * .77 + .20)])
                            for i, (x, y, w, h) in enumerate([(-.20, -.04, .50, .27), (.52, -.09, .20, .35), (-.50, .10, .20, .50), (.20, .07, .48, .58)])], 0), 860),
    # l, r: one giant block split in two; the crack is the slot the ship flies through (it runs along y)
    'l': (lambda p: np.maximum(big(p, 0), slot(p, -1)), 700),
    'r': (lambda p: np.maximum(big(p, 0), slot(p, 1)), 700)}


def tris_of(ob):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); me.calc_loop_triangles()
    a = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', a); t = np.zeros(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t)
    return a.reshape(-1, 3), t.reshape(-1, 3)


def reduce(v, f, n):
    me = bpy.data.meshes.new('b'); me.from_pydata(v.tolist(), [], f.tolist()); me.update(); ob = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = n / len(f); m.use_collapse_triangulate = True; o = tris_of(ob); bpy.data.objects.remove(ob); return o


def corners(v, t, ang):                                                      # normals smooth inside a face, split where faces meet at more than ang degrees
    e = v[t]; fn = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); ar = np.linalg.norm(fn, axis=1); ok = (ar > 1e-9) & ~((e[:, :, 2] < FLOOR + .02).all(1)); t, fn, ar = t[ok], fn[ok], ar[ok]   # the underside is never seen
    u = fn / ar[:, None]; near = {}
    for i, q in enumerate(t):
        for c in q: near.setdefault(int(c), []).append(i)
    cs = math.cos(math.radians(ang)); P, N = [], []
    for i, q in enumerate(t):
        for c in q: s = sum(fn[g] for g in near[int(c)] if u[g] @ u[i] > cs); P.append(v[c]); N.append(s / np.linalg.norm(s))
    return np.array(P), np.array(N)


def sky(P, N, bvh):                                                          # share of the half-sphere over a point that is open: the ground at z = 0 counts as a dim floor, not as a hole
    r = np.random.default_rng(1); m = 96; z = np.sqrt((np.arange(m) + .5) / m); a = np.arange(m) * 2.399963; L = np.stack([np.sqrt(1 - z * z) * np.cos(a), np.sqrt(1 - z * z) * np.sin(a), z], -1); o = []
    for p, n in zip(P, N):
        t = np.cross(n, [0, 0, 1.] if abs(n[2]) < .9 else [1., 0, 0]); t /= np.linalg.norm(t); b = np.cross(n, t); D = L[:, :1] * t + L[:, 1:2] * b + L[:, 2:] * n; q = Vector(p + n * .006); k = 0
        for d in D: h = bvh.ray_cast(q, Vector(d), .9); k += 1 if h[0] is None else min(1, h[3] / .9)
        o.append(k / m)
    return np.array(o)


def main(out, sheet=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); G = 84; lo, hi = np.array([-.86, -.86, FLOOR - .04]), np.array([.86, .86, 1.30]); shots = []
    h = (hi[0] - lo[0]) / G; n = [int(round((b - a) / h)) + 1 for a, b in zip(lo, hi)]
    p = np.stack(np.meshgrid(*[np.linspace(a, a + h * (k - 1), k) for a, k in zip(lo, n)], indexing='ij'), -1)
    for name, (fn, budget) in SHAPES.items():
        d = np.maximum(fn(p), FLOOR - p[..., 2]); v, f, _, _ = marching_cubes(d, 0, spacing=(h, h, h)); v = v + lo
        e = v[f]; vol = np.einsum('ij,ij->i', e[:, 0], np.cross(e[:, 1], e[:, 2])).sum()
        if vol < 0: f = f[:, ::-1]
        hv, ht = reduce(v, f, budget + 40); lv, lt = reduce(v, f, 110); fv, ft = reduce(v, f, 46); bvh = BVHTree.FromPolygons(hv.tolist(), ht.tolist())
        parts = [corners(hv, ht, 26), corners(lv, lt, 26), corners(fv, ft, 26)]; P = np.concatenate([a for a, _ in parts]); N = np.concatenate([b for _, b in parts]); A = sky(P, N, bvh)
        r = float(np.abs(P).max()) * 1.001; M = np.zeros((len(P), 8), np.int16); M[:, :3] = np.round(P / r * 32767); M[:, 3] = 3; M[:, 4:7] = np.round(N * 32000 / 64) * 64; M[:, 7] = np.round(A * 120) * 273
        U, inv = np.unique(M, axis=0, return_inverse=True); I = inv.reshape(-1).astype(np.uint16); k, k2 = len(parts[0][0]), len(parts[1][0])
        base = os.path.join(out, 'kit_' + name); open(base + '.bin', 'wb').write(U.astype('<i2').tobytes() + I.astype('<u2').tobytes())
        up = N[:k, 2]; json.dump({'v': len(U), 'i': len(I), 'r': round(r, 6), 'rock': True, 'lods': [[0, k], [k, k2], [k + k2, len(I) - k - k2]], 'bbox': [P.min(0).round(3).tolist(), P.max(0).round(3).tolist()]}, open(base + '.json', 'w'))
        print(name, 'tris', k // 3, 'middle', k2 // 3, 'far', (len(I) - k - k2) // 3, 'verts', len(U), 'bytes', os.path.getsize(base + '.bin'), 'size', (P.max(0) - P.min(0)).round(2), 'top', P[:, 2].max().round(2), 'facing down', round(float((up < -.05).mean()), 3), flush=True)
        shots.append((P[:k].reshape(-1, 3, 3), N[:k].reshape(-1, 3, 3), A[:k].reshape(-1, 3)))
    if sheet: draw(shots, sheet)


def draw(shots, out):                                                        # a plain look at the kit: sun low on the left, no texture
    from PIL import Image
    S = 420; W = Image.new('RGB', (S * 4, S * 2)); L = np.array([-.60, -.50, .62]); L /= np.linalg.norm(L); c, s = math.cos(.36), math.sin(.36)
    for q, (P, N, A) in enumerate(shots):
        z = np.full((S, S), 1e9); im = np.zeros((S, S)); X = P[..., 0]; Y = P[..., 1] * c - 0; D = P[..., 1] * c - P[..., 2] * s; V = P[..., 2] * c + P[..., 1] * s
        sx = S / 2 + X * S * .55; sy = S * .72 - V * S * .55
        for i in range(len(P)):
            x0, x1 = int(max(0, sx[i].min())), int(min(S - 1, sx[i].max() + 1)); y0, y1 = int(max(0, sy[i].min())), int(min(S - 1, sy[i].max() + 1)); gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
            a = (sx[i, 1] - sx[i, 0]) * (sy[i, 2] - sy[i, 0]) - (sx[i, 2] - sx[i, 0]) * (sy[i, 1] - sy[i, 0])
            if abs(a) < 1e-9: continue
            w1 = ((gx - sx[i, 0]) * (sy[i, 2] - sy[i, 0]) - (sx[i, 2] - sx[i, 0]) * (gy - sy[i, 0])) / a; w2 = ((sx[i, 1] - sx[i, 0]) * (gy - sy[i, 0]) - (gx - sx[i, 0]) * (sy[i, 1] - sy[i, 0])) / a; w0 = 1 - w1 - w2
            de = w0 * D[i, 0] + w1 * D[i, 1] + w2 * D[i, 2]; ok = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (de < z[gy, gx]); nn = w0[..., None] * N[i, 0] + w1[..., None] * N[i, 1] + w2[..., None] * N[i, 2]; ao = w0 * A[i, 0] + w1 * A[i, 1] + w2 * A[i, 2]
            col = np.clip(nn @ L, 0, 1) * .9 + .12 * ao; z[gy[ok], gx[ok]] = de[ok]; im[gy[ok], gx[ok]] = col[ok]
        W.paste(Image.fromarray((np.clip(im, 0, 1) ** .6 * 235).astype(np.uint8)).convert('RGB'), ((q % 4) * S, (q // 4) * S))
    W.save(out)


main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
