# Path-traced cutaway of the level: scanned ground textures at true scale (1 level unit = 4 mm),
# real relief on the cut face, boulders and stones that stick out, a photographed winter sky for light.
# The level's own mask decides where the tunnels are, so sprites placed by the game's maths still line up.
#   python3 fetch_assets.py                                                    once, for the free textures and sky
#   RS=0.3 SPP=16 OUT=out/terrain/test.png python3 blend/terrain.py                  quick look at the whole level
#   VIEW="60,129,218,472.5" H=0.5 SPP=48 OUT=... python3 blend/terrain.py            any view rectangle, finer mesh
import os, sys, math, json, numpy as np, bpy, bmesh
from mathutils import Vector
from skimage import measure
from scipy.ndimage import distance_transform_edt, gaussian_filter, gaussian_filter1d, map_coordinates, maximum_filter
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get("LEVEL_DIR", os.path.join(HERE, "..", "out", "terrain")); ASSETS = os.environ.get("ASSETS", os.path.join(HERE, "..", "assets"))
OUT = os.environ.get("OUT", DATA + "/terrain2.png"); SPP = int(os.environ.get("SPP", 32)); RS = float(os.environ.get("RS", 1.0))
VIEW = [float(v) for v in os.environ.get("VIEW", "0,0,480,1040").split(",")]; PXW = int(os.environ.get("PXW", 1075)); H = float(os.environ.get("H", 1.0))
FULL = VIEW[2] > 400
CAMX, CAMY, CAMD = 240.0, 168.0, 1500.0          # the game's camera: looks at (240,168) from 1500 away
GROUND = 506.0; UNIT_MM = 4.0                    # where the snow ends; a lemming is 35 units = 14 cm
rng = np.random.default_rng(11)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
_NZ = [np.random.default_rng(300 + i).random((256, 256)).astype(np.float32) for i in range(8)]
def vn(a, b, scale, i):
    a, b = np.broadcast_arrays(np.asarray(a, np.float32), np.asarray(b, np.float32))
    return map_coordinates(_NZ[i], [np.mod(a / scale, 256.0), np.mod(b / scale, 256.0)], order=3, mode='grid-wrap') - 0.5

# ================================================================= the level's masks (half-unit grid)
t0 = np.fromfile(DATA + "/level_t0.bin", np.uint8).reshape(2080, 960, 4); t1 = np.fromfile(DATA + "/level_t1.bin", np.uint8).reshape(2080, 960, 4)
LAY = json.load(open(DATA + "/level_layout.json"))["layout"]
solid2 = (t0[..., 0] < 128) & ~(t1[..., 1] > 100)           # the twig stair is built separately
sky2 = t0[..., 2] > 128
yy2, xx2 = (np.mgrid[0:2080, 0:960] + 0.5) * 0.5
air2 = (~solid2) & (~sky2); air2 |= sky2 & (np.abs(xx2 - 96) < 17) & (yy2 > 128)       # keep the entrance shaft open to the sky
S2 = gaussian_filter((distance_transform_edt(air2) - distance_transform_edt(~air2)) * 0.5, 2.2).astype(np.float32)   # + in tunnels, - in ground
R2 = gaussian_filter(((t1[..., 0].astype(np.float32) / 255) - 0.5) * 32, 1.5)                                         # - inside stone
RL2 = gaussian_filter(maximum_filter(S2, size=81), 8.0)                                                               # roughly the radius of the tunnel nearby
_gy, _gx = np.gradient(gaussian_filter(S2, 2.0)); FLR2 = smooth(0.35, 0.8, -_gy / np.maximum(np.hypot(_gx, _gy), 1e-6)).astype(np.float32)   # 1 on floors
def samp(a, x, y): return map_coordinates(a, [np.clip(np.asarray(y) * 2 - 0.5, 0, 2079), np.clip(np.asarray(x) * 2 - 0.5, 0, 959)], order=1, mode='nearest')
GX = (np.arange(960) + 0.5) * 0.5
SY = np.argmax(~sky2, axis=0).astype(np.float32) * 0.5; good = SY < np.median(SY) + 12
SY = gaussian_filter1d(np.interp(np.arange(960), np.where(good)[0], SY[good]), 3.0)       # the snow surface along the cut, without the entrance shaft
# the ground under the snow follows the floor of the lower gallery: that run is the real "subnivean" space
band = air2[880:1070, :]; has = band.any(0); low = 1069 - np.argmax(band[::-1], axis=0); fl = low * 0.5 + 0.5
okc = has & ~band[-1, :] & (fl > 485); okc &= fl < np.median(fl[okc]) + 9
base = GROUND + 5.0 * vn(GX, 3.3, 55, 2) + 2.0 * vn(GX, 9.1, 17, 2)
xi = np.where(okc)[0]; tgt = np.interp(np.arange(960), xi, fl[xi] - 2.5); dist = np.maximum(np.maximum(xi[0] - np.arange(960), np.arange(960) - xi[-1]), 0) * 0.5
GL = gaussian_filter1d(tgt + (base - tgt) * smooth(0, 30, dist), 5.0); GL = np.where(okc, np.minimum(GL, fl - 1.5), GL).astype(np.float32)
SYs = gaussian_filter1d(SY, 60.0); GLs = gaussian_filter1d(GL, 80.0)
SB = np.array([0.012, 0.07, 0.15, 0.26, 0.34, 0.47, 0.59, 0.70, 0.81, 0.90]); SH = np.array([0.75, 0.25, 0.6, 0.35, 0.8, 0.3, 0.55, 0.2, 0.65, 0.4, 0.15]); CRUSTS = [0, 2, 4, 7]
def strata(s):
    hard = np.full(np.shape(s), SH[0], np.float32)
    for k, b in enumerate(SB): hard = hard + (SH[k + 1] - SH[k]) * smooth(b - 0.005, b + 0.005, s)
    crust = sum(np.exp(-((s - SB[k]) / 0.0042) ** 2) for k in CRUSTS)
    return hard, crust
def surf(x, z):
    """level y of the snow surface at depth z behind the cut"""
    s = np.interp(x, GX, SY)
    return (s - 0.05 * np.minimum(z, 50) - 0.16 * np.maximum(z - 50, 0) * np.exp(-np.maximum(z - 50, 0) / 900) - 5.0 * vn(x, z, 70, 0) * smooth(4, 40, z)
            - 26 * vn(x, z, 420, 1) * smooth(60, 500, z) - 1.6 * vn(x * 0.35 + z * 0.25, z, 13, 5) * smooth(2, 14, z))
def taper(z): return smooth(24.0, 50.0, z) ** 1.2
def blocks(x, y, cw=84.0, ch=30.0):
    """broken rock: a random number per block, and the distance to the nearest joint"""
    ix = np.floor(x / cw); iy = np.floor(y / ch); best = np.full(x.shape, 1e9, np.float32); second = best.copy(); bid = np.zeros(x.shape, np.float32)
    hsh = lambda a, b, k: np.modf(np.abs(np.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453))[0]
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            cx = ix + dx; cy = iy + dy; sx = (cx + 0.5 + 0.8 * (hsh(cx, cy, 0) - 0.5)) * cw; sy_ = (cy + 0.5 + 0.8 * (hsh(cx, cy, 1) - 0.5)) * ch
            d = np.hypot(x - sx, (y - sy_) * cw / ch); closer = d < best
            second = np.where(closer, best, np.minimum(second, d)); bid = np.where(closer, hsh(cx, cy, 2), bid); best = np.where(closer, d, best)
    return bid, (second - best) * 0.5
