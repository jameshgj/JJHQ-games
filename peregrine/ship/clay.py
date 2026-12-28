"""Clay check of the airframe shape from four views. usage: clay.py mesh.npz out.png"""
import sys, math, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', '..', 'toolkit', 'blend'))
from bl_common import *
import bpy

mesh, out = sys.argv[1], sys.argv[2]
d = np.load(mesh)
views = {
    'game': ((0, -57, 41), (0, 0.2, 0), 13.5),
    'top': ((0, 0.01, 90), (0, 0, 0), 11.0),
    'side': ((90, -0.3, 6), (0, -0.3, 0.3), 10.5),
    'front34': ((38, 60, 22), (0, 0, 0.2), 13.0),
}
tiles = []
for name, (pos, tgt, fov) in views.items():
    sc = reset(samples=24, res=(560, 560), transparent=False)
    world_ground_bounce(sc, strength=0.25, sky=(0.02, 0.02, 0.025), sky_strength=1.0)
    add_sun(sc, az_deg=-60, el_deg=32, strength=3.5)
    o = add_mesh_fast(sc, 'ship', d['verts'], d['faces'], d['normals'])
    m = bpy.data.materials.new('clay')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.6, 0.6, 0.6, 1)
    b.inputs['Roughness'].default_value = 0.6
    o.data.materials.append(m)
    add_camera(sc, pos, tgt, fov_deg=fov)
    a = render_linear(sc, os.path.join(os.path.dirname(out) or '.', f'_clay_{name}.exr'))
    tiles.append(tonemap(a[..., :3], 1.0))
from PIL import Image
row1 = np.concatenate(tiles[:2], 1)
row2 = np.concatenate(tiles[2:], 1)
img = np.concatenate([row1, row2], 0)
Image.fromarray((img * 255 + 0.5).astype(np.uint8)).save(out)
print('saved', out)
