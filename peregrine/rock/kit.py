"""The rock kit: broken blocks of basalt for the Moon canyon, as real triangles in the ship's mesh format.
  python3 kit.py ../game/assets [sheet.png]        -> kit_a .. kit_f, kit_l, kit_r (blocks you can hit), kit_g .. kit_j (great beds and fallen giants for the walls), .bin + .json
Every face is a true plane.  A block is what is left between fracture planes; corners are knocked off, long edges are worn to narrow uneven bevels, big faces are broken into two or three
planes that meet at a shallow ridge, and a slab or two is missing from the top edge.  No noise and no decimator: a face has one normal, so the Sun gives it one brightness.
One unit is the block's own width: the level scales it to metres.  z = 0 is the ground line; the block goes on a little below it.
Sides lean inward and missing slabs are open to the sky (no overhangs), because the level's collision is a map of heights.
.bin: per vertex 8 int16 [x,y,z (/32767*r), part 3 = rock, normal (/32767), how open to the sky (/32767)], then uint16 indices.
  .json: lods [[first index, count], ...] near, middle and far; all use the same vertex list."""
import sys, os, json, math
import numpy as np
from scipy.spatial import HalfspaceIntersection, ConvexHull
from scipy.optimize import linprog
import bpy, bmesh
from mathutils.bvhtree import BVHTree
from mathutils import Vector

FLOOR = -.34; IN = .012
FEET = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'feet.json')))      # where each block's foot was in the kit of 29 December, 15:00.  The level sets a block down by these points, so a new shape of the same block stands exactly where the old one stood


def nrm(az, lean): a, e = math.radians(az), math.radians(lean); return np.array([math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)])
def unit(v): return np.asarray(v, float) / np.linalg.norm(v)


def hull(P):                                                                 # corner points, faces (point numbers in order round each face) and edges [(face, face, point, point)] of what lies inside every plane (n, d): n.p <= d
    A = np.array([np.append(n, -d) for n, d in P]); k = np.linalg.norm(A[:, :3], axis=1); r = linprog([0, 0, 0, -1], np.c_[A[:, :3], k], -A[:, 3], bounds=[(None, None)] * 3 + [(0, None)])
    assert r.status == 0 and r.x[3] > 1e-4, 'nothing left of the block'
    V = np.unique(HalfspaceIntersection(A, r.x[:3]).intersections.round(7), axis=0); F = []
    for i in range(len(A)):
        on = np.where(np.abs(V @ A[i, :3] + A[i, 3]) < 2e-6)[0]
        if len(on) < 3: continue
        n = A[i, :3]; t = unit(np.cross(n, [0, 0, 1.] if abs(n[2]) < .9 else [1., 0, 0])); b = np.cross(n, t); q = V[on] - V[on].mean(0); F.append((i, on[np.argsort(np.arctan2(q @ b, q @ t))]))
    E = {}
    for i, f in F:
        for a, b in zip(f, np.roll(f, -1)): E.setdefault((min(a, b), max(a, b)), []).append(i)
    return V, F, [(q[0], q[1], a, b) for (a, b), q in E.items() if len(q) == 2]