def fields(x, y):
    """everything about a point on the cut that does not depend on depth"""
    x = np.asarray(x, np.float32); y = np.asarray(y, np.float32)
    S = samp(S2, x, y); R = samp(R2, x, y); g = np.interp(x, GX, GL); gd = y - g; sv = np.interp(x, GX, SY)
    inrock = smooth(1.5, -1.5, R); deep = smooth(900, 915, y); under = smooth(-2, 4, gd)
    bedm = inrock * deep; rkm = inrock * (1 - deep) * under; icem = inrock * (1 - under)
    dome = lambda rc: np.sqrt(np.clip(1 - (1 - np.clip(-R, 0, rc) / rc) ** 2, 0, 1))
    blk, jd = blocks(x + 9.0 * vn(x, y, 50, 4), y + 5.0 * vn(x, y, 37, 5)); jnt = np.exp(-(jd / 0.8) ** 2)
    bulge = rkm * 6.0 * dome(12.0) * (1 + 0.3 * vn(x, y, 24, 5)) + icem * 2.6 * dome(7.0) + bedm * (2.0 * smooth(0, 7, -R) + 2.4 * blk - 2.2 * jnt)
    snowm = 1 - smooth(-1.5, 1.5, gd)
    svs = np.interp(x, GX, SYs); hard, crust = strata((y - svs) / np.maximum(np.interp(x, GX, GLs) - svs, 1.0) + 0.010 * vn(x, y, 140, 2))
    rel_snow = 0.9 * vn(x, y, 60, 1) - 0.9 * (hard - 0.5) - 0.45 * np.minimum(crust, 1) + 1.4 * smooth(-36, -4, gd)
    rel_soil = 1.6 * vn(x, y, 35, 3) + 0.8 * vn(x, y, 12, 0) - 1.8 * smooth(12, 3, gd)
    lip = 1.7 * samp(FLR2, x, y) * np.exp(-(np.minimum(S, 0.0) / 2.4) ** 2) * (S < 0.5)
    front = (snowm * rel_snow + (1 - snowm) * rel_soil) * (1 - inrock) - bulge - lip
    return dict(S=S, R=R, gd=gd, bedm=bedm, rkm=rkm, icem=icem, snowm=snowm, hard=hard, crust=np.minimum(crust, 1), front=front, blk=blk, jnt=jnt, iced=dome(16.0),
                D=40.0 + 9.0 * vn(x, y, 60, 3), tap=0.36 * np.clip(samp(RL2, x, y), 5, 36), lump=(0.7 * snowm + 1.6 * (1 - snowm)) * (1 - 0.9 * samp(FLR2, x, y)))
def cavity(X, Y, z, f):
    """> 0 inside a tunnel at depth z"""
    lump = 1.6 * vn(X + 0.7 * z, Y + 0.4 * z, 28, 6) + 0.8 * vn(X - 0.5 * z, Y + 0.9 * z, 11, 7)
    return smin(f["S"] - f["tap"] * taper(z) + lump * f["lump"] * smooth(1.5, 9.0, z), f["D"] - z, 6.0)
ZS = np.concatenate([np.arange(-9.0, 3.0, 0.5), np.arange(3.0, 58.1, 2.0)])
def mc(vol, x0, y0, h, flip_test=True):
    for sl in (np.s_[0], np.s_[-1], np.s_[:, 0], np.s_[:, -1], np.s_[:, :, 0], np.s_[:, :, -1]): vol[sl] = np.maximum(vol[sl], 0.5)
    V, F, _, _ = measure.marching_cubes(vol, 0.0)
    V = np.stack([x0 + V[:, 0] * h, y0 + V[:, 1] * h, np.interp(V[:, 2], np.arange(len(ZS)), ZS)], 1)
    n_ = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); c_ = V[F].mean(1); front = np.abs(n_[:, 2]) > 0.9 * np.linalg.norm(n_, axis=1) ; front &= c_[:, 2] < 2.5
    if n_[front][:, 2].sum() > 0: F = F[:, ::-1]                                                  # normals must face the air
    return V.astype(np.float32), F.astype(np.int32)
if FULL: BX0, BX1, BY0, BY1 = 0.0, 480.0, 110.0, 1040.0
else: BX0, BX1, BY0, BY1 = max(0.0, VIEW[0] - 70), min(480.0, VIEW[0] + VIEW[2] + 70), max(110.0, VIEW[1] - 30), min(1040.0, VIEW[1] + VIEW[3] + 110)
CACHE = DATA + "/slab2_%g_%g_%g_%g_%g.npz" % (BX0, BX1, BY0, BY1, H)
if os.path.exists(CACHE) and not os.environ.get("REBUILD"):
    c_ = np.load(CACHE); V, F = c_["V"], c_["F"]
else:
    X, Y = np.meshgrid(np.arange(BX0, BX1 + 1e-6, H), np.arange(BY0, BY1 + 1e-6, H), indexing='ij'); f2 = fields(X, Y)
    vol = np.empty(X.shape + (len(ZS),), np.float32)
    for k, z in enumerate(ZS): vol[:, :, k] = smax(smax(f2["front"] - z, surf(X, z) - Y, 1.5), cavity(X, Y, z, f2), 1.0)
    V, F = mc(vol, BX0, BY0, H); del vol; np.savez(CACHE, V=V, F=F)
print("slab", V.shape, F.shape); sys.stdout.flush()
def vattrs(V):
    f = fields(V[:, 0], V[:, 1])
    return dict(gd=f["gd"], rkm=f["rkm"], bedm=f["bedm"], icem=f["icem"], cav=smooth(0.8, 4.0, V[:, 2] - f["front"]), strata=f["hard"], crust=f["crust"], blk=f["blk"], jnt=f["jnt"], iced=f["iced"])

