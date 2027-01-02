#!/usr/bin/env python3
"""sheet_page.py <shots folder> <out folder> [--name NAME.jpg]
The eight page shots of pageshots.mjs (shot1.jpg to shot8.jpg) with captions. Read every shot before sending: the captions say
what each moment is meant to show."""
import argparse
from common import *
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('shots'); ap.add_argument('out'); ap.add_argument('--name', default='over-the-ice-in-the-page.jpg')
A = ap.parse_args()
CAPS = ['1. The opening view, the first ones out', '2. The builder lays the stair in the room', '3. The tunneller in the snow, over the ice step',
        '4. Stepping off the ledge; the Guard on the ridge', '5. Down the shaft into the gallery', '6. Walking to the door; it is open',
        '7. One goes in at the door', '8. Another game, no Guard: the band in the pit']
img = Image.new('RGB', (20 + 4 * 410 + 0, 90 + 2 * (844 + 60)), BG); d = ImageDraw.Draw(img)
text(d, 20, 16, 'Over the Ice (Level 16) in the page, a 390 × 844 phone', img.width - 40, 28, 'Bold')
for i, cap in enumerate(CAPS):
    x, y = 20 + (i % 4) * 410, 72 + (i // 4) * 904
    f = os.path.join(A.shots, 'shot%d.jpg' % (i + 1))
    if not os.path.exists(f): die('missing ' + f)
    assert text_height(d, cap, 390, 15, 'Bold') <= 40, 'caption too long: ' + cap
    text(d, x, y, cap, 390, 15, 'Bold')
    im = Image.open(f).convert('RGB')
    if im.size != (780, 1688): die('%s is %d x %d, not 780 x 1688' % ((f,) + im.size))
    img.paste(im.resize((390, 844), Image.LANCZOS), (x, y + 44))
os.makedirs(A.out, exist_ok=True)
save_jpeg(img, os.path.join(A.out, A.name))
