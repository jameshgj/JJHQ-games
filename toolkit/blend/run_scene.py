# Concept still for a second game: lifelike lemmings running into the screen across the spring snow, seen from behind and above.
# The animals are the four-legged rig from lemming2.py, built once per animal at its own point in the stride and set down along a trodden trail.
#   RES=360 SPP=12 LOD=0.3 OUT=out/run/test.png python3 run_scene.py        quick look
#   RES=1000 SPP=40 OUT=out/run/run.png python3 run_scene.py                 the still (about 20 minutes)
import os, sys, math, json, numpy as np, bpy
from mathutils import Vector
from scipy.ndimage import map_coordinates
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); ASSETS = os.environ.get("ASSETS", os.path.join(HERE, "..", "assets"))
RES = int(os.environ.get("RES", 360)); SPP = int(os.environ.get("SPP", 12)); OUT = os.environ.get("OUT", os.path.join(HERE, "..", "out", "run", "test.png")); LOD = float(os.environ.get("LOD", 1.0))
ASPECT = float(os.environ.get("ASPECT", 19.5 / 9)); os.makedirs(os.path.dirname(OUT), exist_ok=True); CACHE = os.path.join(os.path.dirname(OUT), "cache"); os.makedirs(CACHE, exist_ok=True)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
_NZ = [np.random.default_rng(500 + i).random((256, 256)) for i in range(8)]
def vn(x, y, scale, i):
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); shp = x.shape
    return (map_coordinates(_NZ[i], [np.mod(x.ravel() / scale, 256.0), np.mod(y.ravel() / scale, 256.0)], order=3, mode='grid-wrap') - 0.5).reshape(shp)

# ================================================================= the land: X to the right, Y ahead, Z up; 1 unit = 5 mm
def trail_x(y): y = np.asarray(y, float); return -18.0 + 52.0 * np.tanh((y + 10.0) / 120.0) + 5.0 * np.sin(y / 95.0) * smooth(150.0, 400.0, y)      # comes in from the lower left, swings right, then runs on ahead
STREAM_Y0 = float(os.environ.get("STREAM", 262.0))
def stream_y(x): return STREAM_Y0 + 26.0 * np.sin(np.asarray(x, float) / 170.0 + 0.6) + 70.0 * vn(x, 9.1, 420, 2)
def base(x, y): return 12.0 * vn(x, y, 800, 0) + 4.0 * vn(x, y, 230, 1) + 1.1 * vn(x, y, 61, 2)
def land(x, y, fine=True):
    x = np.asarray(x, float); y = np.asarray(y, float); g = base(x, y)
    u = x * 0.8 + y * 0.6; v = y * 0.8 - x * 0.6; g = g + 0.95 * vn(u * 0.22, v, 8.5, 5) * (0.35 + 1.3 * (vn(x, y, 140, 1) + 0.5)) + 0.35 * vn(u * 0.5, v, 2.6, 2)            # wind ridges
    if fine: g = g + 0.16 * vn(x, y, 0.9, 3) + 0.07 * vn(x, y, 0.33, 4)
    w = x - trail_x(y); tr = np.exp(-(w / 4.6) ** 2); g = g - 1.15 * tr + 0.30 * np.exp(-((np.abs(w) - 7.5) / 2.0) ** 2)                      # the runway, trodden down, with a soft kerb
    if fine: g = g - 0.55 * tr * smooth(0.10, 0.32, vn(x, y, 2.3, 7)) + 0.12 * tr * vn(x, y, 0.8, 3)                                             # many small prints
    ds = np.abs(y - stream_y(x)); hw = 58.0 + 20.0 * (vn(x, 0.0, 190, 4) + 0.5); bank = smooth(hw + 9.0, hw - 3.0, ds); g = g - 8.5 * bank + 1.0 * np.exp(-((ds - hw - 12.0) / 7.0) ** 2)
    return g, tr, bank

