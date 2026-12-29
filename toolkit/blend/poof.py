# Soft cloud puffs for the moment a lemming is lost: a real lit volume, so the puffs sit in the same light as the sprites.
#   SEED=1 RES=192 OUT=out/poof/p1.png python3 poof.py          one puff, transparent background, lit from the upper left in front
#   KIND=snow (default) a bright powder puff; KIND=dust a denser, finer-billowed cloud of dry earth; KIND=mist a thin, wispy, see-through puff of spray
# The game draws several of these at once, growing, turning and fading.
import bpy, os, math
from mathutils import Vector
KIND = os.environ.get("KIND", "snow"); K = {"snow": dict(col=(0.96, 0.97, 1.0), dens=5.5, lump=2.5, rough=0.62, e0=0.86, e1=0.34, aniso=0.25, sky=(0.74, 0.82, 0.97), skys=1.5, sun=11.0),
                                           "dust": dict(col=(0.80, 0.62, 0.40), dens=8.0, lump=3.3, rough=0.68, e0=0.88, e1=0.40, aniso=0.15, sky=(0.80, 0.72, 0.62), skys=1.2, sun=10.0),
                                           "mist": dict(col=(0.93, 0.97, 1.0), dens=2.3, lump=1.7, rough=0.78, e0=0.90, e1=0.12, aniso=0.55, sky=(0.70, 0.84, 0.95), skys=1.6, sun=12.0)}[KIND]
SEED = int(os.environ.get("SEED", 1)); RES = int(os.environ.get("RES", 192)); SPP = int(os.environ.get("SPP", 192)); OUT = os.environ.get("OUT", "out/poof/p%d.png" % SEED)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
# the puff: one ball of volume whose density falls off toward its edge and is broken up by noise
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0); ball = bpy.context.active_object
m = bpy.data.materials.new("puff"); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
for nd in list(n): n.remove(nd)
out = n.new("ShaderNodeOutputMaterial"); vol = n.new("ShaderNodeVolumePrincipled"); tc = n.new("ShaderNodeTexCoord")
ln = n.new("ShaderNodeVectorMath"); ln.operation = 'LENGTH'; l.new(tc.outputs["Object"], ln.inputs[0])
# a second, broader noise pushes the edge in and out, so the outline is a cloud's and not a ball's
mp2 = n.new("ShaderNodeMapping"); mp2.inputs["Location"].default_value = (SEED * 9.1, SEED * 2.9, SEED * 4.3); l.new(tc.outputs["Object"], mp2.inputs["Vector"])
nz2 = n.new("ShaderNodeTexNoise"); nz2.inputs["Scale"].default_value = 1.15; nz2.inputs["Detail"].default_value = 2.0; l.new(mp2.outputs["Vector"], nz2.inputs["Vector"])
wob = n.new("ShaderNodeMath"); wob.operation = 'MULTIPLY_ADD'; wob.inputs[1].default_value = 0.55; wob.inputs[2].default_value = -0.16; l.new(nz2.outputs["Fac"], wob.inputs[0])
rr = n.new("ShaderNodeMath"); rr.operation = 'ADD'; l.new(ln.outputs["Value"], rr.inputs[0]); l.new(wob.outputs[0], rr.inputs[1])
edge = n.new("ShaderNodeMapRange"); edge.inputs["From Min"].default_value = K["e0"]; edge.inputs["From Max"].default_value = K["e1"]; edge.inputs["To Min"].default_value = 0.0; edge.inputs["To Max"].default_value = 1.0; l.new(rr.outputs[0], edge.inputs["Value"])
mp = n.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (SEED * 3.7, SEED * 1.3, SEED * 5.1); l.new(tc.outputs["Object"], mp.inputs["Vector"])
nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = K["lump"]; nz.inputs["Detail"].default_value = 5.0; nz.inputs["Roughness"].default_value = K["rough"]; l.new(mp.outputs["Vector"], nz.inputs["Vector"])
lump = n.new("ShaderNodeMapRange"); lump.inputs["From Min"].default_value = 0.34; lump.inputs["From Max"].default_value = 0.66; lump.inputs["To Min"].default_value = 0.15; lump.inputs["To Max"].default_value = 1.25; l.new(nz.outputs["Fac"], lump.inputs["Value"])
add = n.new("ShaderNodeMath"); add.operation = 'MULTIPLY'; l.new(edge.outputs["Result"], add.inputs[0]); l.new(lump.outputs["Result"], add.inputs[1])
cl = n.new("ShaderNodeClamp"); l.new(add.outputs[0], cl.inputs["Value"]); sq = n.new("ShaderNodeMath"); sq.operation = 'POWER'; sq.inputs[1].default_value = 1.25; l.new(cl.outputs[0], sq.inputs[0])
dn = n.new("ShaderNodeMath"); dn.operation = 'MULTIPLY'; dn.inputs[1].default_value = float(os.environ.get("DENS", K["dens"])); l.new(sq.outputs[0], dn.inputs[0])
vol.inputs["Color"].default_value = (*K["col"], 1); vol.inputs["Anisotropy"].default_value = K["aniso"]; l.new(dn.outputs[0], vol.inputs["Density"]); l.new(vol.outputs[0], out.inputs["Volume"])
ball.data.materials.append(m)
# light: the level's sun, steep from the upper left in front, and a cool sky so the shaded side goes blue-grey
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs["Color"].default_value = (*K["sky"], 1); w.node_tree.nodes["Background"].inputs["Strength"].default_value = float(os.environ.get("SKY", K["skys"]))
sun = bpy.data.lights.new("sun", 'SUN'); sun.energy = float(os.environ.get("SUN", K["sun"])); sun.color = (1.0, 0.95, 0.88); sun.angle = math.radians(6)
so = bpy.data.objects.new("sun", sun); so.rotation_euler = Vector((0.45, 0.55, -0.72)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so)          # light travels right, back and down
cam = bpy.data.cameras.new("cam"); cam.type = 'ORTHO'; cam.ortho_scale = 2.3; co = bpy.data.objects.new("cam", cam); co.location = (0, -10, 0); co.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.volume_bounces = 3; cy.max_bounces = 6; cy.volume_step_rate = 0.5
sc.render.film_transparent = True; sc.render.resolution_x = RES; sc.render.resolution_y = RES; sc.render.resolution_percentage = 100; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = os.path.abspath(OUT)
sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(os.environ.get("EXPO", 0.0))
bpy.ops.render.render(write_still=True); print("rendered", OUT)