def block(seed, sides, top, chips=7, chip=.09, bevel=(), more=(), at=(0, 0), wear=.016, split=.75, slabs=1, base=None):
    """sides: [(azimuth, lean, distance)]; top: (azimuth it slopes toward, slope, height); chips: corners knocked off; bevel: more broken faces, laid back 30 to 65 degrees; more: planes as they are, never
    broken further.  wear: width of the worn edges; split: how often a big face is broken into two; slabs: pieces missing from the top edge.  Gives three levels of detail, each (planes, slabs to cut away)."""
    r = np.random.default_rng(seed); S = [(nrm(a, l), d) for a, l, d in sides]; t = (nrm(top[0], 90 - top[1]), top[2] * math.cos(math.radians(top[1]))); k = len(S); C = []
    for c in range(chips):                                                   # a chip: a plane across an upper corner, or down one of the upright edges
        i = r.integers(k); q = [S[i], S[(i + 1) % k], t]; kind = r.random()
        try: v = np.linalg.solve(np.stack([x[0] for x in q]), np.array([x[1] for x in q]))
        except np.linalg.LinAlgError: continue
        w = np.array([1, 1, .9 if kind < .6 else .12]) * r.uniform(.55, 1.3, 3); n = unit(sum(wi * x[0] for wi, x in zip(w, q))); n[2] = max(n[2], .1); n = unit(n); C.append((n, v @ n - chip * r.uniform(.5, 1.5)))
    S, t, C = [(n, d - IN) for n, d in S], (t[0], t[1] - IN), [(n, d - IN) for n, d in C]                                                  # every plane a hand's breadth inside the old rough face, so the new block stays inside the shape that is hit
    core = S + [t] + [(nrm(a, l), d - IN) for a, l, d in bevel] + list(more) + [(np.array([0, 0, -1.]), -FLOOR if base is None else -base)]; R = np.random.default_rng(seed + 500); fixed = len(core) - 1 - len(more)
    V, F, _ = hull(core + C); big = []
    for i, f in F:                                                           # a big face is really two or three: a second plane, turned a few degrees, hinged on a line across it, so only a wedge comes off
        if fixed <= i < len(core) or R.random() > split: continue
        n = (core + C)[i][0]; q = V[f]; m = q.mean(0); ext = np.linalg.norm(q - m, axis=1).max()
        if ext < .24: continue
        for g in range(2 if ext > .5 and R.random() < .6 else 1):
            a = R.uniform(0, 6.283); u = unit(np.cross(n, [0, 0, 1.] if abs(n[2]) < .9 else [1., 0, 0])); w = math.cos(a) * u + math.sin(a) * np.cross(n, u); n2 = unit(n + w * math.tan(math.radians(R.uniform(7, 15))))
            if n2[2] < .035: n2 = unit([n2[0], n2[1], .035 + .06 * R.random()])
            reach = ((q - m) @ n2).max(); big.append((n2, m @ n2 + reach * R.uniform(.25, .6)))
    P = core + C + big; V, F, E = hull(P); worn = []
    for i, j, a, b in E:                                                     # worn edges: narrow, uneven, never quite in line with the edge
        if fixed <= i < len(core) or fixed <= j < len(core): continue
        ni, nj = P[i][0], P[j][0]; L = np.linalg.norm(V[a] - V[b])
        if L < .10 or ni @ nj > math.cos(math.radians(24)): continue
        x = R.uniform(.3, .7); n = unit(x * ni + (1 - x) * nj + R.normal(0, .05, 3)); n = unit([n[0], n[1], max(n[2], .035)]); worn.append((n, max(V[a] @ n, V[b] @ n) - wear * R.uniform(.35, 1.5)))
    N = []
    for c in range(slabs):                                                   # a slab gone from the top edge: open above, a flat floor, a flat back
        i = R.integers(k); n, d = S[i]; h = n * d; n2 = unit(nrm(math.degrees(math.atan2(n[1], n[0])) + R.uniform(-9, 9), R.uniform(2, 8))); th = R.uniform(.28, .62) * top[2]; u = np.array([-n[1], n[0], 0]); u = unit(u); c0 = R.uniform(-.25, .25); half = R.uniform(.15, .32)
        foot = np.array([n[0], n[1], 0]) * d / max(n[0] ** 2 + n[1] ** 2, .1) ** .5; o = R.uniform(.07, .14)
        N.append([(-n2, -(foot @ n2 - o)), (unit([*(n[:2] * -.10 + R.normal(0, .05, 2)), -1.]), None, th, foot), (unit(u + R.normal(0, .12, 3) * [1, 1, 0]), (foot + u * (c0 + half)) @ u), (unit(-u + R.normal(0, .12, 3) * [1, 1, 0]), -(foot + u * (c0 - half)) @ u), (np.array([0, 0, 1.]), 3.), (unit([n[0], n[1], 0]), 3.)])
        q = N[-1][1]; N[-1][1] = (q[0], (foot + np.array([0, 0, th])) @ q[0])
    mv = lambda Q: [(n, d + n[0] * at[0] + n[1] * at[1]) for n, d in Q]
    return [(mv(P + worn), [mv(x) for x in N]), (mv(P), [mv(x) for x in N]), (mv(core + C[:3]), [])]


