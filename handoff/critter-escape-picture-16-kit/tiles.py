#!/usr/bin/env python3
"""tiles.py <picture> <level folder> <out.png>
The door closed, ajar and open at full size, side by side, the tiles laid over the picture as the page does; and how much the
laid-over picture differs from the picture along the tile's border (0 to 255, mean over the three colours)."""
import sys
from common import *
if len(sys.argv) != 4: die(__doc__)
pic = picture(sys.argv[1]); lv = level_json(sys.argv[2]); out = sys.argv[3]
if 'doorPicture' not in lv: die('level.json has no doorPicture: render with --tiles first')
D = lv['doorPicture']
T = Image.open(os.path.join(sys.argv[2], D['src'])).convert('RGBA')
if T.size != (2 * D['tw'], D['th']): die('%s is %d x %d, level.json says two tiles of %d x %d' % ((D['src'],) + T.size + (D['tw'], D['th'])))
x0, y0, w, h = round(D['x'] * P), round(D['y'] * P), round(D['w'] * P), round(D['h'] * P)
print('tile at picture pixel %d,%d, drawn %d x %d (stored %d x %d); off a whole pixel by %.2f, %.2f px' % (x0, y0, w, h, D['tw'], D['th'], D['x'] * P - x0, D['y'] * P - y0))
base = np.asarray(pic, float)[y0:y0 + h, x0:x0 + w]
states = [np.asarray(laid(k, pic, D, T), float)[y0:y0 + h, x0:x0 + w] for k in range(3)]
rect = np.zeros((h, w), bool); rect[:2] = rect[-2:] = True; rect[:, :2] = rect[:, -2:] = True
for k, name in ((1, 'ajar'), (2, 'open')):
    t = T.crop(((k - 1) * D['tw'], 0, k * D['tw'], D['th'])).resize((w, h), Image.LANCZOS)
    a = np.asarray(t, float)[..., 3] / 255
    d = np.abs(states[k] - base).mean(-1); raw = np.abs(np.asarray(t, float)[..., :3] - base).mean(-1)
    rim = (a > 0) & (a < 0.25); ramp = (a > 0) & (a < 1)
    f = lambda v: 'mean %.2f, largest %.1f (%d px)' % (v.mean(), v.max(), v.size) if v.size else 'no such pixels'
    print('%s, as laid over:  the rectangle\'s outer 2 px: %s\n%s  outer rim of the cover (under a quarter): %s\n%s  whole soft edge: %s' % (name, f(d[rect]), ' ' * len(name), f(d[rim]), ' ' * len(name), f(d[ramp])))
    print('%s  tile itself against the picture in the soft edge (before fading): %s' % (' ' * len(name), f(raw[ramp])))
sheet = Image.new('RGB', (3 * w + 20, h), 'white')
for i, s in enumerate(states): sheet.paste(Image.fromarray(s.round().astype(np.uint8)), (i * (w + 10), 0))
sheet.save(out); print('written %s (%d x %d: closed, ajar, open)' % (out, sheet.width, sheet.height))
