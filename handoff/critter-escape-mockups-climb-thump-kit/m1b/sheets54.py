"""54_climb.jpg: three looks for Climb. Also holds what sheets55.py shares (frames, panels, cards, manifest).
Run: python3 sheets54.py. It uses the real frames (render/<coat>/<name>.png + poses.json) as soon as they are there."""
import io
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, W)
from ground import Level  # noqa: E402

REPO = '/home/claude/studio/burrow'
RD = os.environ.get('RENDER', f'{W}/render')     # RENDER=dir: a layout trial with other frames, written to prev/
BG, CARD, AMBER, WHITE = (24, 28, 38), (34, 40, 54), (244, 193, 82), (255, 255, 255)
FONT = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
S = 480 / 55                    # pixels per level unit in a large panel (a large cell goes in 1:1)
GEN = 480 / 44                  # pixels per generator unit in a large cell
FEET = (240, 516)
POSES = json.load(open(f'{W}/poses.json')) if os.path.exists(f'{W}/poses.json') else {}

# stand-ins: (cell of lem.webp, pixels the stand-in is lifted inside its 480 x 600 cell)
STAND = {'ta1': (0, 0), 'ta1b': (2, 0), 'ta1c': (4, 0), 'ta2': (31, 70), 'ta3': (14, 0),
         'tb1': (14, 0), 'tb2': (31, 70), 'tb3': (14, 0), 'tc1': (31, 0), 'tc2': (31, 0), 'tc3': (31, 0),
         'ts': (33, 0), 'ci1': (12, 0), 'ci2': (14, 0)}
STAND_POSE = {'wall': 10, 'lip': -1}


def main_coat():
    if isinstance(POSES.get('coat'), str):
        return POSES['coat']
    d = RD
    have = sorted(x for x in os.listdir(d) if os.path.isdir(f'{d}/{x}')) if os.path.isdir(d) else []
    if 'asnow' in have or not have:
        return 'asnow'
    return next((c for c in have if c not in ('rusty', 'winter')), have[0])


COAT = main_coat()
_frames = {}


def real_path(name, coat):
    return f'{RD}/{coat}/{name}.png'


def frame(name, coat=None):
    """(480 x 600 RGBA, is it a stand-in)"""
    coat = coat or COAT
    if (name, coat) not in _frames:
        p = real_path(name, coat)
        if os.path.exists(p):
            im = Image.open(p).convert('RGBA')
            if os.environ.get('RENDER'):
                im = im.resize((480, 600), Image.LANCZOS)
            if im.size != (480, 600):
                raise SystemExit(f'{p} is {im.size}, not 480 x 600')
            _frames[name, coat] = (im, False)
        else:
            i, lift = STAND.get(name, (12, 0))
            sheet = Image.open(f'{REPO}/game/assets/lem.webp').convert('RGBA')
            cell = sheet.crop((i % 8 * 256, i // 8 * 320, i % 8 * 256 + 256, i // 8 * 320 + 320)).resize((480, 600), Image.LANCZOS)
            im = Image.new('RGBA', (480, 600))
            im.paste(cell, (0, -lift))
            _frames[name, coat] = (im, True)
    return _frames[name, coat]


def pose(name, key):
    """wall or lip of a frame in generator units; None when it has none."""
    if name in POSES and isinstance(POSES[name], dict):
        return POSES[name].get(key)
    return STAND_POSE[key]


def bbox(name, coat=None):
    return frame(name, coat)[0].getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()


def tall(name):
    """pixels from the feet point up to the top of a large cell's picture"""
    return FEET[1] - bbox(name)[1]


def best_of(names):
    b = POSES.get('best')
    flat = []

    def walk(v):
        if isinstance(v, str):
            flat.append(v)
        elif isinstance(v, dict):
            for x in v.values():
                walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)
    walk(b)
    return next((n for n in flat if n in names), names[-1])


# ------------------------------------------------------------------ drawing
def font(n):
    return ImageFont.truetype(FONT, n)


def rounded(size, r):
    m = Image.new('L', (size[0] * 4, size[1] * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] * 4 - 1, size[1] * 4 - 1], r * 4, fill=255)
    return m.resize(size, Image.LANCZOS)