SL = lambda side: [(unit([-side, 0, .035]), 0.)]                             # the crack that split the gate block: one plane for each half, leaning apart
GB = dict(sides=[(4, 5, .60), (62, 8, .56), (100, 4, .52), (178, 6, .62), (236, 9, .57), (276, 4, .50)], top=(200, 7, 1.12), chips=9, chip=.10, slabs=0)
SHAPES = {                                                                   # each a list of blocks that stand in one another
    # a: a thick block, top tilted, one shoulder sheared off
    'a': [block(3, [(-8, 4, .47), (71, 3, .40), (128, 8, .48), (188, 3, .45), (262, 5, .41), (318, 9, .52)], (30, 12, .60), 6, .07, [(225, 48, .60), (100, 38, .60)])],
    # b: a flat slab off one lava bed, lying down
    'b': [block(9, [(5, 7, .54), (84, 4, .34), (147, 12, .48), (184, 5, .52), (268, 6, .36), (330, 9, .50)], (250, 7, .30), 6, .05, [(20, 52, .56)])],
    # c: a slab that came to rest on its edge: one long sloping back
    'c': [block(15, [(-14, 4, .42), (66, 4, .38), (205, 9, .47), (277, 5, .40)], (165, 34, .70), 6, .09, [(20, 57, .74), (262, 50, .66)], more=[(nrm(182, 3), .855), (nrm(96, 3), .80)], slabs=0)],
    # d: two beds still joined, the upper one broken back into a step
    'd': [block(21, [(-4, 5, .50), (80, 4, .42), (133, 9, .50), (182, 5, .52), (270, 3, .43)], (90, 5, .32), 6, .06, slabs=0),
          block(22, [(6, 5, .36), (76, 5, .35), (170, 8, .36), (232, 6, .38), (284, 5, .36)], (325, 14, .66), 6, .08, [(200, 44, .56)], at=(.12, .05))],
    # e: a blunt boulder, every corner gone
    'e': [block(27, [(12, 8, .48), (68, 10, .46), (118, 6, .43), (175, 11, .47), (232, 7, .45), (300, 9, .46)], (120, 10, .56), 8, .09,
                [(-20, 42, .60), (45, 50, .62), (95, 36, .57), (150, 47, .60), (205, 40, .58), (262, 52, .62), (322, 38, .60)], split=.3, slabs=0)],
    # f: a length of broken outcrop: two level beds, the upper one set back, their joints not in line
    'f': [block(40 + i, [(-3 + 5 * i, 3, w), (88, 5, .30), (176 + 4 * i, 3, w), (269 + 3 * i, 4, .27)], (270 + 35 * i, 3 + i, h), 4, .05, [(250 + 20 * i, 50, h * .77 + .20)], at=(x, y), slabs=0)
          for i, (x, y, w, h) in enumerate([(-.20, -.04, .50, .27), (.52, -.09, .20, .35), (-.50, .10, .20, .50), (.20, .07, .48, .58)])],
    # l, r: one giant block split in two; the crack is the slot the ship flies through (it runs along y)
    'l': [block(71, more=SL(-1), **GB)], 'r': [block(71, more=SL(1), **GB)],
    # ---- for the walls only, never hit ----  +y looks out over the canyon
    # g: a massive bed broken off at the rim: great blocks of one flow, one long and thick, one broken down lower, on a shelf that stands proud
    'g': [block(80 + i, [(a - 3, 5, w), (90 + b, 5, dp), (180 + a, 5, w), (270, 4, .34)], (90 + 50 * i, 4 + 2 * i, h), 5, .07, [(80 + 30 * i, 44, h * .74 + .22)], at=(x, y), wear=.012, slabs=1 if i < 2 else 0)
          for i, (x, y, w, h, a, b, dp) in enumerate([(-.22, .00, .47, .50, 5, 6, .27), (.50, -.05, .27, .36, -6, -9, .30), (.08, .10, .40, .17, 3, -5, .30)])],
    # h: the same rock where a piece has dropped out: a low broken shelf between two tall blocks, one leaning
    'h': [block(90 + i, [(a - 2, 3 + 3 * i, w), (90 + b, 4 + 3 * i, .27), (181 + a, 4, w), (270, 4, .30)], (70 + 60 * i, 6 + 4 * i, h), 4, .07, [(110 - 30 * i, 46, h * .72 + .22)], at=(x, y), wear=.012)
          for i, (x, y, w, h, a, b) in enumerate([(-.38, .04, .27, .56, -5, -9), (.10, .12, .26, .24, 6, 5), (.45, -.02, .24, .47, 9, 12)])],
    # i: a fallen giant, thick and square-cut, tipped forward
    'i': [block(61, [(3, 14, .52), (74, 7, .44), (166, 5, .50), (196, 16, .52), (262, 9, .43), (322, 6, .56)], (52, 19, .62), 5, .10, [(120, 36, .56), (300, 58, .68)], slabs=2)],
    # j: a slab of a bed standing on its edge against a second one
    'j': [block(66, [(-6, 5, .50), (82, 12, .24), (173, 7, .46), (268, 5, .30)], (150, 16, .78), 4, .09, [(40, 48, .66)], at=(0, -.10), slabs=1),
          block(67, [(10, 9, .34), (95, 15, .30), (190, 6, .38), (275, 8, .30)], (60, 26, .40), 4, .08, [(130, 45, .44)], at=(-.10, .24), slabs=0)]}


def solid(P):
    V, F, _ = hull(P); me = bpy.data.meshes.new('b'); me.from_pydata(V.tolist(), [], [f.tolist() for _, f in F]); me.update(); ob = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(ob); return ob


