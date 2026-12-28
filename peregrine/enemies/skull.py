"""The glass skull: the boss of level one, after the faceted glass skull in the earlier JJHQ shooter.

Anatomy first: a human skull built from its real parts (braincase, frontal bone, brow ridges, eye
sockets, nasal bones and pear-shaped nasal opening, cheekbones and zygomatic arches, mastoids,
upper jaw, a separate lower jaw hinged at the condyles, fourteen teeth in each jaw). Then it is cut
into flat facets like lead crystal and rendered as real glass, with pale veils inside like the flaws
in rock crystal, and one red bar of light across both eye sockets.

Units are the skull's own centimetres (21 tall); one unit is drawn as one metre.
usage:
  python3 skull.py mesh                 -> build/skull_upper.npz, skull_jaw.npz
  python3 skull.py render <jobs.json>   job: {out, res, samples, cam:{pos,target,fov}, jaw, pitch, yaw, clay, facets, sun, exposure, bg, npy}
"""
import sys, os, json, math, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.environ.get('ENEMY_BUILD', os.path.join(HERE, 'build'))
os.makedirs(BUILD, exist_ok=True)
HINGE = (-1.1, -2.2)                      # y, z of the jaw joint axis (it runs along X)
OCC = -5.5                                 # height where the teeth meet


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k): return -smin(-a, -b, k)


def ell(X, Y, Z, c, r):
    px, py, pz = X - c[0], Y - c[1], Z - c[2]
    k0 = np.sqrt((px / r[0]) ** 2 + (py / r[1]) ** 2 + (pz / r[2]) ** 2)
    k1 = np.sqrt((px / r[0] ** 2) ** 2 + (py / r[1] ** 2) ** 2 + (pz / r[2] ** 2) ** 2)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)


def cap(X, Y, Z, a, b, r):
    a = np.array(a, float); b = np.array(b, float); ba = b - a
    px, py, pz = X - a[0], Y - a[1], Z - a[2]
    h = np.clip((px * ba[0] + py * ba[1] + pz * ba[2]) / (ba @ ba), 0, 1)
    return np.sqrt((px - ba[0] * h) ** 2 + (py - ba[1] * h) ** 2 + (pz - ba[2] * h) ** 2) - r


def rbox(X, Y, Z, c, h, r):
    qx, qy, qz = np.abs(X - c[0]) - h[0] + r, np.abs(Y - c[1]) - h[1] + r, np.abs(Z - c[2]) - h[2] + r
    return np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2) + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0) - r


def sd_poly(px, py, poly):
    px, py = np.broadcast_arrays(np.asarray(px, np.float64), np.asarray(py, np.float64))
    d = np.full(px.shape, 1e18); ins = np.zeros(px.shape, bool); n = len(poly)
    for i in range(n):
        a, b = poly[i], poly[(i + 1) % n]
        ex, ey = b[0] - a[0], b[1] - a[1]; wx, wy = px - a[0], py - a[1]
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
        d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        ins ^= (((a[1] <= py) & (b[1] > py)) & (ex * wy - ey * wx > 0)) | (((b[1] <= py) & (a[1] > py)) & (ex * wy - ey * wx < 0))
    return np.where(ins, -np.sqrt(d), np.sqrt(d))