# ================================================================= Blender scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
def BL(p): p = np.asarray(p, float); return np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)   # level (x, y down, z in) -> Blender
def mesh_np(name, Vb, Fb, mats, attrs=None, flat=False):
    Fb = np.asarray(Fb); nf, kk = Fb.shape
    me = bpy.data.meshes.new(name); me.vertices.add(len(Vb)); me.vertices.foreach_set("co", np.asarray(Vb, np.float32).ravel())
    me.loops.add(nf * kk); me.loops.foreach_set("vertex_index", np.ascontiguousarray(Fb, np.int32).ravel())
    me.polygons.add(nf); me.polygons.foreach_set("loop_start", np.arange(0, nf * kk, kk, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(nf, kk, np.int32))
    for m in mats: me.materials.append(m)
    me.update(calc_edges=True); me.validate()
    if flat: me.shade_flat()
    else: me.shade_smooth()
    for k, v in (attrs or {}).items():
        a = me.attributes.new(k, 'FLOAT', 'POINT'); a.data.foreach_set("value", np.ascontiguousarray(np.broadcast_to(v, (len(Vb),)), np.float32))
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob
class Mat:
    """a Principled material with small helpers; texture coordinates are level units"""
    def __init__(self, name):
        self.m = bpy.data.materials.new(name); self.m.use_nodes = True; self.n = self.m.node_tree.nodes; self.l = self.m.node_tree.links
        self.b = self.n["Principled BSDF"]; self.out = [n for n in self.n if n.type == 'OUTPUT_MATERIAL'][0]; self.tc = self.n.new("ShaderNodeTexCoord")
    def bsdf(self):
        return self.n.new("ShaderNodeBsdfPrincipled")
    def put(self, b, names, val):
        for nm in names:
            if nm in b.inputs:
                if isinstance(val, (int, float)): b.inputs[nm].default_value = val
                elif isinstance(val, tuple): b.inputs[nm].default_value = (*val, 1) if b.inputs[nm].type == 'RGBA' and len(val) == 3 else val
                else: self.l.new(val, b.inputs[nm])
                return
    def set(self, names, val): self.put(self.b, names, val)
    def mapped(self, scale, rot=(0, 0, 0)):
        mp = self.n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = scale; mp.inputs["Rotation"].default_value = rot
        self.l.new(self.tc.outputs["Object"], mp.inputs["Vector"]); return mp.outputs["Vector"]
    def attr(self, name): a = self.n.new("ShaderNodeAttribute"); a.attribute_name = name; return a.outputs["Fac"]
    def img(self, file, scale, srgb=True):
        im = bpy.data.images.load(os.path.join(ASSETS, file), check_existing=True); im.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
        t = self.n.new("ShaderNodeTexImage"); t.image = im; t.projection = 'BOX'; t.projection_blend = 0.2
        self.l.new(self.mapped((scale, scale, scale)), t.inputs["Vector"]); return t.outputs["Color"]
    def noise(self, scale, detail=4.0, vec=None, rough=0.55):
        t = self.n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail; t.inputs["Roughness"].default_value = rough
        self.l.new(vec if vec is not None else self.tc.outputs["Object"], t.inputs["Vector"]); return t.outputs["Fac"]
    def voronoi(self, scale, feature='F1', vec=None):
        t = self.n.new("ShaderNodeTexVoronoi"); t.feature = feature; t.inputs["Scale"].default_value = scale
        self.l.new(vec if vec is not None else self.tc.outputs["Object"], t.inputs["Vector"]); return t
    def warped(self, scale, amount):
        nz = self.n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 2.0; self.l.new(self.tc.outputs["Object"], nz.inputs["Vector"])
        s_ = self.n.new("ShaderNodeVectorMath"); s_.operation = 'SCALE'; s_.inputs["Scale"].default_value = amount; self.l.new(nz.outputs["Color"], s_.inputs[0])
        a_ = self.n.new("ShaderNodeVectorMath"); a_.operation = 'ADD'; self.l.new(self.tc.outputs["Object"], a_.inputs[0]); self.l.new(s_.outputs[0], a_.inputs[1]); return a_.outputs[0]
    def ramp(self, fac, stops):
        r = self.n.new("ShaderNodeValToRGB"); el = r.color_ramp.elements
        while len(el) < len(stops): el.new(0.5)
        for e, (p, c) in zip(el, stops): e.position = p; e.color = (*c, 1) if len(c) == 3 else c
        self.l.new(fac, r.inputs["Fac"]); return r.outputs["Color"]
    def math(self, op, a, b=None):
        m = self.n.new("ShaderNodeMath"); m.operation = op
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: self.l.new(v, m.inputs[i])
        return m.outputs[0]
    def sstep(self, a, b, x):
        mr = self.n.new("ShaderNodeMapRange"); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs["From Min"].default_value = a; mr.inputs["From Max"].default_value = b
        self.l.new(x, mr.inputs["Value"]); return mr.outputs["Result"]
    def _mix(self, kind, fac, a, b, blend='MIX'):
        m = self.n.new("ShaderNodeMix"); m.data_type = kind; m.blend_type = blend
        for nm, v in (("Factor", fac), ("A", a), ("B", b)):
            sock = [s for s in m.inputs if s.name == nm and (s.type == ('VALUE' if nm == "Factor" or kind == 'FLOAT' else 'RGBA'))][0]
            if isinstance(v, (int, float)): sock.default_value = v
            elif isinstance(v, tuple): sock.default_value = (*v, 1)
            else: self.l.new(v, sock)
        return [s for s in m.outputs if s.type == ('VALUE' if kind == 'FLOAT' else 'RGBA')][0]
    def mix(self, fac, a, b): return self._mix('RGBA', fac, a, b)
    def lerp(self, fac, a, b): return self._mix('FLOAT', fac, a, b)
    def tint(self, col, rgb): return self._mix('RGBA', 1.0, col, rgb, 'MULTIPLY')
    def mixshader(self, fac, a, b):
        m = self.n.new("ShaderNodeMixShader"); self.l.new(a, m.inputs[1]); self.l.new(b, m.inputs[2])
        if isinstance(fac, (int, float)): m.inputs[0].default_value = fac
        else: self.l.new(fac, m.inputs[0])
        return m.outputs[0]
    def color(self, c): self.set(["Base Color"], c)
    def bump(self, layers, target=None):
        prev = None
        for h, strength, dist in layers:
            bp = self.n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = strength; bp.inputs["Distance"].default_value = dist; self.l.new(h, bp.inputs["Height"])
            if prev is not None: self.l.new(prev, bp.inputs["Normal"])
            prev = bp.outputs["Normal"]
        self.l.new(prev, (target or self.b).inputs["Normal"]); return prev
    def displace(self, height):
        d = self.n.new("ShaderNodeDisplacement"); d.space = 'OBJECT'; d.inputs["Midlevel"].default_value = 0.0; d.inputs["Scale"].default_value = 1.0
        self.l.new(height, d.inputs["Height"]); self.l.new(d.outputs[0], self.out.inputs["Displacement"]); self.m.displacement_method = 'BOTH'

# ---------------------------------------------------------------- one material for the whole cut: ground, snow and ice, blended by where a point is
T = Mat("terrain"); gd, rkm, bedm, icem, cav, strat, crust, blk, jnt, iced = [T.attr(k) for k in ("gd", "rkm", "bedm", "icem", "cav", "strata", "crust", "blk", "jnt", "iced")]
def layer(name, mm, amp):
    s = UNIT_MM / mm; return T.img(name + "_diff.jpg", s, True), T.math('MULTIPLY', T.math('SUBTRACT', T.img(name + "_disp.jpg", s, False), 0.5), amp)
gdw = T.math('ADD', gd, T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.012, 3.0), 0.5), 70.0))
c_a, d_a = layer("withered_grass", 2000, 1.2); c_b, d_b = layer("forrest_ground_01", 2000, 1.2)
f = T.sstep(0.50, 0.60, T.noise(0.03, 3.0)); col = T.mix(f, c_a, T.tint(c_b, (0.62, 0.62, 0.55))); dis = T.lerp(f, d_a, d_b)
c_h, d_h = layer("farm_soil", 1400, 1.6); f = T.sstep(3.0, 8.0, T.math('ADD', gd, T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.15, 2.0), 0.5), 5.0)))
col = T.mix(f, col, T.tint(c_h, (0.36, 0.31, 0.28))); dis = T.lerp(f, dis, d_h)
c_s, d_s = layer("brown_mud_dry", 1300, 2.4); f = T.sstep(36.0, 70.0, gdw); col = T.mix(f, col, T.tint(c_s, (0.74, 0.72, 0.70))); dis = T.lerp(f, dis, d_s)
c_t, d_t = layer("brown_mud_rocks_01", 1300, 2.0); f = T.sstep(190.0, 270.0, gdw); col = T.mix(f, col, c_t); dis = T.lerp(f, dis, d_t)
c_u, d_u = layer("rocks_ground_02", 2000, 3.4); f = T.math('MULTIPLY', T.sstep(320.0, 400.0, gdw), 0.85); col = T.mix(f, col, c_u); dis = T.lerp(f, dis, d_u)
c_f, d_f = layer("farm_soil", 2000, 0.7); f = T.math('MULTIPLY', T.math('MULTIPLY', cav, T.sstep(6.0, 14.0, gd)), 0.7); col = T.mix(f, col, T.tint(c_f, (1.55, 1.45, 1.32))); dis = T.lerp(f, dis, d_f)
c_r, d_r = layer("rock_boulder_dry", 1800, 2.2); c_r = T.tint(c_r, T.mix(T.sstep(0.55, 1.0, rkm), (0.40, 0.34, 0.28), (0.74, 0.72, 0.70))); col = T.mix(T.sstep(0.25, 0.6, rkm), col, c_r); dis = T.lerp(rkm, dis, d_r)
c_k, d_k = layer("rock_face_04", 1100, 3.0); hs = T.n.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = 0.50; T.l.new(c_k, hs.inputs["Color"]); T.l.new(T.lerp(blk, 1.1, 1.9), hs.inputs["Value"])
jn = T.math('MULTIPLY', jnt, T.sstep(0.30, 0.55, T.noise(0.06, 2.0)))
c_k = T.mix(T.math('MULTIPLY', jn, 0.8), T.tint(hs.outputs["Color"], (0.90, 0.92, 0.96)), (0.03, 0.025, 0.02)); col = T.mix(bedm, col, c_k); dis = T.lerp(bedm, dis, d_k)
rocky = T.math('MAXIMUM', rkm, bedm)
gb = T.bsdf(); T.put(gb, ["Base Color"], col); T.l.new(T.lerp(rocky, 0.9, 0.7), gb.inputs["Roughness"])
# snow: layers from separate falls, thin crusts, coarse sugar snow at the bottom, a little staining from the litter under it
grain = T.noise(2.2, 4.0); lumps = T.noise(0.22, 3.0); hoar = T.sstep(-42.0, -6.0, gd)
chipv = T.voronoi(0.09, 'F1', T.warped(0.05, 14.0)); chs = T.n.new("ShaderNodeSeparateColor"); T.l.new(chipv.outputs["Color"], chs.inputs[0]); streak = T.math('ADD', T.math('MULTIPLY', chs.outputs[0], 0.7), T.math('MULTIPLY', chipv.outputs["Distance"], 0.5))
sc_ = T.mix(strat, (0.93, 0.95, 0.985), (0.86, 0.89, 0.945)); sc_ = T.mix(T.math('MULTIPLY', crust, 0.30), sc_, (0.64, 0.72, 0.82))
sc_ = T.mix(T.math('MULTIPLY', T.math('MULTIPLY', T.sstep(-18.0, 0.0, gd), T.sstep(0.35, 0.7, T.noise(0.12, 3.0))), 0.55), sc_, (0.74, 0.66, 0.52))
ds = T.math('ADD', T.math('MULTIPLY', T.math('SUBTRACT', lumps, 0.5), 0.8), T.math('MULTIPLY', T.math('SUBTRACT', grain, 0.5), T.lerp(hoar, T.lerp(strat, 0.55, 0.2), 1.0)))
ds = T.math('ADD', ds, T.math('MULTIPLY', T.math('MULTIPLY', T.math('SUBTRACT', streak, 0.5), 0.9), T.math('SUBTRACT', 1.0, cav)))
bw = T.n.new("ShaderNodeRGBToBW"); T.l.new(T.img("snow_02_diff.jpg", UNIT_MM / 600), bw.inputs[0])                    # only the fine speckle of the scan, not its marks
gr = T.n.new("ShaderNodeMapRange"); gr.inputs["From Min"].default_value = 0.35; gr.inputs["From Max"].default_value = 0.43; gr.inputs["To Min"].default_value = 0.90; gr.inputs["To Max"].default_value = 1.08; T.l.new(bw.outputs[0], gr.inputs["Value"])
sc_ = T.tint(sc_, gr.outputs["Result"])
ds = T.math('ADD', ds, T.math('MULTIPLY', T.math('MULTIPLY', T.math('SUBTRACT', T.img("snow_02_disp.jpg", UNIT_MM / 900, False), 0.5), 2.6), T.math('SUBTRACT', 1.0, T.math('MULTIPLY', cav, 0.5))))
sc_ = T.mix(T.math('MULTIPLY', cav, 0.75), sc_, T.tint(sc_, (0.80, 0.89, 1.0)))
scoop = T.voronoi(0.085, 'SMOOTH_F1', T.warped(0.06, 10.0)).outputs["Distance"]; ds = T.math('ADD', ds, T.math('MULTIPLY', T.math('MULTIPLY', T.math('SUBTRACT', scoop, 0.45), 2.6), cav))
sb = T.bsdf(); T.put(sb, ["Base Color"], sc_); T.put(sb, ["Roughness"], 0.78); T.put(sb, ["Specular IOR Level"], 0.3); T.put(sb, ["Subsurface Weight", "Subsurface"], 1.0)
T.put(sb, ["Subsurface Radius"], (0.7, 1.0, 1.5)); T.put(sb, ["Subsurface Scale"], 1.0); sb.subsurface_method = 'BURLEY'
T.bump([(T.noise(6.0, 2.0), 0.25, 0.25)], sb)
# refrozen meltwater ice: lemmings cannot dig it
cloud = T.sstep(0.35, 0.75, T.noise(0.035, 2.0)); ic = T.mix(cloud, (0.07, 0.21, 0.33), (0.19, 0.39, 0.53)); ic = T.mix(T.sstep(0.9, 0.0, iced), ic, (0.50, 0.70, 0.82))
veil = T.sstep(0.62, 0.80, T.noise(0.9, 3.0, T.mapped((0.05, 0.05, 0.012), (0.5, 0.3, 0.2)))); ic = T.mix(T.math('MULTIPLY', veil, 0.55), ic, (0.80, 0.90, 0.95))
crk = T.math('MULTIPLY', T.sstep(0.006, 0.0, T.voronoi(0.017, 'DISTANCE_TO_EDGE', T.warped(0.012, 150.0)).outputs["Distance"]), T.sstep(0.35, 0.6, T.noise(0.05, 2.0))); ic = T.mix(T.math('MULTIPLY', crk, 0.6), ic, (0.90, 0.95, 0.98))
bub = T.math('MULTIPLY', T.sstep(0.16, 0.08, T.voronoi(0.9, 'F1', T.mapped((1.0, 1.0, 0.3))).outputs["Distance"]), T.sstep(0.5, 0.65, T.noise(0.1, 2.0))); ic = T.mix(T.math('MULTIPLY', bub, 0.8), ic, (0.95, 0.97, 0.98))
ib = T.bsdf(); T.put(ib, ["Base Color"], ic); T.put(ib, ["Roughness"], 0.07); T.put(ib, ["Subsurface Weight", "Subsurface"], 1.0); T.put(ib, ["Subsurface Radius"], (5.0, 12.0, 20.0)); T.put(ib, ["Subsurface Scale"], 1.0)
ib.subsurface_method = 'BURLEY'; T.put(ib, ["Coat Weight", "Clearcoat"], 1.0); T.put(ib, ["Coat Roughness", "Clearcoat Roughness"], 0.04)
di = T.math('ADD', T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.06, 2.0), 0.5), 1.8), T.math('MULTIPLY', T.voronoi(0.10, 'SMOOTH_F1').outputs["Distance"], 1.4))
T.bump([(T.noise(0.5, 3.0), 0.10, 0.6), (crk, 0.25, 0.3)], ib)
snowf = T.math('SUBTRACT', 1.0, T.sstep(-1.5, 1.0, T.math('ADD', gd, T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.4, 2.0), 0.5), 3.0))))
icef = T.sstep(0.35, 0.65, T.math('ADD', icem, T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.25, 2.0), 0.5), 0.3)))
sh = T.mixshader(icef, T.mixshader(snowf, gb.outputs[0], sb.outputs[0]), ib.outputs[0]); T.l.new(sh, T.out.inputs["Surface"])
T.displace(T.lerp(icef, T.lerp(snowf, dis, ds), di))
att = vattrs(V); mesh_np("slab", BL(V), F, [T.m], att)

