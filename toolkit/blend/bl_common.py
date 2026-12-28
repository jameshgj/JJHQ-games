"""Shared Blender (bpy) helpers: scene reset, mesh import, camera, render -> numpy."""
import bpy, math, os, sys, time
import numpy as np
from mathutils import Vector, Matrix


def reset(samples=64, res=(640, 640), transparent=True, denoise=True, threads=2):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = denoise
    try:
        sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception as e:
        print('no OIDN', e)
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 4
    sc.cycles.transparent_max_bounces = 8
    sc.cycles.sample_clamp_indirect = 8.0
    sc.render.threads_mode = 'FIXED'
    sc.render.threads = threads
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = transparent
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    w = bpy.data.worlds.new('W')
    sc.world = w
    return sc


def world_ground_bounce(sc, ground=(0.30, 0.29, 0.27), strength=0.35, sky=(0, 0, 0), sky_strength=0.0):
    """Lower hemisphere glows like sunlit regolith (bounce fill); upper is black sky."""
    w = sc.world
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Incoming'], sep.inputs[0])
    ramp = nt.nodes.new('ShaderNodeMapRange')
    ramp.inputs['From Min'].default_value = -0.08
    ramp.inputs['From Max'].default_value = 0.08
    ramp.inputs['To Min'].default_value = 0.0
    ramp.inputs['To Max'].default_value = 1.0
    nt.links.new(sep.outputs['Z'], ramp.inputs['Value'])   # incoming.z>0 => ray going down
    e1 = nt.nodes.new('ShaderNodeEmission')
    e1.inputs['Color'].default_value = (*ground, 1)
    e1.inputs['Strength'].default_value = strength
    e2 = nt.nodes.new('ShaderNodeEmission')
    e2.inputs['Color'].default_value = (*sky, 1)
    e2.inputs['Strength'].default_value = sky_strength
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(ramp.outputs[0], mix.inputs[0])
    nt.links.new(e2.outputs[0], mix.inputs[1])
    nt.links.new(e1.outputs[0], mix.inputs[2])
    out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(mix.outputs[0], out.inputs[0])


def studio_world(sc, panels, ground=(0.5, 0.48, 0.45), ground_strength=0.2, stripes=None):
    """A studio in the sky, for subjects that should look beautiful rather than documentary: soft boxes and strips
    described by direction. They light the subject and show in its gloss and glass, never in the picture (the film is
    transparent). panels: dicts with dir, cos0, cos1 (edge and core of the disc, as cosines), color, strength, and an
    optional band=(nx, ny, nz, w0, w1) that squeezes the disc into a strip lying in the plane with that normal.
    stripes: dict(n, strength, color, zmax): vertical bars all round, the dark-field lighting used for cut glass."""
    w = sc.world; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); L = nt.links
    N = lambda k: nt.nodes.new(k)
    geo = N('ShaderNodeNewGeometry')
    neg = N('ShaderNodeVectorMath'); neg.operation = 'SCALE'; neg.inputs['Scale'].default_value = -1.0; L.new(geo.outputs['Incoming'], neg.inputs[0])
    D = neg.outputs[0]                                   # the way the ray is heading
    sep = N('ShaderNodeSeparateXYZ'); L.new(D, sep.inputs[0])

    def sstep(val, a, b, lo=0.0, hi=1.0):
        m = N('ShaderNodeMapRange'); m.interpolation_type = 'SMOOTHSTEP'
        m.inputs['From Min'].default_value = a; m.inputs['From Max'].default_value = b; m.inputs['To Min'].default_value = lo; m.inputs['To Max'].default_value = hi
        L.new(val, m.inputs['Value']); return m.outputs[0]

    def mul(a, b):
        m = N('ShaderNodeMath'); m.operation = 'MULTIPLY'
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: L.new(v, m.inputs[i])
        return m.outputs[0]

    shaders = []

    def emit(mask, color, strength):
        e = N('ShaderNodeEmission'); e.inputs['Color'].default_value = (*color, 1); L.new(mul(mask, strength), e.inputs['Strength']); shaders.append(e.outputs[0])

    for p in panels:
        d = Vector(p['dir']).normalized()
        dot = N('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; L.new(D, dot.inputs[0]); dot.inputs[1].default_value = d
        mask = sstep(dot.outputs['Value'], p.get('cos0', 0.85), p.get('cos1', 0.93))
        if p.get('band'):
            bx, by, bz, w0, w1 = p['band']; n = Vector((bx, by, bz)).normalized()
            dn = N('ShaderNodeVectorMath'); dn.operation = 'DOT_PRODUCT'; L.new(D, dn.inputs[0]); dn.inputs[1].default_value = n
            ab = N('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(dn.outputs['Value'], ab.inputs[0])
            mask = mul(mask, sstep(ab.outputs[0], w0, w1, 1.0, 0.0))
        emit(mask, p.get('color', (1, 1, 1)), p.get('strength', 1.0))
    if stripes:
        az = N('ShaderNodeMath'); az.operation = 'ARCTAN2'; L.new(sep.outputs['X'], az.inputs[0]); L.new(sep.outputs['Y'], az.inputs[1])
        sn = N('ShaderNodeMath'); sn.operation = 'SINE'; L.new(mul(az.outputs[0], float(stripes.get('n', 9))), sn.inputs[0])
        za = N('ShaderNodeMath'); za.operation = 'ABSOLUTE'; L.new(sep.outputs['Z'], za.inputs[0])
        zm = stripes.get('zmax', 0.8)
        emit(mul(sstep(sn.outputs[0], stripes.get('edge', 0.25), stripes.get('edge', 0.25) + 0.25), sstep(za.outputs[0], zm - 0.12, zm, 1.0, 0.0)), stripes.get('color', (1, 1, 1)), stripes.get('strength', 3.0))
    if ground_strength > 0:
        emit(sstep(sep.outputs['Z'], -0.05, 0.03, 1.0, 0.0), ground, ground_strength)
    cur = shaders[0]
    for sh in shaders[1:]:
        a = N('ShaderNodeAddShader'); L.new(cur, a.inputs[0]); L.new(sh, a.inputs[1]); cur = a.outputs[0]
    out = N('ShaderNodeOutputWorld'); L.new(cur, out.inputs[0])


def add_sun(sc, az_deg, el_deg, strength=4.0, angle_deg=0.53, color=(1, 0.97, 0.92)):
    """az: direction the light comes FROM, degrees clockwise from +Y (forward) toward +X."""
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy = strength
    l.angle = math.radians(angle_deg)
    l.color = color
    o = bpy.data.objects.new('sun', l)
    sc.collection.objects.link(o)
    az, el = math.radians(az_deg), math.radians(el_deg)
    to_sun = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
    # sun lamp shines along its -Z; point -Z away from the sun
    o.rotation_euler = to_sun.to_track_quat('Z', 'Y').to_euler()
    return o, to_sun


def add_mesh(sc, name, verts, faces, normals=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts.tolist() if isinstance(verts, np.ndarray) and len(verts) < 20000 else [tuple(v) for v in verts], [],
                   faces.tolist() if isinstance(faces, np.ndarray) else faces)
    me.update()
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if normals is not None:
        try:
            me.normals_split_custom_set_from_vertices([tuple(n) for n in normals])
        except Exception as e:
            print('custom normals failed', e)
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    return o


def add_mesh_fast(sc, name, verts, faces, normals=None):
    me = bpy.data.meshes.new(name)
    nv, nf = len(verts), len(faces)
    me.vertices.add(nv)
    me.vertices.foreach_set('co', np.asarray(verts, np.float32).ravel())
    me.loops.add(nf * 3)
    me.polygons.add(nf)
    me.loops.foreach_set('vertex_index', np.asarray(faces, np.int32).ravel())
    me.polygons.foreach_set('loop_start', np.arange(0, nf * 3, 3, dtype=np.int32))
    try:
        me.polygons.foreach_set('loop_total', np.full(nf, 3, dtype=np.int32))
    except Exception:
        pass
    me.update(calc_edges=True)
    me.validate()
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), dtype=bool))
    if normals is not None and len(me.vertices) == nv:
        try:
            me.normals_split_custom_set_from_vertices(np.asarray(normals, np.float32))
        except Exception as e:
            try:
                me.normals_split_custom_set_from_vertices([tuple(n) for n in normals])
            except Exception as e2:
                print('custom normals failed', e2)
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    return o


