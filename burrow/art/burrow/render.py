#!/usr/bin/env python3
"""Render the burrow mound. Materials, sun, sky, fill and colour settings are exec'd from tools/render_level.py (not changed)."""
import os, sys, math, time
sys.dont_write_bytecode = True
import numpy as np, bpy, bmesh
from mathutils import Vector
from scipy.ndimage import map_coordinates
from skimage import measure
OUT = os.path.dirname(os.path.abspath(__file__))
SRC = open("/home/claude/work/critter/tools/render_level.py").read()
def part(a, b): i = SRC.index(a); return SRC[i:SRC.index(b, i)]
ASSETS = "/home/claude/work/assets"; UNIT_MM = 4.0
SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 96
SCALE = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
exec(part("def smooth(a, b, x)", "# ================================================================= the level's material grid"))
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
exec(part("def BL(p):", "# ---------------------------------------------------------------- one material"))
exec(part('T = Mat("terrain")', "att = vattrs(V)"))
exec(part("def tube(pts, radii", "def curves_obj"))

# ---- ground: the level's surf() with a flat lie of the land at y = 0
def surf(x, z):
    return (-0.05 * np.minimum(z, 50) - 0.16 * np.maximum(z - 50, 0) * np.exp(-np.maximum(z - 50, 0) / 900) - 5.0 * vn(x, z, 70, 0) * smooth(10, 45, z)
            - 26 * vn(x, z, 420, 1) * smooth(60, 500, z) - 1.6 * vn(x * 0.35 + z * 0.25, z, 13, 5) * smooth(2, 14, z) * (0.3 + 0.7 * smooth(30, 60, z)))
FLAT = dict(gd=-300.0, gs=-300.0, rkm=0.0, bedm=0.0, icem=0.0, cav=1.0, strata=0.5, crust=0.0, hollow=0.0, lee=0.0, blk=0.0, jnt=0.0, iced=0.0)
def grid(name, xs, zs):
    gx, gz = np.meshgrid(xs, zs, indexing='ij'); gy = surf(gx, gz); n, m = gx.shape
    ii, jj = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij'); v0 = (ii * m + jj).ravel()
    return mesh_np(name, BL(np.stack([gx, gy, gz], -1).reshape(-1, 3)), np.stack([v0, v0 + m, v0 + m + 1, v0 + 1], 1)[:, ::-1], [T.m], FLAT)
ground = [grid("near", np.arange(-160, 130.1, 0.6), np.arange(0, 70.1, 0.6)),
          grid("far", np.linspace(-1500, 1700, 500), 70 + np.linspace(0, 1, 200) ** 2.4 * 5200),
          grid("sidel", np.linspace(-1500, -160, 100), np.linspace(0, 70, 30)), grid("sider", np.linspace(130, 1700, 100), np.linspace(0, 70, 30))]
# the cut face under the surface line
xs_ = np.linspace(-500, 500, 800); top = surf(xs_, np.zeros_like(xs_))
Vc = np.concatenate([np.stack([xs_, top, 0 * xs_], 1), np.stack([xs_, top + 300, 0 * xs_], 1)]); i_ = np.arange(799)
ground.append(mesh_np("cut", BL(Vc), np.stack([i_, i_ + 800, i_ + 801, i_ + 1], 1), [T.m], dict(FLAT, gd=-100.0, cav=0.0)))

# ---- the mound: signed distance (negative inside), snow heaped by the wind, with a tunnel into its right side
P0 = np.array([1.5, -11.6, 1.0]); D = np.array([-0.60, 0.07, 0.80]); D /= np.linalg.norm(D); EH = np.array([0.80, 0.0, 0.60])
RH, RV = 14.6, 10.6
_N3 = np.random.default_rng(5).random((64, 64, 64)).astype(np.float32)
def n3(p, scale): return map_coordinates(_N3, [np.mod(c / scale, 64.0) for c in p], order=3, mode='grid-wrap') - 0.5
def ell(X, Y, Z, c, r):
    q = [(X - c[0]) / r[0], (Y - c[1]) / r[1], (Z - c[2]) / r[2]]; k0 = np.sqrt(sum(v * v for v in q))
    k1 = np.sqrt(sum((v / r_) ** 2 for v, r_ in zip(q, r))); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def tunnel(X, Y, Z):
    px, py, pz = X - P0[0], Y - P0[1], Z - P0[2]
    t = px * D[0] + py * D[1] + pz * D[2]; h = px * EH[0] + pz * EH[2]; v = py - D[1] * t
    taper_ = 1 - 0.18 * smooth(6, 24, t)
    r = np.sqrt((h / (RH * taper_)) ** 2 + (np.abs(v) / (RV * taper_)) ** 2)
    return t, smax(smax((r - 1) * RV, t - 25.0, 4.0), -20.0 - t, 2.0)
