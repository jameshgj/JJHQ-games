#!/usr/bin/env python3
"""strip.py <folder of door_strip.mjs's frames>: puts them in rows into <folder>/door_strip.jpg."""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
F = sys.argv[1]
tags = sorted({os.path.basename(f)[:-7] for f in glob.glob(F + '/*_[0-9][0-9].png')}, key=lambda t: (t == 'l7', t))
font = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf', 16)
img = Image.new('RGB', (20 + 11*172, 10 + len(tags)*200), (244, 243, 239)); d = ImageDraw.Draw(img)
for r, t in enumerate(tags):
    y = 10 + r*200
    d.text((10, y), ('Level 7, for comparison' if t == 'l7' else 'Level 15 (%s)' % t) + ': going in, every 1/30 s from t = 1.05 s', font=font, fill=(30, 30, 30))
    for k in range(11):
        img.paste(Image.open('%s/%s_%02d.png' % (F, t, k)).convert('RGB').resize((168, 168), Image.LANCZOS), (10 + k*172, y + 24))
img.save(F + '/door_strip.jpg', quality=90); print(F + '/door_strip.jpg', img.size)
