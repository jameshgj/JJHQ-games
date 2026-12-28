"""'Tinker' drone: a foil-wrapped robotic lander-gunship built the way real probes are
(gold thermal blanket over an octagonal bus, truss legs with footpads, dish antenna,
sensor turret). Original design. Path-traced, baked to approach-angle sprites.
usage: python3 drone.py <jobs.json>
"""
import sys, json, math, os, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', '..', 'toolkit', 'blend'))
from bl_common import *
import bpy
from mathutils import Euler

rng = np.random.default_rng(5)
S = 1.6                                   # overall scale (bus ~2.7 m across)


def frame(axis):
    a = np.array(axis, float); a /= np.linalg.norm(a)
    t = np.array([0, 0, 1.0]) if abs(a[2]) < 0.9 else np.array([1.0, 0, 0])
    u = np.cross(a, t); u /= np.linalg.norm(u)
    v = np.cross(a, u)
    return a, u, v


def lathe(profile, origin, axis, nseg=24, cap0=False, cap1=False):
    """profile: [(s, r)] along axis from origin."""
    a, u, v = frame(axis)
    o = np.array(origin, float)
    V, F = [], []
    ang = np.arange(nseg) * 2 * math.pi / nseg
    for (s, r) in profile:
        for k in range(nseg):
            V.append(o + a * s + r * (math.cos(ang[k]) * u + math.sin(ang[k]) * v))
    n = len(profile)
    for i in range(n - 1):
        for k in range(nseg):
            p, q = i * nseg + k, i * nseg + (k + 1) % nseg
            r_, s_ = (i + 1) * nseg + (k + 1) % nseg, (i + 1) * nseg + k
            F += [(p, q, r_), (p, r_, s_)]
    if cap0:
        c = len(V); V.append(o + a * profile[0][0])
        F += [(c, (k + 1) % nseg, k) for k in range(nseg)]
    if cap1:
        c = len(V); V.append(o + a * profile[-1][0]); b = (n - 1) * nseg
        F += [(c, b + k, b + (k + 1) % nseg) for k in range(nseg)]
    return np.array(V, np.float32), np.array(F, np.int32)


def tube(p0, p1, r, nseg=10):
    p0, p1 = np.array(p0, float), np.array(p1, float)
    L = np.linalg.norm(p1 - p0)
    return lathe([(0, r), (L, r)], p0, p1 - p0, nseg, True, True)


