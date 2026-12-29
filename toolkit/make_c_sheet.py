# Puts the close-up of the chosen upright lemming above a row of smaller expression panels, with plain labels.
# Usage: make_c_sheet.py hero.png out.jpg small1.png:label small2.png:label small3.png:label
import sys
from PIL import Image, ImageDraw, ImageFont
hero = Image.open(sys.argv[1]).convert("RGB"); out = sys.argv[2]; small = [a.rsplit(":", 1) for a in sys.argv[3:]]
W = hero.size[0]; gap = 10; n = len(small); sw = (W - gap * (n - 1)) // n if n else 0
tiles = []
for path, label in small:
    im = Image.open(path).convert("RGB"); im = im.resize((sw, int(round(im.size[1] * sw / im.size[0]))), Image.LANCZOS); tiles.append((im, label))
sh = max([t[0].size[1] for t in tiles]) if tiles else 0; lab = 46 if tiles else 0
sheet = Image.new("RGB", (W, hero.size[1] + (gap + sh + lab if tiles else 0)), (236, 238, 242)); sheet.paste(hero, (0, 0)); d = ImageDraw.Draw(sheet)
try: f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 26)
except Exception: f = ImageFont.load_default()
for i, (im, label) in enumerate(tiles):
    x = i * (sw + gap); y = hero.size[1] + gap; sheet.paste(im, (x, y)); tw = d.textlength(label, font=f); d.text((x + (sw - tw) / 2, y + sh + 8), label, fill=(52, 60, 74), font=f)
sheet.save(out, quality=91, optimize=True); print("wrote", out, sheet.size)
