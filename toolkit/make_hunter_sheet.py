# A mock-up sheet for one hunter: two styles side by side on snow, then a scale strip with our lemming, then a few true facts.
#   python3 make_hunter_sheet.py out/Critter-Escape-hunter-least-weasel.jpg
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = '/home/claude/work/out/weasel/'; OUT = sys.argv[1]; W = 1000
F = lambda sz, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), sz)
def figure(path, height, crop=None):
    im = Image.open(path).convert('RGBA'); bb = im.getbbox(); im = im.crop(bb); s = height / im.height; return im.resize((max(1, int(im.width * s)), height), Image.LANCZOS)
def snow(w, h):
    g = Image.new('RGB', (w, h)); px = g.load()
    for y in range(h):
        t = y / (h - 1); c = (int(150 + 62 * t), int(176 + 50 * t), int(212 + 30 * t))
        for x in range(w): px[x, y] = c
    return g
def place(card, fig, cx, foot):
    sh = Image.new('RGBA', card.size, (0, 0, 0, 0)); d = ImageDraw.Draw(sh); rw = fig.width * 0.42; d.ellipse([cx - rw, foot - 10, cx + rw, foot + 12], fill=(70, 96, 140, 120)); sh = sh.filter(ImageFilter.GaussianBlur(9)); card.alpha_composite(sh); card.alpha_composite(fig, (int(cx - fig.width / 2), int(foot - fig.height * 0.985)))
sheet = Image.new('RGB', (W, 1530), (246, 243, 236)); d = ImageDraw.Draw(sheet)
d.text((40, 34), 'CRITTER ESCAPE  ·  FIRST HUNTER, FOR YOUR YES', font=F(19), fill=(150, 96, 40)); d.text((40, 64), 'The least weasel', font=F(46), fill=(30, 26, 22))
d.text((40, 124), 'The real hunter that follows lemmings into their tunnels. Which look?', font=F(22, False), fill=(70, 62, 54))
# the two styles
for k, (name, f, cap1, cap2) in enumerate((('A', 'big_weasel_0.1_wstand.png', 'A  ·  closest to the real animal', 'small head, bead eyes'), ('B', 'big_weasel_0.85_wstand.png', 'B  ·  cute, same real fur', 'bigger eyes and head, like our lemming'))):
    x0 = 40 + k * 470; card = snow(450, 620).convert('RGBA'); place(card, figure(D + f, 520), 225, 585); m = Image.new('L', card.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, 449, 619], radius=26, fill=255); sheet.paste(card.convert('RGB'), (x0, 176), m)
    d.text((x0 + 6, 812), cap1, font=F(23), fill=(30, 26, 22)); d.text((x0 + 6, 844), cap2, font=F(19, False), fill=(96, 86, 76))
# scale strip
y0 = 900; strip = snow(920, 330).convert('RGBA'); place(strip, figure('/home/claude/work/out/weasel/big_lemming_1.0_stand.png', 245), 215, 300); place(strip, figure(D + 'big_weasel_0.85_wstand.png', 240), 480, 300); place(strip, figure(D + 'big_weasel_0.85_wlook.png', 239), 730, 300)
m = Image.new('L', strip.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, 919, 329], radius=26, fill=255); sheet.paste(strip.convert('RGB'), (40, y0), m)
for cx, t in ((215, 'our lemming'), (605, 'the weasel, standing up to look about'),): w = d.textlength(t, font=F(17)); d.text((40 + cx - w / 2, y0 + 8), t, font=F(17), fill=(60, 74, 100))
d.text((40, y0 + 346), 'Same scale: about as long as a lemming, and far thinner.', font=F(21), fill=(30, 26, 22))
# facts
y = y0 + 400
for t in ('Turns pure white for winter, like the snow it hunts under.', 'Its head is no wider than its neck, so where its head fits, it fits.', 'In one study it was behind five of every six raided lemming nests.', 'Still to draw: its four-legged bounding run through a tunnel.', 'Not a villain: it has to eat too. It gets its own card.'):
    d.ellipse([46, y + 9, 58, y + 21], fill=(196, 122, 48)); d.text((74, y), t, font=F(21, False), fill=(48, 42, 36)); y += 40
sheet.save(OUT, quality=91); print(OUT, sheet.size)