# ================================================================= Blender scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
def mesh_np(name, V, F, mat=None, attrs=None):
    F = np.asarray(F); nf, kk = F.shape; me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set("co", np.asarray(V, np.float32).ravel())
    me.loops.add(nf * kk); me.loops.foreach_set("vertex_index", np.ascontiguousarray(F, np.int32).ravel())
    me.polygons.add(nf); me.polygons.foreach_set("loop_start", np.arange(0, nf * kk, kk, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(nf, kk, np.int32))
    me.update(calc_edges=True); me.validate(); me.shade_smooth()
    for k, v in (attrs or {}).items(): a = me.attributes.new(k, 'FLOAT', 'POINT'); a.data.foreach_set("value", np.ascontiguousarray(v, np.float32))
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    if mat is not None: me.materials.append(mat)
    return ob
def new_mat(name): m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links
def axis(lo_f, hi_f, step, lo, hi, ratio=1.09):
    a_ = list(np.arange(lo_f, hi_f + 1e-6, step)); s_ = step; x_ = a_[-1]
    while x_ < hi: s_ *= ratio; x_ += s_; a_.append(x_)
    s_ = step; x_ = lo_f; pre = []
    while x_ > lo: s_ *= ratio; x_ -= s_; pre.append(x_)
    return np.array(pre[::-1] + a_)
CAMY = float(os.environ.get("CAMBACK", 95.0)); CAMZ = float(os.environ.get("CAMH", 50.0)); PITCH = float(os.environ.get("PITCH", 22.0))
dl = [18.0]
while dl[-1] < 16000.0: dl.append(dl[-1] + float(np.clip(0.000017 * dl[-1] ** 2, 0.4, 0.012 * dl[-1])))
dl = np.array(dl); tl_ = np.linspace(-0.34, 0.62, int(os.environ.get("COLS", 480))); X = float(os.environ.get("CAMX", -30.0)) + tl_[:, None] * dl[None, :]; Y = np.broadcast_to(dl[None, :] - CAMY, X.shape).copy()
Z, TR, BK = land(X, Y); nx, ny = X.shape; ii, jj = np.meshgrid(np.arange(nx - 1), np.arange(ny - 1), indexing='ij'); v0 = (ii * ny + jj).ravel()
sm, nodes, links = new_mat("snow"); sb = nodes["Principled BSDF"]
at = nodes.new("ShaderNodeAttribute"); at.attribute_name = "tr"; mixc = nodes.new("ShaderNodeMix"); mixc.data_type = 'RGBA'
mixc.inputs[6].default_value = (0.89, 0.92, 0.96, 1); mixc.inputs[7].default_value = (0.74, 0.80, 0.90, 1); links.new(at.outputs["Fac"], mixc.inputs[0]); links.new(mixc.outputs[2], sb.inputs["Base Color"])
sb.inputs["Roughness"].default_value = 0.42; sb.inputs["Subsurface Weight"].default_value = 0.7; sb.inputs["Subsurface Radius"].default_value = (0.55, 0.8, 1.15); sb.inputs["Subsurface Scale"].default_value = 0.6
n1 = nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 3.2; n1.inputs["Detail"].default_value = 12.0; b1 = nodes.new("ShaderNodeBump"); b1.inputs["Strength"].default_value = 0.9; b1.inputs["Distance"].default_value = 0.35
n2 = nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 60.0; n2.inputs["Detail"].default_value = 2.0; b2 = nodes.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = 0.35; b2.inputs["Distance"].default_value = 0.05     # the glitter of coarse spring snow
links.new(n1.outputs["Fac"], b1.inputs["Height"]); links.new(n2.outputs["Fac"], b2.inputs["Height"]); links.new(b1.outputs["Normal"], b2.inputs["Normal"]); links.new(b2.outputs["Normal"], sb.inputs["Normal"])
mesh_np("snow", np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1), np.stack([v0, v0 + ny, v0 + ny + 1, v0 + 1], 1), sm, dict(tr=np.clip(TR.ravel() * (1 - BK.ravel()), 0, 1)))
print("snow verts", nx * ny); sys.stdout.flush()
# ---- meltwater: a ribbon of dark water lying in the stream bed
sx_ = np.linspace(-2600, 2600, 400); sy_ = stream_y(sx_); wz = base(sx_, sy_) - 6.6; off = np.linspace(-130, 130, 9)
WV = np.stack([np.repeat(sx_, 9), (sy_[:, None] + off[None, :]).ravel(), np.repeat(wz, 9)], 1); i2, j2 = np.meshgrid(np.arange(399), np.arange(8), indexing='ij'); w0 = (i2 * 9 + j2).ravel()
wm, nodes, links = new_mat("water"); wb = nodes["Principled BSDF"]; wb.inputs["Base Color"].default_value = (0.008, 0.03, 0.055, 1); wb.inputs["Roughness"].default_value = 0.22; wb.inputs["Specular IOR Level"].default_value = 0.22
nw = nodes.new("ShaderNodeTexNoise"); nw.inputs["Scale"].default_value = 0.16; nw.inputs["Detail"].default_value = 4.0; bw = nodes.new("ShaderNodeBump"); bw.inputs["Strength"].default_value = 0.5; bw.inputs["Distance"].default_value = 1.6
links.new(nw.outputs["Fac"], bw.inputs["Height"]); links.new(bw.outputs["Normal"], wb.inputs["Normal"]); mesh_np("water", WV, np.stack([w0, w0 + 9, w0 + 10, w0 + 1], 1), wm)
# ---- boulders with snow lying on top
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
mxs = nodes.new("ShaderNodeMixShader"); links.new(mr.outputs["Result"], mxs.inputs[0]); links.new(rb.outputs[0], mxs.inputs[1]); links.new(sn2.outputs[0], mxs.inputs[2]); links.new(mxs.outputs[0], outn.inputs["Surface"])
tex = bpy.data.textures.new("rk", type='CLOUDS'); tex.noise_scale = 26.0
ROCKS = [(-86, 92, 19), (112, 228, 27), (-175, 500, 55), (215, 590, 70), (-50, 930, 80), (340, 1250, 140), (-520, 1500, 200), (150, 2300, 220), (900, 3200, 340), (-1300, 3600, 420)]
for (x_, y_, r_) in ROCKS:
    zz = float(land(np.array([x_]), np.array([y_]), False)[0][0]); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=r_, location=(x_, y_, zz + r_ * 0.12)); o = bpy.context.active_object
    o.scale = (1.35, 1.0, 0.62); o.rotation_euler = (0, 0, x_ * 0.37); bpy.ops.object.shade_smooth(); o.data.materials.append(rm); md = o.modifiers.new("d", 'DISPLACE'); md.texture = tex; md.strength = r_ * 0.42
