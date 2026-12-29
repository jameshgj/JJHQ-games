# Bakes the pieces of the chase-view game demo, all under the same photographed winter sky and low sun as the concept still:
#   KIND=ground   a snow tile seen from straight above, lit, that repeats in both directions          (OUT.png)
#   KIND=trail    a strip of the same snow with the trodden runway down its middle, repeats lengthways (OUT.png)
#   KIND=rock     a boulder with snow on it, seen from the chase camera, with its shadow              (OUT.png + OUT.json)
#   KIND=stone    a stepping stone for the stream                                                     (OUT.png + OUT.json)
#   KIND=drift    a snowdrift lying across the trail                                                  (OUT.png + OUT.json)
#   KIND=sedge    a clump of dry sedge                                                                (OUT.png + OUT.json)
#   KIND=backdrop the sky and forest ridge beyond the snowfield                                       (OUT.png + OUT.json)
# The .json gives where the object's ground point is in the picture and how many world units the picture is wide.
import os, sys, math, json, numpy as np, bpy
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.environ.get("ASSETS", os.path.join(HERE, "..", "assets"))
KIND = os.environ.get("KIND", "rock"); OUT = os.environ.get("OUT", os.path.join(HERE, "..", "out", "chase", KIND + ".png")); SEED = int(os.environ.get("SEED", 1)); SPP = int(os.environ.get("SPP", 24))
EL = math.radians(float(os.environ.get("EL", 14.0))); os.makedirs(os.path.dirname(OUT), exist_ok=True); rng = np.random.default_rng(SEED)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
def new_mat(name): m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links
def mesh_np(name, V, F, mat=None):
    F = np.asarray(F); nf, kk = F.shape; me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set("co", np.asarray(V, np.float32).ravel())
    me.loops.add(nf * kk); me.loops.foreach_set("vertex_index", np.ascontiguousarray(F, np.int32).ravel())
    me.polygons.add(nf); me.polygons.foreach_set("loop_start", np.arange(0, nf * kk, kk, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(nf, kk, np.int32))
    me.update(calc_edges=True); me.validate(); me.shade_smooth(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    if mat is not None: me.materials.append(mat)
    return ob
def grid(xs, ys, Z, mat, name="grid"):
    X, Y = np.meshgrid(xs, ys, indexing='ij'); nx, ny = X.shape; ii, jj = np.meshgrid(np.arange(nx - 1), np.arange(ny - 1), indexing='ij'); v0 = (ii * ny + jj).ravel()
    return mesh_np(name, np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1), np.stack([v0, v0 + ny, v0 + ny + 1, v0 + 1], 1), mat)
def snow_mat():
    sm, nodes, links = new_mat("snow"); sb = nodes["Principled BSDF"]; sb.inputs["Base Color"].default_value = (0.89, 0.92, 0.96, 1)
    sb.inputs["Roughness"].default_value = 0.42; sb.inputs["Subsurface Weight"].default_value = 0.7; sb.inputs["Subsurface Radius"].default_value = (0.55, 0.8, 1.15); sb.inputs["Subsurface Scale"].default_value = 0.6
    n1 = nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 3.2; n1.inputs["Detail"].default_value = 12.0; b1 = nodes.new("ShaderNodeBump"); b1.inputs["Strength"].default_value = 0.9; b1.inputs["Distance"].default_value = 0.35
    n2 = nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 60.0; n2.inputs["Detail"].default_value = 2.0; b2 = nodes.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = 0.35; b2.inputs["Distance"].default_value = 0.05
    links.new(n1.outputs["Fac"], b1.inputs["Height"]); links.new(n2.outputs["Fac"], b2.inputs["Height"]); links.new(b1.outputs["Normal"], b2.inputs["Normal"]); links.new(b2.outputs["Normal"], sb.inputs["Normal"]); return sm
def rock_mat():
    def img(nodes, links, file, scale, srgb=True):
        im = bpy.data.images.load(os.path.join(ASSETS, file), check_existing=True); im.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
        t = nodes.new("ShaderNodeTexImage"); t.image = im; t.projection = 'BOX'; t.projection_blend = 0.25; tc = nodes.new("ShaderNodeTexCoord"); mp = nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale)
        links.new(tc.outputs["Object"], mp.inputs["Vector"]); links.new(mp.outputs["Vector"], t.inputs["Vector"]); return t.outputs["Color"]
    rm, nodes, links = new_mat("rock"); rb = nodes["Principled BSDF"]; outn = [n_ for n_ in nodes if n_.type == 'OUTPUT_MATERIAL'][0]
    links.new(img(nodes, links, "rock_boulder_dry_diff.jpg", 1 / 130.0), rb.inputs["Base Color"]); rb.inputs["Roughness"].default_value = 0.78
    bpn = nodes.new("ShaderNodeBump"); bpn.inputs["Strength"].default_value = 0.9; bpn.inputs["Distance"].default_value = 2.0; links.new(img(nodes, links, "rock_boulder_dry_disp.jpg", 1 / 130.0, False), bpn.inputs["Height"]); links.new(bpn.outputs["Normal"], rb.inputs["Normal"])
    sn2 = nodes.new("ShaderNodeBsdfPrincipled"); sn2.inputs["Base Color"].default_value = (0.90, 0.92, 0.96, 1); sn2.inputs["Roughness"].default_value = 0.5; sn2.inputs["Subsurface Weight"].default_value = 0.6; sn2.inputs["Subsurface Radius"].default_value = (0.5, 0.7, 1.0)
    geo = nodes.new("ShaderNodeNewGeometry"); sp = nodes.new("ShaderNodeSeparateXYZ"); links.new(geo.outputs["Normal"], sp.inputs[0]); nz_ = nodes.new("ShaderNodeTexNoise"); nz_.inputs["Scale"].default_value = 0.08
    ad = nodes.new("ShaderNodeMath"); ad.operation = 'ADD'; links.new(sp.outputs["Z"], ad.inputs[0]); mu = nodes.new("ShaderNodeMath"); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = 0.5; mu.inputs[2].default_value = -0.25; links.new(nz_.outputs["Fac"], mu.inputs[0]); links.new(mu.outputs[0], ad.inputs[1])
    mr = nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.48; mr.inputs["From Max"].default_value = 0.62; links.new(ad.outputs[0], mr.inputs["Value"])
    mxs = nodes.new("ShaderNodeMixShader"); links.new(mr.outputs["Result"], mxs.inputs[0]); links.new(rb.outputs[0], mxs.inputs[1]); links.new(sn2.outputs[0], mxs.inputs[2]); links.new(mxs.outputs[0], outn.inputs["Surface"]); return rm
