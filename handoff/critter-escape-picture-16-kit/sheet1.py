#!/usr/bin/env python3
"""sheet1.py <picture> <level folder> <out folder> [--others DIR] [--align align.json] [--name NAME.jpg]
The sheet the brief asks for: the picture at phone size; the same with its ground (mask.bin) laid over at half strength; the door
closed, ajar, open; the room's left wall and crops of snow, ice and soil at full size; Levels 7, 9 and 10 at phone size."""
import argparse
from common import *
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('picture'); ap.add_argument('level'); ap.add_argument('out')
ap.add_argument('--without', help='the crop render without --fine (prev/A_standard.png: begins at level x 0, y 240)')
ap.add_argument('--others', default=GAME + '/levels'); ap.add_argument('--align'); ap.add_argument('--name', default='over-the-ice.jpg')
A = ap.parse_args()
pic = picture(A.picture); lv = level_json(A.level); cells = mask(A.level)
phone = lambda im: im.resize((390, round(390 * SIZE[1] / SIZE[0])), Image.LANCZOS)
ph = phone(pic); H = ph.height
tint = np.zeros((LH, LW, 4), np.uint8)
solid, hard = (cells & 1) > 0, (cells & 2) > 0
tint[solid & ~hard] = (255, 0, 0, 128); tint[solid & hard] = (0, 0, 255, 128); tint[(cells & 4) > 0] = (0, 200, 0, 128)
over = Image.alpha_composite(ph.convert('RGBA'), Image.fromarray(tint, 'RGBA').resize(ph.size, Image.NEAREST)).convert('RGB')

W, y1 = 2090, 112; y2 = y1 + H + 100
sk = Image.open(os.path.join(A.level, 'sketch.png')).convert('RGB'); sk = sk.resize((390, round(390 * sk.height / sk.width)), Image.LANCZOS)
img = Image.new('RGB', (W, y2 + max(H, sk.height) + 20), BG); d = ImageDraw.Draw(img)
text(d, 20, 16, 'Over the Ice (Level 16): the path-traced picture', W - 40, 28, 'Bold')
jpg, webp = os.path.join(A.level, 'start.jpg'), os.path.join(A.level, 'door.webp')
facts = 'start.jpg %s bytes.' % format(os.path.getsize(jpg), ',')
if os.path.exists(webp): facts += ' door.webp %s bytes.' % format(os.path.getsize(webp), ',')
if A.align:
    al = json.load(open(A.align)); facts += ' Worst misalignment with the ground: %.2f level units (limit 3).' % max(al[k]['worst'] for k in al if k != 'pixels that disagree')
text(d, 20, 58, facts, W - 40, 15)
def put(x, y, im, caption, colw):
    assert im.width <= colw, (caption, im.width, colw)
    y = text(d, x, y, caption, colw, 14, 'Bold') + 3
    assert x + im.width <= img.width and y + im.height <= img.height, (caption, 'runs off the sheet')
    img.paste(im, (x, y)); return y + im.height
put(20, y1 - 22, ph, 'Phone size (390 wide)', 390)
y = put(430, y1 - 22, over, 'The same, its ground over it at half strength', 390)
text(d, 430, y + 6, 'Red: snow and soil. Blue: ice and stone, which cannot be dug. Open parts have no tint.', 390, 13)

x, yy = 840, y1 - 22
D = lv.get('doorPicture')
if D:
    T = Image.open(os.path.join(A.level, D['src'])).convert('RGBA'); x0, y0 = round(D['x'] * P), round(D['y'] * P)
    for k, cap in enumerate(('Door closed', 'Door ajar (tile over it)', 'Door open (both tiles)')):
        s = laid(k, pic, D, T).crop((x0, y0, x0 + D['tw'], y0 + D['th'])).resize((258, 257), Image.LANCZOS)
        yy = put(x, yy, s, cap, 260) + 14
else:
    door = lv['door']; s = crop(pic, door['x'] - 48, door['y'] - 60, door['x'] + 48, door['y'] + 36)
    yy = put(x, yy, s, 'Door closed', 260) + 14
    text(d, x, yy, 'No door tiles yet: level.json has no doorPicture.', 260, 13)

for x, items in ((1120, (("The room's left wall, full size: snow above, ice below", (170, 290, 300, 420)), ('Snow under the room, full size', (196, 398, 366, 478)))),
                 (1560, (('The ice wall and the room beside it, full size', (316, 270, 446, 420)), ('Soil, full size', (140, 640, 326, 750))))):
    yy = y1 - 22
    for cap, box in items: yy = put(x, yy, crop(pic, *box), cap, 420) + 16
    assert yy < y2 - 30, 'the crops run into the second row'

if A.without:      # the shaft, x 150 to 230, y 385 to 470, without the option --fine and with it
    old = crop(Image.open(A.without).convert('RGB'), 150, 385 - 240, 230, 470 - 240)
    new = crop(pic, 150, 385, 230, 470)
    yp = y2 - 300
    assert yp > 690, 'the shaft pair runs into the crops above it'
    for x, im, cap in ((1120, old, 'Without the option --fine: a scratch of sun in the shaft'), (1340, new, 'With it: gone')):
        put(x, yp, im.resize(new.size) if im.size != new.size else im, cap, 200)

put(20, y2 - 22, sk, "The level's sketch", 390)
for i, (n, cap) in enumerate((('over-the-ice', 'Level 16, Over the Ice'), ('hold-the-line', 'Level 7, Hold the Line'), ('long-way-round', 'Level 9, The Long Way Round'), ('home-before-dark', 'Level 10, Home Before Dark'))):
    put(430 + i * 410, y2 - 22, ph if i == 0 else phone(picture(os.path.join(A.others, n, 'start.jpg'))), cap, 390)
os.makedirs(A.out, exist_ok=True)
save_jpeg(img, os.path.join(A.out, A.name))
