#!/usr/bin/env python3
"""sheet_compare.py <S start.jpg> <D start.jpg> <small preview from the tool's own camera> <level folder> <out folder>
blue-ice-compare.jpg: S and D side by side at exactly 390 wide, the sketch and the preview; under them pairs S / D of the
same places, cut from the 390-wide pictures and enlarged 3 times."""
import sys
from common import *
S, D, OWN, LEVEL, OUT = sys.argv[1:6]
K = 390 / LW
ph = [picture(p).resize((390, round(390 * SIZE[1] / SIZE[0])), Image.LANCZOS) for p in (S, D)]
H = ph[0].height
sk = Image.open(os.path.join(LEVEL, 'sketch.png')).convert('RGB'); sk = sk.resize((390, round(390 * sk.height / sk.width)), Image.LANCZOS)
own = Image.open(OWN).convert('RGB'); own = own.resize((390, round(390 * own.height / own.width)), Image.LANCZOS)
cut = lambda im, b: (lambda c: c.resize((c.width * 3, c.height * 3), Image.LANCZOS))(im.crop(tuple(round(v * K) for v in b)))
PAIRS = [('Lid A and the top surface (x 0-130, y 285-345)', (0, 285, 130, 345)), ('The floor of the sealed room under A (x 5-115, y 400-460)', (5, 400, 115, 460)),
         ('Lid 3 and the floor beside it (x 130-290, y 415-460)', (130, 415, 290, 460)), ('The floors of the two bottom rooms and the wall between (x 95-330, y 650-715)', (95, 650, 330, 715))]
rows = [(cap, cut(ph[0], b), cut(ph[1], b)) for cap, b in PAIRS]
W = max(20 + 4 * 410, 60 + 2 * max(r[1].width for r in rows))
y1 = 138; y2 = y1 + max(H, sk.height) + 30
total = y2 + sum(r[1].height + 60 for r in rows) + 10
img = Image.new('RGB', (W, total), BG); d = ImageDraw.Draw(img)
text(d, 20, 16, 'Blue Ice (Level 12): two versions of the picture', W - 40, 28, 'Bold')
text(d, 20, 58, "S: the render tool unchanged. D (in the level folder): the same camera and light, with the one option --blue, which leaves out the pale rim on the cut face of the ice.", W - 40, 15)
for i, (im, cap) in enumerate(((ph[0], 'S at phone size'), (ph[1], 'D at phone size'), (sk, "The level's sketch"), (own, "Small preview, the tool's own camera: shows level y 200 to 740 only"))):
    x = 20 + i * 410; assert text_height(d, cap, 390, 14, 'Bold') <= 38; text(d, x, y1 - 38, cap, 390, 14, 'Bold'); img.paste(im, (x, y1 + 4))
y = y2
for cap, a, b in rows:
    text(d, 20, y, cap, W - 40, 16, 'Bold')
    for i, (tag, im) in enumerate((('S', a), ('D', b))):
        x = 20 + i * (a.width + 20)
        assert x + im.width <= W
        text(d, x, y + 24, tag, 40, 14, 'Bold'); img.paste(im, (x, y + 44))
    y += a.height + 60
os.makedirs(OUT, exist_ok=True)
save_jpeg(img, os.path.join(OUT, 'blue-ice-compare.jpg'))