# ---- dry sedge and dwarf willow twigs standing through the snow
rng = np.random.default_rng(8); KS = 9; sp_, sr_, scol = [], [], []
def hair_curves(name, P, R, C, rough=0.55):
    n, k = P.shape[:2]; cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n); cu.attributes["position"].data.foreach_set("vector", P.reshape(-1, 3).ravel().astype(np.float32))
    ra = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", R.ravel().astype(np.float32))
    fc = cu.attributes.new("fcol", "FLOAT_COLOR", "POINT"); fc.data.foreach_set("color", np.concatenate([C.reshape(-1, 3), np.ones((n * k, 1))], 1).ravel().astype(np.float32))
    m, nodes, links = new_mat(name)
    for nd in list(nodes):
        if nd.type != 'OUTPUT_MATERIAL': nodes.remove(nd)
    outn = [nd for nd in nodes if nd.type == 'OUTPUT_MATERIAL'][0]; hb = nodes.new("ShaderNodeBsdfHairPrincipled"); hb.parametrization = 'COLOR'; a_ = nodes.new("ShaderNodeAttribute"); a_.attribute_name = "fcol"
    links.new(a_.outputs["Color"], hb.inputs["Color"]); hb.inputs["Roughness"].default_value = rough; hb.inputs["Radial Roughness"].default_value = 0.8; links.new(hb.outputs[0], outn.inputs["Surface"])
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob); cu.materials.append(m); return ob
clumps = [(-26, 38), (24, 96), (-30, 150), (34, 205), (-66, 235), (-22, 450), (26, 520), (-52, 250), (80, 430), (-140, 300), (150, 255), (70, 700), (-110, 760), (200, 640), (-260, 520), (300, 1100), (-60, 1200), (120, 1500)]
for (cx, cy) in clumps:
    cx = cx + float(trail_x(cy)) * (abs(cx) < 60)
    if abs(cy - float(stream_y(cx))) < 60: continue
    for _ in range(int(rng.integers(12, 24))):
        b0 = np.array([cx + rng.normal(0, 2.2), cy + rng.normal(0, 2.2), 0.0]); b0[2] = float(land(b0[:1], b0[1:2], False)[0][0]) - 0.4; L = rng.uniform(10, 30); az_ = rng.uniform(0, 6.283); lean = rng.uniform(0.05, 0.55)
        dd = np.array([math.cos(az_) * lean + 0.10, math.sin(az_) * lean, 1.0]); dd /= np.linalg.norm(dd); bend = rng.uniform(0.02, 0.13); pp_ = [b0]
        for k in range(1, KS): dd = dd + np.array([math.cos(az_) * bend + 0.02, math.sin(az_) * bend, -bend * 0.9 * k / KS]); dd /= np.linalg.norm(dd); pp_.append(pp_[-1] + dd * L / (KS - 1))
        sp_.append(pp_); sr_.append(rng.uniform(0.09, 0.16) * (1 - 0.75 * (np.arange(KS) / (KS - 1)))); scol.append(np.tile(np.array([0.52, 0.39, 0.18]) * rng.uniform(0.6, 1.3), (KS, 1)))
