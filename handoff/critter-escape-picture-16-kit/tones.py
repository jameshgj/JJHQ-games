#!/usr/bin/env python3
"""tones.py <picture>... [--levels DIR] [--json out.json] [--draw out.png]
Mean CIELAB lightness L, chroma C and hue h (degrees) of named boxes. A picture given as PATH is measured with Level 16's boxes;
as NAME=PATH with that level's (over-the-ice, hold-the-line, long-way-round, home-before-dark, break-the-fall). Levels 7, 9, 10
and 11 (from --levels/<name>/start.jpg) are always printed after the given pictures, unless --no-others."""
import argparse
from common import *
from skimage.color import rgb2lab

# name: x0, y0, x1, y1 in level units; kind 'air' (no ground in the box), 'ice', 'snow', 'sky' - checked against mask.bin
BOX = {
 'over-the-ice': [
  ('room back wall, upper', 240, 305, 340, 322, 'air'), ('room back wall, middle', 240, 330, 340, 350, 'air'), ('room back wall, lower', 240, 362, 340, 386, 'air'),
  ('left cave back wall', 22, 312, 94, 362, 'air'), ('shaft', 161, 425, 179, 448, 'air'), ('gallery', 230, 475, 330, 505, 'air'),
  ('tall cave, upper', 394, 328, 456, 362, 'air'), ('tall cave, middle', 394, 390, 456, 428, 'air'), ('tall cave, lower', 394, 465, 456, 502, 'air'),
  ('pit', 20, 422, 50, 450, 'air'),
  ("snow of the room's left wall", 192, 330, 213, 370, 'snow'), ('ice step', 192, 385, 220, 407, 'ice'), ('ledge', 159, 380, 181, 386, 'ice'),
  ('curtain', 121, 308, 129, 348, 'ice'), ('ice wall', 361, 305, 375, 390, 'ice'), ('snow under the room', 240, 423, 340, 444, 'snow'),
  ('sky above the snow (left of the trees)', 6, 150, 34, 172, 'air')],
 'hold-the-line': [('cave wall', 80, 319, 404, 431, 'air'), ('cut ice', 350, 476, 418, 482, 'ice'), ('cut snow', 70, 494, 130, 534, 'snow')],
 'long-way-round': [('cave wall', 168, 256, 327, 335, 'air'), ('cut ice', 143, 403, 323, 421, 'ice'), ('cut snow', 358, 480, 418, 520, 'snow')],
 'home-before-dark': [('cave wall', 23, 211, 455, 276, 'air'), ('cut ice', 193, 443, 459, 457, 'ice'), ('cut snow', 296, 479, 356, 519, 'snow')],
 'break-the-fall': [('cave wall', 146, 466, 374, 494, 'air'), ('cut ice', 303, 383, 377, 457, 'ice'), ('cut snow', 8, 522, 68, 562, 'snow')],
}
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('pictures', nargs='*'); ap.add_argument('--levels', default=GAME + '/levels'); ap.add_argument('--json'); ap.add_argument('--draw'); ap.add_argument('--no-others', action='store_true')
A = ap.parse_args()

want = []
for p in A.pictures:
    name, path = p.split('=', 1) if '=' in p else ('over-the-ice', p)
    if name not in BOX: die('no boxes for level %r' % name)
    want.append((name, path))
if not A.no_others:
    want += [(n, os.path.join(A.levels, n, 'start.jpg')) for n in list(BOX)[1:] if n not in [w[0] for w in want]]
res = []
for name, path in want:
    pic = picture(path); lab = rgb2lab(np.asarray(pic, float) / 255); cells = mask(os.path.join(A.levels, name))
    print('\n%s: %s\n  %-30s %-20s %6s %6s %6s %6s' % (name, path, 'box', 'x0-x1 y0-y1', 'L', 'C', 'h', 'L sd'))
    d = ImageDraw.Draw(pic)
    for label, x0, y0, x1, y1, kind in BOX[name]:
        c = cells[y0:y1, x0:x1]
        ok = {'air': (c & 1) == 0, 'ice': (c & 15) == 3, 'snow': (c & 15) == 1}[kind]
        if not ok.all(): print('  WARNING: %s: %.1f%% of the box is not %s in mask.bin' % (label, 100 * (1 - ok.mean()), kind))
        v = lab[round(y0 * P):round(y1 * P), round(x0 * P):round(x1 * P)].reshape(-1, 3)
        L, a, b = v.mean(0); C = float(np.hypot(a, b)); h = float(np.degrees(np.arctan2(b, a)) % 360)
        print('  %-30s %3d-%-3d %4d-%-4d    %6.1f %6.1f %6.0f %6.1f' % (label, x0, x1, y0, y1, L, C, h, v[:, 0].std()))
        res.append(dict(level=name, picture=path, box=label, L=float(L), C=C, h=h))
        d.rectangle([x0 * P, y0 * P, x1 * P, y1 * P], outline=(255, 0, 255), width=2)
    if A.draw and name == want[0][0]: pic.crop((0, round(190 * P), 1075, round(570 * P))).save(A.draw)
if A.json: json.dump(res, open(A.json, 'w'), indent=1)
