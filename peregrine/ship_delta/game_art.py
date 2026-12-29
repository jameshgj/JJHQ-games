"""Three generated art views -> one texture for the real-time ship, lined up with the mesh and padded past its edges.
  python3 game_art.py ../game/assets/ship <top.png> <under.png> <rear.png> [left|right]
Each picture is stretched so its outline box matches the mesh's own, one half is mirrored onto the other, and every pixel
outside the mesh (or outside the painted ship) takes the nearest painted colour, so no black creeps in at the edges."""
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from game_mesh import raster

base, pics, side = sys.argv[1], dict(zip(('top', 'under', 'rear'), sys.argv[2:5])), (sys.argv + ['right'])[5]
ENDS = {'top': (655, 640), 'under': (680, 680)}; REAR = (384, 172, 127, 50)      # read off the generated pictures: where the centre and side nozzles end; nozzle centre, spacing and barrel radius
S = 768; cells = {'top': (0, 0), 'under': (S, 0), 'rear': (0, S)}; W, H = S * 2, S + 256
atlas = np.zeros((H, W, 3), np.float32); J = json.load(open(base + '.json')); J['cells'] = {}
box = lambda m: [f(np.where(m.any(a))[0]) for a in (0, 1) for f in (np.min, np.max)]
for v, p in pics.items():
    _, _, kb, ss = raster(base, v, S, 2); m = kb[::ss, ::ss] >= 0; h, w = m.shape
    im = np.asarray(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS)).astype(np.float32)
    a = nd.binary_opening(im.max(2) > 26, iterations=1); lb, n = nd.label(a); a = lb == 1 + np.argmax(nd.sum(a, lb, range(1, n + 1)))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); mx = lambda x: w / 2 + x * w / (2 * J['views'][v][2])
    if v == 'rear':                                                       # line up on the engines: centres and size
        (ax_, ay, asp, ar) = REAR; e = J['engines'][2]; k = asp / (mx(e[0]) - w / 2); q = ar / (e[3] * w / (2 * J['views'][v][2])); my = h / 2 - (e[2] - J['views'][v][1]) * w / (2 * J['views'][v][2])
        u = ax_ + (xx - w / 2) * k; t = ay + (yy - my) * q
    else:                                                                 # outline boxes across; the engine columns are slid along so the painted nozzle ends sit on the real ones
        x0, x1, y0, y1 = box(m); X0, X1, Y0, Y1 = box(a); u = X0 + (xx - x0) * (X1 - X0) / (x1 - x0); ends = ENDS[v]
        eng = np.clip((mx(2.25) - np.abs(xx - w / 2) - w / 2) / 6, 0, 1); my = lambda y: h / 2 - (y - J['views'][v][1]) * w / (2 * J['views'][v][2])
        c = np.abs(xx - w / 2) < mx(.76) - w / 2; ye = np.where(c, my(J['engines'][0][1]), my(J['engines'][2][1])); ya = np.where(c, ends[0], ends[1]); b0 = my(-1.2)
        t = yy + eng * np.where(yy > b0, (yy - b0) / (ye - b0) * (ya - ye), 0); print('   box', x0, x1, y0, y1, X0, X1, Y0, Y1)
    im = np.stack([nd.map_coordinates(im[..., c], [t, u], order=1, mode='nearest') for c in range(3)], -1); a = nd.map_coordinates(nd.binary_fill_holes(a).astype(np.float32), [t, u], order=1) > .5
    print(v, 'overlap', round((m & a).sum() / (m | a).sum(), 3))
    f = slice(None, None, -1)
    if side == 'right': im[:, :w // 2] = im[:, f][:, :w // 2]; a[:, :w // 2] = a[:, f][:, :w // 2]
    else: im[:, w // 2:] = im[:, f][:, w // 2:]; a[:, w // 2:] = a[:, f][:, w // 2:]
    ok = nd.binary_erosion(a, iterations=3); dark = ok & (im[..., 1] < 70); far = nd.distance_transform_edt(~ok) > 5; i = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); i2 = nd.distance_transform_edt(~dark, return_distances=False, return_indices=True); im = np.where(far[..., None], im[i2[0], i2[1]], im[i[0], i[1]])
    cx, cy = cells[v]; atlas[cy:cy + h, cx:cx + w] = im; J['cells'][v] = [cx / W, cy / H, w / W, h / H]
    e = m ^ nd.binary_erosion(m); chk = im.copy(); chk[e] = (255, 0, 160); Image.fromarray(chk.clip(0, 255).astype(np.uint8)).save(f'/tmp/s3/chk_{v}.png')
atlas[S:, S:] = atlas[S:, :S]
Image.fromarray(atlas.clip(0, 255).astype(np.uint8)).save(base + '_art.jpg', quality=90, subsampling=0); json.dump(J, open(base + '.json', 'w'))
