# Lettered mock-up board for a phone: tiles in a grid, a title and one line above each.
# usage: python3 board.py out.jpg cols tilew "Header|sub" "img|Title|line" ...
import sys
from PIL import Image, ImageDraw, ImageFont
out, cols, tw = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
head = sys.argv[4].split('|'); items = [a.split('|') for a in sys.argv[5:]]
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
k = tw / 600
fT, fL, fH, fS = (ImageFont.truetype(B, int(34 * k)), ImageFont.truetype(R, int(22 * k)), ImageFont.truetype(B, int(40 * k)), ImageFont.truetype(R, int(24 * k)))
def wrap(d, text, font, width):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines
tiles = []
for it in items:
    im = Image.open(it[0]).convert('RGB'); th = round(im.height * tw / im.width); im = im.resize((tw, th), Image.LANCZOS)
    tmp = ImageDraw.Draw(Image.new('RGB', (10, 10))); ls = wrap(tmp, it[2], fL, tw - int(24 * k)) if len(it) > 2 else []
    band = int(60 * k) + len(ls) * int(30 * k) + int(12 * k)
    t = Image.new('RGB', (tw, band + th), (10, 10, 14)); d = ImageDraw.Draw(t)
    d.text((int(12 * k), int(12 * k)), it[1], font=fT, fill=(255, 255, 255))
    for i, l in enumerate(ls): d.text((int(12 * k), int(58 * k) + i * int(30 * k)), l, font=fL, fill=(200, 204, 214))
    t.paste(im, (0, band)); tiles.append(t)
gap = int(14 * k); rows = (len(tiles) + cols - 1) // cols
rowh = [max(t.height for t in tiles[r * cols:(r + 1) * cols]) for r in range(rows)]
tmp = ImageDraw.Draw(Image.new('RGB', (10, 10))); W = cols * tw + (cols - 1) * gap
hs = wrap(tmp, head[1], fS, W - int(24 * k)) if len(head) > 1 and head[1] else []
hh = (int(70 * k) + len(hs) * int(32 * k) + int(14 * k)) if head[0] else 0
H = hh + sum(rowh) + (rows - 1) * gap
bd = Image.new('RGB', (W, H), (10, 10, 14)); d = ImageDraw.Draw(bd)
if head[0]:
    d.text((int(12 * k), int(14 * k)), head[0], font=fH, fill=(255, 214, 120))
    for i, l in enumerate(hs): d.text((int(12 * k), int(68 * k) + i * int(32 * k)), l, font=fS, fill=(215, 218, 226))
y = hh
for r in range(rows):
    for c, t in enumerate(tiles[r * cols:(r + 1) * cols]): bd.paste(t, (c * (tw + gap), y + rowh[r] - t.height))
    y += rowh[r] + gap
bd.save(out, quality=88); print(out, bd.size)