def upper(X, Y, Z):
    ax = np.abs(X)
    d = ell(ax, Y, Z, (0, -1.6, 5.6), (7.3, 9.2, 6.7))                          # braincase
    d = smin(d, ell(ax, Y, Z, (0, -2.2, 1.2), (6.3, 7.4, 3.9)), 1.6)            # base of the skull
    d = smin(d, ell(ax, Y, Z, (0, 4.4, 3.6), (6.1, 4.4, 3.6)), 1.6)             # frontal bone
    d = smin(d, rbox(ax, Y, Z, (0, 5.5, -0.4), (5.0, 3.0, 2.0), 1.5), 1.0)       # mid face, at the level of the eyes
    d = smin(d, rbox(ax, Y, Z, (0, 5.9, -3.2), (3.5, 3.2, 1.45), 1.3), 1.0)      # upper jaw
    d = smax(d, -ell(ax, Y, Z, (8.0, 3.0, 1.0), (2.9, 3.4, 3.4)), 1.0)          # temple: the hollow behind the eye socket
    d = smin(d, cap(ax, Y, Z, (1.0, 8.2, 3.3), (5.3, 6.6, 3.2), 0.85), 0.9)      # brow ridge
    d = smin(d, cap(ax, Y, Z, (5.5, 6.3, 3.0), (5.6, 6.1, -0.2), 0.7), 0.7)      # outer rim of the socket
    d = smin(d, ell(ax, Y, Z, (5.1, 6.2, -0.8), (1.6, 1.8, 1.5)), 0.8)          # cheekbone
    d = smin(d, cap(ax, Y, Z, (5.9, 5.4, -0.75), (6.45, 0.0, -0.6), 0.5), 0.5)   # zygomatic arch
    d = smin(d, ell(ax, Y, Z, (5.8, -0.8, -0.2), (1.4, 1.9, 0.95)), 0.6)        # where the arch meets the temporal bone
    d = smin(d, ell(ax, Y, Z, (5.5, -3.3, -2.6), (1.1, 1.3, 1.7)), 0.7)         # mastoid, behind the ear
    d = smin(d, cap(ax, Y, Z, (0, 8.3, 2.4), (0, 9.05, 0.7), 0.62), 0.6)         # nasal bones
    d = smin(d, cap(ax, Y, Z, (0, 8.5, -3.3), (0, 9.1, -3.4), 0.34), 0.4)         # the small spine under the nasal opening
    zz = Z + 0.10 * (ax - 3.35)                                                 # sockets droop a little at the outer corner
    d = smax(d, -ell(ax, Y, zz, (3.35, 8.6, 1.25), (2.05, 4.7, 1.75)), 0.35)
    na = np.minimum(ell(ax, Y, Z, (0, 9.4, -2.1), (1.30, 2.8, 1.25)), ell(ax, Y, Z, (0, 9.2, -0.8), (0.72, 2.6, 1.5)))
    na = np.minimum(na, ell(ax, Y, Z, (0, 6.4, -1.5), (1.55, 2.6, 1.7)))             # the nasal cavity opens out behind the rim
    d = smax(d, -na, 0.25)                                                      # nasal opening: narrow above, wide below
    d = smax(d, -ell(ax, Y, Z, (0, 4.6, -5.3), (2.3, 3.4, 1.6)), 0.4)           # the roof of the mouth
    d = smax(d, -rbox(ax, Y, Z, (0, 9.4, 1.25), (6.7, 3.3, 1.0), 0.25), 0.12)   # the visor: one channel cut across both sockets
    return d


JAW_POLY = [(2.4, -7.7), (-0.9, -7.75), (-1.6, -6.6), (-1.4, -2.9), (-1.1, -2.0), (-0.5, -2.25), (0.3, -3.2), (1.1, -2.2), (1.7, -1.8), (2.5, -3.6), (3.2, -6.0)]


def jaw(X, Y, Z):
    ax = np.abs(X)
    xs_ = np.linspace(0, 4.9, 30); pts = [(x_, 8.0 - 0.36 * x_ * x_) for x_ in xs_]
    d2 = np.full(X.shape, 1e9)
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]; ex, ey = b[0] - a[0], b[1] - a[1]
        t = np.clip(((ax - a[0]) * ex + (Y - a[1]) * ey) / (ex * ex + ey * ey), 0, 1)
        d2 = np.minimum(d2, np.hypot(ax - a[0] - ex * t, Y - a[1] - ey * t))
    xc = np.minimum(ax, 4.9); zb = -9.2 + 0.055 * xc ** 2; zt = -6.35 + 0.012 * xc ** 2
    q1 = d2 - 0.66; q2 = np.abs(Z - (zb + zt) / 2) - (zt - zb) / 2; rr = 0.45
    d = np.sqrt(np.maximum(q1 + rr, 0) ** 2 + np.maximum(q2 + rr, 0) ** 2) + np.minimum(np.maximum(q1 + rr, q2 + rr), 0) - rr
    d = smin(d, ell(ax, Y, Z, (0, 8.25, -8.35), (1.9, 1.15, 1.05)), 0.6)        # chin
    dp = sd_poly(Y, Z, JAW_POLY); dn = np.abs(ax - (4.72 + 0.04 * (Z + 7))) - 0.40; rr = 0.30
    ram = np.sqrt(np.maximum(dp + rr, 0) ** 2 + np.maximum(dn + rr, 0) ** 2) + np.minimum(np.maximum(dp + rr, dn + rr), 0) - rr
    d = smin(d, ram, 0.5)                                                       # the ramus rises to the joint
    d = smin(d, ell(ax, Y, Z, (5.0, HINGE[0], HINGE[1]), (0.95, 0.6, 0.5)), 0.35)   # condyle
    return d


