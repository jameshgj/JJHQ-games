"""Assemble the Peregrine in Blender and path-trace it.
usage: python3 render_ship.py <jobs.json>
job: {mesh, out, res:[w,h], samples, cam:{pos,target,fov|ortho}, roll, pitch, yaw, sun:[az,el,strength], bounce, exposure, bg, save_exr}
"""
import sys, json, math, os, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', '..', 'toolkit', 'blend'))
from bl_common import *
from geom import *
from parts import build_parts
import bpy
from mathutils import Euler

SHIP = HERE
jobs = json.load(open(sys.argv[1]))


def nn(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        setattr(n, k, v)
    return n


def math_node(nt, op, a=None, b=None, c=None, clamp=False):
    n = nt.nodes.new('ShaderNodeMath')
    n.operation = op
    n.use_clamp = clamp
    for i, v in enumerate((a, b, c)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def mix_rgb(nt, fac, a, b):
    n = nt.nodes.new('ShaderNodeMix')
    n.data_type = 'RGBA'
    for sock, v in ((n.inputs['Factor'], fac), (n.inputs['A'], a), (n.inputs['B'], b)):
        if isinstance(v, (int, float)):
            sock.default_value = v
        elif isinstance(v, tuple):
            sock.default_value = (*v, 1) if len(v) == 3 else v
        else:
            nt.links.new(v, sock)
    return n.outputs['Result']


def mix_f(nt, fac, a, b):
    n = nt.nodes.new('ShaderNodeMix')
    n.data_type = 'FLOAT'
    for sock, v in ((n.inputs['Factor'], fac), (n.inputs['A'], a), (n.inputs['B'], b)):
        if isinstance(v, (int, float)):
            sock.default_value = v
        else:
            nt.links.new(v, sock)
    return n.outputs['Result']


def load_img(name, colorspace):
    img = bpy.data.images.load(os.path.join(SHIP, name))
    img.colorspace_settings.name = colorspace
    return img


def mat_hull():
    m = bpy.data.materials.new('hull')
    m.use_nodes = True
    nt = m.node_tree
    L = nt.links
    bsdf = nt.nodes['Principled BSDF']
    out = nt.nodes['Material Output']
    tc = nn(nt, 'ShaderNodeTexCoord')
    sep = nn(nt, 'ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Object'], sep.inputs[0])
    sx, sy, sz = sep.outputs
    nsep = nn(nt, 'ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Normal'], nsep.inputs[0])
    nz = nsep.outputs['Z']
    # ---- top-projected paint ----
    u = math_node(nt, 'MULTIPLY_ADD', sx, 1 / 12.6, 0.5)
    v = math_node(nt, 'MULTIPLY_ADD', sy, 1 / 16.0, 0.5)
    uv = nn(nt, 'ShaderNodeCombineXYZ')
    L.new(u, uv.inputs[0]); L.new(v, uv.inputs[1])
    tcol = nn(nt, 'ShaderNodeTexImage'); tcol.image = load_img('paint_col.png', 'sRGB'); tcol.extension = 'EXTEND'; tcol.interpolation = 'Cubic'
    taux = nn(nt, 'ShaderNodeTexImage'); taux.image = load_img('paint_aux.png', 'Non-Color'); taux.extension = 'EXTEND'; taux.interpolation = 'Cubic'
    taux2 = nn(nt, 'ShaderNodeTexImage'); taux2.image = load_img('paint_aux2.png', 'Non-Color'); taux2.extension = 'EXTEND'
    for t in (tcol, taux, taux2):
        L.new(uv.outputs[0], t.inputs['Vector'])
    saux = nn(nt, 'ShaderNodeSeparateColor'); L.new(taux.outputs['Color'], saux.inputs[0])
    saux2 = nn(nt, 'ShaderNodeSeparateColor'); L.new(taux2.outputs['Color'], saux2.inputs[0])
    p_rough, p_height, p_metal = saux.outputs[0], saux.outputs[1], saux.outputs[2]
    p_glass = saux2.outputs[0]
    # ---- side / belly procedural ----
    side_vec = nn(nt, 'ShaderNodeCombineXYZ')
    L.new(sy, side_vec.inputs[0]); L.new(sz, side_vec.inputs[1])
    brick = nn(nt, 'ShaderNodeTexBrick')
    brick.offset = 0.5
    L.new(side_vec.outputs[0], brick.inputs['Vector'])
    brick.inputs['Color1'].default_value = (0.80, 0.79, 0.76, 1)
    brick.inputs['Color2'].default_value = (0.71, 0.70, 0.66, 1)
    brick.inputs['Mortar'].default_value = (0.36, 0.35, 0.33, 1)
    brick.inputs['Scale'].default_value = 1.0
    brick.inputs['Mortar Size'].default_value = 0.007
    brick.inputs['Mortar Smooth'].default_value = 0.2
    brick.inputs['Bias'].default_value = 0.0
    brick.inputs['Brick Width'].default_value = 0.78
    brick.inputs['Row Height'].default_value = 0.40
    noise = nn(nt, 'ShaderNodeTexNoise')
    L.new(tc.outputs['Object'], noise.inputs['Vector'])
    noise.inputs['Scale'].default_value = 1.3
    noise.inputs['Detail'].default_value = 5.0
    nfac = noise.outputs['Fac'] if 'Fac' in noise.outputs else noise.outputs[0]
    grime = math_node(nt, 'MULTIPLY_ADD', nfac, 0.30, 0.82)
    side_white = mix_rgb(nt, 1.0, brick.outputs['Color'], brick.outputs['Color'])
    mulw = nn(nt, 'ShaderNodeVectorMath'); mulw.operation = 'SCALE'
    L.new(brick.outputs['Color'], mulw.inputs[0]); L.new(grime, mulw.inputs['Scale'])
    # black belly tiles
    tvec = nn(nt, 'ShaderNodeCombineXYZ')
    L.new(sx, tvec.inputs[0]); L.new(sy, tvec.inputs[1])
    tvec2 = nn(nt, 'ShaderNodeVectorMath'); tvec2.operation = 'ADD'
    L.new(tvec.outputs[0], tvec2.inputs[0]); L.new(side_vec.outputs[0], tvec2.inputs[1])
    tile = nn(nt, 'ShaderNodeTexBrick')
    tile.offset = 0.5
    L.new(tvec2.outputs[0], tile.inputs['Vector'])
    tile.inputs['Color1'].default_value = (0.020, 0.020, 0.022, 1)
    tile.inputs['Color2'].default_value = (0.060, 0.060, 0.064, 1)
    tile.inputs['Mortar'].default_value = (0.008, 0.008, 0.008, 1)
    tile.inputs['Scale'].default_value = 1.0
    tile.inputs['Mortar Size'].default_value = 0.004
    tile.inputs['Bias'].default_value = -0.3
    tile.inputs['Brick Width'].default_value = 0.152
    tile.inputs['Row Height'].default_value = 0.152
    att = nn(nt, 'ShaderNodeAttribute'); att.attribute_name = 'tps'
    att2 = nn(nt, 'ShaderNodeAttribute'); att2.attribute_name = 'accent'
    tps = att.outputs['Fac']
    side_col = mix_rgb(nt, tps, mulw.outputs[0], tile.outputs['Color'])
    side_col = mix_rgb(nt, att2.outputs['Fac'], side_col, (0.83, 0.42, 0.04))
    side_rough = mix_f(nt, tps, 0.80, 0.27)
    side_h = mix_f(nt, tps, math_node(nt, 'SUBTRACT', 0.5, math_node(nt, 'MULTIPLY', brick.outputs['Fac'], 0.3)),
                   math_node(nt, 'SUBTRACT', 0.5, math_node(nt, 'MULTIPLY', tile.outputs['Fac'], 0.25)))
    # ---- blend by how much the surface faces up ----
    top = nn(nt, 'ShaderNodeMapRange')
    top.interpolation_type = 'SMOOTHSTEP'
    top.inputs['From Min'].default_value = 0.42
    top.inputs['From Max'].default_value = 0.62
    L.new(nz, top.inputs['Value'])
    topf = top.outputs[0]
    col = mix_rgb(nt, topf, side_col, tcol.outputs['Color'])
    rough = mix_f(nt, topf, side_rough, p_rough)
    hgt = mix_f(nt, topf, side_h, p_height)
    metal = math_node(nt, 'MULTIPLY', p_metal, topf)
    glass = math_node(nt, 'MULTIPLY', p_glass, topf)
    bump = nn(nt, 'ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.55
    bump.inputs['Distance'].default_value = 0.012
    L.new(hgt, bump.inputs['Height'])
    L.new(col, bsdf.inputs['Base Color'])
    L.new(rough, bsdf.inputs['Roughness'])
    L.new(metal, bsdf.inputs['Metallic'])
    L.new(bump.outputs[0], bsdf.inputs['Normal'])
    try:
        bsdf.inputs['Sheen Weight'].default_value = 0.15
        bsdf.inputs['Sheen Roughness'].default_value = 0.5
    except Exception:
        pass
    # window glass: dark, mirror-smooth, coated
    g = nn(nt, 'ShaderNodeBsdfPrincipled')
    g.inputs['Base Color'].default_value = (0.010, 0.012, 0.016, 1)
    g.inputs['Roughness'].default_value = 0.03
    try:
        g.inputs['Coat Weight'].default_value = 1.0
        g.inputs['Coat Roughness'].default_value = 0.02
    except Exception:
        pass
    mixs = nn(nt, 'ShaderNodeMixShader')
    L.new(glass, mixs.inputs[0]); L.new(bsdf.outputs[0], mixs.inputs[1]); L.new(g.outputs[0], mixs.inputs[2])
    L.new(mixs.outputs[0], out.inputs['Surface'])
    return m


def mat_metal(name, color, rough, heat=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    L = nt.links
    b = nt.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = 1.0
    b.inputs['Roughness'].default_value = rough
    tc = nn(nt, 'ShaderNodeTexCoord')
    noise = nn(nt, 'ShaderNodeTexNoise')
    L.new(tc.outputs['Object'], noise.inputs['Vector'])
    noise.inputs['Scale'].default_value = 9.0
    noise.inputs['Detail'].default_value = 6.0
    nfac = noise.outputs[0]
    if heat:
        sep = nn(nt, 'ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
        s = nn(nt, 'ShaderNodeMapRange')
        s.inputs['From Min'].default_value = ENG_THROAT_Y
        s.inputs['From Max'].default_value = ENG_EXIT_Y
        L.new(sep.outputs['Y'], s.inputs['Value'])
        ramp = nn(nt, 'ShaderNodeValToRGB')
        cr = ramp.color_ramp
        cr.elements[0].position = 0.0; cr.elements[0].color = (0.30, 0.20, 0.13, 1)      # straw/bronze near the throat
        cr.elements[1].position = 1.0; cr.elements[1].color = (0.20, 0.20, 0.21, 1)
        e = cr.elements.new(0.22); e.color = (0.16, 0.13, 0.22, 1)                         # blue-violet temper band
        e = cr.elements.new(0.45); e.color = (0.15, 0.15, 0.16, 1)
        e = cr.elements.new(0.93); e.color = (0.24, 0.23, 0.22, 1)
        L.new(s.outputs[0], ramp.inputs[0])
        mul = nn(nt, 'ShaderNodeVectorMath'); mul.operation = 'SCALE'
        L.new(ramp.outputs[0], mul.inputs[0])
        L.new(math_node(nt, 'MULTIPLY_ADD', nfac, 0.7, 0.65), mul.inputs['Scale'])
        L.new(mul.outputs[0], b.inputs['Base Color'])
    else:
        mul = nn(nt, 'ShaderNodeVectorMath'); mul.operation = 'SCALE'
        mul.inputs[0].default_value = color[:3]
        L.new(math_node(nt, 'MULTIPLY_ADD', nfac, 0.6, 0.7), mul.inputs['Scale'])
        L.new(mul.outputs[0], b.inputs['Base Color'])
    L.new(math_node(nt, 'MULTIPLY_ADD', nfac, 0.25, rough - 0.12), b.inputs['Roughness'])
    return m


def mat_hot(glow=1.0):
    """Inside of a radiatively cooled nozzle: glows from the throat outward."""
    m = bpy.data.materials.new('hot')
    m.use_nodes = True
    nt = m.node_tree
    L = nt.links
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.03, 0.025, 0.02, 1)
    b.inputs['Roughness'].default_value = 0.55
    b.inputs['Metallic'].default_value = 0.6
    tc = nn(nt, 'ShaderNodeTexCoord')
    sep = nn(nt, 'ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
    s = nn(nt, 'ShaderNodeMapRange')
    s.inputs['From Min'].default_value = ENG_THROAT_Y
    s.inputs['From Max'].default_value = ENG_EXIT_Y
    L.new(sep.outputs['Y'], s.inputs['Value'])
    ramp = nn(nt, 'ShaderNodeValToRGB')
    cr = ramp.color_ramp
    cr.elements[0].position = 0.0; cr.elements[0].color = (1.0, 0.80, 0.52, 1)
    cr.elements[1].position = 1.0; cr.elements[1].color = (0.50, 0.035, 0.004, 1)
    e = cr.elements.new(0.25); e.color = (1.0, 0.42, 0.10, 1)
    e = cr.elements.new(0.6); e.color = (0.85, 0.12, 0.012, 1)
    L.new(s.outputs[0], ramp.inputs[0])
    # strength falls off steeply away from the throat
    inv = math_node(nt, 'SUBTRACT', 1.0, s.outputs[0], clamp=True)
    p = math_node(nt, 'POWER', inv, 5.0)
    st = math_node(nt, 'MULTIPLY_ADD', p, 8.0 * glow, 0.06 * glow)
    L.new(ramp.outputs[0], b.inputs['Emission Color'])
    L.new(st, b.inputs['Emission Strength'])
    return m


def mat_plain(name, color, rough, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m


def vertex_masks(V, Nrm):
    x, y, z = V[:, 0].astype(np.float64), V[:, 1].astype(np.float64), V[:, 2].astype(np.float64)
    ax = np.abs(x)
    nx, ny, nz = Nrm[:, 0], Nrm[:, 1], Nrm[:, 2]
    zc = fus_zc(y)
    sm = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)
    belly = sm(-(z - (zc - 0.03)), 0.0, 0.05) * sm(-nz, -0.40, -0.25)
    under = sm(-nz, 0.15, 0.35)
    base = sm(-ny, 0.6, 0.8) * (y < Y_TAIL + 0.08)
    # fins: leading-edge band and tip accent
    px, pz = ax - FIN_O[0], z - FIN_O[2]
    u = px * FIN_U[0] + pz * FIN_U[2]
    n = px * FIN_N[0] + pz * FIN_N[2]
    onfin = (np.abs(n) < 0.14) & (u > 0.12) & (y < -3.3)
    dfl = sd_polyline(y, u, FIN[1:3])
    fin_le = onfin * sm(-(dfl - 0.15), 0.0, 0.03)
    fin_tip = onfin * sm(u, 1.58, 1.61) * (1 - fin_le)
    # wing leading-edge wrap on steep faces
    d2 = wing_d2(x, y)
    dle = sd_polyline(ax, y, WING_LE)
    wing_le = sm(-(dle - 0.20), 0.0, 0.04) * (np.abs(z - wing_zmid(x)) < 0.40) * (ax > 1.2)
    tps = np.clip(np.maximum.reduce([belly, under, base, fin_le, wing_le * (nz < 0.6)]), 0, 1)
    return tps.astype(np.float32), fin_tip.astype(np.float32)


def build_scene(job):
    res = tuple(job.get('res', (640, 640)))
    sc = reset(samples=job.get('samples', 64), res=res, transparent=True)
    sun = job.get('sun', [-50, 28, 4.0])
    world_ground_bounce(sc, ground=tuple(job.get('ground', (0.30, 0.29, 0.27))), strength=job.get('bounce', 0.33), sky=(0.55, 0.62, 0.80), sky_strength=job.get('sky', 0.02))
    add_sun(sc, sun[0], sun[1], sun[2])
    d = np.load(os.path.join(SHIP, job.get('mesh', 'mesh_lo.npz')))
    V, F, Nrm = d['verts'], d['faces'], d['normals']
    root = bpy.data.objects.new('ship', None)
    sc.collection.objects.link(root)
    hull = add_mesh_fast(sc, 'hull', V, F, Nrm)
    tps, accent = vertex_masks(V, Nrm)
    me = hull.data
    if len(me.vertices) == len(V):
        a = me.attributes.new('tps', 'FLOAT', 'POINT'); a.data.foreach_set('value', tps)
        a = me.attributes.new('accent', 'FLOAT', 'POINT'); a.data.foreach_set('value', accent)
    else:
        print('WARN vertex count changed', len(me.vertices), len(V))
    me.materials.append(mat_hull())
    hull.parent = root
    P = build_parts()
    mats = {
        'bell_outer': mat_metal('nozzle', (0.2, 0.2, 0.2, 1), 0.36, heat=True),
        'bell_inner': mat_hot(job.get('glow', 1.0)),
        'gun': mat_metal('gun', (0.13, 0.13, 0.14, 1), 0.38),
        'bore': mat_plain('bore', (0.005, 0.005, 0.005), 0.8),
        'pod_inner': mat_metal('podin', (0.07, 0.06, 0.055, 1), 0.5),
        'antenna': mat_plain('ant', (0.55, 0.55, 0.56), 0.4, 0.3),
        'base': mat_metal('basefit', (0.10, 0.10, 0.11, 1), 0.5),
    }
    for k, (v, f) in P.items():
        o = add_mesh_fast(sc, k, v, f)
        try:
            o.data.shade_auto_smooth(angle=math.radians(40))
        except Exception:
            pass
        o.data.materials.append(mats[k])
        o.parent = root
    # attitude: roll about the long axis (Y), pitch about X, yaw about Z
    root.rotation_mode = 'YXZ'
    root.rotation_euler = Euler((math.radians(job.get('pitch', 0.0)), math.radians(job.get('roll', 0.0)), math.radians(job.get('yaw', 0.0))), 'YXZ')
    cam = job['cam']
    add_camera(sc, cam['pos'], cam['target'], fov_deg=cam.get('fov'), ortho_scale=cam.get('ortho'), roll_deg=cam.get('roll', 0.0))
    return sc


for job in jobs:
    t = time.time()
    sc = build_scene(job)
    exr = job['out'].rsplit('.', 1)[0] + '.exr'
    a = render_linear(sc, exr)
    if job.get('npy'):
        np.save(job['out'].rsplit('.', 1)[0] + '.npy', a.astype(np.float16))
    save_png(job['out'], a, exposure=job.get('exposure', 1.0), bg=job.get('bg'))
    if not job.get('keep_exr'):
        try:
            os.remove(exr)
        except Exception:
            pass
    print('job', job['out'], round(time.time() - t, 1), 's')