def catcher(size=4000.0, z=0.0):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z)); o = bpy.context.active_object; o.is_shadow_catcher = True; return o
def periodic_noise(n, sig_x, sig_y, seed):
    """white noise blurred with a Gaussian of the given widths (in cells); wraps at the edges"""
    w = np.random.default_rng(seed).normal(0, 1, (n, n)); fx = np.fft.fftfreq(n)[:, None]; fy = np.fft.fftfreq(n)[None, :]
    f = np.fft.ifft2(np.fft.fft2(w) * np.exp(-2 * (math.pi ** 2) * ((fx * sig_x) ** 2 + (fy * sig_y) ** 2))).real; return f / f.std()
def rotate_field(n, sig_along, sig_across, ang, seed):
    """as periodic_noise, but stretched along a direction ang from the x axis"""
    w = np.random.default_rng(seed).normal(0, 1, (n, n)); fx = np.fft.fftfreq(n)[:, None]; fy = np.fft.fftfreq(n)[None, :]; ca, sa = math.cos(ang), math.sin(ang); fu = fx * ca + fy * sa; fv = -fx * sa + fy * ca
    f = np.fft.ifft2(np.fft.fft2(w) * np.exp(-2 * (math.pi ** 2) * ((fu * sig_along) ** 2 + (fv * sig_across) ** 2))).real; return f / f.std()