def build(vox=0.14):
    from skimage import measure
    for name, fn, box in (('upper', upper, (-9, 9, -11.6, 10.6, -6.2, 13.0)), ('jaw', jaw, (-7.2, 7.2, -2.6, 9.8, -9.8, -0.6))):
        xs = np.arange(box[0], box[1], vox); ys = np.arange(box[2], box[3], vox); zs = np.arange(box[4], box[5], vox)
        X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij')
        d = fn(X, Y, Z).astype(np.float32)
        v, f, n, _ = measure.marching_cubes(d, level=0.0, spacing=(vox, vox, vox))
        v += np.array([xs[0], ys[0], zs[0]], np.float32)
        p0, p1, p2 = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
        vol = np.einsum('ij,ij->i', p0, np.cross(p1, p2)).sum() / 6
        if vol < 0: f = f[:, ::-1]                                              # make faces wind outward
        np.savez_compressed(os.path.join(BUILD, f'skull_{name}.npz'), verts=v, faces=f)
        print('skull', name, len(v), 'verts', len(f), 'tris', 'volume', round(abs(float(vol)), 1), 'extent', v.min(0).round(2), v.max(0).round(2))


# ------------------------------------------------------------------ teeth: fourteen cut-crystal crowns in each jaw
UP_W = [(0.90, 0.66, 1.15), (0.70, 0.62, 1.05), (0.80, 0.78, 1.18), (0.72, 0.88, 0.92), (0.70, 0.90, 0.90), (1.04, 1.05, 0.82), (0.98, 1.02, 0.78)]
LO_W = [(0.56, 0.60, 0.98), (0.62, 0.62, 1.00), (0.72, 0.72, 1.10), (0.72, 0.82, 0.90), (0.74, 0.84, 0.88), (1.12, 1.00, 0.80), (1.06, 0.98, 0.76)]


def teeth(upper_row):
    A, kx = (8.72, 0.40) if upper_row else (8.22, 0.41)
    W = UP_W if upper_row else LO_W
    V, F = [], []; s = 0.0
    arc = lambda x_: x_ * math.sqrt(1 + (2 * kx * x_) ** 2) / 2 + math.asinh(2 * kx * x_) / (4 * kx)
    for (w, th, hgt) in W:
        sc = s + w / 2; s += w
        lo, hi = 0.0, 6.0
        for _ in range(40):
            mid = (lo + hi) / 2
            if arc(mid) < sc: lo = mid
            else: hi = mid
        x0 = lo; y0 = A - kx * x0 * x0
        tx, ty = 1.0, -2 * kx * x0; l = math.hypot(tx, ty); tx /= l; ty /= l
        nx, ny = -ty, tx
        for sx in (-1, 1):
            base = len(V)
            # the crown: a tapered block, narrow at the root, with a chisel edge on the front teeth
            for (kz, kw, kt) in ((0.0, 0.78, 0.80), (0.45, 1.0, 1.0), (1.0, 0.92, 0.42 if th < 0.7 else 0.86)):
                z = (OCC + hgt * 1.02 - kz * hgt * 1.02) if upper_row else (OCC - hgt + kz * hgt)
                for (a_, b_) in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    px = x0 + tx * a_ * w * 0.46 * kw + nx * b_ * th * 0.5 * kt
                    py = y0 + ty * a_ * w * 0.46 * kw + ny * b_ * th * 0.5 * kt
                    V.append((sx * px, py, z))
            q = lambda i, j, k_, l_: [(base + i, base + j, base + k_), (base + i, base + k_, base + l_)]
            fs = []
            for r_ in (0, 4):
                for e in range(4):
                    a0, a1 = r_ + e, r_ + (e + 1) % 4
                    fs += q(a0, a1, a1 + 4, a0 + 4)
            fs += q(3, 2, 1, 0) + q(8, 9, 10, 11)
            flip = (sx < 0) != (not upper_row)
            F += [(t[2], t[1], t[0]) if flip else t for t in fs]
    return np.array(V, np.float32), np.array(F, np.int32)