hair_curves("sedge", np.array(sp_), np.array(sr_), np.array(scol))
# ---- a fallen birch across the stream, where the trail meets the water
ty = 300.0
for _ in range(40): ty = float(stream_y(trail_x(ty)))
tx = float(trail_x(ty)); zb = float(base(tx, ty)) + 6.6
wz0 = float(base(tx, ty)) - 6.6; STONES = [(tx + dx_, ty + dy_, 17.0 + dr_) for dx_, dy_, dr_ in ((-3.0, -57.0, 1.0), (4.0, -19.0, -1.0), (-2.0, 19.0, 2.0), (3.0, 57.0, 0.0))]
for (x_, y_, r_) in STONES:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=r_, location=(x_, y_, wz0 + 1.5)); o = bpy.context.active_object; o.scale = (1.18, 1.0, 0.46); o.rotation_euler = (0, 0, x_ * 0.9)
    bpy.ops.object.shade_smooth(); o.data.materials.append(rm); md = o.modifiers.new("d", 'DISPLACE'); md.texture = tex; md.strength = r_ * 0.16
def stone_at(y):
    k = int(np.argmin([abs(y - s_[1]) for s_ in STONES])); return STONES[k] if abs(y - STONES[k][1]) < 16.0 else None
if os.environ.get("LOG") == "1":
    bm, nodes, links = new_mat("birch"); bb = nodes["Principled BSDF"]; tc = nodes.new("ShaderNodeTexCoord"); mp = nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.9, 0.9, 0.06)
    nb = nodes.new("ShaderNodeTexNoise"); nb.inputs["Scale"].default_value = 1.0; nb.inputs["Detail"].default_value = 3.0; links.new(tc.outputs["Object"], mp.inputs["Vector"]); links.new(mp.outputs["Vector"], nb.inputs["Vector"])
    rp = nodes.new("ShaderNodeValToRGB"); rp.color_ramp.elements[0].position = 0.40; rp.color_ramp.elements[0].color = (0.035, 0.03, 0.028, 1); rp.color_ramp.elements[1].position = 0.52; rp.color_ramp.elements[1].color = (0.80, 0.78, 0.73, 1)
    links.new(nb.outputs["Fac"], rp.inputs["Fac"]); links.new(rp.outputs["Color"], bb.inputs["Base Color"]); bb.inputs["Roughness"].default_value = 0.6
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=6.5, depth=230.0, location=(tx - 4.0, ty, zb)); o = bpy.context.active_object; o.rotation_euler = (math.radians(90), 0, math.radians(-7)); bpy.ops.object.shade_smooth(); o.data.materials.append(bm)