# ---- light and sky, as in the still
w = sc.world or bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; wt = w.node_tree
for nd in list(wt.nodes): wt.nodes.remove(nd)
wo = wt.nodes.new("ShaderNodeOutputWorld"); bg = wt.nodes.new("ShaderNodeBackground"); tcw = wt.nodes.new("ShaderNodeTexCoord"); env = wt.nodes.new("ShaderNodeTexEnvironment"); mpw = wt.nodes.new("ShaderNodeMapping")
env.image = bpy.data.images.load(os.path.join(ASSETS, os.environ.get("HDRI", "horn-koppe_snow_8k.hdr" if KIND == "backdrop" else "horn-koppe_snow_4k.hdr")), check_existing=True); mpw.inputs["Rotation"].default_value = (0, 0, math.radians(float(os.environ.get("HROT", -36))))
cl = wt.nodes.new("ShaderNodeVectorMath"); cl.operation = 'MINIMUM'; cl.inputs[1].default_value = (30, 30, 30)
wt.links.new(tcw.outputs["Generated"], mpw.inputs["Vector"]); wt.links.new(mpw.outputs["Vector"], env.inputs["Vector"]); wt.links.new(env.outputs["Color"], cl.inputs[0]); wt.links.new(cl.outputs[0], bg.inputs["Color"])
bg.inputs["Strength"].default_value = float(os.environ.get("SKY", 0.85)); wt.links.new(bg.outputs[0], wo.inputs["Surface"])
SUND = Vector([float(v) for v in os.environ.get("SUNDIR", "-0.90,0.25,-0.36").split(",")]).normalized()
sl = bpy.data.lights.new("sun", 'SUN'); sl.energy = float(os.environ.get("SUN", 5.0)); sl.color = (1.0, 0.90, 0.76); sl.angle = math.radians(1.2)
so = bpy.data.objects.new("sun", sl); so.rotation_euler = SUND.to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so)
sc.unit_settings.system = 'METRIC'; sc.unit_settings.scale_length = 0.005
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co; cam.clip_start = 1; cam.clip_end = 60000
def chase_cam(center, width, el):
    """orthographic camera behind (toward -y) and above the point, looking forward and down"""
    dv = np.array([0.0, -math.cos(el), math.sin(el)]); cam.type = 'ORTHO'; cam.ortho_scale = width; co.location = tuple(np.asarray(center, float) + dv * 3000.0); co.rotation_euler = Vector(tuple(-dv)).to_track_quat('-Z', 'Y').to_euler()
def anchor(center, width, el, RX, RY, pt=(0.0, 0.0, 0.0)):
    """where a world point lands in the picture, as fractions from the left and from the top"""
    d = np.asarray(pt, float) - np.asarray(center, float); up = np.array([0.0, math.sin(el), math.cos(el)]); return [0.5 + d[0] / width, 0.5 - (d @ up) / (width * RY / RX)]
meta = {}; transparent = True

if KIND in ("ground", "trail"):
    # ---- wind-carved snow seen from straight above.  The tile is 300 units square; the strip is 75 wide with the runway down the middle
    N = 768; P = 300.0; cell = P / N; ang = math.atan2(0.6, 0.8)
    mod = (periodic_noise(N, 45 / cell, 45 / cell, 11 + SEED) * 0.35 + 0.5).clip(0, 1)
    H = 0.95 * rotate_field(N, 13.0 / cell, 2.9 / cell, ang, 21 + SEED) * 0.55 * (0.35 + 1.3 * mod) + 0.35 * rotate_field(N, 3.6 / cell, 1.0 / cell, ang, 31 + SEED) * 0.5 + 0.9 * periodic_noise(N, 70 / cell, 70 / cell, 41 + SEED)
    H = H + 0.13 * periodic_noise(N, 0.8 / cell, 0.8 / cell, 51 + SEED)
    if KIND == "trail":
        xs_ = (np.arange(N) + 0.5) * cell - P / 2; wv = xs_[:, None] + 1.6 * np.sin(2 * math.pi * (np.arange(N)[None, :] / N) * 2) + 0.8 * np.sin(2 * math.pi * (np.arange(N)[None, :] / N) * 5 + 1.0)
        tr = np.exp(-(wv / 4.6) ** 2); prn = periodic_noise(N, 0.85 / cell, 0.85 / cell, 61) * 0.5
        H = H * (1 - 0.7 * tr) - 1.15 * tr + 0.30 * np.exp(-((np.abs(wv) - 7.5) / 2.0) ** 2) - 0.55 * tr * smooth(0.10, 0.75, prn)
    pad = 96; Hp = np.pad(H, pad, mode='wrap'); xs = (np.arange(N + 2 * pad) - pad + 0.5) * cell - P / 2; grid(xs, xs, Hp, snow_mat(), "snow")
    cam.type = 'ORTHO'; co.location = (0, 0, 800); co.rotation_euler = (0, 0, 0); transparent = False
    if KIND == "ground": cam.ortho_scale = P; RX = RY = int(os.environ.get("RES", 1024))
    else: cam.ortho_scale = P; RY = int(os.environ.get("RES", 1024)); RX = RY // 4; cam.sensor_fit = 'VERTICAL'
    meta = dict(units=P, units_wide=P * RX / RY)