def veils(seed=4, n=7):
    """Pale sheets inside the braincase, like the healed fractures that cloud real rock crystal."""
    rng = np.random.default_rng(seed); V, F = [], []
    for _ in range(n):
        c = np.array([rng.uniform(-3.2, 3.2), rng.uniform(-6.0, 3.0), rng.uniform(3.2, 8.6)])
        nrm = rng.normal(size=3); nrm /= np.linalg.norm(nrm)
        u = np.cross(nrm, [0, 0, 1.0]); u /= np.linalg.norm(u); w = np.cross(nrm, u)
        R = rng.uniform(1.8, 3.4); base = len(V); m = 9
        for i in range(m):
            for j in range(m):
                a, b = (i / (m - 1) - 0.5) * 2, (j / (m - 1) - 0.5) * 2
                k = 1 - 0.3 * (a * a + b * b)
                p = c + (u * a + w * b) * R * k + nrm * 0.5 * math.sin(a * 2.1 + _) * math.cos(b * 1.7)
                V.append(p)
        for i in range(m - 1):
            for j in range(m - 1):
                a = base + i * m + j; F += [(a, a + 1, a + m + 1), (a, a + m + 1, a + m)]
    return np.array(V, np.float32), np.array(F, np.int32)


def box_mesh(c, h):
    V = [(c[0] + sx * h[0], c[1] + sy * h[1], c[2] + sz * h[2]) for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
    F = [(0, 2, 3), (0, 3, 1), (4, 5, 7), (4, 7, 6), (0, 1, 5), (0, 5, 4), (2, 6, 7), (2, 7, 3), (0, 4, 6), (0, 6, 2), (1, 3, 7), (1, 7, 5)]
    return np.array(V, np.float32), np.array(F, np.int32)


# ------------------------------------------------------------------ render
def render(jobfile):
    for p in (os.path.join(HERE, '..', '..', 'toolkit', 'blend'),):
        if os.path.exists(os.path.join(p, 'bl_common.py')): sys.path.insert(0, p)
    import bl_common as B
    import bpy, bmesh
    from mathutils import Euler

    def mesh_obj(sc, name, v, f, smooth=False):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, t)) for t in f]); me.update()
        me.polygons.foreach_set('use_smooth', np.full(len(me.polygons), smooth, dtype=bool))
        o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o

    def facet(o, faces, bevel=0.0):
        """Cut the smooth bone into flat facets: collapse to a few hundred triangles, keep left and right alike.
        A narrow bevel on every edge is what makes the cuts of real crystal catch the light as bright lines."""
        md = o.modifiers.new('cut', 'DECIMATE'); md.decimate_type = 'COLLAPSE'; md.ratio = faces / max(len(o.data.polygons), 1)
        md.use_symmetry = True; md.symmetry_axis = 'X'; md.use_collapse_triangulate = True
        if bevel > 0:
            bv = o.modifiers.new('edge', 'BEVEL'); bv.width = bevel; bv.segments = 1; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(6)
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        o.modifiers.clear(); o.data = me
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        me.polygons.foreach_set('use_smooth', np.zeros(len(me.polygons), dtype=bool)); me.update()
        return len(me.polygons)

    def crystal(rough=0.18, dens=0.05, ior=1.62, edge=0.0, disp=0.0):
        """Cloudy rock crystal with polished faces: light goes in, scatters in the milky interior, and each cut face keeps a sharp glint."""
        m = bpy.data.materials.new('crystal'); m.use_nodes = True
        nt = m.node_tree; L = nt.links; g = nt.nodes['Principled BSDF']
        g.inputs['Base Color'].default_value = (0.93, 0.97, 1.0, 1); g.inputs['Roughness'].default_value = rough; g.inputs['IOR'].default_value = ior
        g.inputs['Transmission Weight'].default_value = 1.0
        g.inputs['Coat Weight'].default_value = 1.0; g.inputs['Coat Roughness'].default_value = 0.012; g.inputs['Coat IOR'].default_value = 1.5
        g.inputs['Transmission Dispersion Scale'].default_value = disp                # lead crystal splits light into colours at the cuts
        if edge > 0:                                                                 # each cut edge is very slightly rounded, and that is what glints
            bv = nt.nodes.new('ShaderNodeBevel'); bv.inputs['Radius'].default_value = edge; bv.samples = 6
            L.new(bv.outputs[0], g.inputs['Normal']); L.new(bv.outputs[0], g.inputs['Coat Normal'])
        tr = nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs['Color'].default_value = (0.90, 0.93, 0.96, 1)
        lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMixShader')
        L.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); L.new(g.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2])   # sunlight gets inside
        out = nt.nodes['Material Output']; L.new(mx.outputs[0], out.inputs['Surface'])
        if dens > 0:
            vs = nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Color'].default_value = (0.84, 0.92, 1.0, 1)
            vs.inputs['Density'].default_value = dens; vs.inputs['Anisotropy'].default_value = 0.25
            L.new(vs.outputs[0], out.inputs['Volume'])
        return m

    def veil_mat():
        m = bpy.data.materials.new('veil'); m.use_nodes = True
        nt = m.node_tree; L = nt.links; nt.nodes.remove(nt.nodes['Principled BSDF'])
        df = nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (0.86, 0.90, 0.95, 1)
        tl = nt.nodes.new('ShaderNodeBsdfTranslucent'); tl.inputs['Color'].default_value = (0.86, 0.90, 0.95, 1)
        ad = nt.nodes.new('ShaderNodeAddShader'); L.new(df.outputs[0], ad.inputs[0]); L.new(tl.outputs[0], ad.inputs[1])
        tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 0.9; no.inputs['Detail'].default_value = 5.0
        L.new(tc.outputs['Object'], no.inputs['Vector'])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.42; mr.inputs['From Max'].default_value = 0.75
        mr.inputs['To Min'].default_value = 0.0; mr.inputs['To Max'].default_value = 0.34
        L.new(no.outputs[0], mr.inputs['Value'])
        mx = nt.nodes.new('ShaderNodeMixShader'); L.new(mr.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(ad.outputs[0], mx.inputs[2])
        L.new(mx.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
        return m

    def plain(name, color, rough, emit=None):
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
        if emit:
            b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
        return m

    up = np.load(os.path.join(BUILD, 'skull_upper.npz')); jw = np.load(os.path.join(BUILD, 'skull_jaw.npz'))
    for job in json.load(open(jobfile)):
        t0 = time.time(); clay = job.get('clay', False)
        sc = B.reset(samples=job.get('samples', 256), res=tuple(job.get('res', (512, 512))), transparent=True)
        if not clay:
            sc.cycles.max_bounces = 24; sc.cycles.transmission_bounces = 18; sc.cycles.glossy_bounces = 12; sc.cycles.transparent_max_bounces = 16
            sc.cycles.caustics_reflective = True; sc.cycles.caustics_refractive = True; sc.cycles.adaptive_threshold = 0.012
            sc.cycles.volume_bounces = 3; sc.cycles.volume_step_rate = 1.0
        sun = job.get('sun', [-145, 30, 4.0])
        B.world_ground_bounce(sc, strength=job.get('bounce', 0.17), sky=(0.55, 0.62, 0.80), sky_strength=0.02)
        if not clay:
            # Glass shows what is round it. Below the horizon it sees the mare as the game shows it: sunlit regolith broken by
            # darker patches and crater shadow, so every cut face picks up a different piece of ground.
            nt = sc.world.node_tree; L = nt.links
            geo = next(n for n in nt.nodes if n.bl_idname == 'ShaderNodeNewGeometry'); e1 = next(n for n in nt.nodes if n.bl_idname == 'ShaderNodeEmission' and n.inputs['Strength'].default_value > 0.05)
            sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Incoming'], sp.inputs[0])
            dz = nt.nodes.new('ShaderNodeMath'); dz.operation = 'MAXIMUM'; dz.inputs[1].default_value = 0.06; L.new(sp.outputs['Z'], dz.inputs[0])
            px = nt.nodes.new('ShaderNodeMath'); px.operation = 'DIVIDE'; L.new(sp.outputs['X'], px.inputs[0]); L.new(dz.outputs[0], px.inputs[1])
            py = nt.nodes.new('ShaderNodeMath'); py.operation = 'DIVIDE'; L.new(sp.outputs['Y'], py.inputs[0]); L.new(dz.outputs[0], py.inputs[1])
            cv = nt.nodes.new('ShaderNodeCombineXYZ'); L.new(px.outputs[0], cv.inputs[0]); L.new(py.outputs[0], cv.inputs[1])
            no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = job.get('gscale', 1.6); no.inputs['Detail'].default_value = 5.0; no.inputs['Roughness'].default_value = 0.62
            L.new(cv.outputs[0], no.inputs['Vector'])
            mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.34; mr.inputs['From Max'].default_value = 0.68
            mr.inputs['To Min'].default_value = 0.10; mr.inputs['To Max'].default_value = 1.0; L.new(no.outputs[0], mr.inputs['Value'])
            ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = job.get('ground', 0.62); L.new(mr.outputs[0], ml.inputs[0])
            e1.inputs['Color'].default_value = (0.52, 0.50, 0.47, 1); L.new(ml.outputs[0], e1.inputs['Strength'])
        B.add_sun(sc, sun[0], sun[1], sun[2])
        root = bpy.data.objects.new('skull', None); sc.collection.objects.link(root)
        hinge = bpy.data.objects.new('hinge', None); sc.collection.objects.link(hinge); hinge.parent = root
        hinge.location = (0, HINGE[0], HINGE[1]); hinge.rotation_euler = Euler((math.radians(-job.get('jaw', 0.0)), 0, 0))
        o_up = mesh_obj(sc, 'upper', up['verts'], up['faces'], smooth=clay); o_up.parent = root
        o_jw = mesh_obj(sc, 'jaw', jw['verts'] - np.array([0, HINGE[0], HINGE[1]], np.float32), jw['faces'], smooth=clay); o_jw.parent = hinge
        tu = teeth(True); tl_ = teeth(False)
        o_tu = mesh_obj(sc, 'teeth_up', *tu); o_tu.parent = root
        o_tl = mesh_obj(sc, 'teeth_lo', tl_[0] - np.array([0, HINGE[0], HINGE[1]], np.float32), tl_[1]); o_tl.parent = hinge
        if clay:
            cm = plain('clay', (0.62, 0.60, 0.56), 0.6)
            for o in (o_up, o_jw, o_tu, o_tl): o.data.materials.append(cm)
        else:
            nf = job.get('facets', (800, 240))
            bv = job.get('bevel', 0.09)
            print('facets', facet(o_up, nf[0], bv), facet(o_jw, nf[1], bv))
            cr = crystal(job.get('rough', 0.18), job.get('dens', 0.05), job.get('ior', 1.62), job.get('edge', 0.0), job.get('disp', 0.0))
            for o in (o_up, o_jw, o_tu, o_tl): o.data.materials.append(cr)
            if job.get('veils', False):
                ov = mesh_obj(sc, 'veils', *veils(), smooth=True); ov.data.materials.append(veil_mat()); ov.parent = root
            # one bar of red light across both sockets
            # one line of laser light across the visor: a thin tube, white-hot at the core, dipping at the bridge of the nose
            pts = [(-5.9, 1.30), (-0.85, 1.30), (0.0, 1.02), (0.85, 1.30), (5.9, 1.30)]; V_, F_ = [], []; nseg = 10; rr = job.get('beam_r', 0.10)
            for (x_, z_) in pts:
                for i in range(nseg):
                    th = 2 * math.pi * i / nseg; V_.append((x_, 7.5 + rr * math.cos(th), z_ + rr * math.sin(th)))
            for j in range(len(pts) - 1):
                for i in range(nseg):
                    a_, b_ = j * nseg + i, j * nseg + (i + 1) % nseg; F_ += [(a_, b_, b_ + nseg), (a_, b_ + nseg, a_ + nseg)]
            ob = mesh_obj(sc, 'beam', V_, F_, smooth=True); ob.parent = root
            ob.data.materials.append(plain('beam', (0.02, 0.0, 0.0), 0.4, emit=((1.0, 0.07, 0.045), job.get('bar', 34.0))))
            V2 = [(x_, 7.28 + 0.36 * math.cos(2 * math.pi * i / nseg), z_ + 0.36 * math.sin(2 * math.pi * i / nseg)) for (x_, z_) in pts for i in range(nseg)]
            oh = mesh_obj(sc, 'beam_halo', V2, F_, smooth=True); oh.parent = root        # the frosted rod the beam runs through: a dim red sheath round the core
            oh.data.materials.append(plain('halo', (0.03, 0.0, 0.0), 0.5, emit=((1.0, 0.02, 0.012), job.get('halo', 1.6))))
            def blob(c_, r_, nu=20, nv=10):
                V_, F_ = [], []
                for j in range(nv + 1):
                    ph = math.pi * j / nv
                    for i in range(nu):
                        th = 2 * math.pi * i / nu
                        V_.append((c_[0] + r_[0] * math.sin(ph) * math.cos(th), c_[1] + r_[1] * math.cos(ph), c_[2] + r_[2] * math.sin(ph) * math.sin(th)))
                for j in range(nv):
                    for i in range(nu):
                        a_, b_ = j * nu + i, j * nu + (i + 1) % nu; F_ += [(a_, b_, b_ + nu), (a_, b_ + nu, a_ + nu)]
                return V_, F_
            if job.get('enamel', True):
                # the recesses are filled with black enamel, as engravers do, so the nose, the sockets and the mouth read as dark hollows
                en = plain('enamel', (0.006, 0.006, 0.007), 1.0); en.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.0
                for c_, r_ in (((0, 2.9, -6.2), (2.3, 1.5, 1.9)),):
                    oe = mesh_obj(sc, 'enamel', *blob(c_, r_), smooth=True); oe.parent = root; oe.data.materials.append(en)
                oe = mesh_obj(sc, 'enamel_visor', *box_mesh((0, 6.35, 1.25), (6.35, 0.22, 0.92))); oe.parent = root; oe.data.materials.append(en)
                V_, F_ = [], []; nu, nv = 20, 14                                     # the nasal opening is pear shaped: wide below, narrowing upward
                for j in range(nv + 1):
                    t = j / nv; z = -3.05 + 3.5 * t; sn = max(math.sin(math.pi * t), 0.0)
                    w = 1.10 * sn ** 0.6 * (1 - 0.55 * t); dp = 1.4 * sn ** 0.5
                    for i in range(nu):
                        th = 2 * math.pi * i / nu; V_.append((w * math.cos(th), 7.3 + dp * math.sin(th), z))
                for j in range(nv):
                    for i in range(nu):
                        a_, b_ = j * nu + i, j * nu + (i + 1) % nu; F_ += [(a_, b_ + nu, b_), (a_, a_ + nu, b_ + nu)]
                oe = mesh_obj(sc, 'enamel_nose', V_, F_, smooth=True); oe.parent = root; oe.data.materials.append(en)
            if job.get('mouth', 0) > 0:                                             # the charge building behind the teeth
                om = mesh_obj(sc, 'mouth', *blob((0, 5.0, -5.9), (1.5, 2.1, 0.6)), smooth=True); om.parent = root
                om.data.materials.append(plain('mouth', (0.02, 0.0, 0.0), 0.4, emit=((1.0, 0.10, 0.02), job['mouth'])))
        root.rotation_mode = 'ZXY'
        root.rotation_euler = Euler((math.radians(job.get('pitch', 0.0)), 0, math.radians(180 + job.get('yaw', 0.0))), 'ZXY')
        cam = job['cam']; B.add_camera(sc, cam['pos'], cam['target'], fov_deg=cam.get('fov'))
        exr = job['out'].rsplit('.', 1)[0] + '.exr'
        a = B.render_linear(sc, exr)
        if job.get('npy', True): np.save(job['out'].rsplit('.', 1)[0] + '.npy', a.astype(np.float16))
        B.save_png(job['out'], a, exposure=job.get('exposure', 1.0), bg=job.get('bg'))
        try: os.remove(exr)
        except Exception: pass
        print('job', job['out'], round(time.time() - t0, 1), 's')


if __name__ == '__main__':
    if sys.argv[1] == 'mesh': build(float(sys.argv[2]) if len(sys.argv) > 2 else 0.14)
    elif sys.argv[1] == 'render': render(sys.argv[2])