# ---- the snowfield behind the cut
gx, gz = np.meshgrid(np.linspace(-1500, 1980, 420), 54 + np.linspace(0, 1, 260) ** 2.4 * 5200, indexing='ij'); gy = surf(np.clip(gx, 0.3, 479.7), gz) - 60 * vn(gx, gz, 900, 4) * smooth(400, 2500, gz)
ii, jj = np.meshgrid(np.arange(419), np.arange(259), indexing='ij'); v0 = (ii * 260 + jj).ravel()
mesh_np("field", BL(np.stack([gx, gy, gz], -1).reshape(-1, 3)), np.stack([v0, v0 + 1, v0 + 261, v0 + 260], 1), [T.m], dict(gd=-300.0, rkm=0.0, bedm=0.0, icem=0.0, cav=1.0, strata=0.5, crust=0.0))

# ---- small helpers
def tube(pts, radii, n=8):
    pts = np.asarray(pts, float); m = len(pts); radii = np.broadcast_to(np.asarray(radii, float), (m,))
    t = np.gradient(pts, axis=0); t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-9); ang = np.linspace(0, 2 * np.pi, n, endpoint=False); rings_ = []
    for i in range(m):
        a = np.cross(t[i], np.array([0.31, 0.2, 0.93])); a /= np.linalg.norm(a); b = np.cross(t[i], a)
        rings_.append(pts[i] + radii[i] * (np.cos(ang)[:, None] * a + np.sin(ang)[:, None] * b))
    Vt = np.concatenate(rings_ + [pts[:1], pts[-1:]]); Ft = []
    for i in range(m - 1):
        for j in range(n):
            a0 = i * n + j; a1 = i * n + (j + 1) % n; Ft.append((a0, a1, a1 + n)); Ft.append((a0, a1 + n, a0 + n))
    for j in range(n): Ft.append((m * n, (j + 1) % n, j)); Ft.append((m * n + 1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n))
    return Vt, np.array(Ft)
