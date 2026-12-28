"""Assemble the delta fighter in Blender and path-trace it. usage: python3 render.py <jobs.json>
job: {mesh, out, res, samples, cam:{pos,target,fov|ortho}, roll, pitch, yaw, sun:[az,el,strength], bounce, exposure, bg, npy, lights, burn}
"""
import sys, json, math, os, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
for p in (os.path.join(HERE, '..', '..', 'toolkit', 'blend'),):
    if os.path.exists(os.path.join(p, 'bl_common.py')):
        sys.path.insert(0, p); break
sys.path.insert(0, HERE)                 # this folder's geom.py and parts.py win over any neighbour's
from bl_common import *
from geom import *
from parts import build_parts
import bpy
from mathutils import Euler

jobs = json.load(open(sys.argv[1]))


def nn(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        setattr(n, k, v)
    return n


def math_node(nt, op, a=None, b=None, c=None, clamp=False):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
    for i, v in enumerate((a, b, c)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def mix(nt, kind, fac, a, b):
    n = nt.nodes.new('ShaderNodeMix'); n.data_type = kind
    for sock, v in ((n.inputs['Factor'], fac), (n.inputs['A'], a), (n.inputs['B'], b)):
        if isinstance(v, (int, float)): sock.default_value = v
        elif isinstance(v, tuple): sock.default_value = (*v, 1) if len(v) == 3 else v
        else: nt.links.new(v, sock)
    return n.outputs['Result']


def load_img(name, cs):
    img = bpy.data.images.load(os.path.join(HERE, name)); img.colorspace_settings.name = cs; return img


def mat_hull(lights=1.0):
    m = bpy.data.materials.new('hull'); m.use_nodes = True
    nt = m.node_tree; L = nt.links
    bsdf = nt.nodes['Principled BSDF']; out = nt.nodes['Material Output']
    tc = nn(nt, 'ShaderNodeTexCoord')
    sep = nn(nt, 'ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
    sx, sy, sz = sep.outputs
    nsep = nn(nt, 'ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'], nsep.inputs[0])
    u = math_node(nt, 'MULTIPLY_ADD', sx, 1 / 14.2, 0.5)
    v = math_node(nt, 'MULTIPLY_ADD', sy, 1 / 14.2, 6.6 / 14.2)
    uv = nn(nt, 'ShaderNodeCombineXYZ'); L.new(u, uv.inputs[0]); L.new(v, uv.inputs[1])
    tcol = nn(nt, 'ShaderNodeTexImage'); tcol.image = load_img('paint_col.png', 'sRGB'); tcol.extension = 'EXTEND'; tcol.interpolation = 'Cubic'
    taux = nn(nt, 'ShaderNodeTexImage'); taux.image = load_img('paint_aux.png', 'Non-Color'); taux.extension = 'EXTEND'; taux.interpolation = 'Cubic'
    taux2 = nn(nt, 'ShaderNodeTexImage'); taux2.image = load_img('paint_aux2.png', 'Non-Color'); taux2.extension = 'EXTEND'
    for t in (tcol, taux, taux2): L.new(uv.outputs[0], t.inputs['Vector'])
    sa = nn(nt, 'ShaderNodeSeparateColor'); L.new(taux.outputs['Color'], sa.inputs[0])
    sb = nn(nt, 'ShaderNodeSeparateColor'); L.new(taux2.outputs['Color'], sb.inputs[0])
    p_rough, p_height, p_metal = sa.outputs[0], sa.outputs[1], sa.outputs[2]
    p_glass, p_light = sb.outputs[0], sb.outputs[2]
    # sides and belly: darker grey-blue in panels
    sv = nn(nt, 'ShaderNodeCombineXYZ'); L.new(sy, sv.inputs[0]); L.new(sx, sv.inputs[1])
    brick = nn(nt, 'ShaderNodeTexBrick'); brick.offset = 0.5; L.new(sv.outputs[0], brick.inputs['Vector'])
    brick.inputs['Color1'].default_value = (0.085, 0.115, 0.16, 1); brick.inputs['Color2'].default_value = (0.11, 0.15, 0.20, 1)
    brick.inputs['Mortar'].default_value = (0.02, 0.025, 0.03, 1); brick.inputs['Scale'].default_value = 1.0
    brick.inputs['Mortar Size'].default_value = 0.006; brick.inputs['Brick Width'].default_value = 0.9; brick.inputs['Row Height'].default_value = 0.6
    top = nn(nt, 'ShaderNodeMapRange'); top.interpolation_type = 'SMOOTHSTEP'
    top.inputs['From Min'].default_value = 0.20; top.inputs['From Max'].default_value = 0.42
    L.new(nsep.outputs['Z'], top.inputs['Value']); topf = top.outputs[0]
    noise = nn(nt, 'ShaderNodeTexNoise'); L.new(tc.outputs['Object'], noise.inputs['Vector'])
    noise.inputs['Scale'].default_value = 2.2; noise.inputs['Detail'].default_value = 6.0
    wob = math_node(nt, 'MULTIPLY_ADD', noise.outputs[0], 0.16, -0.08)                    # skin never lies perfectly flat
    col = mix(nt, 'RGBA', topf, brick.outputs['Color'], tcol.outputs['Color'])
    rough = math_node(nt, 'ADD', mix(nt, 'FLOAT', topf, 0.45, p_rough), wob, clamp=True)
    hgt = mix(nt, 'FLOAT', topf, math_node(nt, 'SUBTRACT', 0.5, math_node(nt, 'MULTIPLY', brick.outputs['Fac'], 0.3)), p_height)
    hgt = math_node(nt, 'ADD', hgt, math_node(nt, 'MULTIPLY', noise.outputs[0], 0.35))
    metal = math_node(nt, 'MAXIMUM', math_node(nt, 'MULTIPLY', p_metal, topf), 0.18)
    bump = nn(nt, 'ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.5; bump.inputs['Distance'].default_value = 0.012
    L.new(hgt, bump.inputs['Height'])
    L.new(col, bsdf.inputs['Base Color']); L.new(rough, bsdf.inputs['Roughness']); L.new(metal, bsdf.inputs['Metallic']); L.new(bump.outputs[0], bsdf.inputs['Normal'])
    try:
        bsdf.inputs['Coat Weight'].default_value = 0.22; bsdf.inputs['Coat Roughness'].default_value = 0.25
    except Exception: pass
    bsdf.inputs['Emission Color'].default_value = (0.16, 0.72, 1.0, 1)
    L.new(math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', p_light, topf), 4.2 * lights), bsdf.inputs['Emission Strength'])
    g = nn(nt, 'ShaderNodeBsdfPrincipled')
    g.inputs['Base Color'].default_value = (0.045, 0.032, 0.010, 1); g.inputs['Roughness'].default_value = 0.03; g.inputs['Metallic'].default_value = 0.35
    try:
        g.inputs['Coat Weight'].default_value = 1.0; g.inputs['Coat Roughness'].default_value = 0.02
    except Exception: pass
    ms = nn(nt, 'ShaderNodeMixShader')
    L.new(math_node(nt, 'MULTIPLY', p_glass, topf), ms.inputs[0]); L.new(bsdf.outputs[0], ms.inputs[1]); L.new(g.outputs[0], ms.inputs[2])
    L.new(ms.outputs[0], out.inputs['Surface'])
    return m


def mat_metal(name, color, rough, heat=False):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; L = nt.links; b = nt.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = 1.0
    tc = nn(nt, 'ShaderNodeTexCoord'); noise = nn(nt, 'ShaderNodeTexNoise'); L.new(tc.outputs['Object'], noise.inputs['Vector'])
    noise.inputs['Scale'].default_value = 9.0; noise.inputs['Detail'].default_value = 6.0
    mul = nn(nt, 'ShaderNodeVectorMath'); mul.operation = 'SCALE'; mul.inputs[0].default_value = color[:3]
    L.new(math_node(nt, 'MULTIPLY_ADD', noise.outputs[0], 0.6, 0.7), mul.inputs['Scale'])
    if heat:                                          # petals: segmented, temper-blue toward the lip
        wave = nn(nt, 'ShaderNodeTexWave'); wave.wave_type = 'RINGS'; wave.rings_direction = 'Y'
        sep = nn(nt, 'ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
        ang = nn(nt, 'ShaderNodeMath'); ang.operation = 'ARCTAN2'
        b.inputs['Base Color'].default_value = (0.20, 0.19, 0.24, 1)
    L.new(mul.outputs[0], b.inputs['Base Color'])
    L.new(math_node(nt, 'MULTIPLY_ADD', noise.outputs[0], 0.25, rough - 0.12), b.inputs['Roughness'])
    return m


def mat_glow(name, color, strength, base=(0.02, 0.02, 0.03)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Roughness'].default_value = 0.5; b.inputs['Metallic'].default_value = 0.6
    b.inputs['Emission Color'].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = strength
    return m


def build_scene(job):
    sc = reset(samples=job.get('samples', 96), res=tuple(job.get('res', (640, 640))), transparent=True)
    sun = job.get('sun', [-145, 30, 4.0])
    world_ground_bounce(sc, strength=job.get('bounce', 0.17), sky=(0.55, 0.62, 0.80), sky_strength=job.get('sky', 0.02))
    add_sun(sc, sun[0], sun[1], sun[2])
    d = np.load(os.path.join(HERE, job.get('mesh', 'mesh_lo.npz')))
    root = bpy.data.objects.new('ship', None); sc.collection.objects.link(root)
    hull = add_mesh_fast(sc, 'hull', d['verts'], d['faces'], d['normals'])
    hull.data.materials.append(mat_hull(job.get('lights', 1.0))); hull.parent = root
    burn = job.get('burn', 1.0)
    mats = {'noz_outer': mat_metal('petal', (0.17, 0.16, 0.20, 1), 0.34),
            'noz_inner': mat_glow('inner', (0.16, 0.42, 1.0), 2.6 * burn, base=(0.05, 0.05, 0.07)),
            'noz_core': mat_glow('core', (0.42, 0.70, 1.0), 4.6 * burn),
            'gun': mat_metal('gun', (0.13, 0.13, 0.14, 1), 0.38)}
    for k, (v, f) in build_parts().items():
        o = add_mesh_fast(sc, k, v, f)
        try: o.data.shade_auto_smooth(angle=math.radians(40))
        except Exception: pass
        o.data.materials.append(mats[k]); o.parent = root
    root.rotation_mode = 'YXZ'
    root.rotation_euler = Euler((math.radians(job.get('pitch', 0.0)), math.radians(job.get('roll', 0.0)), math.radians(job.get('yaw', 0.0))), 'YXZ')
    cam = job['cam']
    add_camera(sc, cam['pos'], cam['target'], fov_deg=cam.get('fov'), ortho_scale=cam.get('ortho'), roll_deg=cam.get('roll', 0.0))
    return sc


for job in jobs:
    t = time.time(); sc = build_scene(job)
    exr = job['out'].rsplit('.', 1)[0] + '.exr'
    a = render_linear(sc, exr)
    if job.get('npy'): np.save(job['out'].rsplit('.', 1)[0] + '.npy', a.astype(np.float16))
    save_png(job['out'], a, exposure=job.get('exposure', 1.0), bg=job.get('bg'))
    try: os.remove(exr)
    except Exception: pass
    print('job', job['out'], round(time.time() - t, 1), 's')
