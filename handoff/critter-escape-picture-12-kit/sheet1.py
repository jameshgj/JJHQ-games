#!/usr/bin/env python3
"""sheet1.py <picture> <level folder> <out folder> [--others DIR] [--align align.json]
blue-ice.jpg: the picture at phone size; the same with its ground (mask.bin) laid over at half strength; the door closed,
ajar, open; full-size crops of a snow gradient, an ice edge with lid A, soil; below, the sketch and Levels 12, 7, 9, 10."""
import argparse
from common import *
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('picture'); ap.add_argument('level'); ap.add_argument('out'); ap.add_argument('--others', default=GAME + '/levels'); ap.add_argument('--align')
A = ap.parse_args()
pic = picture(A.picture); lv = level_json(A.level); cells = mask(A.level)
phone = lambda im: im.resize((390, round(390 * SIZE[1] / SIZE[0])), Image.LANCZOS)
ph = phone(pic); H = ph.height
tint = np.zeros((LH, LW, 4), np.uint8)
solid, hard = (cells & 1) > 0, (cells & 2) > 0
tint[solid & ~hard] = (255, 0, 0, 128); tint[solid & hard] = (0, 0, 255, 128); tint[(cells & 4) > 0] = (0, 200, 0, 128)
over = Image.alpha_composite(ph.convert('RGBA'), Image.fromarray(tint, 'RGBA').resize(ph.size, Image.NEAREST)).convert('RGB')

sk = Image.open(os.path.join(A.level, 'sketch.png')).convert('RGB'); sk = sk.resize((390, round(390 * sk.height / sk.width)), Image.LANCZOS)
W, y1 = 2090, 112; y2 = y1 + H + 100
img = Image.new('RGB', (W, y2 + max(H, sk.height) + 20), BG); d = ImageDraw.Draw(img)
text(d, 20, 16, 'Blue Ice (Level 12): the path-traced picture', W - 40, 28, 'Bold')
jpg, webp = os.path.join(A.level, 'start.jpg'), os.path.join(A.level, 'door.webp')
facts = 'start.jpg %s bytes. door.webp %s bytes.' % (format(os.path.getsize(jpg), ','), format(os.path.getsize(webp), ','))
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
D = lv['doorPicture']; T = Image.open(os.path.join(A.level, D['src'])).convert('RGBA'); x0, y0 = round(D['x'] * P), round(D['y'] * P)
for k, cap in enumerate(('Door closed', 'Door ajar (tile over it)', 'Door open (both tiles)')):
    s = laid(k, pic, D, T).crop((x0, y0, x0 + D['tw'], y0 + D['th'])); s = s.resize((260, round(260 * s.height / s.width)), Image.LANCZOS)
    yy = put(x, yy, s, cap, 260) + 14
assert yy < y2 - 30, 'the door pictures run into the second row'
yy = y1 - 22
for cap, box in (('A snow gradient, full size (x 5-85, y 600-740)', (5, 600, 85, 740)), ('The top surface with lid A, full size (x 15-145, y 285-345)', (15, 285, 145, 345))):
    yy = put(1120, yy, crop(pic, *box), cap, 420) + 16
yy2 = put(1560, y1 - 22, crop(pic, 140, 790, 326, 910), 'Soil, full size (x 140-326, y 790-910)', 420)
assert max(yy, yy2) < y2 - 30, 'the crops run into the second row'
put(20, y2 - 22, sk, "The level's sketch", 390)
for i, (n, cap) in enumerate((('blue-ice', 'Level 12, Blue Ice'), ('hold-the-line', 'Level 7, Hold the Line'), ('long-way-round', 'Level 9, The Long Way Round'), ('home-before-dark', 'Level 10, Home Before Dark'))):
    put(430 + i * 410, y2 - 22, ph if i == 0 else phone(picture(os.path.join(A.others, n, 'start.jpg'))), cap, 390)
os.makedirs(A.out, exist_ok=True)
save_jpeg(img, os.path.join(A.out, 'blue-ice.jpg'))
