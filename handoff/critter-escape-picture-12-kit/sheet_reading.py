#!/usr/bin/env python3
"""sheet_reading.py <D start.jpg> <reading.json> <out folder> [--name D]
blue-ice-reading.jpg: walking lines, real openings, decoys, sealed rooms and the wall between the bottom rooms, all cut from
the 390-wide picture, enlarged 3 times, each with its numbers from reading.py."""
import argparse
from common import *
from reading import PHONE, S as K, LIDS, WALLS
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('picture'); ap.add_argument('numbers'); ap.add_argument('out'); ap.add_argument('--name', default='D')
A = ap.parse_args()
R = json.load(open(A.numbers))[A.name]
ph = picture(A.picture).resize(PHONE, Image.LANCZOS)
def cut(b):
    c = ph.crop(tuple(round(v * K) for v in b)); return c.resize((c.width * 3, c.height * 3), Image.LANCZOS)

def line_item(l):
    x0, x1, y = l['x0'], l['x1'], l['y']
    cap = '%s, x %d-%d. L of rows 1, 2, 3 under the line: %.0f, %.0f, %.0f; slab %.0f; pale columns %.0f%%' % (
        l['floor'].capitalize(), x0, x1, l['rows'][0]['L'], l['rows'][1]['L'], l['rows'][2]['L'], l['middle']['L'], 100 * l['pale_share'])
    return cut((x0, y - 12, x1, y + 16)), cap

def open_item(n):
    o = R['openings'][n]
    if n in LIDS: x0, x1, y0 = LIDS[n]; box = (x0 - 20, y0 - 12, x1 + 20, y0 + 24)
    else: x0, x1, y0, y1 = WALLS[n]; box = (x0 - 24, y0 - 14, x1 + 24, y1 + 14)
    return cut(box), '%s%s. Inside L %.0f, chroma %.0f. Ice beside L %.0f, chroma %.0f' % (n[0].upper(), n[1:], o['inside']['L'], o['inside']['C'], o['ice']['L'], o['ice']['C'])

# one widest line of each floor first, then the others
lines = R['lines']
REAL = [n for n in list(LIDS) + list(WALLS) if 'real' in n]
DECOY = [n for n in list(LIDS) + list(WALLS) if 'decoy' in n]
m = R['rooms']
Z = json.load(open(A.numbers)).get('S')      # the version the unchanged tool gives, for one line of comparison
inside = [o['inside']['L'] for o in R['openings'].values()]
NOTE = 'A column of pixels counts as pale when one of its three rows is nearly white (L over 80) or nearly without colour: here those are cracks, bubbles and the lightest patches of the ice, just over the mark (L 80 to 84), and one glint at x 32 on the top, where the burrow is drawn.'
if Z: NOTE += ' In version S (the tool unchanged) row 2 is L %.0f to %.0f, as white as the snow (L %.0f to %.0f), and %.0f%% of the columns are pale.' % (
    min(l['rows'][1]['L'] for l in Z['lines']), max(l['rows'][1]['L'] for l in Z['lines']), min(inside), max(inside), 100 * sum(l['pale_share'] for l in Z['lines']) / len(Z['lines']))
rows = [('1. The walking lines: where a critter stands, the floor looks like blue ice (every stretch)', [line_item(l) for l in lines]),
        ('2. The five real openings: white snow, the only white a critter can reach', [open_item(n) for n in REAL]),
        ('3. The three decoys, at the same scale: the same white, leading nowhere', [open_item(n) for n in DECOY]),
        ('4. The sealed rooms and the ice wall between the two bottom rooms', [
            (cut((4, 296, 98, 444)), 'The sealed room under A. Back wall L %.0f' % m['under A (sealed)']['L']),
            (cut((100, 556, 206, 704)), 'The sealed room under C. Back wall L %.0f' % m['under C (sealed)']['L']),
            (cut((184, 580, 236, 704)), "The wall, x 200-218. Back wall of the door's room beside it L %.0f" % m["door's room"]['L'])])]
W = 1700
probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
def layout(draw=None):
    y = 100
    for head, items in rows:
        if draw: text(draw[1], 20, y, head, W - 40, 19, 'Bold')
        y += 36; x = 20; tall = 0
        if head.startswith('1.'):
            if draw: text(draw[1], 20, y - 6, NOTE, W - 40, 14)
            y += text_height(probe, NOTE, W - 40, 14) + 8
        for im, cap in items:
            colw = max(im.width, 250)
            assert colw <= W - 40, (cap, colw)
            if x + colw > W - 20: x = 20; y += tall + 18; tall = 0
            h = text_height(probe, cap, colw, 13)
            if draw:
                draw[0].paste(im, (x, y)); text(draw[1], x, y + im.height + 5, cap, colw, 13)
            tall = max(tall, im.height + 5 + h); x += colw + 20
        y += tall + 30
    return y
img = Image.new('RGB', (W, layout()), BG); d = ImageDraw.Draw(img)
text(d, 20, 16, 'Blue Ice (Level 12): what a player can read off the picture', W - 40, 28, 'Bold')
text(d, 20, 58, 'Cut from the picture at phone size (390 wide) and enlarged 3 times. L: lightness, 0 black to 100 white. Chroma: how much colour. Level units.', W - 40, 15)
layout((img, d))
os.makedirs(A.out, exist_ok=True)
save_jpeg(img, os.path.join(A.out, 'blue-ice-reading.jpg'))