def merged(parts):
    Vs, Fs, off = [], [], 0
    for v, f in parts: Vs.append(v); Fs.append(f + off); off += len(v)
    return np.concatenate(Vs), np.concatenate(Fs)
def curves_obj(name, P, R, mat):
    n, k = P.shape[:2]; cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n)
    cu.attributes["position"].data.foreach_set("vector", BL(P).reshape(-1, 3).ravel().astype(np.float32))
    ra = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", R.ravel().astype(np.float32))
    q_ = P[:, 0, :]; rnd = np.modf(np.abs(np.sin(q_[:, 0] * 12.9898 + q_[:, 1] * 78.233 + q_[:, 2] * 37.719) * 43758.5453))[0]      # the same blade gets the same colour in every view
    a_ = cu.attributes.new("rnd", "FLOAT", "CURVE"); a_.data.foreach_set("value", rnd.astype(np.float32))
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob); cu.materials.append(mat); return ob
S1 = S2[::2, ::2]
def col_edges(x):
    """floors and ceilings of every tunnel crossed by the vertical line at x"""
    s = S1[:, int(np.clip(x, 0, 479))] > 0; d = np.diff(s.astype(np.int8)); return np.where(d == -1)[0] + 0.75, np.where(d == 1)[0] + 0.75
def f1(x, y): return {k: float(np.ravel(v)[0]) for k, v in fields(np.array([x]), np.array([y])).items()}
def in_view(x, y, m=40): return (BX0 - m < x < BX1 + m) and (BY0 - m < y < BY1 + m)
bm_ = bmesh.new(); bmesh.ops.create_icosphere(bm_, subdivisions=2, radius=1.0); ICO_V = np.array([v.co[:] for v in bm_.verts]); ICO_F = np.array([[v.index for v in f.verts] for f in bm_.faces]); bm_.free()
def lump_mesh(c, r, squash=(1, 1, 1), rough=0.22, seed=0):
    g_ = np.random.default_rng(seed); d = g_.normal(size=(4, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); ph = g_.uniform(0, 6.28, 4)
    k = 1 + rough * sum(np.cos(ICO_V @ d[i] * (1.5 + i) + ph[i]) for i in range(4)) / 2.2
    q, _ = np.linalg.qr(g_.normal(size=(3, 3))); return (ICO_V * k[:, None] * np.array(squash) * r) @ q.T + np.asarray(c), ICO_F
# ---- stones in the soil: they stick out of the cut and lie in the tunnel floors
parts, tints = [], []
for _ in range(2600):
    x = rng.uniform(3, 477); y = rng.uniform(GROUND + 14, 990); r = float(np.clip(rng.lognormal(0.75, 0.55), 0.9, 8.0)); u_ = rng.random(6)
    if not in_view(x, y): continue
    p = f1(x, y); depth = max(p["gd"], 0.0) / 440.0
    if u_[0] > 0.10 + 0.55 * depth ** 1.5 or p["S"] > -(r + 2) or p["R"] < 3 or p["gd"] < 10: continue
    parts.append(lump_mesh((x, y, p["front"] + r * (-0.05 + 0.55 * u_[1])), r, (1, 0.55 + 0.35 * u_[2], 0.7 + 0.3 * u_[3]), seed=int(u_[4] * 1e9))); tints.append(0.55 + 0.6 * u_[5])
for x in np.arange(40, 470, 1.7):
    for yf in col_edges(x)[0]:
        u_ = rng.random(7); r = float(np.clip(np.exp(0.3 + 0.5 * rng.normal()), 0.7, 4.0))
        if yf < GROUND + 20 or u_[0] > 0.2 or not in_view(x, yf): continue
        z = 2 + 28 * u_[1]; p = f1(x, yf - 3)
        parts.append(lump_mesh((x, yf - p["tap"] * taper(z) - r * (0.2 + 0.5 * u_[2]), z), r, (1, 0.5 + 0.3 * u_[3], 1), seed=int(u_[4] * 1e9))); tints.append(0.6 + 0.5 * u_[5])
if parts:
    Vs, Fs = merged(parts); tv = np.repeat(np.array(tints), len(ICO_V))
    st = Mat("stones"); sc2 = UNIT_MM / 1800 * 2.2; cst = st.tint(st.img("rock_boulder_dry_diff.jpg", sc2), st.ramp(st.attr("tint"), [(0.5, (0.34, 0.30, 0.26)), (1.2, (0.80, 0.78, 0.74))]))
    st.color(cst); st.set(["Roughness"], 0.72); st.bump([(st.img("rock_boulder_dry_disp.jpg", sc2, False), 0.8, 0.8)])
    mesh_np("stones", BL(Vs), Fs, [st.m], dict(tint=tv))
print("stones", len(parts)); sys.stdout.flush()
# ---- crumbs: loose snow on the floors of the snow tunnels, clods of earth in the lower ones
parts = []; at = dict(gd=[], cav=[])
for x in np.arange(30, 474, 1.1):
    for yf in col_edges(x)[0]:
        snowy = yf < GROUND - 8; u_ = rng.random(5); r = float(np.clip(np.exp(-0.1 + 0.5 * rng.normal()), 0.35, 2.4))
        if snowy or u_[0] > 0.22 or not in_view(x, yf): continue
        z = 1.5 + 30.5 * u_[1]; p = f1(x, yf - 3)
        parts.append(lump_mesh((x, yf - p["tap"] * taper(z) - r * 0.12, z), r * (0.8 if snowy else 1.0), (1.3, 0.45 + 0.3 * u_[2], 1.2), 0.42, seed=int(u_[3] * 1e9))); at["gd"].append(-150.0 if snowy else 120.0)
if parts:
    Vs, Fs = merged(parts); g_ = np.repeat(np.array(at["gd"]), len(ICO_V))
    mesh_np("crumbs", BL(Vs), Fs, [T.m], dict(gd=g_, rkm=0.0, bedm=0.0, icem=0.0, cav=1.0, strata=0.4, crust=0.0))
# ---- the twig stair over the pool: round sticks laid across, on two long runners
stl = LAY["stairs"]; bark = Mat("twig"); sb_ = UNIT_MM / 1000 * 3.0
bark.color(bark.tint(bark.img("bark_willow_diff.jpg", sb_), (1.5, 1.35, 1.2))); bark.set(["Roughness"], 0.8); bark.bump([(bark.img("bark_willow_disp.jpg", sb_, False), 0.9, 0.5)])
parts = []
for q in range(stl["n"]):
    x0 = stl["x"] + q * stl["run"]; top = stl["y"] - q * stl["rise"] - stl["th"]
    for s_ in range(3):
        r_ = stl["th"] / 2 * rng.uniform(0.86, 1.05); cx_ = x0 + 2.2 + s_ * 4.6 + rng.uniform(-0.3, 0.3); cy_ = top + r_
        parts.append(tube([(cx_, cy_ + rng.uniform(-0.3, 0.3), 2.0 + rng.uniform(0, 1.5)), (cx_ + rng.uniform(-0.6, 0.6), cy_, 18), (cx_ + rng.uniform(-0.8, 0.8), cy_ + rng.uniform(-0.3, 0.3), 31 + rng.uniform(-2, 2))], [r_, r_ * 0.95, r_ * 0.85], 10))
xa, ya = stl["x"] - 6, stl["y"] + 5.0; xb, yb = stl["x"] + stl["n"] * stl["run"] + 16, stl["y"] - stl["n"] * stl["rise"] + 2.5
for zr in (5.5, 27.0): parts.append(tube([(xa, ya, zr), ((xa + xb) / 2, (ya + yb) / 2 + 0.8, zr + 0.6), (xb, yb, zr)], [1.7, 1.6, 1.3], 10))
if in_view(stl["x"] + 60, stl["y"]) and not os.environ.get("NOSTAIR"):                    # NOSTAIR=1: the chamber before anyone has built across the pool
    Vt, Ft = merged(parts); mesh_np("stair", BL(Vt), Ft, [bark.m])
# ---- the pool: still water in a hollow of the ground, cut through like the rest
w = LAY["water"]
if in_view((w["x0"] + w["x1"]) / 2, w["y"]):
    wx0, wy0 = w["x0"] - 40.0, w["y"] - 3.0; X, Y = np.meshgrid(np.arange(wx0, w["x1"] + 40.0, 1.0), np.arange(wy0, w["y"] + 75.0, 1.0), indexing='ij'); f2 = fields(X, Y)
    vol = np.empty(X.shape + (len(ZS),), np.float32)
    for k, z in enumerate(ZS): vol[:, :, k] = np.maximum(np.maximum(-cavity(X, Y, z, f2) - 0.6, w["y"] - Y), 1.2 - z)
    Vw, Fw = mc(vol, wx0, wy0, 1.0)
    wat = Mat("water"); wat.color((0.80, 0.93, 0.90)); wat.set(["Roughness"], 0.02); wat.set(["Transmission Weight", "Transmission"], 1.0); wat.set(["IOR"], 1.33)
    wat.bump([(wat.noise(0.35, 2.0, wat.mapped((1.0, 0.6, 1.0))), 0.05, 1.0)])
    lp = wat.n.new("ShaderNodeLightPath"); tr = wat.n.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = (0.75, 0.9, 0.85, 1)
    wat.l.new(wat.mixshader(lp.outputs["Is Shadow Ray"], wat.b.outputs[0], tr.outputs[0]), wat.out.inputs["Surface"])
    va = wat.n.new("ShaderNodeVolumeAbsorption"); va.inputs["Color"].default_value = (0.42, 0.74, 0.70, 1); va.inputs["Density"].default_value = 0.022; wat.l.new(va.outputs[0], wat.out.inputs["Volume"])
    mesh_np("water", BL(Vw), Fw, [wat.m], flat=False)
# ---- the way home: a small weathered red door in the back wall
ex = LAY["exit"]
if in_view(ex[0], ex[1]):
    fy = float(col_edges(ex[0])[0][np.argmin(np.abs(col_edges(ex[0])[0] - (ex[1] + 4)))]); p = f1(ex[0], fy - 12); dz = p["D"] - 4.0; fy = fy - p["tap"] * taper(dz)
    door = Mat("door"); door.color(door.ramp(door.noise(0.7, 5.0, door.mapped((1.4, 0.2, 0.12))), [(0.3, (0.30, 0.030, 0.022)), (0.7, (0.55, 0.075, 0.05))])); door.set(["Roughness"], 0.55)
    door.bump([(door.noise(1.0, 3.0, door.mapped((0.42, 0.42, 0.02))), 0.5, 0.6)])
    ang = np.linspace(0, np.pi, 17); hw_, hh_ = 8.5, 14.0
    def arch(g): return [(-hw_ - g, 0.0), (-hw_ - g, -hh_)] + [(-(hw_ + g) * math.cos(a), -hh_ - (hw_ + g) * math.sin(a)) for a in ang[1:-1]] + [(hw_ + g, -hh_), (hw_ + g, 0.0)]
    def slab_from(prof, x0, y0, z0, z1):
        n = len(prof); fr = [(x0 + px, y0 + py, z0) for px, py in prof]; bk = [(x0 + px, y0 + py, z1) for px, py in prof]
        faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        me = bpy.data.meshes.new("d"); me.from_pydata(BL(np.array(fr + bk)).tolist(), [], faces); me.update(); return me
    frame = Mat("frame"); frame.color((0.09, 0.065, 0.045)); frame.set(["Roughness"], 0.85)
    fob = bpy.data.objects.new("doorframe", slab_from(arch(1.6), ex[0], fy + 0.6, dz - 1.2, dz + 8)); sc.collection.objects.link(fob); fob.data.materials.append(frame.m)
    brass = Mat("brass"); brass.color((0.75, 0.55, 0.18)); brass.set(["Metallic"], 1.0); brass.set(["Roughness"], 0.28)
    swing = {"closed": 0.0, "ajar": 28.0, "open": 68.0}[os.environ.get("DOOR", "closed")]              # DOOR=ajar|open: the leaf swung toward us on its left edge, and the way in behind it
    if swing == 0.0:
        ob = bpy.data.objects.new("door", slab_from(arch(0.0), ex[0], fy + 0.5, dz - 2.2, dz + 8)); sc.collection.objects.link(ob); ob.data.materials.append(door.m)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=1.1, location=tuple(BL(np.array([ex[0] + 5.2, fy - 11.5, dz - 3.0])))); bpy.ops.object.shade_smooth(); bpy.context.active_object.data.materials.append(brass.m)
    else:
        th_ = math.radians(swing); hx_ = ex[0] - hw_; zh_ = dz - 0.8; TL = 1.4
        def leaf(px, py, w): u = px + hw_; return (hx_ + u * math.cos(th_) + w * math.sin(th_), fy + 0.5 + py, zh_ + w * math.cos(th_) - u * math.sin(th_))
        prof = arch(0.0); n_ = len(prof); V = [leaf(px, py, -TL) for px, py in prof] + [leaf(px, py, 0.0) for px, py in prof]
        faces = [tuple(range(n_)), tuple(range(2 * n_ - 1, n_ - 1, -1))] + [(i, (i + 1) % n_, n_ + (i + 1) % n_, n_ + i) for i in range(n_)]
        me = bpy.data.meshes.new("leaf"); me.from_pydata(BL(np.array(V)).tolist(), [], faces); me.update(); ob = bpy.data.objects.new("door", me); sc.collection.objects.link(ob); ob.data.materials.append(door.m)
        kx, ky, kz = leaf(5.2, -11.0, -TL - 0.8); bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=1.1, location=tuple(BL(np.array([kx, fy - 11.5, kz])))); bpy.ops.object.shade_smooth(); bpy.context.active_object.data.materials.append(brass.m)
        # the way in: a niche cut into the frame, lined with warm lamplit earth, and a little of that light on the ground outside
        cut = bpy.data.objects.new("doorcut", slab_from(arch(-0.2), ex[0], fy + 0.5, dz - 3.0, dz + 6.4)); sc.collection.objects.link(cut); cut.hide_render = True; cut.display_type = 'WIRE'
        bm_ = fob.modifiers.new("way in", 'BOOLEAN'); bm_.operation = 'DIFFERENCE'; bm_.object = cut; bm_.solver = 'EXACT'
        glow = Mat("homeglow"); em = glow.n.new("ShaderNodeEmission"); gr = glow.n.new("ShaderNodeTexGradient"); gr.gradient_type = 'SPHERICAL'; mpg = glow.n.new("ShaderNodeMapping"); tcg = glow.n.new("ShaderNodeTexCoord")
        mpg.inputs["Location"].default_value = tuple(-np.asarray(BL(np.array([ex[0], fy - 6.0, dz + 6.3])))); mpg.inputs["Scale"].default_value = (1 / 16.0, 1 / 16.0, 1 / 22.0)
        glow.l.new(tcg.outputs["Object"], mpg.inputs["Vector"]); glow.l.new(mpg.outputs["Vector"], gr.inputs["Vector"]); rmp = glow.n.new("ShaderNodeValToRGB"); glow.l.new(gr.outputs["Fac"], rmp.inputs["Fac"])
        rmp.color_ramp.elements[0].position = 0.0; rmp.color_ramp.elements[0].color = (0.30, 0.09, 0.02, 1); rmp.color_ramp.elements[1].position = 0.9; rmp.color_ramp.elements[1].color = (1.0, 0.62, 0.22, 1)
        glow.l.new(rmp.outputs["Color"], em.inputs["Color"]); em.inputs["Strength"].default_value = float(os.environ.get("HOMEGLOW", 3.2)); glow.l.new(em.outputs[0], glow.out.inputs["Surface"])
        bob = bpy.data.objects.new("homeback", slab_from(arch(-0.2), ex[0], fy + 0.5, dz + 6.0, dz + 6.4)); sc.collection.objects.link(bob); bob.data.materials.append(glow.m)
        hl = bpy.data.lights.new("home", 'POINT'); hl.energy = float(os.environ.get("HOMELIGHT", 9000.0)) * (0.45 if swing < 40 else 1.0); hl.color = (1.0, 0.62, 0.28); hl.shadow_soft_size = 2.5
        ho = bpy.data.objects.new("home", hl); ho.location = tuple(BL(np.array([ex[0] + 1.0, fy - 9.0, dz + 1.5]))); sc.collection.objects.link(ho)