def text_mid(canvas, x, y, s, size, colour):
    ImageDraw.Draw(canvas).text((x, y), s, font=font(size), fill=colour, anchor='mm')


def overlay(panel, size, draw, at):
    """draw(ImageDraw, k) on a 4x layer of `size`, put on the panel at `at`."""
    big = Image.new('RGBA', (size[0] * 4, size[1] * 4))
    draw(ImageDraw.Draw(big), 4)
    panel.alpha_composite(big.resize(size, Image.LANCZOS), (int(at[0]), int(at[1])))


def chip(panel, cx, bottom, digit, w, h):
    def d(dr, k):
        dr.rounded_rectangle([k, k, w * k - k, h * k - k], h * k // 2, fill=(20, 16, 12, 214), outline=AMBER, width=max(k, round(h / 32 * k)))
        dr.text((w * k / 2, h * k / 2), digit, font=font(round(h * 0.62) * k), fill=AMBER, anchor='mm')
    x = min(max(0, round(cx - w / 2)), panel.width - w)
    y = min(max(1, round(bottom - h)), panel.height - h)
    overlay(panel, (w, h), d, (x, y))
    return [x, y, w, h]


def badge(canvas, x, y, letter):
    def d(dr, k):
        dr.ellipse([0, 0, 72 * k - 1, 72 * k - 1], fill=(20, 16, 12, 225))
        dr.text((36 * k, 36 * k), letter, font=font(46 * k), fill=AMBER, anchor='mm')
    layer = canvas.crop((x, y, x + 72, y + 72)).convert('RGBA')
    overlay(layer, (72, 72), d, (0, 0))
    canvas.paste(layer.convert('RGB'), (x, y))


def crumbs(panel, dots, origin, k):
    """white dots, each (x, y, radius) in level units; k = panel pixels per unit"""
    def d(dr, q):
        for x, y, r in dots:
            cx, cy, rr = (x - origin[0]) * k * q, (y - origin[1]) * k * q, r * k * q
            dr.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(255, 255, 255, 235))
    overlay(panel, panel.size, d, (0, 0))