step = 0.42
xs = np.arange(-66, 26, step); ys = np.arange(-36, 6, step); zs = np.arange(-6, 42, step)
X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij')
X, Y, Z = X.astype(np.float32), Y.astype(np.float32), Z.astype(np.float32)
m = ell(X, Y, Z, (-17, 3, 15), (23, 30, 19))
m = smin(m, ell(X, Y, Z, (-33, 3, 16), (24, 15, 18)), 7.0)          # the long windward tail
m = smin(m, ell(X, Y, Z, (-7.5, -17.5, 9), (14.5, 10.5, 12)), 4.0)  # the brow over the mouth
m = smin(m, ell(X, Y, Z, (6, 2, 11), (10, 9, 10)), 4.0)             # the right cheek of the mouth
m = smin(m, ell(X, Y, Z, (11.5, -5, 11), (10.5, 16, 10)), 4.0)      # the lip that closes the mouth on the right
m = smin(m, ell(X, Y, Z, (0, -4, 24), (17, 23, 14)), 5.0)           # the back of the burrow (no seeing through)
ripple = np.sin((Y * 1.0 + X * 0.28 + 5 * n3((X, Y, Z), 11)) * 1.25)
m = m + 2.2 * n3((X, Y, Z), 8.0) + 0.9 * n3((X + 31, Y, Z), 3.2) + 0.22 * ripple * smooth(-12, -34, X)
m = smin(m, surf(X, np.maximum(Z, 0)) - Y + 0.3 - 0 * Z, 4.5)      # flares into the ground
m = smax(m, -2.5 - Z + 0.9 * n3((X, Y, Z), 5.0), 2.5)               # nothing much in front of the cut
m = smax(m, Y - (1.6 + 1.2 * n3((X, Y, Z), 6.0)), 1.0)              # nor hanging below the surface line
t_, tn = tunnel(X, Y, Z)
m = smax(m, -(tn + 0.9 * n3((X, Y + 17, Z), 4.0)), 1.6)
# keep only the heap itself, not the flat ground sheet
m = np.where((surf(X, np.maximum(Z, 0)) - Y > -0.05) & (ell(X, Y, Z, (-19, 0, 14), (43, 45, 27)) < 0), m, np.maximum(m, 0.35))
del X, Y, Z, t_, tn, ripple
for sl in (np.s_[0], np.s_[-1], np.s_[:, 0], np.s_[:, -1], np.s_[:, :, 0], np.s_[:, :, -1]): m[sl] = np.maximum(m[sl], 0.5)
V, F, _, _ = measure.marching_cubes(m, 0.0)
V = V * step + np.array([xs[0], ys[0], zs[0]])
nrm = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); c_ = V[F].mean(1)
top_ = (c_[:, 1] < -24) 
if nrm[top_][:, 1].sum() > 0: F = F[:, ::-1]
# normals out: level space is mirrored into Blender by BL, checked below on the crown
t, tn = tunnel(V[:, 0], V[:, 1], V[:, 2])
dark = np.where(tn < 2.0, smooth(3.0, 20.0, t), 0.0)
# dim the ring just inside the mouth before it goes black
shade = np.where(tn < 2.0, smooth(-1.0, 9.0, t), 0.0)
nb = BL(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]))
print("crown normal up (blender z) should be +:", float(nb[top_][:, 2].sum()), V.shape)

# the mound's own copy of the snow material, fading to black down the tunnel
Tm = T.m.copy(); Tm.name = "mound"; nt = Tm.node_tree
outn = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]; base = outn.inputs["Surface"].links[0].from_socket
def node(k): return nt.nodes.new(k)
def mixsh(fac_name, a, rgb):
    at = node("ShaderNodeAttribute"); at.attribute_name = fac_name
    em = node("ShaderNodeEmission"); em.inputs["Color"].default_value = (*rgb, 1); em.inputs["Strength"].default_value = 1.0
    mx = node("ShaderNodeMixShader"); nt.links.new(at.outputs["Fac"], mx.inputs[0]); nt.links.new(a, mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); return mx.outputs[0]
s1 = mixsh("shade", base, (0.035, 0.055, 0.10))
nt.links.new(mixsh("dark", s1, (0.0015, 0.002, 0.004)), outn.inputs["Surface"])
mound = mesh_np("mound", BL(V), F, [Tm], dict(FLAT, dark=dark, shade=0.75 * shade))