# ---- dry sedge, roots and shrub stems
K = 8
def strand(p0, d, L, bend, wob=0.0, seed=0):
    g_ = np.random.default_rng(seed); p = [np.array(p0, float)]; d = np.array(d, float); d /= np.linalg.norm(d)
    for k in range(1, K): d = d + np.array(bend) + (g_.normal(0, wob, 3) if wob else 0); d /= np.linalg.norm(d); p.append(p[-1] + d * L / (K - 1))
    return p
def taper_r(r0, tip=0.2): return r0 * (1 - (1 - tip) * np.arange(K) / (K - 1))
straw = Mat("straw"); straw.color(straw.ramp(straw.attr("rnd"), [(0.0, (0.20, 0.15, 0.08)), (0.45, (0.50, 0.40, 0.20)), (1.0, (0.74, 0.64, 0.40))])); straw.set(["Roughness"], 0.55)
gp, gr = [], []
for x in np.arange(100, 470, 0.5):                                                         # tufts on the floor of the run under the snow
    for yf in col_edges(x)[0]:
        u_ = rng.random(6)
        if abs(yf - np.interp(x, GX, GL)) > 12 or u_[0] > 0.75 or not in_view(x, yf): continue
        z = 2 + 34 * u_[1]; p = f1(x, yf - 3); az = 6.283 * u_[2]; lean = 0.15 + 1.15 * u_[3]; L = 5 + 14 * u_[4]
        gp.append(strand((x, yf - p["tap"] * taper(z) + 0.5, z), (math.cos(az) * lean, -1.0, math.sin(az) * lean * 0.6), L, (math.cos(az) * 0.1, 0.16, 0))); gr.append(taper_r(0.16 + 0.18 * u_[5]))
