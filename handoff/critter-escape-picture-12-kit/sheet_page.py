#!/usr/bin/env python3
"""sheet_page.py <shots folder> <out folder>
blue-ice-in-the-page.jpg: the nine page shots of pageshots.mjs with captions. Read every shot: the captions say what each
moment is meant to show."""
import sys
from common import *
SHOTS, OUT = sys.argv[1:3]
CAPS = ['1. The opening view: the burrow and lid A', '2. The first ones walk over lid A, a trap', '3. The dig at lid 1, the right way in',
        '4. The tunnel in wall 2', '5. Lid 3, slanted through: one drops down', '6. The tunnel in wall 4', "7. In the door's room; the door opening",
        '8. One goes in at the open door', '9. Another game: one dug lid A and is shut in']
img = Image.new('RGB', (20 + 5 * 410, 72 + 2 * 904 + 10), BG); d = ImageDraw.Draw(img)
text(d, 20, 16, 'Blue Ice (Level 12) in the page, a 390 × 844 phone', img.width - 40, 28, 'Bold')
for i, cap in enumerate(CAPS):
    x, y = 20 + (i % 5) * 410, 72 + (i // 5) * 904
    f = os.path.join(SHOTS, 'shot%d.jpg' % (i + 1))
    if not os.path.exists(f): die('missing ' + f)
    assert text_height(d, cap, 390, 15, 'Bold') <= 40, 'caption too long: ' + cap
    text(d, x, y, cap, 390, 15, 'Bold')
    im = Image.open(f).convert('RGB')
    if im.size != (780, 1688): die('%s is %d x %d, not 780 x 1688' % ((f,) + im.size))
    img.paste(im.resize((390, 844), Image.LANCZOS), (x, y + 44))
os.makedirs(OUT, exist_ok=True)
save_jpeg(img, os.path.join(OUT, 'blue-ice-in-the-page.jpg'))
