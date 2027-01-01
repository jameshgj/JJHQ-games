#!/usr/bin/env python3
"""Put several sketches side by side into one JPEG.

Usage: python3 tools/contact_sheet.py out.jpg levels/a/sketch.png levels/b/sketch.png ...
"""
import os
import sys

from PIL import Image

GAP = 30

if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    out, pictures = sys.argv[1], [Image.open(p).convert('RGB') for p in sys.argv[2:]]
    sheet = Image.new('RGB', (sum(p.width for p in pictures) + GAP * (len(pictures) + 1), max(p.height for p in pictures) + 2 * GAP), (70, 74, 84))
    x = GAP
    for p in pictures:
        sheet.paste(p, (x, GAP))
        x += p.width + GAP
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    sheet.save(out, quality=88)
    print(out, sheet.size)