for _ in range(900):                                                                       # the mat of dead grass, seen in section along the ground line
    u_ = rng.random(7); x = 2 + 476 * u_[0]; g = float(np.interp(x, GX, GL)); y = g - 3.5 + 6 * u_[1]
    if not in_view(x, y): continue
    p = f1(x, y)
    if p["S"] > -1.0: continue
    sgn = -1 if u_[2] < 0.5 else 1; gp.append(strand((x, y, p["front"] - 0.1), (sgn, -0.5 + 0.75 * u_[3], -0.35), 6 + 16 * u_[4], (0, 0.05, 0.03), 0.12, seed=int(u_[5] * 1e9))); gr.append(taper_r(0.16 + 0.16 * u_[6]))
for _ in range(90):                                                                        # sedge standing through the snow up top
    x = rng.uniform(-200, 680); z = rng.uniform(1.5, 420); y0_ = float(surf(np.array([np.clip(x, 0.3, 479.7)]), np.array([z]))[0]); az = rng.uniform(0, 6.283); lean = rng.uniform(0.05, 0.5)
    gp.append(strand((x, y0_ + 1.0, z), (math.cos(az) * lean + 0.15, -1.0, math.sin(az) * lean), rng.uniform(8, 30), (0.05, 0.07, 0))); gr.append(taper_r(rng.uniform(0.3, 0.55), 0.25))
if gp: curves_obj("grass", np.array(gp), np.array(gr), straw.m)
rootm = Mat("root"); rootm.color(rootm.ramp(rootm.attr("rnd"), [(0.0, (0.07, 0.05, 0.035)), (0.6, (0.20, 0.14, 0.085)), (1.0, (0.36, 0.27, 0.16))])); rootm.set(["Roughness"], 0.65)
rp, rr_ = [], []
for x in np.arange(30, 474, 0.9):                                                          # rootlets hanging from the roofs of the earth tunnels
    for yc in col_edges(x)[1]:
        u_ = rng.random(7)
        if yc < GROUND + 6 or u_[0] > 0.5 or not in_view(x, yc): continue
        z = 2 + 34 * u_[1]; p = f1(x, yc + 3); L = (4 + 22 * u_[2]) * (1.6 - min(1.0, (yc - GROUND) / 300.0))
        rp.append(strand((x, yc + p["tap"] * taper(z) - 0.8, z), (0.6 * (u_[3] - 0.5), 1.0, 0.4 * (u_[4] - 0.5)), L, (0, 0.25, 0), 0.26, seed=int(u_[5] * 1e9))); rr_.append(taper_r(0.12 + 0.3 * u_[6], 0.15))