# ================================================================= the lemmings: built by the real rig, once each
src = open(os.path.join(HERE, "lemming2.py")).read().split("\n")
def block(a, b): return "\n".join(src[a - 1:b])
def find(marker): return [i for i, l in enumerate(src) if l.startswith("# =====") and (" " + marker) in l][0] + 1
L_GEO, L_NOISE, L_SNOW, L_COAT, L_FUR, L_HELP, L_ANIMAL, L_BONES = [find(m) for m in ("geometry from the rig", "noise", "snow that remembers", "coat pattern", "fur strands", "Blender helpers", "the animal", "bones")]
def lemming(pos_xy, heading, phi, nhair, hairw):
    """one animal at pos_xy, heading in radians (0 = straight ahead), at point phi of its stride"""
    cache = os.path.join(CACHE, "rest_%d" % nhair); os.environ.update(VIEW="sprite", FUR="1", PHI=str(phi), NHAIR=str(nhair), FURCACHE=cache, HAIRW=str(hairw))
    ns = {"__file__": os.path.join(HERE, "lemming2.py")}; exec(block(1, L_SNOW - 1), ns); exec(block(L_COAT, L_HELP - 1), ns)
    exec("\n".join(l for l in block(L_HELP, L_ANIMAL - 1).split("\n") if "bpy.data.objects.remove" not in l), ns)
    th = math.pi / 2 + heading; c_, s_ = math.cos(th), math.sin(th); zz = float(land(np.array([pos_xy[0]]), np.array([pos_xy[1]]), False)[0][0]) - 0.05
    st_ = stone_at(pos_xy[1])
    if st_ is not None: zz = wz0 + 1.5 + 0.46 * st_[2] + 0.5
    def Bx(p): p = np.asarray(p, float); x, y, z = p[..., 0], p[..., 2], p[..., 1]; return np.stack([c_ * x - s_ * y + pos_xy[0], s_ * x + c_ * y + pos_xy[1], z + zz], -1)
    ns["B"] = Bx; before = set(o.name for o in bpy.data.objects); exec(block(L_ANIMAL, L_BONES - 1), ns)
    for o in bpy.data.objects:
        if o.name not in before and o.name.startswith("nose"): o.rotation_euler = (0, 0, th)
BAND = [(0.0, 0.0, 0.10, 120000, 1.0), (40.0, 6.0, 0.62, 100000, 1.0), (72.0, -5.0, 0.33, 90000, 1.05), (112.0, 3.0, 0.85, 80000, 1.15), (152.0, -3.0, 0.45, 64000, 1.3),
        (ty - 57.0, 0.0, 0.20, 52000, 1.5), (ty + 19.0, 0.0, 0.70, 42000, 1.75), (ty + 104.0, 2.0, 0.05, 34000, 2.0), (ty + 178.0, -3.0, 0.40, 28000, 2.3), (-34.0, -2.0, 0.55, 120000, 1.0, 44.0)]
for (yy, dx, phi, nh, hw, *ov) in BAND[:int(os.environ.get("NBAND", 10))]:
    x0 = float(trail_x(yy)) + dx; hd = -math.atan2(float(trail_x(yy + 8.0) - trail_x(yy - 8.0)), 16.0); n_ = max(8000, int(nh * LOD))
    if ov: hd = -math.radians(ov[0])
    if stone_at(yy) is not None: x0 = stone_at(yy)[0]
    lemming((x0, yy), hd, phi, n_, hw * math.sqrt(nh / n_)); print("lemming at", yy, n_); sys.stdout.flush()
# ---- the shadow of a hunting owl crossing the snow: a flat shape high overhead, out of frame, that only casts a shadow
SUND = Vector([float(v) for v in os.environ.get("SUNDIR", "-0.90,0.25,-0.36").split(",")]).normalized()
if os.environ.get("OWL", "0") == "1":
    half = [(0, 62), (9, 58), (13, 48), (15, 36), (40, 44), (75, 46), (108, 40), (134, 34), (147, 22), (151, 30), (155, 14), (159, 22), (161, 4), (164, 12), (163, -6), (150, -16), (120, -22), (85, -28), (50, -34), (24, -40), (20, -58), (26, -78), (14, -84), (0, -86)]
    pts = half + [(-x_, y_) for x_, y_ in half[::-1][1:-1]]; ox, oy = [float(v) for v in os.environ.get("OWLAT", "-72,255").split(",")]; hgt = 900.0; ang = math.radians(float(os.environ.get("OWLROT", 28)))
    foot = np.array([ox, oy, float(base(ox, oy))]); cen = foot - np.array(SUND) * (hgt / -SUND.z); ca, sa = math.cos(ang), math.sin(ang)
    me = bpy.data.meshes.new("owl"); me.from_pydata([(cen[0] + ca * x_ - sa * y_, cen[1] + sa * x_ + ca * y_, cen[2]) for x_, y_ in pts], [], [list(range(len(pts)))]); me.update()
    oo = bpy.data.objects.new("owl", me); sc.collection.objects.link(oo); oo.visible_camera = False; oo.visible_glossy = False; oo.visible_diffuse = False