elif KIND in ("rock", "stone"):
    stone = KIND == "stone"; r = float(os.environ.get("R", 17.0 if stone else 40.0)); off = np.array([rng.uniform(-900, 900), rng.uniform(-900, 900), 0.0])
    tex = bpy.data.textures.new("rk", type='CLOUDS'); tex.noise_scale = 26.0
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6 if not stone else 5, radius=r, location=tuple(off + np.array([0, 0, 1.5 if stone else r * 0.12]))); o = bpy.context.active_object
    o.scale = (1.18, 1.0, 0.46) if stone else (1.35 + 0.25 * rng.uniform(-1, 1), 1.0, 0.62 + 0.14 * rng.uniform(-1, 1)); o.rotation_euler = (0, 0, rng.uniform(0, 6.28)); bpy.ops.object.shade_smooth(); o.data.materials.append(rock_mat())
    md = o.modifiers.new("d", 'DISPLACE'); md.texture = tex; md.texture_coords = 'GLOBAL'; md.strength = r * (0.16 if stone else 0.42)
    if stone:
        width = 3.4 * r; RX, RY = 384, 224; ctr = off + np.array([0.0, 0.0, 0.2 * r])
    else:
        catcher(z=0.0).location = (off[0], off[1], 0.0); width = 7.4 * r; RX, RY = 1280, 544; ctr = off + np.array([-1.25 * r, 0.0, 0.42 * r])
    chase_cam(ctr, width, EL); meta = dict(anchor=anchor(ctr, width, EL, RX, RY, off), units_wide=width, r=r)
elif KIND == "drift":
    xs = np.arange(-190.0, 190.01, 0.9); ys = np.arange(-70.0, 95.01, 0.9); X, Y = np.meshgrid(xs, ys, indexing='ij'); n = len(xs)
    crest = 44.0 * (0.80 + 0.20 * np.interp(xs, np.linspace(-190, 190, 16), rng.uniform(-1, 1, 16)))[:, None]; wob = 7.0 * np.sin(xs / 46.0 + SEED)[:, None] + 3.0 * np.sin(xs / 17.0 + 2.0 * SEED)[:, None]
    yy = Y - wob; prof = np.where(yy < 0, np.exp(-(np.abs(yy) / 11.0) ** 2.6), np.exp(-(yy / 40.0) ** 2)); Z = crest * prof * smooth(188, 120, np.abs(X)) + 0.6 * np.sin(X / 5.3 + Y / 3.1) * prof
    # only the raised part is kept, so the picture has no flat slab round the drift
    nx_, ny_ = X.shape; ii, jj = np.meshgrid(np.arange(nx_ - 1), np.arange(ny_ - 1), indexing='ij'); keep = (np.minimum(np.minimum(Z[:-1, :-1], Z[1:, :-1]), np.minimum(Z[:-1, 1:], Z[1:, 1:])) > 0.25).ravel(); v0 = (ii * ny_ + jj).ravel()[keep]
    mesh_np("drift", np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1), np.stack([v0, v0 + ny_, v0 + ny_ + 1, v0 + 1], 1), snow_mat()); catcher(z=0.02); width = 420.0; RX, RY = 1536, 512; ctr = np.array([-14.0, 0.0, 20.0])
    chase_cam(ctr, width, EL); meta = dict(anchor=anchor(ctr, width, EL, RX, RY), units_wide=width, crest=44.0)
