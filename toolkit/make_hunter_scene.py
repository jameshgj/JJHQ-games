# A still of the first hunter in the level: the weasel has come down the entrance shaft into the upper snow gallery; one lemming stands its ground, the rest hurry on.
#   python3 make_hunter_scene.py A|B out.jpg         A = lifelike weasel, B = cute
import sys
from PIL import Image, ImageDraw, ImageFilter
style, OUT = sys.argv[1], sys.argv[2]; W0 = '/home/claude/work/out/'
plate = Image.open(W0 + 'terrain/pinch_v3.png').convert('RGBA'); X0, Y0, S = 60.0, 129.0, plate.width / 218.0            # level units to plate pixels
def put(path, x, y, flip=False, units=55.0, feet=0.86, fade=1.0):
    im = Image.open(path).convert('RGBA'); w = int(units * S); im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    px, py = (x - X0) * S, (y - Y0) * S; sh = Image.new('RGBA', plate.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([px - w * 0.2, py - 7, px + w * 0.2, py + 9], fill=(50, 70, 110, 105)); plate.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6)))
    plate.alpha_composite(im, (int(px - w / 2), int(py - im.height * feet)))
wz = W0 + 'weasel/big_weasel_%s_wlook.png' % ('0.85' if style == 'B' else '0.1'); K = W0 + 'kin/'
put(wz, 96, 301)                                                    # the weasel, just arrived at the foot of the shaft
put(K + 'sprC/guard.png', 150, 304)                                 # one lemming stands its ground: what a cornered Norway lemming really does
put(K + 'walkC/w_1.png', 190, 308); put(K + 'walkC/w_4.png', 222, 310); put(K + 'walkC/w_6.png', 252, 305)
crop = plate.crop((0, int((222 - Y0) * S), plate.width, int((332 - Y0) * S))).convert('RGB'); crop.save(OUT, quality=91); print(OUT, crop.size)