# ---- light: the photographed winter sky, turned so the forest ridge is ahead and the low sun comes from the side
w = sc.world or bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; wt = w.node_tree
for nd in list(wt.nodes): wt.nodes.remove(nd)
wo = wt.nodes.new("ShaderNodeOutputWorld"); bg = wt.nodes.new("ShaderNodeBackground"); tcw = wt.nodes.new("ShaderNodeTexCoord"); env = wt.nodes.new("ShaderNodeTexEnvironment"); mpw = wt.nodes.new("ShaderNodeMapping")
env.image = bpy.data.images.load(os.path.join(ASSETS, os.environ.get("HDRI", "horn-koppe_snow_8k.hdr")), check_existing=True); mpw.inputs["Rotation"].default_value = (0, 0, math.radians(float(os.environ.get("HROT", -36))))
cl = wt.nodes.new("ShaderNodeVectorMath"); cl.operation = 'MINIMUM'; cl.inputs[1].default_value = (30, 30, 30)
wt.links.new(tcw.outputs["Generated"], mpw.inputs["Vector"]); wt.links.new(mpw.outputs["Vector"], env.inputs["Vector"]); wt.links.new(env.outputs["Color"], cl.inputs[0]); wt.links.new(cl.outputs[0], bg.inputs["Color"])
bg.inputs["Strength"].default_value = float(os.environ.get("SKY", 0.85)); wt.links.new(bg.outputs[0], wo.inputs["Surface"])
sl = bpy.data.lights.new("sun", 'SUN'); sl.energy = float(os.environ.get("SUN", 5.0)); sl.color = (1.0, 0.90, 0.76); sl.angle = math.radians(1.2)
so = bpy.data.objects.new("sun", sl); so.rotation_euler = SUND.to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so)
# ---- camera: behind and above the last animals, looking along the trail
sc.unit_settings.system = 'METRIC'; sc.unit_settings.scale_length = 0.005
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
z0 = float(land(np.array([0.0]), np.array([-CAMY]), False)[0][0]); cpos = np.array([float(os.environ.get("CAMX", -30.0)), -CAMY, z0 + CAMZ]); pr = math.radians(PITCH); look = np.array([float(os.environ.get("YAWX", 0.16)), math.cos(pr), -math.sin(pr)])
co.location = tuple(cpos); co.rotation_euler = Vector(look).to_track_quat('-Z', 'Y').to_euler(); cam.lens = float(os.environ.get("LENS", 28.0)); cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36.0; cam.clip_start = 5; cam.clip_end = 60000
cam.dof.use_dof = True; cam.dof.focus_distance = float(os.environ.get("FOCUS", 190.0)); cam.dof.aperture_fstop = float(os.environ.get("FSTOP", 22.0))
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.025
cy.max_bounces = 8; cy.diffuse_bounces = 3; cy.glossy_bounces = 4; cy.transmission_bounces = 8; cy.volume_bounces = 0; cy.transparent_max_bounces = 32; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
sc.cycles_curves.shape = 'THICK'; sc.cycles_curves.subdivisions = 2; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
sc.render.resolution_x = RES; sc.render.resolution_y = int(RES * ASPECT); sc.render.resolution_percentage = 100; sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(os.environ.get("EXPO", -0.45))
# where things are on screen, for the menus drawn over the still
from bpy_extras.object_utils import world_to_camera_view
marks = {}
for i, (yy, dx, phi, nh, hw, *ov) in enumerate(BAND[:int(os.environ.get("NBAND", 10))]):
    x0 = float(trail_x(yy)) + dx; zz = float(land(np.array([x0]), np.array([yy]), False)[0][0]); bpy.context.view_layer.update(); v = world_to_camera_view(sc, co, Vector((x0, yy, zz + 4.0))); marks["lem%d" % i] = [round(v.x, 4), round(1 - v.y, 4), round(float(np.linalg.norm(np.array([x0, yy, zz]) - cpos)), 1)]
json.dump(marks, open(os.path.splitext(OUT)[0] + ".json", "w"))
bpy.ops.render.render(write_still=True)
print("rendered", OUT)