for _ in range(460):                                                                       # roots showing in the cut face, thinning with depth
    u_ = rng.random(7); x = 4 + 472 * u_[0]; g = float(np.interp(x, GX, GL)); y = g + 4 - 70.0 * math.log(max(u_[1], 1e-6))
    if y > 930 or not in_view(x, y): continue
    p = f1(x, y)
    if p["S"] > -2.5 or p["R"] < 1.5: continue
    d = np.array([2.4 * (u_[2] - 0.5), 0.1 + 1.1 * u_[3], -0.25]); rp.append(strand((x, y, p["front"] + 0.2), d, 8 + 38 * u_[4], (0, 0.10, 0.02), 0.34, seed=int(u_[5] * 1e9))); rr_.append(taper_r(0.10 + 0.30 * u_[6] ** 2, 0.2))
if rp: curves_obj("roots", np.array(rp), np.array(rr_), rootm.m)
parts = []
g3 = np.random.default_rng(5)
for _ in range(0):                                                                         # woody stems of dwarf willow standing at the back of the run, and a few twigs on its floor
    x = g3.uniform(170, 455); n_ = 7; dx_ = np.cumsum(g3.normal(0, 2.2, n_)); dz_ = np.cumsum(g3.normal(0, 1.0, n_)); z = g3.uniform(26, 36); k_ = g3.uniform(0.45, 0.8)
    fl_, ce_ = col_edges(x); g = float(np.interp(x, GX, GL)); fl_ = [a for a in fl_ if abs(a - g) < 12]
    if not fl_ or not in_view(x, fl_[0]): continue
    yf = fl_[0]; top = max([c for c in ce_ if c < yf] or [yf - 50]) - 6; ys_ = np.linspace(yf + 2, top, n_)
    parts.append(tube(np.stack([x + dx_, ys_, z + dz_], 1), np.linspace(1.5, 0.9, n_) * k_, 8))
for _ in range(14):
    x = g3.uniform(120, 450); z = g3.uniform(4, 30); a_ = g3.uniform(0, 3.14); L = g3.uniform(10, 30); e_ = g3.uniform(0, 1, 2)
    fl_ = [a for a in col_edges(x)[0] if abs(a - float(np.interp(x, GX, GL))) < 12]
    if not fl_ or not in_view(x, fl_[0]): continue
    p = f1(x, fl_[0] - 3); y_ = fl_[0] - p["tap"] * taper(z) - 0.6
    parts.append(tube([(x, y_, z), (x + math.cos(a_) * L / 2, y_ - 0.3 - 1.2 * e_[0], z + math.sin(a_) * L / 3), (x + math.cos(a_) * L, y_ - e_[1], z + math.sin(a_) * L / 1.5)], [0.7, 0.55, 0.3], 6))
if parts:
    Vt, Ft = merged(parts); mesh_np("stems", BL(Vt), Ft, [bark.m])

# ---- light: a photographed winter sky for the soft light and the background, and a low sun from the upper left in front
SUND = Vector([float(v) for v in os.environ.get("SUNDIR", "0.35,0.50,-0.79").split(",")]).normalized()
wld = sc.world or bpy.data.worlds.new("w"); sc.world = wld; wld.use_nodes = True; wt = wld.node_tree
for nd in list(wt.nodes): wt.nodes.remove(nd)
wo = wt.nodes.new("ShaderNodeOutputWorld"); bg = wt.nodes.new("ShaderNodeBackground"); env = wt.nodes.new("ShaderNodeTexEnvironment"); tcw = wt.nodes.new("ShaderNodeTexCoord"); mpw = wt.nodes.new("ShaderNodeMapping")
env.image = bpy.data.images.load(os.path.join(ASSETS, os.environ.get("HDRI", "horn-koppe_snow_8k.hdr")), check_existing=True); mpw.inputs["Rotation"].default_value = (0, 0, math.radians(float(os.environ.get("HROT", -36))))
cl = wt.nodes.new("ShaderNodeVectorMath"); cl.operation = 'MINIMUM'; cl.inputs[1].default_value = (30, 30, 30)
wt.links.new(tcw.outputs["Generated"], mpw.inputs["Vector"]); wt.links.new(mpw.outputs["Vector"], env.inputs["Vector"]); wt.links.new(env.outputs["Color"], cl.inputs[0]); wt.links.new(cl.outputs[0], bg.inputs["Color"])
lpw = wt.nodes.new("ShaderNodeLightPath"); mxw = wt.nodes.new("ShaderNodeMix"); mxw.data_type = 'FLOAT'; mxw.inputs[2].default_value = float(os.environ.get("SKY", 0.5)); mxw.inputs[3].default_value = float(os.environ.get("SKYCAM", 0.85))
wt.links.new(lpw.outputs["Is Camera Ray"], mxw.inputs[0]); wt.links.new(mxw.outputs[0], bg.inputs["Strength"]); wt.links.new(bg.outputs[0], wo.inputs["Surface"])
sun_ = bpy.data.lights.new("sun", 'SUN'); sun_.energy = float(os.environ.get("SUN", 5.5)); sun_.color = (1.0, 0.92, 0.80); sun_.angle = math.radians(2.0)
so = bpy.data.objects.new("sun", sun_); so.rotation_euler = SUND.to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so)
if float(os.environ.get("FILL", 1.2e6)) > 0:
    fill = bpy.data.lights.new("fill", 'AREA'); fill.shape = 'RECTANGLE'; fill.size = 520.0; fill.size_y = 480.0; fill.energy = float(os.environ.get("FILL", 1.2e6)); fill.color = (1.0, 0.95, 0.88)
    fo = bpy.data.objects.new("fill", fill); fo.location = (240.0, -320.0, -800.0); fo.rotation_euler = (math.pi / 2, 0, 0); fo.visible_camera = False; sc.collection.objects.link(fo)

# ---- the game's camera, with a render border for the requested view
vx, vy, vw, vh = VIEW; hx = max(abs(vx - CAMX), abs(vx + vw - CAMX)); hy = max(abs(vy - CAMY), abs(vy + vh - CAMY)); ppu = PXW / vw * RS
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
co.location = (CAMX, -CAMD, -CAMY); co.rotation_euler = (math.pi / 2, 0, 0); cam.clip_start = 20; cam.clip_end = 30000
RW, RH = int(round(2 * hx * ppu)), int(round(2 * hy * ppu)); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36.0; cam.lens = 36.0 * CAMD / (2 * hx)
sc.render.resolution_x = RW; sc.render.resolution_y = RH; sc.render.resolution_percentage = 100
ft0 = (vy - (CAMY - hy)) / (2 * hy); ft1 = (vy + vh - (CAMY - hy)) / (2 * hy)
sc.render.use_border = True; sc.render.use_crop_to_border = True
sc.render.border_min_x = (vx - (CAMX - hx)) / (2 * hx); sc.render.border_max_x = (vx + vw - (CAMX - hx)) / (2 * hx); sc.render.border_min_y = 1 - ft1; sc.render.border_max_y = 1 - ft0
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = float(os.environ.get("NOISE", 0.03))
cy.max_bounces = 8; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 8; cy.volume_bounces = 0; cy.transparent_max_bounces = 8
try: cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
except Exception as e: print("denoise", e)
try: sc.cycles_curves.shape = 'THICK'
except Exception as e: print("curves", e)
sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
if os.environ.get("VT"): sc.view_settings.view_transform = os.environ["VT"]
try: sc.view_settings.look = os.environ.get("LOOK", 'AgX - High Contrast')
except Exception as e: print("look", e)
sc.view_settings.exposure = float(os.environ.get("EXPO", 0.3))
bpy.ops.render.render(write_still=True)
print("rendered", OUT, RW, RH)