def box(c, h, rot_z=0.0):
    c = np.array(c, np.float32); h = np.array(h, np.float32)
    s = np.array([[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], np.float32) * h
    if rot_z:
        cz, sz = math.cos(rot_z), math.sin(rot_z)
        s = np.stack([s[:, 0] * cz - s[:, 1] * sz, s[:, 0] * sz + s[:, 1] * cz, s[:, 2]], 1)
    F = np.array([[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]], np.int32)
    return c + s, F


def merge(ms):
    V, F, o = [], [], 0
    for (v, f) in ms:
        V.append(np.asarray(v, np.float32)); F.append(np.asarray(f, np.int32) + o); o += len(v)
    return np.vstack(V), np.vstack(F)


def wrinkled_prism(R, z0, z1, sides=8, nu=14, nv=10, amp=0.022, top=True):
    """Octagonal bus with loosely wrapped blanket: each face is a grid pushed about by smooth noise."""
    ms = []
    for k in range(sides):
        a0, a1 = (k - 0.5) * 2 * math.pi / sides, (k + 0.5) * 2 * math.pi / sides
        p0 = np.array([R * math.cos(a0), R * math.sin(a0)]); p1 = np.array([R * math.cos(a1), R * math.sin(a1)])
        nrm = np.array([math.cos((a0 + a1) / 2), math.sin((a0 + a1) / 2), 0])
        g = rng.random((5, 6))
        import cv2
        d = cv2.resize(g.astype(np.float32), (nu + 1, nv + 1), interpolation=cv2.INTER_CUBIC) - 0.5
        d += 0.5 * (cv2.resize(rng.random((9, 12)).astype(np.float32), (nu + 1, nv + 1), interpolation=cv2.INTER_CUBIC) - 0.5)
        V, F = [], []
        for j in range(nv + 1):
            for i in range(nu + 1):
                t, s = i / nu, j / nv
                xy = p0 * (1 - t) + p1 * t
                edge = min(t, 1 - t, s, 1 - s) * 6
                bulge = amp * (d[j, i] * 2.0 + 0.6) * min(edge, 1.0)
                V.append(np.array([xy[0], xy[1], z0 + (z1 - z0) * s]) + nrm * bulge)
        for j in range(nv):
            for i in range(nu):
                a = j * (nu + 1) + i
                F += [(a, a + 1, a + nu + 2), (a, a + nu + 2, a + nu + 1)]
        ms.append((np.array(V), np.array(F)))
    return merge(ms)


def octagon(R, z, flip=False, sides=8):
    V = [(R * math.cos((k - 0.5) * 2 * math.pi / sides), R * math.sin((k - 0.5) * 2 * math.pi / sides), z) for k in range(sides)] + [(0, 0, z)]
    F = [((sides, k, (k + 1) % sides) if not flip else (sides, (k + 1) % sides, k)) for k in range(sides)]
    return np.array(V, np.float32), np.array(F, np.int32)


def build():
    """Local frame: +Y is the drone's front (sensor + gun), Z up. Unscaled units."""
    P = {k: [] for k in ('gold', 'black', 'alu', 'white', 'dark', 'lens', 'red', 'hot')}
    R, z0, z1 = 0.85, -0.45, 0.45
    P['gold'].append(wrinkled_prism(R, z0, z1))
    P['black'].append(octagon(R * 1.0, z1 + 0.005))
    P['black'].append(octagon(R * 1.0, z0 - 0.005, flip=True))
    # black blanket patches over two side faces (equipment bays)
    for k in (1, 6):
        a = k * 2 * math.pi / 8
        c = np.array([math.cos(a), math.sin(a), 0]) * (R * math.cos(math.pi / 8) + 0.035)
        P['black'].append(box((c[0], c[1], 0.02), (0.012, 0.24, 0.30), rot_z=a))
    # radiator with louvres on the right side
    a = 0.0
    P['white'].append(box((R * math.cos(math.pi / 8) + 0.04, 0, 0.05), (0.015, 0.26, 0.30)))
    for i in range(7):
        P['alu'].append(box((R * math.cos(math.pi / 8) + 0.06, 0, -0.2 + i * 0.085), (0.012, 0.25, 0.006)))
    # dish antenna on a mast, tipped back
    tilt = math.radians(28)
    ax = np.array([0, -math.sin(tilt), math.cos(tilt)])
    base = np.array([0.0, -0.18, z1])
    P['alu'].append(tube(base, base + np.array([0, 0, 0.30]), 0.035))
    hub = base + np.array([0, 0, 0.30])
    prof = [(0.02 + 0.42 * (r / 0.62) ** 2 * 0.62 * 0.62 / 0.62, r) for r in np.linspace(0.02, 0.62, 14)]
    prof = [(0.26 * (r / 0.62) ** 2, r) for r in np.linspace(0.03, 0.62, 14)]
    v, f = lathe(prof, hub, ax, 36)
    P['white'].append((v, f))
    P['white'].append((v + ax * 0.004, f[:, ::-1]))
    feed = hub + ax * 0.52
    for k in range(3):
        an = k * 2 * math.pi / 3 + 0.5
        a_, u_, v_ = frame(ax)
        rim = hub + ax * 0.26 + 0.60 * (math.cos(an) * u_ + math.sin(an) * v_)
        P['alu'].append(tube(rim, feed, 0.010, 6))
    P['dark'].append(lathe([(0, 0.05), (0.09, 0.03)], feed - ax * 0.09, ax, 10, True, True))
    # sensor turret (front): housing, glass lens, red ranging ring
    tc = np.array([0.0, R * math.cos(math.pi / 8) + 0.20, 0.08])
    P['dark'].append(lathe([(0, 0.0), (0.03, 0.14), (0.12, 0.21), (0.26, 0.21), (0.31, 0.17)], tc - np.array([0, 0.30, 0]) + np.array([0, 0.02, 0]), (0, 1, 0), 22))
    P['lens'].append(lathe([(0, 0.165), (0.012, 0.10), (0.02, 0.0)], tc + np.array([0, 0.03, 0]), (0, 1, 0), 22))
    ring = [(0.006 * math.cos(t), 0.185 + 0.011 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 9)]
    P['red'].append(lathe(ring, tc + np.array([0, 0.035, 0]), (0, 1, 0), 28))
    # second small camera
    P['dark'].append(lathe([(0, 0.06), (0.12, 0.06)], (0.36, R * math.cos(math.pi / 8), 0.22), (0, 1, 0), 12, True, True))
    P['lens'].append(lathe([(0, 0.05), (0.006, 0.0)], (0.36, R * math.cos(math.pi / 8) + 0.121, 0.22), (0, 1, 0), 12))
    # gun slung under the front
    gy = R * math.cos(math.pi / 8)
    P['dark'].append(box((0, gy - 0.15, z0 - 0.14), (0.12, 0.30, 0.10)))
    P['dark'].append(lathe([(0, 0.045), (0.95, 0.045), (0.95, 0.065), (1.10, 0.065), (1.10, 0.03)], (0, gy + 0.10, z0 - 0.15), (0, 1, 0), 16))
    # four landing legs on the diagonals: foil-wrapped primary strut, bare braces, footpad
    for k in range(4):
        an = math.pi / 4 + k * math.pi / 2
        d2 = np.array([math.cos(an), math.sin(an), 0])
        side = np.array([-math.sin(an), math.cos(an), 0])
        top = d2 * (R * 0.98) + np.array([0, 0, 0.30])
        foot = d2 * 2.05 + np.array([0, 0, -1.25])
        P['gold'].append(tube(top, foot, 0.055, 10))
        knee = top + (foot - top) * 0.62
        for sgn in (-1, 1):
            low = d2 * (R * 0.95) + side * sgn * 0.30 + np.array([0, 0, -0.38])
            P['alu'].append(tube(low, knee, 0.022, 8))
        P['alu'].append(tube(d2 * (R * 0.95) + side * 0.30 + np.array([0, 0, -0.38]), d2 * (R * 0.95) - side * 0.30 + np.array([0, 0, -0.38]), 0.018, 6))
        P['gold'].append(lathe([(0.0, 0.0), (0.0, 0.26), (0.05, 0.30), (0.09, 0.27), (0.09, 0.0)], foot - np.array([0, 0, 0.09]), (0, 0, 1), 18))
    # RCS quads on short booms at the four sides, each with four little bells
    for k in range(4):
        an = k * math.pi / 2
        d2 = np.array([math.cos(an), math.sin(an), 0])
        if k == 1:
            continue                                   # the front carries the sensor instead
        b0 = d2 * (R * math.cos(math.pi / 8)) + np.array([0, 0, 0.36])
        b1 = d2 * 1.42 + np.array([0, 0, 0.50])
        P['alu'].append(tube(b0, b1, 0.03, 8))
        P['black'].append(box(b1, (0.10, 0.10, 0.10), rot_z=an))
        for dv in ((0, 0, 1), (0, 0, -1), (-d2[1], d2[0], 0), (d2[1], -d2[0], 0)):
            dv = np.array(dv, float)
            P['dark'].append(lathe([(0, 0.028), (0.10, 0.065)], b1 + dv * 0.10, dv, 10))
    # descent engine bell under the bus (glows at the throat)
    P['dark'].append(lathe([(0, 0.10), (0.10, 0.17), (0.30, 0.31), (0.42, 0.34)], (0, 0, z0 - 0.02), (0, 0, -1), 28))
    P['hot'].append(lathe([(0.415, 0.33), (0.30, 0.30), (0.10, 0.16), (0.01, 0.09)], (0, 0, z0 - 0.02), (0, 0, -1), 28, cap1=True))
    # star tracker tube and whip antenna
    P['dark'].append(lathe([(0, 0.05), (0.22, 0.05), (0.22, 0.04)], (-0.45, 0.30, z1), (0.2, 0.3, 1), 12))
    P['alu'].append(tube((0.5, -0.45, z1), (0.62, -0.75, z1 + 0.95), 0.008, 5))
    return {k: merge(v) for k, v in P.items() if v}


def foil(name, color, rough=0.22, scale=11.0, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; L = nt.links
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = 1.0
    b.inputs['Roughness'].default_value = rough
    tc = nt.nodes.new('ShaderNodeTexCoord')
    vor = nt.nodes.new('ShaderNodeTexVoronoi')
    vor.feature = 'DISTANCE_TO_EDGE'
    vor.inputs['Scale'].default_value = scale
    L.new(tc.outputs['Object'], vor.inputs['Vector'])
    no = nt.nodes.new('ShaderNodeTexNoise')
    no.inputs['Scale'].default_value = scale * 2.6
    no.inputs['Detail'].default_value = 4.0
    L.new(tc.outputs['Object'], no.inputs['Vector'])
    add = nt.nodes.new('ShaderNodeMath'); add.operation = 'ADD'
    pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 0.45
    L.new(vor.outputs['Distance'], pw.inputs[0])
    L.new(pw.outputs[0], add.inputs[0])
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 0.35
    L.new(no.outputs[0], mul.inputs[0]); L.new(mul.outputs[0], add.inputs[1])
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = strength
    bump.inputs['Distance'].default_value = 0.035
    L.new(add.outputs[0], bump.inputs['Height'])
    L.new(bump.outputs[0], b.inputs['Normal'])
    return m


def plain(name, color, rough, metal=0.0, emit=None, coat=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit[0], 1)
        b.inputs['Emission Strength'].default_value = emit[1]
    if coat:
        try:
            b.inputs['Coat Weight'].default_value = 1.0
            b.inputs['Coat Roughness'].default_value = 0.03
        except Exception:
            pass
    return m


def scene(job):
    sc = reset(samples=job.get('samples', 96), res=tuple(job.get('res', (320, 320))), transparent=True)
    sun = job.get('sun', [-145, 30, 4.0])
    world_ground_bounce(sc, strength=job.get('bounce', 0.17), sky=(0.55, 0.62, 0.80), sky_strength=job.get('sky', 0.02))
    add_sun(sc, sun[0], sun[1], sun[2], angle_deg=job.get('sun_angle', 0.9))
    root = bpy.data.objects.new('drone', None)
    sc.collection.objects.link(root)
    mats = {
        'gold': foil('gold', (1.0, 0.56, 0.14), 0.20),
        'black': foil('blackfoil', (0.035, 0.035, 0.04), 0.28, scale=9.0, strength=0.8),
        'alu': plain('alu', (0.78, 0.79, 0.81), 0.28, 1.0),
        'white': plain('white', (0.82, 0.82, 0.80), 0.45),
        'dark': plain('dark', (0.10, 0.10, 0.11), 0.42, 0.85),
        'lens': plain('lens', (0.01, 0.012, 0.02), 0.03, 0.0, coat=True),
        'red': plain('red', (0.2, 0.01, 0.01), 0.4, 0.0, emit=((1.0, 0.07, 0.03), job.get('eye', 26.0))),
        'hot': plain('hot', (0.03, 0.02, 0.02), 0.5, 0.5, emit=((1.0, 0.36, 0.08), job.get('hot', 5.0))),
    }
    for k, (v, f) in build().items():
        o = add_mesh_fast(sc, k, v * S, f)
        try:
            o.data.shade_auto_smooth(angle=math.radians(35))
        except Exception:
            pass
        o.data.materials.append(mats[k])
        o.parent = root
    root.rotation_mode = 'ZXY'
    # yaw 180 so the front (+Y local) faces the camera side (-Y world); pitch/roll for banking
    root.rotation_euler = Euler((math.radians(job.get('pitch', 0.0)), math.radians(job.get('roll', 0.0)), math.radians(180 + job.get('yaw', 0.0))), 'ZXY')
    cam = job['cam']
    add_camera(sc, cam['pos'], cam['target'], fov_deg=cam.get('fov'), ortho_scale=cam.get('ortho'))
    return sc


if __name__ == '__main__':
    jobs = json.load(open(sys.argv[1]))
    for job in jobs:
        t = time.time()
        sc = scene(job)
        exr = job['out'].rsplit('.', 1)[0] + '.exr'
        a = render_linear(sc, exr)
        np.save(job['out'].rsplit('.', 1)[0] + '.npy', a.astype(np.float16))
        save_png(job['out'], a, exposure=job.get('exposure', 2.4), bg=job.get('bg'))
        os.remove(exr)
        print('job', job['out'], round(time.time() - t, 1), 's')
