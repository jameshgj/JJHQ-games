"""The sheet that shows the two versions side by side. Usage: sheet_compare.py <S start.jpg> <D start.jpg> <out folder>"""
import sys, io, json
from PIL import Image, ImageDraw, ImageFont
S, D, OUT = sys.argv[1:4]; P = 1075 / 480; BG = (244, 243, 239); INK = (30, 30, 30); G = '/home/claude/work/critter/levels/'
def font(s, b=False): return ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf' % ('Bold' if b else 'Regular'), s)
TITLE, HEAD, SUB = font(30, True), font(15, True), font(15)
s, d = Image.open(S).convert('RGB'), Image.open(D).convert('RGB'); six = Image.open(G + 'up-and-over/start.jpg').convert('RGB'); d6 = json.load(open(G + 'up-and-over/level.json'))['door']
def cut(im, x, y, w=72, h=70, k=3.4): return im.crop((round((x - w / 2) * P), round((y - 50) * P), round((x + w / 2) * P), round((y - 50 + h) * P))).resize((round(w * P * k), round(h * P * k)), Image.LANCZOS)
def cave(im): return im.crop((round(60 * P), round(360 * P), round(310 * P), round(535 * P)))
doors = [(cut(s, 372, 520), 'S: --shade 32, the standard'), (cut(d, 372, 520), 'D: --shade 36 (in the level folder)'), (cut(six, d6['x'], d6['y']), 'Level 6 as delivered (--shade 32)')]
w, h = doors[0][0].size; W = 20 + 3 * (w + 20); y1 = 130
c = [cave(s), cave(d)]; y2 = y1 + h + 50; y3 = y2 + c[0].height + 50; ph = [im.resize((390, 845), Image.LANCZOS) for im in (s, d)]
sk = Image.open(G + 'over-the-ice/sketch.png').convert('RGB'); sk = sk.resize((round(sk.width * 845 / sk.height), 845), Image.LANCZOS)
img = Image.new('RGB', (W, y3 + 845 + 20), BG); t = ImageDraw.Draw(img)
t.text((20, 16), 'Over the Ice: how far back the sun lights the floors', font=TITLE, fill=INK)
for y_, line_ in ((58, 'With 32 the lit snow begins 3.6 units below the door, and the door seems to hang. With 36 it is 1.8 (Level 7: 2.2, Level 9: 1.4).'),
                  (80, 'The price: the lit edge of every floor is some 2 units deeper, and two small steps in it grow (on the ridge, and at the left end of the room).')):
    assert 20 + t.textlength(line_, font=SUB) <= W - 20; t.text((20, y_), line_, font=SUB, fill=INK)
for i, (im, cap) in enumerate(doors): x = 20 + i * (w + 20); assert t.textlength(cap, font=HEAD) <= w; t.text((x, y1 - 24), cap, font=HEAD, fill=INK); img.paste(im, (x, y1))
for i, cap in enumerate(('S: the ridge, the shaft and the room, full size', 'D: the same')): x = 20 + i * (c[0].width + 20); t.text((x, y2 - 24), cap, font=HEAD, fill=INK); img.paste(c[i], (x, y2))
for i, (im, cap) in enumerate(((sk, "The level's sketch"), (ph[0], 'S at phone size'), (ph[1], 'D at phone size'))): x = 20 + i * 420; t.text((x, y3 - 24), cap, font=HEAD, fill=INK); img.paste(im, (x, y3))
for q in range(90, 40, -2):
    b = io.BytesIO(); img.save(b, 'JPEG', quality=q, optimize=True, progressive=True)
    if b.tell() < 1000000: break
open(OUT + '/over-the-ice-compare.jpg', 'wb').write(b.getvalue()); print('over-the-ice-compare.jpg', img.size, 'quality', q, b.tell())
