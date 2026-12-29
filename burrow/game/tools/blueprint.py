#!/usr/bin/env python3
"""Turn levels/<name>/blueprint.json, a short description written by hand, into a playable level in plain colours.

Usage: python3 tools/blueprint.py levels/<name> [more level folders]

Writes into the same folder: mask.png, mask.bin, start.jpg, level.json and sketch.png (the picture for the owner).
It does not write demo.js; that is written by hand and tried with  node tests/sim.mjs <name>.

THE BLUEPRINT. Units are level units (a lemming is about 32 tall), x to the right, y DOWN.

  "size": [480, 1040]                      optional
  "name", "kicker"                         the title bar
  "start", "allHome", "lostHint"           the words shown; "fact" is kept for researched wildlife facts
  "total": 10, "need": 8, "jobs": {"dig": 3}       jobs not named are 0
  "spawn": {"x", "y", "dir", "first": 0.6, "every": 1.5}    y is the feet. x below 0 means walking in from off the left edge
  "door":  {"x", "y"}                      y is the floor it stands on
  "tips":  {"dig": "..."}                  optional, replaces the general job wording
  "teaches": "..."                         for the owner
  "solution": [{"text": "...", "at": [x, y]}, ...]          numbered steps, for the owner
  "labels": {"ice": [x, y]}                optional: where a material is named on the sketch (else chosen for you)
  "shapes": painted in order, later over earlier. Each has "mat": air, snow, soil, ice, stone or water, and one of
      "rect":    [x0, y0, x1, y1]
      "poly":    [[x, y], ...]
      "ellipse": [cx, cy, rx, ry]
      "band":    [x0, x1], with "top" and "bottom", each a height or a list of [x, y] points joined by straight lines,
                 and "wobble": n or [top, bottom] (how far the edge wanders, in units), "wavelength": 70
  Where nothing was ever painted is sky. Air painted over ground is a cave, shaded to match what it was cut from.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

MATS = ['air', 'snow', 'soil', 'ice', 'stone', 'water']
AIR, SNOW, SOIL, ICE, STONE, WATER = range(6)
PICTURE_WIDTH = 1075
JOBS = ['guard', 'dig', 'tunnel', 'slant', 'climb', 'glide', 'build']


# ---------------------------------------------------------------- shapes

def edge(spec, x):
    """The height of a band's edge at each x."""
    if isinstance(spec, (int, float)):
        return np.full_like(x, spec, dtype=float)
    px, py = zip(*spec)
    return np.interp(x, px, py)


def outline(shape, index, seed):
    """A shape as a polygon in level units."""
    if 'rect' in shape:
        x0, y0, x1, y1 = shape['rect']
        return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    if 'poly' in shape:
        return [tuple(p) for p in shape['poly']]
    if 'ellipse' in shape:
        cx, cy, rx, ry = shape['ellipse']
        return [(cx + rx * math.cos(a), cy + ry * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 90, endpoint=False)]
    if 'band' in shape:
        x0, x1 = shape['band']
        x = np.linspace(x0, x1, max(2, int((x1 - x0) / 3) + 1))
        wob = shape.get('wobble', 0)
        wob = wob if isinstance(wob, list) else [wob, wob]
        length = shape.get('wavelength', 70)
        lines = []
        for k, name in enumerate(('top', 'bottom')):
            phase = seed * 1.7 + index * 2.3 + k * 4.1
            wave = 0.7 * np.sin(2 * math.pi * x / length + phase) + 0.3 * np.sin(2 * math.pi * x / (length * 0.37) + phase * 2)
            lines.append(edge(shape[name], x) + wob[k] * wave)
        return list(zip(x, lines[0])) + list(zip(x[::-1], lines[1][::-1]))
    sys.exit('shape %d has no rect, poly, ellipse or band' % index)