def shape(parts):                                                            # cut the missing slabs away, join the blocks of a shape, and give points and triangles
    obs = []; cut = []
    for P, N in parts:
        o = solid(P); obs.append(o)
        for q in N: c = solid(q); m = o.modifiers.new('n', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = c; cut.append(c)
    a = obs[0]
    for o in obs[1:]: m = a.modifiers.new('u', 'BOOLEAN'); m.operation = 'UNION'; m.solver = 'EXACT'; m.object = o
    me = bpy.data.meshes.new_from_object(a.evaluated_get(bpy.context.evaluated_depsgraph_get())); B = bmesh.new(); B.from_mesh(me); bmesh.ops.remove_doubles(B, verts=B.verts, dist=.0015)
    bmesh.ops.dissolve_limit(B, angle_limit=.012, verts=B.verts, edges=B.edges); bmesh.ops.triangulate(B, faces=B.faces, quad_method='BEAUTY', ngon_method='BEAUTY'); B.verts.index_update()
    v = np.array([x.co[:] for x in B.verts]); t = np.array([[x.index for x in f.verts] for f in B.faces]); B.free()
    for o in obs + cut: bpy.data.objects.remove(o)
    return v, t


def corners(v, t):                                                           # one normal to a face: the mean of the triangles that lie in the same plane
    e = v[t]; fn = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); ar = np.linalg.norm(fn, axis=1); ok = (ar > 2e-7) & ~((e[:, :, 2] < FLOOR + .02).all(1)); e, u = e[ok], fn[ok] / ar[ok][:, None]   # the underside is never seen
    return e.reshape(-1, 3), np.repeat(u, 3, 0)


def sky(P, N, bvh):                                                          # share of the half-sphere over a point that is open: the ground at z = 0 counts as a dim floor, not as a hole.  Read a little way in from the corner, because a corner may lie inside a neighbour
    r = np.random.default_rng(1); m = 96; z = np.sqrt((np.arange(m) + .5) / m); a = np.arange(m) * 2.399963; L = np.stack([np.sqrt(1 - z * z) * np.cos(a), np.sqrt(1 - z * z) * np.sin(a), z], -1); o = []; c = P.reshape(-1, 3, 3).mean(1).repeat(3, 0)
    for p, n in zip(P + (c - P) * .22, N):
        t = np.cross(n, [0, 0, 1.] if abs(n[2]) < .9 else [1., 0, 0]); t /= np.linalg.norm(t); b = np.cross(n, t); D = L[:, :1] * t + L[:, 1:2] * b + L[:, 2:] * n; q = Vector(p + n * .006); k = 0
        for d in D: h = bvh.ray_cast(q, Vector(d), .9); k += 1 if h[0] is None else min(1, h[3] / .9)
        o.append(k / m)
    return np.array(o)


def main(out, sheet=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); shots = []
    for name, parts in SHAPES.items():
        M3 = [shape([p[q] for p in parts]) for q in range(3)]; bvh = BVHTree.FromPolygons(M3[0][0].tolist(), M3[0][1].tolist())
        cs = [corners(*m) for m in M3]; P = np.concatenate([a for a, _ in cs]); N = np.concatenate([b for _, b in cs]); A = sky(P, N, bvh)
        r = float(np.abs(P).max()) * 1.001; M = np.zeros((len(P), 8), np.int16); M[:, :3] = np.round(P / r * 32767); M[:, 3] = 3; M[:, 4:7] = np.round(N * 32000 / 16) * 16; M[:, 7] = np.round(A * 120) * 273
        U, inv = np.unique(M, axis=0, return_inverse=True); I = inv.reshape(-1).astype(np.uint16); k, k2 = len(cs[0][0]), len(cs[1][0])
        base = os.path.join(out, 'kit_' + name); open(base + '.bin', 'wb').write(U.astype('<i2').tobytes() + I.astype('<u2').tobytes())
        up = N[:k, 2]; json.dump({'v': len(U), 'i': len(I), 'r': round(r, 6), 'rock': True, **({'foot': FEET[name]} if name in FEET else {}), 'lods': [[0, k], [k, k2], [k + k2, len(I) - k - k2]], 'bbox': [P.min(0).round(3).tolist(), P.max(0).round(3).tolist()]}, open(base + '.json', 'w'))
        print(name, 'tris', k // 3, 'middle', k2 // 3, 'far', (len(I) - k - k2) // 3, 'verts', len(U), 'bytes', os.path.getsize(base + '.bin'), 'size', (P.max(0) - P.min(0)).round(2), 'top', P[:, 2].max().round(2), 'facing down', round(float((up < -.05).mean()), 3), flush=True)
        shots.append((P[:k].reshape(-1, 3, 3), N[:k].reshape(-1, 3, 3), A[:k].reshape(-1, 3)))
    if sheet: draw(shots, sheet)


def draw(shots, out):                                                        # a plain look at the kit: sun low on the left, no texture
    from PIL import Image
    S = 420; W = Image.new('RGB', (S * 4, S * 3)); L = np.array([-.60, -.50, .62]); L /= np.linalg.norm(L); c, s = math.cos(.36), math.sin(.36)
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