class Sheet:
    def __init__(self, picture, width, height):
        self.picture = picture
        self.canvas = Image.new('RGB', (width, height), BG)
        self.cells, self.panels, self.overlays = [], [], []      # overlays: chips and badges drawn over the cells

    def card(self, y, h):
        self.canvas.paste(Image.new('RGB', (1048, h), CARD), (16, y), rounded((1048, h), 18))

    def put(self, panel, pos, radius):
        self.canvas.paste(panel.convert('RGB'), pos, rounded(panel.size, radius))

    def large(self, pos, size, pic, origin, cells, dots=(), chips=(), radius=16):
        """cells: (frame name, feet x, feet y in level units[, coat]). The cell goes in 1:1."""
        PX = pic.width / 480
        x0, y0 = origin
        bg = pic.resize(size, Image.BICUBIC, box=(x0 * PX, y0 * PX, (x0 + size[0] / S) * PX, (y0 + size[1] / S) * PX))
        grain = np.random.default_rng(7).normal(0, 2.2, (size[1], size[0], 1))
        panel = Image.fromarray(np.clip(np.asarray(bg) + grain, 0, 255).astype(np.uint8)).convert('RGBA')
        if dots:
            crumbs(panel, dots, origin, S)
        tops = []
        for name, fx, fy, *c in cells:
            coat = c[0] if c else COAT
            im, stand = frame(name, coat)
            tl = (round((fx - x0) * S - FEET[0]), round((fy - y0) * S - FEET[1]))
            panel.alpha_composite(im, (max(0, tl[0]), max(0, tl[1])), (max(0, -tl[0]), max(0, -tl[1])))
            box = bbox(name, coat)
            tops.append((tl[0] + FEET[0], tl[1] + box[1]))
            paste = (pos[0] + tl[0], pos[1] + tl[1])
            self.cells.append({'picture': self.picture, 'frame': name, 'coat': coat, 'paste': list(paste), 'standin': stand,
                               'crop': [max(paste[0], pos[0]), max(paste[1], pos[1]), min(paste[0] + 480, pos[0] + size[0]), min(paste[1] + 600, pos[1] + size[1])],
                               'panel': [pos[0], pos[1], size[0], size[1]], 'corner_radius': radius})
        for i, digit in chips:
            x, y, w, h = chip(panel, tops[i][0], tops[i][1] - 6, digit, 92, 80)
            self.overlays.append({'picture': self.picture, 'kind': 'chip', 'rect': [pos[0] + x, pos[1] + y, w, h]})
        self.put(panel, pos, radius)

    def game(self, pos, size, pic, origin, scale, cells, dots=(), chips=(), radius=10):
        """a window at game size: origin in level units (snapped to the picture's pixels), size in panel pixels"""
        PX = pic.width / 480
        ox, oy = round(origin[0] * PX), round(origin[1] * PX)
        one = pic.crop((ox, oy, ox + size[0] // scale, oy + size[1] // scale))
        panel = (one if scale == 1 else one.resize(size, Image.LANCZOS)).convert('RGBA')
        if dots:
            crumbs(panel, dots, (ox / PX, oy / PX), PX * scale)
        cw, ch = 123 * scale, 154 * scale
        tops, placed = [], []
        for name, fx, fy in cells:
            im, stand = frame(name)
            small = im.resize((cw, ch), Image.LANCZOS)
            px, py = (fx * PX - ox) * scale, (fy * PX - oy) * scale
            tl = (round(px - 0.5 * cw), round(py - 0.86 * ch))
            layer = Image.new('RGBA', size)
            layer.paste(small, tl)
            panel.alpha_composite(layer)
            tops.append((px, tl[1] + bbox(name)[1] * ch / 600))
            placed.append({'frame': name, 'coat': COAT, 'paste': [pos[0] + tl[0], pos[1] + tl[1]], 'size': [cw, ch], 'standin': stand})
        for i, digit in chips:
            x, y, w, h = chip(panel, tops[i][0], tops[i][1] - scale, digit, 38 * scale, 33 * scale)
            self.overlays.append({'picture': self.picture, 'kind': 'chip', 'rect': [pos[0] + x, pos[1] + y, w, h]})
        self.panels.append({'picture': self.picture, 'scale': scale, 'pos': [pos[0], pos[1], size[0], size[1]],
                            'corner_radius': radius, 'window_origin_picture_px': [ox, oy], 'cells': placed})
        self.put(panel, pos, radius)

    def tile(self, pos, size, name, coat, pic):
        """one coat's tile: the critter about 125 px tall on the cave's blue"""
        PX = pic.width / 480
        bg = pic.resize(size, Image.BICUBIC, box=(150 * PX, 375 * PX, (150 + size[0] / 4) * PX, (375 + size[1] / 4) * PX)).convert('RGBA')
        im, stand = frame(name, coat)
        b = bbox(name, coat)
        k = 125 / (b[3] - b[1])
        cut = im.crop(b).resize((round((b[2] - b[0]) * k), 125), Image.LANCZOS)
        layer = Image.new('RGBA', size)
        layer.paste(cut, ((size[0] - cut.width) // 2, size[1] - 125 - 9))
        bg.alpha_composite(layer)
        self.put(bg, pos, 10)

    def save(self, all_real):
        out = f'{W}/out' if all_real and not os.environ.get('RENDER') else f'{W}/prev'
        os.makedirs(out, exist_ok=True)
        for q in range(93, 50, -3):
            buf = io.BytesIO()
            self.canvas.save(buf, 'JPEG', quality=q, optimize=True)
            if buf.tell() < 900_000:
                break
        open(f'{out}/{self.picture}', 'wb').write(buf.getvalue())
        path = f'{W}/manifest.json'
        man = json.load(open(path)) if os.path.exists(path) else {}
        for key, mine in (('cells', self.cells), ('panels', self.panels), ('overlays', self.overlays)):
            man[key] = [e for e in man.get(key, []) if e['picture'] != self.picture] + mine
        json.dump(man, open(path, 'w'), indent=1)
        stands = sorted({f'{n}/{c}' for (n, c), (_, s) in _frames.items() if s})
        print(f'{out}/{self.picture}', self.canvas.size, f'{len(buf.getvalue()) // 1024} KB, quality {q}')
        print('stand-ins:', ' '.join(stands) or 'none')


def everything_real(names, bests):
    need = [real_path(n, COAT) for n in names] + [real_path(b, c) for b in bests for c in ('rusty', 'winter')]
    return os.path.exists(f'{W}/poses.json') and all(map(os.path.exists, need))


# ------------------------------------------------------------------ 54
VERSIONS = [('A', ['ca1', 'ca2', 'ca3'], 'Paw over paw'), ('B', ['cb1', 'cb2', 'cb3'], 'Hug and hop'),
            ('C', ['cc1', 'cc2', 'cc3'], 'Twig picks')]


def main():
    htl, lwr = Level('hold-the-line'), Level('long-way-round')
    lip = 437
    face = htl.face(lip + 8, lip + 45)
    names = [n for _, ns, _ in VERSIONS for n in ns] + ['ci1', 'ci2']
    bests = [best_of(ns) for _, ns, _ in VERSIONS]
    real = everything_real(names, bests)

    def wall(n):
        w = pose(n, 'wall')
        return (10 if w is None else w) * 1.25

    sheet = Sheet('54_climb.jpg', 1080, 16 + 84 + 3 * (770 + 14) + 470 + 16)
    text_mid(sheet.canvas, 540, 56, 'Climb: three looks', 56, WHITE)
    y = 100
    for (letter, ns, caption), best in zip(VERSIONS, bests):
        sheet.card(y, 770)
        h3 = pose(ns[2], 'lip')
        h3 = 0 if h3 is None else h3
        # large: the camera follows; 1 and 2 well below the lip, 3 with the real lip at its height
        feet3 = min(min(340, max(300, tall(ns[2]) + 22)), 360 + h3 * GEN)
        for i, n in enumerate(ns):
            level_y, panel_y = [(lip + 50, 362), (lip + 42, 336), (lip + h3 * 1.25, feet3)][i]
            fx = face - wall(n)
            sheet.large((28 + i * 345, y + 12), (334, 380), htl.pic, (face - (238 if n == 'ca3' else 250) / S, level_y - panel_y / S), [(n, fx, level_y)])
        badge(sheet.canvas, 38, y + 22, letter)
        sheet.overlays.append({'picture': sheet.picture, 'kind': 'badge', 'rect': [38, y + 22, 72, 72]})
        text_mid(sheet.canvas, 540, y + 425, caption, 44, WHITE)
        # game size: one window for all three
        high = max(tall(n) for n in ns) / S
        top = lip + h3 * 1.25 - high - 3
        low = [top + 65.5, (top + 65.5 + lip + h3 * 1.25) / 2, lip + h3 * 1.25]
        origin = (face - 0.70 * 48.2, top)
        for i, n in enumerate(ns):
            cells = [(n, face - wall(n), low[i])]
            sheet.game((28 + i * 226, y + 458), (216, 300), htl.pic, origin, 2, cells)
            sheet.game((28 + 684 + i * 116, y + 458), (108, 150), htl.pic, origin, 1, cells)
        for i, coat in enumerate(('rusty', 'winter')):
            sheet.tile((28 + 684 + i * 174, y + 616), (166, 142), best, coat, htl.pic)
        y += 784

    # foot: the ice wall, with a piece of real snow floor from hold-the-line laid at its foot (a composite)
    sheet.card(y, 470)
    floor = 410
    iface = lwr.face(385, floor)
    sy = htl.surface(200, 440)
    alpha = htl.solid.copy()
    alpha[:-4] |= htl.solid[4:]
    lwr.paste_patch(htl, (150, sy - 7, 260, sy + 16), (iface + 3 - 110, floor - 7), alpha, feather=0.8)
    for i, n in enumerate(('ci1', 'ci2')):
        sheet.large((28 + i * 517, y + 12), (507, 380), lwr.pic, (iface - 320 / S, floor - 340 / S), [(n, iface - wall(n), floor)])
    text_mid(sheet.canvas, 540, y + 430, 'cannot grip ice', 44, WHITE)
    sheet.save(real)


if __name__ == '__main__':
    main()
