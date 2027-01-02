#!/usr/bin/env python3
"""sheet_what_changes.py <S picture> <D picture> <preview without --deep> <the dark by itself, two maps side by side> <out folder>
What the two small options change: S (the tool as it is) and D (in the level folder) at phone size, the places where they differ at
full size, and a small preview of the tool without --deep (view x 0 to 480, y 210 to 660)."""
import sys
from common import *
S, D, N, M, OUT = sys.argv[1:6]
TITLE = 'Both Sides: the render tool as it is, and told where the drops are'
NOTE = ('S is the best the tool gives with the options the brief names. It finds a deadly drop by the length of each open column (over 200 units). The left drop ends on a slope, so only its right half is that '
        'long: the dark begins at an upright edge, like a curtain, and a black slit stands in the pit, where nobody dies. On the pit\'s floor the sun draws a white ramp over the ice kerb, and at the right the '
        'dark ends at an upright edge in the open. D is told where the two drops are (--deep-at) and keeps the sun off that one floor (--no-sun); the dark fades out into the rooms beside it (--deep-side 80, '
        'made by Level 19\'s chat), and cut ice is blue right up to its edge (--blue, on studio since Level 12), so that the kerb under the plug is plainly ice.')
pics = [picture(S), picture(D)]
ROWS = (('the left drop, full size', (10, 250, 215, 520)), ('the pit, the snow plug and the ice kerb under it, twice full size', (140, 520, 262, 645)),
        ("the right shaft's foot, open to the door's hall, full size", (290, 455, 480, 625)))
CW = 560; W = 20 + 2 * (CW + 20)
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
ph = [p.resize((390, round(390 * SIZE[1] / SIZE[0])), Image.LANCZOS) for p in pics]
cuts = []
for cap, b in ROWS:
    c = [crop(p, *b) for p in pics]
    if 'twice' in cap: c = [i.resize((i.width * 2, i.height * 2), Image.LANCZOS) for i in c]
    assert all(i.width <= CW for i in c), cap
    cuts.append((cap, c))
nodeep = Image.open(N).convert('RGB'); nodeep = nodeep.resize((CW, round(nodeep.height * CW / nodeep.width)), Image.LANCZOS)
H = 30 + text_height(probe, TITLE, W - 40, 28, 'Bold') + text_height(probe, NOTE, W - 40, 15) + 40 + 24 + ph[0].height + 30 + sum(24 + c[0].height + 26 for _, c in cuts) + 24 + nodeep.height + 20
img = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(img)
y = text(d, 20, 16, TITLE, W - 40, 28, 'Bold') + 6
y = text(d, 20, y, NOTE, W - 40, 15) + 16
for i, cap in enumerate(('S: the tool as it is (--deep), phone size', 'D: in the level folder, phone size')):
    x = 20 + i * (CW + 20); text(d, x, y, cap, CW, 15, 'Bold'); img.paste(ph[i], (x, y + 24))
y += 24 + ph[0].height + 30
for cap, c in cuts:
    for i in range(2):
        x = 20 + i * (CW + 20); text(d, x, y, ('S: ' + cap) if i == 0 else 'D: the same', CW, 15, 'Bold'); img.paste(c[i], (x, y + 24))
    y += 24 + c[0].height + 26
text(d, 20, y, 'The tool as it is, without --deep (a small preview): no dark, no warning', CW, 15, 'Bold'); img.paste(nodeep, (20, y + 24))
maps = Image.open(M).convert('RGB'); maps = maps.resize((CW, round(maps.height * CW / maps.width)), Image.LANCZOS); x = 40 + CW
yy = text(d, x, y, 'The dark by itself (the open only): left as the tool finds the drops, right as it is told in D', CW, 15, 'Bold'); img.paste(maps, (x, yy + 4)); y += 24 + nodeep.height
assert y <= H, (y, H)
os.makedirs(OUT, exist_ok=True)
save_jpeg(img, os.path.join(OUT, 'both-sides-compare.jpg'))
