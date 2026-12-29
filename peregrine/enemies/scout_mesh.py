"""The scout as a real-time solid craft, in the ship's format (../ship_delta/game_mesh.py has the format and the shared steps).
Its shape follows the approved picture game/assets/scout_rear.png: a round crew pod under a black bubble, a short wing with an engine pod
on each tip, two big engines at the tail.  11.9 m across; nose along +y, z up, metres.
  python3 scout_mesh.py mesh  ../game/assets/scout           -> scout.bin + scout.json
  python3 scout_mesh.py views ../game/assets/scout <dir>     -> layout_top/under/rear.png, plain renders for the picture generator
  python3 scout_mesh.py art   ../game/assets/scout <top.png> <under.png> <rear.png>   -> scout_art.jpg and the cells in scout.json
"""
import sys, os, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.environ.setdefault('ENEMY_BUILD', '/tmp/enemy_build')
sys.path[:0] = [HERE, os.path.join(HERE, '..', 'ship_delta')]

KIT3 = dict(
    fus=[(-3.6, 0.70, 0.55, -0.45), (-1.8, 1.25, 0.95, -0.80), (0.6, 1.62, 1.12, -0.95), (2.6, 1.50, 1.05, -0.90), (4.3, 1.02, 0.62, -0.66), (5.3, 0.30, 0.10, -0.32)], p=2.3,
    wings=[dict(poly=[(0.9, 2.9), (4.0, 2.3), (4.7, 2.1), (4.7, 0.3), (3.3, -0.9), (0.9, -2.3)], t=(0.24, 0.15), z0=0.0, dz=0.0),
           dict(poly=[(5.1, 1.5), (5.95, 0.5), (5.95, -0.3), (5.1, 0.1)], t=(0.10, 0.05), z0=0.05, dz=0.0)],
    caps=[dict(a=(4.75, 0.35, 0.05), b=(4.75, 2.25, 0.05), r=0.68, k=0.12), dict(a=(1.75, -3.9, 0.0), b=(1.75, -1.7, 0.0), r=0.84, k=0.22),
          dict(a=(0, 2.75, 0.52), b=(0, 3.45, 0.42), r=0.86, k=0.04)],
    carve=[dict(a=(4.75, 2.45, 0.05), b=(4.75, 3.6, 0.05), r=0.44)], boxes=[dict(c=(0, -0.7, 0.95), h=(0.30, 1.7, 0.26), r=0.08, k=0.10)], carve_boxes=[dict(c=(1.75, -4.62, 0), h=(1.0, 0.34, 1.0), r=0.02), dict(c=(4.75, -0.44, 0.05), h=(0.8, 0.31, 0.8), r=0.02)], fins=[],
    canopy=((0, 3.1, 0.6), (0.8, 1.2, 0.6)), nozzles=[], guns=[], nav=(5.9, 0.1, 0.05), seed=1)
ENG = [(-1.75, 0.0, -4.35, 0.88), (1.75, 0.0, -4.35, 0.88), (-4.75, 0.05, -0.15, 0.62), (4.75, 0.05, -0.15, 0.62)]      # x, z, where the nozzle starts, radius
NOZ = 0.85
VIEWS = {'top': (0, 0.1, 6.3, 6.3), 'under': (0, 0.1, 6.3, 6.3), 'rear': (0, 0.10, 6.3, 2.1)}


def mesh(out):
    import fighters, game_mesh as gm
    fighters.KIT['scout3'] = KIT3; fighters.build('scout3', 0.045)
    d = np.load(os.path.join(fighters.BUILD, 'scout3_mesh.npz')); np.savez('/tmp/enemy_build/s3.npz', verts=d['verts'], faces=d['faces'])
    gm.GAME_ENGINES, gm.GAME_NOZ, gm.GAME_GUN_X, gm.GUN_Y1, gm.VIEWS = ENG, NOZ, 0.62, 4.6, VIEWS
    gm.make('/tmp/enemy_build/s3.npz', out, 3700)
    j = json.load(open(out + '.json')); b = bytearray(open(out + '.bin', 'rb').read()); A = np.frombuffer(b, '<i2', j['v'] * 8).reshape(-1, 8).copy()
    A[A[:, 3] == 1, 3] = 0                                              # the shader's nozzle metal (part 1) burns blue for the hero, so these nozzles are plain hull and take their colour from the art
    b[:j['v'] * 16] = A.astype('<i2').tobytes(); open(out + '.bin', 'wb').write(b)


def art(base, pics):
    """as ship_delta/game_art.py, without its hand-read landmarks: outline box to outline box, one half mirrored, the nearest paint carried past the edges"""
    from PIL import Image
    from scipy import ndimage as nd
    from game_mesh import raster
    S = 768; cells = {'top': (0, 0), 'under': (S, 0), 'rear': (0, S)}; W, H = S * 2, S + 256
    atlas = np.zeros((H, W, 3), np.float32); J = json.load(open(base + '.json')); J['cells'] = {}
    box = lambda m: [f(np.where(m.any(a))[0]) for a in (0, 1) for f in (np.min, np.max)]
    for v, p in pics.items():
        _, _, kb, ss = raster(base, v, S, 2); m = kb[::ss, ::ss] >= 0; h, w = m.shape
        im = np.asarray(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS)).astype(np.float32)
        a = nd.binary_opening(im.max(2) > 24, iterations=1); lb, n = nd.label(a); a = np.isin(lb, 1 + np.where(nd.sum(a, lb, range(1, n + 1)) > 400)[0])     # every big piece: dark metal can cut the paint apart
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); x0, x1, y0, y1 = box(m); X0, X1, Y0, Y1 = box(a); print(v, 'mesh box', x0, x1, y0, y1, 'paint box', X0, X1, Y0, Y1)
        u = X0 + (xx - x0) * (X1 - X0) / (x1 - x0); t = Y0 + (yy - y0) * (Y1 - Y0) / (y1 - y0)
        im = np.stack([nd.map_coordinates(im[..., c], [t, u], order=1, mode='nearest') for c in range(3)], -1)
        a = nd.map_coordinates(nd.binary_fill_holes(a).astype(np.float32), [t, u], order=1) > .5; print('   overlap', round((m & a).sum() / (m | a).sum(), 3))
        im[:, :w // 2] = im[:, ::-1][:, :w // 2]; a[:, :w // 2] = a[:, ::-1][:, :w // 2]
        ok = nd.binary_erosion(a, iterations=3); i = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); im = im[i[0], i[1]]
        cx, cy = cells[v]; atlas[cy:cy + h, cx:cx + w] = im; J['cells'][v] = [cx / W, cy / H, w / W, h / H]
    atlas[S:, S:] = atlas[S:, :S]
    Image.fromarray(atlas.clip(0, 255).astype(np.uint8)).save(base + '_art.jpg', quality=90, subsampling=0); json.dump(J, open(base + '.json', 'w'))


if __name__ == '__main__':
    cmd, base = sys.argv[1:3]
    if cmd == 'mesh': mesh(base)
    elif cmd == 'views':
        from game_mesh import views; views(base, sys.argv[3])
    elif cmd == 'art': art(base, dict(zip(('top', 'under', 'rear'), sys.argv[3:6])))