def rasterise(bp, w, h, width, height):
    """Label pictures at width x height: what is there, and what was there before any air or water (the cave backdrop)."""
    mat, back = Image.new('L', (width, height), AIR), Image.new('L', (width, height), AIR)
    dm, db = ImageDraw.Draw(mat), ImageDraw.Draw(back)
    sx, sy = width / w, height / h
    for n, shape in enumerate(bp['shapes']):
        m = MATS.index(shape['mat'])
        # half a pixel in, so that a shape ending at y covers the pixels above y and not the row on it
        pts = [(x * sx - 0.5, y * sy - 0.5) for x, y in outline(shape, n, bp.get('seed', 1))]
        dm.polygon(pts, fill=m)
        if m not in (AIR, WATER):
            db.polygon(pts, fill=m)
    return np.array(mat), np.array(back)


# ---------------------------------------------------------------- the collision map

def write_mask(folder, cells_mat):
    solid = np.isin(cells_mat, (SNOW, SOIL, ICE, STONE))
    hard = np.isin(cells_mat, (ICE, STONE))
    earth = np.isin(cells_mat, (SOIL, STONE))
    water = cells_mat == WATER
    rgb = np.zeros(cells_mat.shape + (3,), np.uint8)
    rgb[..., 0] = np.where(earth, 180, np.where(solid, 255, 0))      # tools/mask_to_bin.py reads 180 as solid earth
    rgb[..., 1] = hard * 255
    rgb[..., 2] = water * 255
    Image.fromarray(rgb).save(os.path.join(folder, 'mask.png'))
    cells = solid.astype(np.uint8) | (hard << 1).astype(np.uint8) | (water << 2).astype(np.uint8) | (earth << 3).astype(np.uint8)
    with open(os.path.join(folder, 'mask.bin'), 'wb') as f:
        f.write(cells.astype(np.uint8).tobytes())


# ---------------------------------------------------------------- the picture