elif KIND == "sedge":
    KS = 9; sp_, sr_, scol = [], [], []
    for _ in range(int(rng.integers(16, 26))):
        b0 = np.array([rng.normal(0, 2.2), rng.normal(0, 2.2), -0.4]); L = rng.uniform(10, 30); az_ = rng.uniform(0, 6.283); lean = rng.uniform(0.05, 0.55)
        dd = np.array([math.cos(az_) * lean + 0.10, math.sin(az_) * lean, 1.0]); dd /= np.linalg.norm(dd); bend = rng.uniform(0.02, 0.13); pp_ = [b0]
        for k in range(1, KS): dd = dd + np.array([math.cos(az_) * bend + 0.02, math.sin(az_) * bend, -bend * 0.9 * k / KS]); dd /= np.linalg.norm(dd); pp_.append(pp_[-1] + dd * L / (KS - 1))
        sp_.append(pp_); sr_.append(rng.uniform(0.09, 0.16) * (1 - 0.75 * (np.arange(KS) / (KS - 1)))); scol.append(np.tile(np.array([0.52, 0.39, 0.18]) * rng.uniform(0.6, 1.3), (KS, 1)))
    Pn, Rn, Cn = np.array(sp_), np.array(sr_), np.array(scol); nn, kk = Pn.shape[:2]; cu = bpy.data.hair_curves.new("sedge"); cu.add_curves([kk] * nn); cu.attributes["position"].data.foreach_set("vector", Pn.reshape(-1, 3).ravel().astype(np.float32))
    ra = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", Rn.ravel().astype(np.float32))
    fc = cu.attributes.new("fcol", "FLOAT_COLOR", "POINT"); fc.data.foreach_set("color", np.concatenate([Cn.reshape(-1, 3), np.ones((nn * kk, 1))], 1).ravel().astype(np.float32))
    m, nodes, links = new_mat("sedge")
    for nd in list(nodes):
        if nd.type != 'OUTPUT_MATERIAL': nodes.remove(nd)
    outn = [nd for nd in nodes if nd.type == 'OUTPUT_MATERIAL'][0]; hb = nodes.new("ShaderNodeBsdfHairPrincipled"); hb.parametrization = 'COLOR'; a_ = nodes.new("ShaderNodeAttribute"); a_.attribute_name = "fcol"
    links.new(a_.outputs["Color"], hb.inputs["Color"]); hb.inputs["Roughness"].default_value = 0.55; hb.inputs["Radial Roughness"].default_value = 0.8; links.new(hb.outputs[0], outn.inputs["Surface"])
    ob = bpy.data.objects.new("sedge", cu); sc.collection.objects.link(ob); cu.materials.append(m); catcher(z=0.0); sc.cycles_curves.shape = 'THICK'
    width = 96.0; RX, RY = 512, 256; ctr = np.array([-22.0, 0.0, 11.0]); chase_cam(ctr, width, EL); meta = dict(anchor=anchor(ctr, width, EL, RX, RY), units_wide=width)
elif KIND == "backdrop":
    hfov = math.radians(60.0); RX, RY = 1536, 512; pitch = math.radians(6.0); cam.type = 'PERSP'; cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36.0; cam.lens = 18.0 / math.tan(hfov / 2)
    co.location = (0, 0, 50.0); co.rotation_euler = Vector((0.0, math.cos(pitch), math.sin(pitch))).to_track_quat('-Z', 'Y').to_euler(); transparent = False
    meta = dict(hfov=60.0, pitch=6.0, vfov=math.degrees(2 * math.atan(math.tan(hfov / 2) * RY / RX)))

sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02
cy.max_bounces = 8; cy.diffuse_bounces = 3; cy.glossy_bounces = 4; cy.transmission_bounces = 8; cy.volume_bounces = 0; cy.transparent_max_bounces = 32; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.resolution_x = RX; sc.render.resolution_y = RY; sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'; sc.render.film_transparent = transparent; sc.render.filepath = OUT
sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(os.environ.get("EXPO", -0.45))
meta.update(kind=KIND, size=[RX, RY], el=math.degrees(EL)); json.dump(meta, open(os.path.splitext(OUT)[0] + ".json", "w"))
bpy.ops.render.render(write_still=True); print("rendered", OUT)