def add_camera(sc, pos, target, fov_deg=None, ortho_scale=None, up=(0, 0, 1), roll_deg=0.0):
    cam = bpy.data.cameras.new('cam')
    o = bpy.data.objects.new('cam', cam)
    sc.collection.objects.link(o)
    o.location = Vector(pos)
    d = Vector(target) - Vector(pos)
    q = d.to_track_quat('-Z', 'Y')
    o.rotation_euler = q.to_euler()
    if roll_deg:
        o.rotation_euler.rotate_axis('Z', math.radians(roll_deg))
    if ortho_scale:
        cam.type = 'ORTHO'
        cam.ortho_scale = ortho_scale
    else:
        cam.sensor_fit = 'VERTICAL'
        cam.angle_y = math.radians(fov_deg)
    cam.clip_start = 0.5
    cam.clip_end = 5000
    sc.camera = o
    return o


def render_linear(sc, path_exr):
    """Render to a linear float EXR and return HxWx4 float32 (top row first)."""
    st = sc.render.image_settings
    try:
        st.media_type = 'IMAGE'
    except Exception:
        pass
    st.file_format = 'OPEN_EXR'
    st.color_mode = 'RGBA'
    st.color_depth = '32'
    try:
        st.exr_codec = 'ZIP'
    except Exception:
        pass
    sc.render.filepath = path_exr
    t = time.time()
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(path_exr)
    w, h = img.size
    a = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(a)
    bpy.data.images.remove(img)
    a = a.reshape(h, w, 4)[::-1].copy()
    print('rendered', os.path.basename(path_exr), w, h, round(time.time() - t, 1), 's')
    return a


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def tonemap(lin, exposure=1.0):
    """Filmic-ish curve used for previews (the game shader uses the same)."""
    x = np.maximum(lin * exposure, 0)
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14          # ACES fit (Narkowicz)
    y = (x * (a * x + b)) / (x * (c * x + d) + e)
    return srgb(y)


def save_png(path, rgba_lin, exposure=1.0, bg=None):
    from PIL import Image
    rgb = tonemap(rgba_lin[..., :3], exposure)
    al = np.clip(rgba_lin[..., 3:4], 0, 1)
    if bg is not None:
        # premultiplied render over bg (bg given in display space)
        bgv = np.array(bg, np.float32)[None, None, :]
        lin_over = rgba_lin[..., :3] * exposure
        x = np.maximum(lin_over, 0)
        y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)
        out = srgb(y) * 1.0 + bgv * (1 - al)
        Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path)
    else:
        out = np.concatenate([rgb, al], -1)
        Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path)