def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def noise(rng, width, height, cell):
    small = rng.random((height // cell + 2, width // cell + 2)).astype(np.float32)
    im = Image.fromarray((small * 255).astype(np.uint8)).resize((width, height), Image.BICUBIC)
    return np.asarray(im, np.float32) / 255 - 0.5


def shifted(mask, dy):
    """mask moved down by dy pixels (up if negative), the edge rows repeated."""
    out = np.roll(mask, dy, axis=0)
    if dy > 0:
        out[:dy] = mask[0]
    elif dy < 0:
        out[dy:] = mask[-1]
    return out


def paint(bp, w, h):
    W = PICTURE_WIDTH * 2
    H = round(h * PICTURE_WIDTH / w) * 2
    u = W / w                                          # pixels per level unit while painting
    mat, back = rasterise(bp, w, h, W, H)
    rng = np.random.default_rng(bp.get('seed', 1))
    img = np.zeros((H, W, 3), np.float32)

    def fill(where, colour):
        img[where] = colour

    t = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    img[:] = np.array([146, 184, 226], np.float32) + t * np.array([190, 100, 36], np.float32)      # sky, paler going down
    img[:] = np.minimum(img, [222, 236, 248])
    fine, coarse = noise(rng, W, H, 7), noise(rng, W, H, 90)

    for m, colour, grain, patch in ((SNOW, (231, 238, 249), 7, 9), (SOIL, (140, 98, 64), 30, 20), (ICE, (132, 198, 204), 5, 36),
                                    (STONE, (143, 146, 151), 20, 34), (WATER, (36, 76, 124), 4, 14)):
        here = mat == m
        img[here] = np.array(colour, np.float32) + (fine[here] * grain + coarse[here] * patch)[:, None]

    def clipped(m, draw_on):
        layer = Image.new('L', (W, H), 0)
        draw_on(ImageDraw.Draw(layer))
        return (np.asarray(layer) > 0) & (mat == m)

    def specks(d, count, r0, r1):
        for _ in range(count):
            x, y, r = rng.random() * W, rng.random() * H, (r0 + rng.random() * (r1 - r0)) * u
            d.ellipse([x - r, y - r * 0.75, x + r, y + r * 0.75], fill=255)

    fill(clipped(SOIL, lambda d: specks(d, 700, 0.8, 3.2)), (172, 138, 104))       # pebbles
    fill(clipped(SOIL, lambda d: specks(d, 500, 0.6, 2.2)), (108, 72, 46))
    fill(clipped(STONE, lambda d: specks(d, 260, 2, 8)), (162, 165, 170))

    def streaks(d):
        for _ in range(420):
            x, y, n = rng.random() * W, rng.random() * H, (5 + rng.random() * 12) * u
            d.line([x, y, x + n, y - n * 0.7], fill=255, width=int(1.1 * u))
    s = clipped(ICE, streaks)
    img[s] = img[s] * 0.45 + np.array([236, 252, 253], np.float32) * 0.55

    # caves: air where there was ground. Darker under the roof and by the walls, a light lip along the floor
    solid = np.isin(mat, (SNOW, SOIL, ICE, STONE))
    shade = blur(solid.astype(np.float32), 9 * u)
    roof = blur(shifted(solid, int(9 * u)).astype(np.float32), 4 * u)
    for base, colour, lip in (((SNOW, ICE), (178, 195, 221), (226, 233, 244)), ((SOIL, STONE), (86, 56, 36), (158, 116, 80))):
        cave = (mat == AIR) & np.isin(back, base)
        k = (1 - 0.20 * shade[cave] - 0.20 * roof[cave])[:, None]
        img[cave] = (np.array(colour, np.float32) + (fine[cave] * 6 + coarse[cave] * 14)[:, None]) * (0.2 + 0.8 * k) + 8
        floor = cave & shifted(solid, -int(3.5 * u))
        fill(floor, lip)

    # ground: a light top edge where it meets air, a shaded underside, and a fine line between materials
    air = mat == AIR
    top = solid & shifted(air, int(3 * u))
    under = solid & shifted(air, -int(3 * u))
    for m, colour in ((SNOW, (255, 255, 255)), (SOIL, (188, 150, 108)), (ICE, (222, 248, 250)), (STONE, (196, 199, 204))):
        fill(top & (mat == m), colour)
    img[under] *= 0.84
    for dx, dy in ((int(u), 0), (0, int(u))):
        seam = solid & np.roll(solid, (dy, dx), (0, 1)) & (mat != np.roll(mat, (dy, dx), (0, 1)))
        img[seam] *= 0.80
    water = mat == WATER
    fill(water & shifted(air, int(2.5 * u)), (168, 214, 236))
    deep = water & shifted(water, int(10 * u))
    img[deep] *= 0.82

    out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.3))
    return out.resize((PICTURE_WIDTH, H // 2), Image.LANCZOS)


# ---------------------------------------------------------------- level.json

def level_json(bp, w, h):
    spawn = dict({'first': 0.6, 'every': 1.5}, **bp['spawn'])
    name = bp['name']
    level = {
        'size': {'w': w, 'h': h}, 'pictureWidth': PICTURE_WIDTH, 'seed': bp.get('seed', 1),
        'text': {
            'kicker': bp.get('kicker', 'Critter Escape'), 'name': name, 'title': 'Critter Escape: ' + name,
            'label': name + ': a cutaway of snow over soil with small lemmings',
            'start': bp['start'], 'allHome': bp['allHome'], 'lostHint': bp.get('lostHint', ''), 'fact': bp.get('fact', '')
        },
        'total': bp['total'], 'need': bp['need'], 'jobs': {k: bp['jobs'].get(k, 0) for k in JOBS},
        'spawn': spawn, 'door': bp['door'],
        'camera': {'overview': {'x': w / 2, 'y': h / 2}, 'noLemmingY': 300, 'lowY': bp['door']['y'] - 42, 'lowLead': 0}
    }
    if spawn['x'] < 0:                                  # walking in from outside: leave the left edge open above the floor
        level['backLimit'] = spawn['x'] - 2
        level['leftEdgeSolidFromY'] = spawn['y']
    if 'tips' in bp:
        level['tips'] = bp['tips']
    return level


# ---------------------------------------------------------------- the sketch

def font(size, bold=False):
    for path in ('/usr/share/fonts/opentype/inter/Inter-%s.otf' % ('Bold' if bold else 'Medium'),
                 '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size)


def wrap(text, f, width):
    lines, line = [], ''
    for word in text.split():
        trial = (line + ' ' + word).strip()
        if line and f.getlength(trial) > width:
            lines.append(line)
            line = word
        else:
            line = trial
    return lines + [line]


def deepest(cells_mat, m, taken, box, scale):
    """The roomiest spot of a material whose label would not cover anything already there."""
    step = 4
    here = cells_mat[::step, ::step] == m
    if not here.any():
        return None
    depth, core = np.zeros(here.shape), here.copy()
    for _ in range(14):
        depth += core
        core = core & np.roll(core, 1, 0) & np.roll(core, -1, 0) & np.roll(core, 1, 1) & np.roll(core, -1, 1)
    bw, bh = box
    jj, ii = np.nonzero(here)
    # deepest first; among equals, the nearest to the middle of the level
    order = sorted(zip(jj, ii), key=lambda p: (-depth[p], abs(p[1] * step - cells_mat.shape[1] / 2) + 0.2 * abs(p[0] * step - cells_mat.shape[0] / 2)))
    for j, i in order:
        x, y = i * step * scale, j * step * scale
        r = (x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2)
        if r[0] < 6 or r[2] > cells_mat.shape[1] * scale - 6 or r[3] > cells_mat.shape[0] * scale - 6:
            continue
        if not any(r[0] < o[2] and o[0] < r[2] and r[1] < o[3] and o[1] < r[3] for o in taken):
            return (x / scale, y / scale)
    return None


def sketch(bp, w, h, picture, cells_mat):
    PW, M = 720, 24
    s = PW / w
    PH = round(h * s)
    pic = picture.resize((PW, PH), Image.LANCZOS)
    d = ImageDraw.Draw(pic)
    ink, taken = (24, 26, 32), []

    def tag(cx, cy, lines, f, fill=(255, 255, 255), colour=ink):
        tw = max(f.getlength(t) for t in lines) + 20
        th = len(lines) * (f.size + 4) + 10
        cx = min(PW - tw / 2 - 4, max(tw / 2 + 4, cx))
        r = (cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2)
        d.rounded_rectangle(r, 10, fill=fill, outline=ink, width=2)
        for k, t in enumerate(lines):
            d.text((cx, r[1] + 6 + k * (f.size + 4)), t, font=f, fill=colour, anchor='ma')
        taken.append(r)

    # the door
    door = bp['door']
    x, y = door['x'] * s, door['y'] * s
    for grow, colour in ((5, (74, 52, 38)), (0, (184, 55, 44))):
        hw, high = 10 * s + grow, 19 * s
        d.pieslice([x - hw, y - high - hw, x + hw, y - high + hw], 180, 360, fill=colour)
        d.rectangle([x - hw, y - high, x + hw, y], fill=colour)
    d.ellipse([x + 4, y - 17, x + 11, y - 10], fill=(240, 196, 90))
    taken.append((x - 22, y - 46, x + 22, y + 4))

    # the numbered markers
    marks = [(step['at'][0] * s, step['at'][1] * s) for step in bp.get('solution', [])]
    taken += [(a - 24, b - 24, a + 24, b + 24) for a, b in marks]

    # where the band comes in: a broad arrow pointing the way they set off
    spawn = bp['spawn']
    dr = spawn['dir']
    ax, ay = max(70, spawn['x'] * s), spawn['y'] * s - 62
    arrow = [(ax - 40 * dr, ay - 10), (ax + 8 * dr, ay - 10), (ax + 8 * dr, ay - 24), (ax + 42 * dr, ay),
             (ax + 8 * dr, ay + 24), (ax + 8 * dr, ay + 10), (ax - 40 * dr, ay + 10)]
    d.polygon(arrow, fill=(244, 193, 82), outline=ink, width=3)
    taken.append((ax - 44, ay - 26, ax + 44, ay + 26))
    tag(ax, ay - 46, ['band comes in'], font(24, True), (244, 193, 82))
    tag(x, y + 24 if y + 44 < PH else y - 66, ['door'], font(24, True))

    f = font(24, True)
    words = {'snow': ['snow'], 'soil': ['soil'], 'ice': ['ice:', 'cannot be dug'], 'stone': ['stone:', 'cannot be dug'], 'water': ['water:', 'deadly']}
    for name in ('water', 'ice', 'stone', 'soil', 'snow'):
        m = MATS.index(name)
        if not (cells_mat == m).any():
            continue
        lines = words[name]
        box = (max(f.getlength(t) for t in lines) + 24, len(lines) * 28 + 14)
        at = bp.get('labels', {}).get(name) or deepest(cells_mat, m, taken, box, s)
        if at:
            tag(at[0] * s, at[1] * s, lines, f)

    for n, (a, b) in enumerate(marks, 1):
        d.ellipse([a - 22, b - 22, a + 22, b + 22], fill=(244, 193, 82), outline=ink, width=3)
        d.text((a, b), str(n), font=font(28, True), fill=ink, anchor='mm')

    # the notes above and below
    width = PW + 2 * M
    jobs = ', '.join('%s x%d' % (k.capitalize(), bp['jobs'][k]) for k in JOBS if bp['jobs'].get(k))
    head = [(bp['name'], font(46, True), ink)]
    head += [(t, font(26), ink) for t in wrap('Teaches: ' + bp.get('teaches', ''), font(26), PW)]
    head += [('Bring %d of %d home' % (bp['need'], bp['total']), font(30, True), (150, 40, 32))]
    head += [(t, font(26), ink) for t in wrap('Jobs given: ' + jobs, font(26), PW)]
    foot = [('How it is solved', font(30, True), None)]
    for n, step in enumerate(bp.get('solution', []), 1):
        foot += [(t, font(24), n if k == 0 else 0) for k, t in enumerate(wrap(step['text'], font(24), PW - 52))]
    head_h = sum(f.size + 12 for _, f, _ in head) + 2 * M
    foot_h = sum(f.size + 14 for _, f, _ in foot) + 2 * M
    sheet = Image.new('RGB', (width, head_h + PH + foot_h), (250, 248, 243))
    sd = ImageDraw.Draw(sheet)
    y = M
    for text, f, colour in head:
        sd.text((M, y), text, font=f, fill=colour)
        y += f.size + 12
    sheet.paste(pic, (M, head_h))
    y = head_h + PH + M
    for text, f, n in foot:
        if n is None:
            sd.text((M, y), text, font=f, fill=ink)
        else:
            if n:
                sd.ellipse([M, y - 4, M + 36, y + 32], fill=(244, 193, 82), outline=ink, width=2)
                sd.text((M + 18, y + 14), str(n), font=font(24, True), fill=ink, anchor='mm')
            sd.text((M + 52, y), text, font=f, fill=ink)
        y += f.size + 14
    return sheet


def build(folder):
    with open(os.path.join(folder, 'blueprint.json')) as f:
        bp = json.load(f)
    w, h = bp.get('size', [480, 1040])
    cells_mat = rasterise(bp, w, h, w * 4, h * 4)[0][2::4, 2::4]      # what is at the middle of each cell
    write_mask(folder, cells_mat)
    picture = paint(bp, w, h)
    picture.save(os.path.join(folder, 'start.jpg'), quality=90)
    with open(os.path.join(folder, 'level.json'), 'w') as f:
        json.dump(level_json(bp, w, h), f, indent=2, ensure_ascii=False)
        f.write('\n')
    sketch(bp, w, h, picture, cells_mat).save(os.path.join(folder, 'sketch.png'))
    print('built', folder)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for folder in sys.argv[1:]:
        build(folder)