# ---- a few dry stems, as in the level pictures
straw = Mat("straw"); straw.color((0.33, 0.23, 0.10)); straw.set(["Roughness"], 0.55)
pale = Mat("straw2"); pale.color((0.52, 0.40, 0.20)); pale.set(["Roughness"], 0.55)
def top_of(x, z):
    i = np.argmin(np.abs(xs - x)); k = np.argmin(np.abs(zs - z)); col = m[i, :, k] < 0
    return float(ys[np.argmax(col)]) if col.any() else float(surf(np.array([x], float), np.array([z], float))[0])
K = 9
g_ = np.random.default_rng(8)
stems = []  # x, z, length, lean, radius
for cx, cz, n in ((-43, 8, 4), (-25, 24, 3), (13, 15, 3), (-52, 3, 2)):
    for i in range(n):
        stems.append((cx + g_.uniform(-3.5, 3.5), cz + g_.uniform(-2, 2), g_.uniform(8, 17), g_.uniform(-0.15, 0.6), g_.uniform(0.42, 0.6)))
for i, (x, z, L, lean, r) in enumerate(stems):
    p = [np.array([x, top_of(x, z) + 1.2, z])]; d = np.array([lean, -1.0, g_.uniform(-0.2, 0.2)]); d /= np.linalg.norm(d)
    for k in range(1, K):
        d = d + np.array([0.06, 0.075, 0]); d /= np.linalg.norm(d); p.append(p[-1] + d * L / (K - 1))
    v, f = tube(np.array(p), r * (1 - 0.7 * np.arange(K) / (K - 1)), 6)
    mesh_np("stem%d" % i, BL(v), f, [straw.m if i % 3 else pale.m])

# ---- light and colour, as the level renderer
exec(part("SUND = Vector(", "fill = bpy.data.lights.new"))
fill = bpy.data.lights.new("fill", 'AREA'); fill.shape = 'RECTANGLE'; fill.size = 520.0; fill.size_y = 480.0; fill.energy = 1.2e6; fill.color = (1.0, 0.95, 0.88)
fo = bpy.data.objects.new("fill", fill); fo.location = (140.0, -320.0, -500.0); fo.rotation_euler = (math.pi / 2, 0, 0); fo.visible_camera = False; sc.collection.objects.link(fo)

CAMX, CAMY, CAMD = 100.0, 2.5, 1500.0
VIEW = [-68.0, -44.0, 100.0, 54.0]; PPU = 4.48 * SCALE
vx, vy, vw, vh = VIEW; hx = max(abs(vx - CAMX), abs(vx + vw - CAMX)); hy = max(abs(vy - CAMY), abs(vy + vh - CAMY))
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
co.location = (CAMX, -CAMD, -CAMY); co.rotation_euler = (math.pi / 2, 0, 0); cam.clip_start = 20; cam.clip_end = 30000
cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36.0; cam.lens = 36.0 * CAMD / (2 * hx)
r = sc.render; r.resolution_x = int(round(2 * hx * PPU)); r.resolution_y = int(round(2 * hy * PPU)); r.resolution_percentage = 100
r.use_border = True; r.use_crop_to_border = True
r.border_min_x = (vx - (CAMX - hx)) / (2 * hx); r.border_max_x = (vx + vw - (CAMX - hx)) / (2 * hx)
r.border_min_y = 1 - (vy + vh - (CAMY - hy)) / (2 * hy); r.border_max_y = 1 - (vy - (CAMY - hy)) / (2 * hy)
r.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.012
cy.max_bounces = 8; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
cy.seed = 3
r.threads_mode = 'FIXED'; r.threads = 2
r.image_settings.file_format = 'PNG'
sc.view_settings.look = 'AgX - High Contrast'; sc.view_settings.exposure = 0.3
def go(name):
    t0 = time.time(); r.filepath = os.path.join(OUT, name); bpy.ops.render.render(write_still=True); print(name, "%.0f s" % (time.time() - t0), flush=True)
go("A.png")
if os.environ.get("ONLY_A"): sys.exit(0)
# B: the same ground without the heap or stems
heap = [o for o in sc.collection.objects if o.name == "mound" or o.name.startswith("stem")]
for o in heap: o.hide_render = True
go("B.png")
# M: what of the heap and stems is visible (ground held out)
for o in heap: o.hide_render = False
for o in ground: o.is_holdout = True
r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; cy.samples = 24; cy.use_denoising = False; cy.use_adaptive_sampling = False; cy.max_bounces = 0
go("M.png")
